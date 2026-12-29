import { type NextRequest, NextResponse } from 'next/server'

import { storeAccess } from '@/lib/loja/delivery'
import { createStoreToken, storeDownloadUrl } from '@/lib/loja/download'
import { BODY_STYLE, button, escapeHtml, shell } from '@/lib/loja/html'
import { formatEur, getProduct, type Product } from '@/lib/loja/products'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const COOKIE = 'loja_compra'

const baseHeaders = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Referrer-Policy': 'no-referrer',
}

const page = (body: string, script = '') =>
  `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Obrigado</title></head><body style="${BODY_STYLE}">${shell('/whfdev.png', body)}${script}</body></html>`

const BANNER = `<div id="consent" hidden style="max-width:560px;margin:16px auto 0;background:#fff;border:1px solid #e4e4ea;border-radius:12px;padding:16px 20px;font-size:13px;line-height:20px">Podemos usar cookies de medição e publicidade (Meta e Google) para saber que anúncios funcionam? <a href="/pt-PT/legal/cookies" style="color:#1f1f24">Política de Cookies</a><p style="margin:12px 0 0"><button id="no" style="padding:8px 18px;border-radius:999px;border:1px solid #ccc;background:#fff;margin-right:8px">Recusar</button><button id="yes" style="padding:8px 18px;border-radius:999px;border:0;background:#1f1f24;color:#fff">Aceitar</button></p></div>`

/** Oferta pós-compra: abre um novo checkout já com o e-mail desta compra. */
function offerBlock(product: Product, token: string): string {
  const offer = product.offer
  const extra = getProduct(offer?.slug)
  if (!offer || !extra) return ''
  const href = `/loja/${extra.slug}/comprar?compra=${encodeURIComponent(token)}`
  return `<div style="margin-top:28px;padding-top:24px;border-top:1px solid #e4e4ea;text-align:center"><h2 style="font-size:18px;margin:0 0 12px">${escapeHtml(offer.title)}</h2><img src="/loja/${extra.slug}.jpg" alt="${escapeHtml(extra.name)}" width="280" height="280" style="max-width:100%;height:auto;border-radius:12px"><p>${escapeHtml(offer.text)}</p><p style="font-weight:700">${formatEur(extra.priceCents)} · IVA incluído</p>${button(href, offer.cta)}<p style="font-size:13px;color:#5f5f6b">É uma compra à parte e opcional.</p></div>`
}

/**
 * Meta Pixel "Purchase": só com pagamento confirmado, só com consentimento
 * (mesmo cookie `whfdev-consent` do site) e uma vez por compra. O session_id sai
 * do endereço antes de o pixel carregar, para não ser enviado à Meta.
 */
function pixelScript(o: { pixelId: string; sessionId: string; value: number; track: boolean }): string {
  return `<script>(function(){
history.replaceState(null,'',location.pathname);
if(!${o.track})return;
var key='loja-purchase-${o.sessionId}';
function seen(){try{return localStorage.getItem(key)}catch(e){return null}}
if(seen())return;
function fire(){if(seen())return;try{localStorage.setItem(key,'1')}catch(e){}
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('set','autoConfig',false,'${o.pixelId}');fbq('init','${o.pixelId}');
fbq('track','Purchase',{value:${o.value},currency:'EUR'},{eventID:'${o.sessionId}'});}
var m=document.cookie.match(/(?:^|; )whfdev-consent=(granted|denied)(?:;|$)/);
if(m){if(m[1]==='granted')fire();return;}
var box=document.getElementById('consent');box.hidden=false;
function choose(c){document.cookie='whfdev-consent='+c+'; Path=/; Max-Age=15552000; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');box.hidden=true;if(c==='granted')fire();}
document.getElementById('yes').onclick=function(){choose('granted')};
document.getElementById('no').onclick=function(){choose('denied')};
})()</script>`
}

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  const q = req.nextUrl.searchParams
  const fromQuery = q.get('session_id')
  const sessionId = fromQuery ?? req.cookies.get(COOKIE)?.value ?? ''
  const invalid = () =>
    new NextResponse(page('<p>Link inválido. Use o link do e-mail da sua compra.</p>'), { status: 400, headers: baseHeaders })
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) return invalid()

  const access = await storeAccess(sessionId).catch((err) => {
    console.error('[loja] obrigado', err)
    return null
  })
  if (!access) {
    return new NextResponse(page('<p>Não conseguimos confirmar a compra neste momento. Atualize a página dentro de instantes.</p>'), { status: 503, headers: baseHeaders })
  }
  if (access.state === 'denied' || access.product.slug !== params.slug) return invalid()

  if (access.state === 'pending') {
    return new NextResponse(
      page('<h1 style="font-size:20px">Obrigado!</h1><p>O pagamento ainda não está confirmado. O seu download chega por e-mail assim que o pagamento for feito (no Multibanco, depois de pagar a referência).</p>'),
      { status: 200, headers: baseHeaders },
    )
  }

  const { product } = access
  const token = createStoreToken(sessionId)
  const body = `<h1 style="font-size:20px">Obrigado pela compra!</h1><p>O seu <strong>${escapeHtml(product.name)}</strong> está pronto. Também enviamos os links para o seu e-mail.</p>${product.files
    .map((f, i) => button(storeDownloadUrl(token, i), `Descarregar: ${f.label}`))
    .join('')}<p style="font-size:13px;color:#5f5f6b">Guarde os ficheiros no seu telemóvel ou computador.</p>${offerBlock(product, token)}`
  // Vindo do e-mail só conta para quem pagou por Multibanco (nunca viu a página já paga).
  const track = q.get('origem') !== 'email' || access.multibanco
  const script =
    BANNER +
    pixelScript({ pixelId: product.pixelId, sessionId, value: access.amountCents / 100, track })
  const res = new NextResponse(page(body, script), { status: 200, headers: baseHeaders })
  if (fromQuery) {
    res.cookies.set(COOKIE, sessionId, {
      httpOnly: true,
      secure: req.nextUrl.protocol === 'https:',
      sameSite: 'lax',
      path: `/loja/${product.slug}/obrigado`,
      maxAge: 30 * 24 * 3600,
    })
  }
  return res
}
