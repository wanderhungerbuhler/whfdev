import 'server-only'

export const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const button = (href: string, label: string) =>
  `<p style="margin:12px 0;text-align:center"><a href="${escapeHtml(href)}" style="display:inline-block;background:#FF4D6D;color:#fff;text-decoration:none;font-weight:700;padding:13px 26px;border-radius:999px">${escapeHtml(label)}</a></p>`

/** Endereço e código da aplicação incluída (página de obrigado e e-mail). */
export const appBlock = (app: { url: string; code: string }, lang?: 'es' | 'br') => {
  const t =
    lang === 'es'
      ? ['Tu aplicación', 'Abrir la aplicación', 'Código de acceso']
      : lang === 'br'
        ? ['Seu aplicativo', 'Abrir o aplicativo', 'Código de acesso']
        : ['A sua aplicação', 'Abrir a aplicação', 'Código de acesso']
  return `<div style="margin:20px 0;padding:16px;border:1px solid #e4e4ea;border-radius:12px;text-align:center"><p style="margin:0">${t[0]}</p>${button(app.url, t[1])}<p style="margin:0;font-size:13px;word-break:break-all">${escapeHtml(app.url)}</p><p style="margin:12px 0 0">${t[2]}: <strong style="font-family:ui-monospace,Menlo,monospace;font-size:18px">${escapeHtml(app.code)}</strong></p></div>`
}

/** Moldura clara com a logo, usada na página de obrigado e no e-mail. */
export function shell(logoUrl: string, body: string): string {
  return `<div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e4e4ea;border-radius:12px;padding:28px;line-height:24px;font-size:15px"><p style="margin:0 0 20px"><img src="${logoUrl}" alt="" width="40" height="40" style="vertical-align:middle;margin-right:10px"><span style="font-family:ui-monospace,Menlo,monospace;font-weight:300;font-size:12px;letter-spacing:2px">TECH CONSULTING</span></p>${body}</div>`
}

export const BODY_STYLE =
  'margin:0;padding:32px 16px;background:#f4f4f6;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1f1f24'
