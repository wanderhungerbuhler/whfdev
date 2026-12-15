import { and, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'

import { requireAdmin } from '@/lib/admin-guard'
import { isUuid, REQUEST_STATUSES } from '@/lib/client-area-shared'
import { db } from '@/lib/db/client'
import { clientRequests } from '@/lib/db/schema'

export const runtime = 'nodejs'

type Ctx = { params: { id: string; reqId: string } }

/** Muda o estado de um pedido de alteração. Body: { status } */
export async function PATCH(req: Request, { params }: Ctx) {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response
  if (!isUuid(params.id) || !isUuid(params.reqId)) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }

  const body = await req.json().catch(() => ({}) as Record<string, unknown>)
  const status = String(body.status ?? '')
  if (!(REQUEST_STATUSES as readonly string[]).includes(status)) {
    return NextResponse.json({ error: 'Estado inválido' }, { status: 400 })
  }

  const [updated] = await db
    .update(clientRequests)
    .set({ status, doneAt: status === 'done' ? new Date() : null })
    .where(
      and(
        eq(clientRequests.id, params.reqId),
        eq(clientRequests.clientId, params.id),
      ),
    )
    .returning({ id: clientRequests.id })
  if (!updated) return NextResponse.json({ error: 'not found' }, { status: 404 })

  return NextResponse.json({ ok: true })
}
