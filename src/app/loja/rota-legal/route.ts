export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

// UE, EEE, Reino Unido, Suíça, Andorra, Mónaco, São Marino e Vaticano.
const EUROPE = new Set(
  'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH AD MC SM VA'.split(' '),
)

// América Latina de língua espanhola: edição em espanhol, em dólares.
const LATAM_ES = new Set('AR BO CL CO CR CU DO EC SV GT HN MX NI PA PY PE PR UY VE'.split(' '))

/** País desconhecido (sem cabeçalho ou XX) paga em euros. `?lang=es` força a edição em espanhol. */
function productFor(country: string | null, lang: string | null) {
  if (lang === 'es' || (country && LATAM_ES.has(country))) return 'rota-legal-es'
  if (country === 'BR') return 'rota-legal-br'
  if (!country || country === 'XX' || EUROPE.has(country)) return 'rota-legal'
  return 'rota-legal-us'
}

/** Link único do guia Rota Legal: reais no Brasil, euros na Europa, espanhol na América Latina, dólares no resto. */
export function GET(req: Request) {
  const url = new URL(req.url)
  const slug = productFor(req.headers.get('x-vercel-ip-country'), url.searchParams.get('lang'))
  // A query (utm_*, fbclid...) segue para o /comprar, que a leva até à sessão Stripe.
  return new Response(null, {
    status: 303,
    headers: {
      Location: `/loja/${slug}/comprar${url.search}`,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  })
}
