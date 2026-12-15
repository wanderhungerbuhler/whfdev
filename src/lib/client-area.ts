import 'server-only'

import { asc, desc, eq } from 'drizzle-orm'

import {
  type ClientPlan,
  LIMITS,
  lisbonMonth,
  monthlyAllowance,
} from '@/lib/client-area-shared'
import { db } from '@/lib/db/client'
import {
  type Client,
  clientFiles,
  type ClientRequest,
  clientRequests,
  clients,
} from '@/lib/db/schema'
import { FROM_EMAIL, REPLY_TO, resend } from '@/lib/email/resend'
import { SITE_URL } from '@/lib/payments'

export function clientAreaUrl(token: string): string {
  return `${SITE_URL}/cliente/${token}`
}

/** Prefixo dos ficheiros de um cliente dentro do bucket privado. */
export function clientStoragePrefix(clientId: string): string {
  return `clients/${clientId}`
}

export async function findClientByToken(token: string): Promise<Client | null> {
  // Tokens são 36 hex; qualquer outra coisa nem chega à base de dados.
  if (!/^[0-9a-f]{36}$/.test(token)) return null
  const [row] = await db
    .select()
    .from(clients)
    .where(eq(clients.publicToken, token))
    .limit(1)
  return row ?? null
}

export async function listClientFiles(clientId: string) {
  return db
    .select({
      id: clientFiles.id,
      kind: clientFiles.kind,
      filename: clientFiles.filename,
      mimeType: clientFiles.mimeType,
      sizeBytes: clientFiles.sizeBytes,
      createdAt: clientFiles.createdAt,
    })
    .from(clientFiles)
    .where(eq(clientFiles.clientId, clientId))
    .orderBy(asc(clientFiles.createdAt))
}

export async function listClientRequests(clientId: string) {
  return db
    .select()
    .from(clientRequests)
    .where(eq(clientRequests.clientId, clientId))
    .orderBy(desc(clientRequests.createdAt))
}

export type RequestQuota = {
  /** pre = ajustes antes de publicar · monthly = alterações do mês */
  phase: 'pre' | 'monthly'
  used: number
  included: number
}

/** Quantos pedidos o cliente já usou na fase em que está. */
export function requestQuota(
  client: Pick<Client, 'plan' | 'stage'>,
  requests: Pick<ClientRequest, 'phase' | 'createdAt'>[],
  now = new Date(),
): RequestQuota {
  if (client.stage !== 'online') {
    return {
      phase: 'pre',
      used: requests.filter((r) => r.phase === 'pre').length,
      included: LIMITS.preLaunchRounds,
    }
  }
  const month = lisbonMonth(now)
  return {
    phase: 'monthly',
    used: requests.filter(
      (r) => r.phase === 'monthly' && lisbonMonth(r.createdAt) === month,
    ).length,
    included: monthlyAllowance(client.plan as ClientPlan),
  }
}

/**
 * Aviso interno (para a WHFDEV) quando o cliente envia algo. Não leva dados
 * pessoais: só o nome do negócio e a ligação ao painel.
 */
export async function notifyClientEvent(
  client: Pick<Client, 'id' | 'businessName' | 'slug'>,
  what: string,
) {
  if (!resend) return
  const to = process.env.CONTACT_TO_EMAIL ?? 'talkto@whfdev.com'
  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to,
      replyTo: REPLY_TO,
      subject: `Área do cliente · ${client.businessName} · ${what}`,
      text: [
        `Cliente: ${client.businessName} (${client.slug})`,
        `Novidade: ${what}`,
        '',
        `Painel: ${SITE_URL}/admin/clients/${client.id}`,
      ].join('\n'),
    })
  } catch (err) {
    console.error('[client-area] notify failed', err)
  }
}
