import { NextResponse } from 'next/server'

import {
  findClientByToken,
  listClientRequests,
  notifyClientEvent,
  requestQuota,
} from '@/lib/client-area'
import { LIMITS } from '@/lib/client-area-shared'
import { db } from '@/lib/db/client'
import { clientRequests } from '@/lib/db/schema'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: { token: string } }

/**
 * Novo pedido de alteração. Antes de o site estar online conta como ronda de
 * ajustes; depois, como alteração do mês. Body: { message: string }
 */
export async function POST(req: Request, { params }: Ctx) {
  const client = await findClientByToken(params.token)
  if (!client) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  if (client.stage === 'encerrado') {
    return NextResponse.json({ error: 'closed' }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}) as Record<string, unknown>)
  const message = String(body.message ?? '')
    .trim()
    .slice(0, LIMITS.maxRequestChars)
  if (message.length < 5) {
    return NextResponse.json({ error: 'empty' }, { status: 400 })
  }

  const existing = await listClientRequests(client.id)
  const open = existing.filter((r) => r.status === 'new' || r.status === 'doing')
  if (open.length >= LIMITS.maxOpenRequests) {
    return NextResponse.json({ error: 'too_many' }, { status: 429 })
  }

  const quota = requestQuota(client, existing)
  const [inserted] = await db
    .insert(clientRequests)
    .values({ clientId: client.id, phase: quota.phase, message })
    .returning()

  await notifyClientEvent(client, 'novo pedido de alteração')

  return NextResponse.json(
    {
      request: {
        id: inserted.id,
        phase: inserted.phase,
        message: inserted.message,
        status: inserted.status,
        createdAt: inserted.createdAt.toISOString(),
      },
    },
    { status: 201 },
  )
}
