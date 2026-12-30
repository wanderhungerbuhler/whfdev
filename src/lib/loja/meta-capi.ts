import 'server-only'

import { createHash } from 'node:crypto'

import type Stripe from 'stripe'

import type { Product } from '@/lib/loja/products'

const GRAPH_VERSION = process.env.META_GRAPH_VERSION ?? 'v24.0'

const sha256 = (v: string) => createHash('sha256').update(v.trim().toLowerCase()).digest('hex')

/** Cookies e cabeçalhos da Meta no clique em "comprar", para a metadata da sessão. */
export function metaIdentifiers(req: Request, fbclid?: string): Record<string, string> {
  const cookies = Object.fromEntries(
    (req.headers.get('cookie') ?? '')
      .split(';')
      .map((c) => c.trim().split('='))
      .filter(([k]) => k === '_fbp' || k === '_fbc')
      .map(([k, ...v]) => [k, decodeURIComponent(v.join('='))]),
  )
  const out: Record<string, string> = {}
  if (cookies._fbp) out.fbp = cookies._fbp.slice(0, 200)
  if (cookies._fbc) out.fbc = cookies._fbc.slice(0, 500)
  else if (fbclid) out.fbc = `fb.1.${Date.now()}.${fbclid}`.slice(0, 500)
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  if (ip) out.ip = ip.slice(0, 64)
  const ua = req.headers.get('user-agent')
  if (ua) out.ua = ua.slice(0, 450)
  return out
}

/**
 * Purchase pela API de Conversões da Meta, a partir do webhook do Stripe. Conta a
 * compra mesmo sem cookies aceites na página de obrigado; o `event_id` é o id da
 * sessão, o mesmo do pixel no navegador, e a Meta junta os dois. Nunca lança.
 */
export async function sendPurchaseEvent(session: Stripe.Checkout.Session, product: Product): Promise<void> {
  const token = process.env.META_CAPI_TOKEN
  if (!product.pixelId || !token) return
  const m = session.metadata ?? {}
  const email = session.customer_details?.email
  const country = session.customer_details?.address?.country
  const userData: Record<string, unknown> = {}
  if (email) userData.em = [sha256(email)]
  if (country) userData.country = [sha256(country)]
  if (m.fbp) userData.fbp = m.fbp
  if (m.fbc) userData.fbc = m.fbc
  if (m.ip) userData.client_ip_address = m.ip
  if (m.ua) userData.client_user_agent = m.ua
  const body = {
    data: [
      {
        event_name: 'Purchase',
        event_time: Math.floor(Date.now() / 1000),
        event_id: session.id,
        action_source: 'website',
        event_source_url: product.salesUrl,
        user_data: userData,
        custom_data: {
          value: (session.amount_total ?? product.priceCents) / 100,
          currency: (session.currency ?? product.currency ?? 'eur').toUpperCase(),
          content_name: product.name,
        },
      },
    ],
    ...(process.env.META_CAPI_TEST_CODE ? { test_event_code: process.env.META_CAPI_TEST_CODE } : {}),
  }
  try {
    const r = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${product.pixelId}/events?access_token=${token}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!r.ok) console.error('[loja] capi falhou', product.slug, r.status, (await r.text()).slice(0, 300))
    else console.log(`[loja] capi purchase produto=${product.slug} session=${session.id}`)
  } catch (err) {
    console.error('[loja] capi erro', product.slug, err)
  }
}
