export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Link único do guia Rota Legal: Brasil paga em reais, o resto (ou país desconhecido) em euros. */
export function GET(req: Request) {
  const slug = req.headers.get('x-vercel-ip-country') === 'BR' ? 'rota-legal-br' : 'rota-legal'
  // A query (utm_*, fbclid...) segue para o /comprar, que a leva até à sessão Stripe.
  return new Response(null, {
    status: 303,
    headers: {
      Location: `/loja/${slug}/comprar${new URL(req.url).search}`,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  })
}
