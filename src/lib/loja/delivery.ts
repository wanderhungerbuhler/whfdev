import 'server-only'

import type Stripe from 'stripe'

import { FROM_EMAIL, REPLY_TO, resend } from '@/lib/email/resend'
import { siteUrl } from '@/lib/loja/checkout'
import { createStoreToken, DOWNLOAD_TTL_SECONDS, storeDownloadUrl, verifyStoreToken } from '@/lib/loja/download'
import { storeDeliveryEmail } from '@/lib/loja/email'
import { sendPurchaseEvent } from '@/lib/loja/meta-capi'
import { appAccess, deliveryFiles, getProduct, hasGuarantee, type Product, STORE_PROJECT } from '@/lib/loja/products'
import { stripe } from '@/lib/stripe'

/** Multibanco: a referência pode ser paga até 7 dias depois de a sessão ser criada. */
const EMAIL_GRACE_SECONDS = 7 * 24 * 3600

export const isStoreSession = (s: Stripe.Checkout.Session) => s.metadata?.project === STORE_PROJECT

/** O comprador carregou em "Adicionar" no extra? Lê as linhas pagas da sessão. */
async function boughtBump(sessionId: string, product: Product): Promise<boolean> {
  const bump = product.bump
  if (!bump) return false
  const { data } = await stripe().checkout.sessions.listLineItems(sessionId, { limit: 10 })
  return data.some((l) => l.price?.id === bump.priceId || l.price?.metadata?.produto === bump.slug)
}

/**
 * Entrega por e-mail, uma vez por sessão: marca `entregue_em` na sessão e usa a
 * Idempotency-Key do Resend. Erros lançam (500) para o Stripe voltar a tentar.
 */
export async function deliverStoreSession(sessionId: string): Promise<'sent' | 'already' | 'not_paid' | 'ignored'> {
  const session = await stripe().checkout.sessions.retrieve(sessionId)
  const product = getProduct(session.metadata?.produto)
  if (!isStoreSession(session) || !product) return 'ignored'
  if (session.payment_status !== 'paid') return 'not_paid'
  if (session.metadata?.entregue_em) return 'already'

  const to = session.customer_details?.email
  if (!to || !resend) throw new Error('loja: sem e-mail do comprador ou sem Resend')

  const files = deliveryFiles(product, await boughtBump(session.id, product))

  // Validade calculada a partir da sessão: o e-mail é igual em todas as tentativas.
  const token = createStoreToken(session.id, session.created + EMAIL_GRACE_SECONDS + DOWNLOAD_TTL_SECONDS)
  const { subject, html, text } = storeDeliveryEmail({
    productName: product.name,
    app: appAccess(product),
    guarantee: hasGuarantee(product),
    lang: product.lang,
    brand: product.brand,
    files: files.map((f, i) => ({ label: f.label, url: storeDownloadUrl(token, i, product.lang) })),
    pageUrl: `${siteUrl()}/loja/${product.slug}/obrigado?session_id=${session.id}&origem=email`,
  })
  const r = await resend.emails.send(
    // Com marca de parceiro, o nome do remetente é o dela (o endereço é o mesmo).
    { from: product.brand ? FROM_EMAIL.replace(/^[^<]*</, `${product.brand.name} <`) : FROM_EMAIL, to, replyTo: REPLY_TO, subject, html, text },
    { idempotencyKey: `loja-deliver-${session.id}` },
  )
  if (r.error) {
    console.error('[loja] e-mail de entrega falhou', r.error)
    throw new Error('loja delivery email failed')
  }
  await sendPurchaseEvent(session, product)
  await stripe()
    .checkout.sessions.update(session.id, { metadata: { entregue_em: new Date().toISOString() } })
    .catch((err) => console.error('[loja] não marcou entregue_em', session.id, err))
  console.log(`[loja] entregue produto=${product.slug} session=${session.id}`)
  return 'sent'
}

/**
 * Compra paga que originou a oferta pós-compra: e-mail para preencher o novo
 * checkout e origem (utm, fbclid) para a metadata. Null se não for válida.
 */
export async function upsellOrigin(token: string | null) {
  const sessionId = verifyStoreToken(token)
  if (!sessionId) return null
  const session = await stripe().checkout.sessions.retrieve(sessionId)
  const product = getProduct(session.metadata?.produto)
  if (!isStoreSession(session) || !product?.offer || session.payment_status !== 'paid') return null
  const tracking: Record<string, string> = {}
  for (const [k, v] of Object.entries(session.metadata ?? {})) {
    if (k === 'fbclid' || k.startsWith('utm_')) tracking[k] = v
  }
  return {
    product,
    email: session.customer_details?.email ?? undefined,
    tracking: { ...tracking, upsell_de: session.id },
  }
}

export type StoreAccess =
  | {
      state: 'paid'
      product: Product
      amountCents: number
      multibanco: boolean
      bumped: boolean
      files: ReturnType<typeof deliveryFiles>
    }
  | { state: 'pending'; product: Product }
  | { state: 'denied' }

/** Estado de uma compra para a página de obrigado e o download. */
export async function storeAccess(sessionId: string): Promise<StoreAccess> {
  const session = await stripe().checkout.sessions.retrieve(sessionId, {
    expand: ['payment_intent.latest_charge'],
  })
  const product = getProduct(session.metadata?.produto)
  if (!isStoreSession(session) || !product) return { state: 'denied' }
  if (session.payment_status !== 'paid') return { state: 'pending', product }
  const pi = session.payment_intent as Stripe.PaymentIntent | null
  const charge = pi?.latest_charge as Stripe.Charge | null | undefined
  if (charge && typeof charge === 'object' && (charge.refunded || charge.amount_refunded > 0)) {
    return { state: 'denied' }
  }
  const bumped = await boughtBump(session.id, product)
  return {
    state: 'paid',
    bumped,
    files: deliveryFiles(product, bumped),
    product,
    amountCents: session.amount_total ?? product.priceCents,
    multibanco: charge?.payment_method_details?.type === 'multibanco',
  }
}
