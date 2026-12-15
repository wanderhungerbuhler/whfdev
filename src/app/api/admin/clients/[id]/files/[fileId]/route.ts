import { and, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'

import { requireAdmin } from '@/lib/admin-guard'
import { isImageFile, isUuid } from '@/lib/client-area-shared'
import { db } from '@/lib/db/client'
import { clientFiles } from '@/lib/db/schema'
import { createSignedDownloadUrl } from '@/lib/supabase/storage'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: { id: string; fileId: string } }

/**
 * Ficheiro enviado pelo cliente: redireciona para um URL assinado de 5 min.
 * Nunca é servido a partir do nosso domínio (o conteúdo vem de fora).
 * Imagens abrem no browser; ?download=1 e os outros tipos são descarregados.
 */
export async function GET(req: Request, { params }: Ctx) {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response
  if (!isUuid(params.id) || !isUuid(params.fileId)) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }

  const [file] = await db
    .select()
    .from(clientFiles)
    .where(
      and(
        eq(clientFiles.id, params.fileId),
        eq(clientFiles.clientId, params.id),
      ),
    )
    .limit(1)
  if (!file) return NextResponse.json({ error: 'not found' }, { status: 404 })

  const forceDownload =
    new URL(req.url).searchParams.get('download') === '1' ||
    !isImageFile(file.filename)

  try {
    const url = await createSignedDownloadUrl(
      file.storagePath,
      300,
      forceDownload ? file.filename : undefined,
    )
    return NextResponse.redirect(url, 302)
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message },
      { status: 500 },
    )
  }
}
