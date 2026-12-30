import { NextResponse } from 'next/server'

import { createStoreSession, prefilledEmail, siteUrl, trackingParams } from '@/lib/loja/checkout'
import { upsellOrigin } from '@/lib/loja/delivery'
import { BODY_STYLE, button, shell } from '@/lib/loja/html'
import { metaIdentifiers } from '@/lib/loja/meta-capi'
import { getProduct } from '@/lib/loja/products'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' }

/** URL estável de compra: cria na hora uma Checkout Session e responde 303. */
export async function GET(req: Request, { params }: { params: { slug: string } }) {
  const product = getProduct(params.slug)
  if (!product || product.bumpOnly) return new NextResponse('Produto não encontrado.', { status: 404, headers })
  try {
    const q = new URL(req.url).searchParams
    // ?compra=<token>: oferta na página de obrigado. Se falhar, segue como compra normal.
    const from = await upsellOrigin(q.get('compra')).catch(() => null)
    // _fbp, _fbc, IP e navegador: a compra vai também pela API de Conversões da Meta.
    const meta = metaIdentifiers(req, q.get('fbclid') ?? (from?.tracking as Record<string, string> | undefined)?.fbclid)
    const session = from
      ? await createStoreSession(product, { ...from.tracking, ...meta }, from.email, `${siteUrl()}/loja/${from.product.slug}/obrigado`)
      : await createStoreSession(product, { ...trackingParams(q), ...meta }, prefilledEmail(q))
    if (session.url) return NextResponse.redirect(session.url, { status: 303, headers })
  } catch (err) {
    console.error('[loja] criação da sessão falhou', product.slug, err)
  }
  const [lang, title, message, back] =
    product.lang === 'es'
      ? ['es-ES', 'Pago no disponible', 'No se ha podido abrir el pago. Inténtalo de nuevo en unos momentos.', 'Volver']
      : product.lang === 'br'
        ? ['pt-BR', 'Pagamento indisponível', 'Não foi possível abrir o pagamento. Tente de novo em instantes.', 'Voltar']
        : ['pt-PT', 'Pagamento indisponível', 'Não foi possível abrir o pagamento. Tente novamente dentro de momentos.', 'Voltar']
  return new NextResponse(
    `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head><body style="${BODY_STYLE}">${shell('/whfdev.png', `<p>${message}</p>${button(product.salesUrl, back)}`)}</body></html>`,
    { status: 502, headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' } },
  )
}
