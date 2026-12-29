import 'server-only'

import { siteUrl } from '@/lib/loja/checkout'
import { BODY_STYLE, button, escapeHtml, shell } from '@/lib/loja/html'

export function storeDeliveryEmail(opts: {
  productName: string
  files: { label: string; url: string }[]
  pageUrl: string
  guarantee: boolean
}) {
  const help = opts.guarantee
    ? 'Garantia de 15 dias: responda a este e-mail e devolvemos o valor. Se tiver alguma dúvida, responda também.'
    : 'Se tiver alguma dúvida, responda a este e-mail.'
  const subject = `O seu download: ${opts.productName}`
  const text = [
    'Olá,',
    '',
    `Obrigado pela sua compra! Aqui está o seu "${opts.productName}".`,
    '',
    ...opts.files.map((f) => `${f.label}: ${f.url}`),
    '',
    'Os links são válidos por, pelo menos, 30 dias. Guarde os ficheiros no seu telemóvel ou computador.',
    `Se precisar de novos links: ${opts.pageUrl}`,
    '',
    help,
  ].join('\n')
  const body = `<p>Olá,</p><p>Obrigado pela sua compra! Aqui está o seu <strong>${escapeHtml(opts.productName)}</strong>.</p>${opts.files
    .map((f) => button(f.url, `Descarregar: ${f.label}`))
    .join('')}<p style="font-size:13px;color:#5f5f6b">Os links são válidos por, pelo menos, 30 dias. Guarde os ficheiros no seu telemóvel ou computador. Se precisar de novos links, <a href="${escapeHtml(opts.pageUrl)}" style="color:#1f1f24">abra esta página</a>.</p><p>${help}</p>`
  const html = `<!doctype html><html lang="pt-PT"><body style="${BODY_STYLE}">${shell(`${siteUrl()}/whfdev.png`, body)}</body></html>`
  return { subject, html, text }
}
