import { count, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'

import { clientStoragePrefix, findClientByToken } from '@/lib/client-area'
import {
  type ClientFileKind,
  FILE_KINDS,
  isAllowedFile,
  LIMITS,
} from '@/lib/client-area-shared'
import { db } from '@/lib/db/client'
import { clientFiles, clients } from '@/lib/db/schema'
import { objectSize, removeObject } from '@/lib/supabase/storage'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: { token: string } }

/**
 * Regista um ficheiro depois de o browser o ter enviado pelo URL assinado.
 * O tamanho é lido no armazenamento, não no que o browser diz.
 * Body: { filename, mimeType, storagePath, kind }
 */
export async function POST(req: Request, { params }: Ctx) {
  const client = await findClientByToken(params.token)
  if (!client) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  if (client.stage === 'encerrado') {
    return NextResponse.json({ error: 'closed' }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}) as Record<string, unknown>)
  const filename = String(body.filename ?? '')
    .trim()
    .slice(0, 200)
  const mimeType =
    String(body.mimeType ?? '')
      .trim()
      .slice(0, 120) || 'application/octet-stream'
  const storagePath = String(body.storagePath ?? '').trim()
  const kind = (FILE_KINDS as readonly string[]).includes(String(body.kind))
    ? (body.kind as ClientFileKind)
    : 'photo'

  if (!filename || !isAllowedFile(filename)) {
    return NextResponse.json({ error: 'file_type' }, { status: 400 })
  }
  const prefix = `${clientStoragePrefix(client.id)}/`
  if (
    !storagePath.startsWith(prefix) ||
    storagePath.includes('..') ||
    storagePath.slice(prefix.length).includes('/')
  ) {
    return NextResponse.json({ error: 'bad_path' }, { status: 400 })
  }

  const [existing] = await db
    .select({ id: clientFiles.id })
    .from(clientFiles)
    .where(eq(clientFiles.storagePath, storagePath))
    .limit(1)
  if (existing) return NextResponse.json({ id: existing.id })

  const size = await objectSize(storagePath)
  if (size === null) {
    return NextResponse.json({ error: 'not_uploaded' }, { status: 400 })
  }
  if (size > LIMITS.maxFileBytes) {
    await removeObject(storagePath).catch(() => undefined)
    return NextResponse.json({ error: 'file_too_big' }, { status: 400 })
  }

  const [{ n }] = await db
    .select({ n: count() })
    .from(clientFiles)
    .where(eq(clientFiles.clientId, client.id))
  if (n >= LIMITS.maxFiles) {
    await removeObject(storagePath).catch(() => undefined)
    return NextResponse.json({ error: 'too_many_files' }, { status: 400 })
  }

  const [inserted] = await db
    .insert(clientFiles)
    .values({
      clientId: client.id,
      kind,
      filename,
      mimeType,
      sizeBytes: size,
      storagePath,
    })
    .returning({ id: clientFiles.id })

  await db
    .update(clients)
    .set({ updatedAt: new Date() })
    .where(eq(clients.id, client.id))

  return NextResponse.json({ id: inserted.id, sizeBytes: size }, { status: 201 })
}
