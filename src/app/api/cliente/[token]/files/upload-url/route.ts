import { count, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'

import { clientStoragePrefix, findClientByToken } from '@/lib/client-area'
import { isAllowedFile, LIMITS } from '@/lib/client-area-shared'
import { db } from '@/lib/db/client'
import { clientFiles } from '@/lib/db/schema'
import { createSignedUploadUrl, objectKey } from '@/lib/supabase/storage'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: { token: string } }

/**
 * Devolve um URL assinado para o browser enviar o ficheiro diretamente para
 * o armazenamento privado. Depois, POST /files regista o envio.
 * Body: { filename: string, sizeBytes: number }
 */
export async function POST(req: Request, { params }: Ctx) {
  const client = await findClientByToken(params.token)
  if (!client) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  if (client.stage === 'encerrado') {
    return NextResponse.json({ error: 'closed' }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}) as Record<string, unknown>)
  const filename = String(body.filename ?? '').trim()
  const sizeBytes = Number(body.sizeBytes ?? 0)

  if (!filename || !isAllowedFile(filename)) {
    return NextResponse.json({ error: 'file_type' }, { status: 400 })
  }
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return NextResponse.json({ error: 'file_empty' }, { status: 400 })
  }
  if (sizeBytes > LIMITS.maxFileBytes) {
    return NextResponse.json({ error: 'file_too_big' }, { status: 400 })
  }

  const [{ n }] = await db
    .select({ n: count() })
    .from(clientFiles)
    .where(eq(clientFiles.clientId, client.id))
  if (n >= LIMITS.maxFiles) {
    return NextResponse.json({ error: 'too_many_files' }, { status: 400 })
  }

  const path = objectKey(clientStoragePrefix(client.id), filename)
  try {
    const { signedUrl } = await createSignedUploadUrl(path)
    return NextResponse.json({ path, signedUrl })
  } catch (err) {
    console.error('[client-area] upload url failed', err)
    return NextResponse.json({ error: 'storage' }, { status: 500 })
  }
}
