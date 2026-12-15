import { and, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'

import { findClientByToken } from '@/lib/client-area'
import { isImageFile, isUuid } from '@/lib/client-area-shared'
import { db } from '@/lib/db/client'
import { clientFiles } from '@/lib/db/schema'
import { createSignedDownloadUrl, removeObject } from '@/lib/supabase/storage'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: { token: string; fileId: string } }

async function findFile(token: string, fileId: string) {
  if (!isUuid(fileId)) return null
  const client = await findClientByToken(token)
  if (!client) return null
  const [file] = await db
    .select()
    .from(clientFiles)
    .where(and(eq(clientFiles.id, fileId), eq(clientFiles.clientId, client.id)))
    .limit(1)
  return file ? { client, file } : null
}

/**
 * O cliente vê o que enviou: redireciona para um URL assinado de 5 minutos.
 * Imagens abrem no browser; os outros ficheiros são descarregados.
 */
export async function GET(_req: Request, { params }: Ctx) {
  const found = await findFile(params.token, params.fileId)
  if (!found) return NextResponse.json({ error: 'not_found' }, { status: 404 })

  try {
    const url = await createSignedDownloadUrl(
      found.file.storagePath,
      300,
      isImageFile(found.file.filename) ? undefined : found.file.filename,
    )
    return NextResponse.redirect(url, 302)
  } catch (err) {
    console.error('[client-area] download failed', err)
    return NextResponse.json({ error: 'storage' }, { status: 500 })
  }
}

/** O cliente remove um ficheiro que enviou por engano. */
export async function DELETE(_req: Request, { params }: Ctx) {
  const found = await findFile(params.token, params.fileId)
  if (!found) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  if (found.client.stage === 'encerrado') {
    return NextResponse.json({ error: 'closed' }, { status: 403 })
  }

  await removeObject(found.file.storagePath).catch((err) =>
    console.error('[client-area] remove object failed', err),
  )
  await db.delete(clientFiles).where(eq(clientFiles.id, found.file.id))

  return NextResponse.json({ ok: true })
}
