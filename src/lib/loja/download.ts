import 'server-only'

import { createHmac, timingSafeEqual } from 'node:crypto'

import { siteUrl } from '@/lib/loja/checkout'
import type { Lang } from '@/lib/loja/products'

/**
 * Links assinados (HMAC) dos PDFs da loja. Usa o mesmo segredo do ebook, com
 * prefixo "loja." para um token não servir no outro fluxo.
 */
export const DOWNLOAD_TTL_SECONDS = 30 * 24 * 3600

function sign(payload: string): string {
  const s = process.env.EBOOK_DOWNLOAD_SECRET
  if (!s || s.length < 32) throw new Error('EBOOK_DOWNLOAD_SECRET is not configured')
  return createHmac('sha256', s).update(`loja.${payload}`).digest('base64url')
}

export function createStoreToken(sessionId: string, exp = Math.floor(Date.now() / 1000) + DOWNLOAD_TTL_SECONDS): string {
  const payload = Buffer.from(`${sessionId}.${exp}`).toString('base64url')
  return `${payload}.${sign(payload)}`
}

export function verifyStoreToken(token: string | null, now = Date.now()): string | null {
  const [payload, sig] = (token ?? '').split('.')
  if (!payload || !sig) return null
  const expected = Buffer.from(sign(payload))
  const given = Buffer.from(sig)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null
  const [sessionId, exp] = Buffer.from(payload, 'base64url').toString().split('.')
  return sessionId && Number(exp) * 1000 > now ? sessionId : null
}

/** `lang` só escolhe a língua das mensagens de erro (ex.: link expirado). */
export const storeDownloadUrl = (token: string, index: number, lang?: Lang) =>
  `${siteUrl()}/api/loja/download?t=${encodeURIComponent(token)}&f=${index}${lang ? `&l=${lang}` : ''}`
