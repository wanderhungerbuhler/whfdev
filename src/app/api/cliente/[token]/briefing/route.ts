import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'

import { findClientByToken, notifyClientEvent } from '@/lib/client-area'
import { briefingProblems, normalizeBriefing } from '@/lib/client-area-shared'
import { db } from '@/lib/db/client'
import { clients } from '@/lib/db/schema'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Ctx = { params: { token: string } }

/**
 * Guarda o briefing do cliente. Body: { briefing, submit?: boolean }.
 * `submit` marca o briefing como enviado (exige os campos mínimos).
 */
export async function PUT(req: Request, { params }: Ctx) {
  const client = await findClientByToken(params.token)
  if (!client) return NextResponse.json({ error: 'not_found' }, { status: 404 })
  if (client.stage === 'encerrado') {
    return NextResponse.json({ error: 'closed' }, { status: 403 })
  }

  const body = await req.json().catch(() => ({}) as Record<string, unknown>)
  const briefing = normalizeBriefing(body.briefing)
  const submit = body.submit === true

  if (submit) {
    const problems = briefingProblems(briefing)
    if (problems.length > 0) {
      return NextResponse.json(
        { error: 'incomplete', problems },
        { status: 422 },
      )
    }
  }

  const now = new Date()
  const firstSubmit = submit && !client.briefingSubmittedAt
  await db
    .update(clients)
    .set({
      briefing,
      updatedAt: now,
      ...(firstSubmit ? { briefingSubmittedAt: now } : {}),
    })
    .where(eq(clients.id, client.id))

  if (firstSubmit) await notifyClientEvent(client, 'briefing enviado')

  return NextResponse.json({
    ok: true,
    submittedAt: (firstSubmit
      ? now
      : client.briefingSubmittedAt
    )?.toISOString(),
  })
}
