import { get } from '@vercel/blob'
import { NextResponse } from 'next/server'

import { storeAccess } from '@/lib/loja/delivery'
import { verifyStoreToken } from '@/lib/loja/download'
import { blobPath, contentType } from '@/lib/loja/products'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const fail = (msg: string, status: number) =>
  new NextResponse(msg, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } })

/** GET /api/loja/download?t=<token assinado>&f=<índice do ficheiro>: sai do Blob privado. */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams
  const es = q.get('l') === 'es'
  const br = q.get('l') === 'br'
  const sessionId = verifyStoreToken(q.get('t'))
  if (!sessionId) return fail(es ? 'Enlace no válido o caducado. Pide uno nuevo en la página indicada en el email de la compra.' : 'Link inválido ou expirado. Peça um novo na página indicada no e-mail da compra.', 403)
  const access = await storeAccess(sessionId).catch(() => null)
  if (access?.state !== 'paid') return fail(es ? 'Esta compra no está disponible para descargar.' : 'Esta compra não está disponível para download.', 403)
  const item = access.product.files[Number(q.get('f') ?? 0)]
  if (!item) return fail(es ? 'Archivo no encontrado.' : br ? 'Arquivo não encontrado.' : 'Ficheiro não encontrado.', 404)
  const blob = await get(blobPath(access.product, item.file), { access: 'private' })
  if (!blob?.stream) return fail(es ? 'No disponible. Responde al email de la compra.' : 'Indisponível. Responda ao e-mail da compra.', 503)
  console.log(`[loja] download produto=${access.product.slug} session=${sessionId}`)
  return new NextResponse(blob.stream as unknown as ReadableStream, {
    headers: {
      'Content-Type': contentType(item.file),
      'Content-Disposition': `attachment; filename="${item.file}"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  })
}
