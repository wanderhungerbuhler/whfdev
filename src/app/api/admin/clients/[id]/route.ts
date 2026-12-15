import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'

import { requireAdmin } from '@/lib/admin-guard'
import { isUuid, PLANS, STAGES } from '@/lib/client-area-shared'
import { db } from '@/lib/db/client'
import { clientFiles, clients } from '@/lib/db/schema'
import { removeObject } from '@/lib/supabase/storage'

export const runtime = 'nodejs'

type Ctx = { params: { id: string } }

/** Atualiza plano, fase, contacto ou notas internas de um cliente. */
export async function PATCH(req: Request, { params }: Ctx) {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response
  if (!isUuid(params.id)) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }

  const body = await req.json().catch(() => ({}) as Record<string, unknown>)
  const patch: Partial<typeof clients.$inferInsert> = {}

  if (typeof body.plan === 'string') {
    if (!(PLANS as readonly string[]).includes(body.plan)) {
      return NextResponse.json({ error: 'Plano inválido' }, { status: 400 })
    }
    patch.plan = body.plan
  }
  if (typeof body.stage === 'string') {
    if (!(STAGES as readonly string[]).includes(body.stage)) {
      return NextResponse.json({ error: 'Fase inválida' }, { status: 400 })
    }
    patch.stage = body.stage
  }
  if (typeof body.businessName === 'string' && body.businessName.trim()) {
    patch.businessName = body.businessName.trim().slice(0, 120)
  }
  if (typeof body.contactName === 'string') {
    patch.contactName = body.contactName.trim().slice(0, 120) || null
  }
  if (typeof body.contactEmail === 'string') {
    patch.contactEmail = body.contactEmail.trim().slice(0, 160) || null
  }
  if (typeof body.notes === 'string') {
    patch.notes = body.notes.trim().slice(0, 4000) || null
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: 'Nada para atualizar' }, { status: 400 })
  }

  const [updated] = await db
    .update(clients)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(clients.id, params.id))
    .returning({ id: clients.id })
  if (!updated) return NextResponse.json({ error: 'not found' }, { status: 404 })

  return NextResponse.json({ ok: true })
}

/**
 * Apaga o cliente, os pedidos e os ficheiros (base de dados e armazenamento).
 * Serve para clientes de teste e para pedidos de apagamento de dados.
 */
export async function DELETE(_req: Request, { params }: Ctx) {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response
  if (!isUuid(params.id)) {
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  }

  const files = await db
    .select({ storagePath: clientFiles.storagePath })
    .from(clientFiles)
    .where(eq(clientFiles.clientId, params.id))
  for (const f of files) {
    await removeObject(f.storagePath).catch((err) =>
      console.error('[client-area] remove object failed', err),
    )
  }

  const [deleted] = await db
    .delete(clients)
    .where(eq(clients.id, params.id))
    .returning({ id: clients.id })
  if (!deleted) return NextResponse.json({ error: 'not found' }, { status: 404 })

  return NextResponse.json({ ok: true, filesRemoved: files.length })
}
