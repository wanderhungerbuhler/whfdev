import 'server-only'

import { deliveryFiles, hasGuarantee, type Product, productImage, STORE_PROJECT } from '@/lib/loja/products'
import { stripe } from '@/lib/stripe'

const submitNotice = (p: Product) => {
  const onlyPdf = deliveryFiles(p, true).every((f) => f.file.endsWith('.pdf'))
  if (p.lang === 'es') {
    const waiver = `Al pagar, pides el acceso inmediato ${onlyPdf ? 'al PDF' : 'a los archivos'} y renuncias a los 14 días de desistimiento.${p.currency ? '' : ' IVA incluido.'}`
    return hasGuarantee(p)
      ? `Garantía de 15 días: responde al email de la compra y te devolvemos el dinero. ${waiver}`
      : waiver
  }
  if (p.lang === 'br') {
    const what = onlyPdf ? 'ao PDF' : 'aos arquivos'
    // No Brasil o direito de arrependimento (CDC, art. 49) não se renuncia: só avisa da entrega.
    const waiver =
      p.currency === 'brl'
        ? `O acesso ${what} é liberado logo depois do pagamento.`
        : `Ao pagar, você pede o acesso imediato ${what} e abre mão do prazo de 14 dias para desistência.${p.currency ? '' : ' IVA incluído.'}`
    return hasGuarantee(p)
      ? `Garantia de 15 dias: responda ao e-mail da compra e devolvemos o seu dinheiro. ${waiver}`
      : waiver
  }
  const what = onlyPdf ? 'ao PDF' : 'aos ficheiros'
  const waiver = `Ao pagar, pede o acesso imediato ${what} e renuncia aos 14 dias de livre resolução.${p.currency === 'usd' ? '' : ' IVA incluído.'}`
  return hasGuarantee(p)
    ? `Garantia de 15 dias: responda ao e-mail da compra e devolvemos o valor. ${waiver}`
    : waiver
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.whfdev.com').replace(/\/$/, '')
}

/** utm_* e fbclid da query, para a metadata (Session e PaymentIntent). */
export function trackingParams(q: URLSearchParams): Record<string, string> {
  const out: Record<string, string> = {}
  q.forEach((v, k) => {
    if (Object.keys(out).length < 20 && /^(utm_[a-z_]{1,30}|fbclid)$/.test(k)) out[k] = v.slice(0, 500)
  })
  return out
}

/** E-mail vindo da página de venda (?prefilled_email=). Um valor inválido é ignorado. */
export function prefilledEmail(q: URLSearchParams): string | undefined {
  const v = q.get('prefilled_email')?.trim()
  return v && v.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? v : undefined
}

export function createStoreSession(
  product: Product,
  tracking: Record<string, string>,
  email?: string,
  cancelUrl: string = product.salesUrl,
) {
  const image = productImage(product)
  const metadata = { ...tracking, project: STORE_PROJECT, produto: product.slug }
  return stripe().checkout.sessions.create({
    mode: 'payment',
    ...(product.currency === 'usd' ? { allowed_payment_method_types: ['card' as const] } : {}),
    // Sem payment_method_types: usa os métodos ligados na conta (cartão, MB WAY, Multibanco, carteiras).
    line_items: [
      {
        price_data: {
          currency: product.currency ?? 'eur',
          unit_amount: product.priceCents,
          product_data: {
            name: product.name,
            images: [image],
            ...(product.description ? { description: product.description } : {}),
          },
        },
        quantity: 1,
      },
    ],
    ...(product.bump ? { optional_items: [{ price: product.bump.priceId, quantity: 1 }] } : {}),
    adaptive_pricing: { enabled: false },
    // O caminho mais curto: só e-mail e pagamento (sem telefone, campos extra, caixas ou cupão).
    locale: product.lang === 'br' ? 'pt-BR' : (product.lang ?? 'pt'),
    submit_type: 'pay',
    billing_address_collection: 'auto',
    customer_email: email,
    customer_creation: 'always',
    // Cada produto com a sua cara, em vez da marca da conta. O Stripe não aceita `logo` e `icon` juntos.
    branding_settings: {
      display_name: product.shortName ?? product.name,
      icon: { type: 'url', url: image },
      background_color: product.background,
      button_color: product.button,
    },
    custom_text: { submit: { message: submitNotice(product) } },
    metadata,
    payment_intent_data: {
      description: product.name,
      metadata,
      ...(product.statementSuffix ? { statement_descriptor_suffix: product.statementSuffix } : {}),
    },
    success_url: `${siteUrl()}/loja/${product.slug}/obrigado?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: cancelUrl,
  })
}
