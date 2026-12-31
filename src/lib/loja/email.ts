import 'server-only'

import { siteUrl } from '@/lib/loja/checkout'
import { appBlock, BODY_STYLE, button, escapeHtml, shell } from '@/lib/loja/html'
import type { Brand, Lang } from '@/lib/loja/products'

type DeliveryEmail = {
  productName: string
  files: { label: string; url: string }[]
  pageUrl: string
  guarantee: boolean
  lang?: Lang
  brand?: Brand
  /** Aplicação incluída (endereço e código de acesso). */
  app?: { url: string; code: string } | null
}

type Message = { subject: string; html: string; text: string }

export function storeDeliveryEmail(opts: DeliveryEmail): Message {
  if (opts.lang === 'es') return storeDeliveryEmailEs(opts)
  if (opts.lang === 'br') return storeDeliveryEmailBr(opts)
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
    ...(opts.app ? [`Aplicação: ${opts.app.url}`, `Código de acesso: ${opts.app.code}`, ''] : []),
    'Os links são válidos por, pelo menos, 30 dias. Guarde os ficheiros no seu telemóvel ou computador.',
    `Se precisar de novos links: ${opts.pageUrl}`,
    '',
    help,
  ].join('\n')
  const body = `<p>Olá,</p><p>Obrigado pela sua compra! Aqui está o seu <strong>${escapeHtml(opts.productName)}</strong>.</p>${opts.files
    .map((f) => button(f.url, `Descarregar: ${f.label}`))
    .join('')}${opts.app ? appBlock(opts.app) : ''}<p style="font-size:13px;color:#5f5f6b">Os links são válidos por, pelo menos, 30 dias. Guarde os ficheiros no seu telemóvel ou computador. Se precisar de novos links, <a href="${escapeHtml(opts.pageUrl)}" style="color:#1f1f24">abra esta página</a>.</p><p>${help}</p>`
  const html = `<!doctype html><html lang="pt-PT"><body style="${BODY_STYLE}">${shell(`${siteUrl()}/whfdev.png`, body)}</body></html>`
  return { subject, html, text }
}

function storeDeliveryEmailEs(opts: DeliveryEmail): Message {
  const help = opts.guarantee
    ? 'Garantía de 15 días: responde a este email y te devolvemos el dinero. Si tienes alguna duda, responde también.'
    : 'Si tienes alguna duda, responde a este email.'
  const subject = `Tu descarga: ${opts.productName}`
  const text = [
    'Hola:',
    '',
    `¡Gracias por tu compra! Aquí tienes "${opts.productName}".`,
    '',
    ...opts.files.map((f) => `${f.label}: ${f.url}`),
    '',
    ...(opts.app ? [`Aplicación: ${opts.app.url}`, `Código de acceso: ${opts.app.code}`, ''] : []),
    'Los enlaces son válidos durante al menos 30 días. Guarda los archivos en tu móvil u ordenador.',
    `Si necesitas enlaces nuevos: ${opts.pageUrl}`,
    '',
    help,
  ].join('\n')
  const body = `<p>Hola:</p><p>¡Gracias por tu compra! Aquí tienes <strong>${escapeHtml(opts.productName)}</strong>.</p>${opts.files
    .map((f) => button(f.url, `Descargar: ${f.label}`))
    .join('')}${opts.app ? appBlock(opts.app, 'es') : ''}<p style="font-size:13px;color:#5f5f6b">Los enlaces son válidos durante al menos 30 días. Guarda los archivos en tu móvil u ordenador. Si necesitas enlaces nuevos, <a href="${escapeHtml(opts.pageUrl)}" style="color:#1f1f24">abre esta página</a>.</p><p>${help}</p>`
  const html = `<!doctype html><html lang="es-ES"><body style="${BODY_STYLE}">${shell(`${siteUrl()}/whfdev.png`, body)}</body></html>`
  return { subject, html, text }
}

function storeDeliveryEmailBr(opts: DeliveryEmail): Message {
  const help = opts.guarantee
    ? 'Garantia de 15 dias: responda a este e-mail e devolvemos o seu dinheiro. Se tiver alguma dúvida, responda também.'
    : 'Se tiver alguma dúvida, responda a este e-mail.'
  const subject = `Seu download: ${opts.productName}`
  const text = [
    'Olá,',
    '',
    `Obrigado pela compra! Aqui está o seu "${opts.productName}".`,
    '',
    ...opts.files.map((f) => `${f.label}: ${f.url}`),
    '',
    ...(opts.app ? [`Aplicativo: ${opts.app.url}`, `Código de acesso: ${opts.app.code}`, ''] : []),
    'Os links valem por pelo menos 30 dias. Salve o arquivo no celular ou no computador.',
    `Se precisar de novos links: ${opts.pageUrl}`,
    '',
    help,
  ].join('\n')
  const body = `<p>Olá,</p><p>Obrigado pela compra! Aqui está o seu <strong>${escapeHtml(opts.productName)}</strong>.</p>${opts.files
    .map((f) => button(f.url, `Baixar: ${f.label}`, opts.brand))
    .join('')}${opts.app ? appBlock(opts.app, 'br') : ''}<p style="font-size:13px;color:#5f5f6b">Os links valem por pelo menos 30 dias. Salve o arquivo no celular ou no computador. Se precisar de novos links, <a href="${escapeHtml(opts.pageUrl)}" style="color:#1f1f24">abra esta página</a>.</p><p>${help}</p>`
  const html = `<!doctype html><html lang="pt-BR"><body style="${BODY_STYLE}">${shell(`${siteUrl()}/whfdev.png`, body, opts.brand)}</body></html>`
  return { subject, html, text }
}
