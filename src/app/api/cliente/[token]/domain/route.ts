import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'

import { findClientByToken, notifyClientEvent } from '@/lib/client-area'
import { domainProblems, normalizeDomain } from '@/lib/client-area-shared'
import { db } from '@/lib/db/client'
import { clients } from '@/lib/db/schema'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: { token: string } }

/**
 * Guarda a escolha do domínio e os dados do titular.
 * Body: { domain, submit?: boolean }.
 */
export async function PUT(req: Request, { params }: Ctx) {
  const client = await findClientByToken(params.token)
  if (!client) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  if (client.stage === 'encerrado') {
    return NextResponse.json({ error: 'closed' }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}) as Record<string, unknown>)
  const domain = normalizeDomain(body.domain)
  const submit = body.submit === true

  if (submit) {
    const problems = domainProblems(domain, client.plan)
    if (problems.length > 0) {
      return NextResponse.json(
        { error: 'incomplete', problems },
        { status: 422 },
      )
    }
  }

  const now = new Date()
  const firstSubmit = submit && !client.domainSubmittedAt
  await db
    .update(clients)
    .set({
      domain,
      updatedAt: now,
      ...(firstSubmit ? { domainSubmittedAt: now } : {}),
    })
    .where(eq(clients.id, client.id))

  if (firstSubmit) await notifyClientEvent(client, 'domínio escolhido')

  return NextResponse.json({
    ok: true,
    submittedAt: (firstSubmit ? now : client.domainSubmittedAt)?.toISOString(),
  })
}
