import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'

import { requireAdmin } from '@/lib/admin-guard'
import { clientAreaUrl } from '@/lib/client-area'
import { type ClientPlan, PLANS, slugify } from '@/lib/client-area-shared'
import { db } from '@/lib/db/client'
import { clients } from '@/lib/db/schema'

export const runtime = 'nodejs'

/**
 * Cria um cliente e o link privado da área do cliente.
 * Body: { businessName, slug?, plan?, contactName?, contactEmail? }
 */
export async function POST(req: Request) {
  const guard = await requireAdmin()
  if (!guard.ok) return guard.response

  const body = await req.json().catch(() => ({}) as Record<string, unknown>)
  const businessName = String(body.businessName ?? '')
    .trim()
    .slice(0, 120)
  if (!businessName) {
    return NextResponse.json(
      { error: 'Nome do negócio é obrigatório' },
      { status: 400 },
    )
  }
  const slug = slugify(String(body.slug ?? '') || businessName)
  if (!slug) {
    return NextResponse.json({ error: 'Slug inválido' }, { status: 400 })
  }
  const plan = (PLANS as readonly string[]).includes(String(body.plan))
    ? (body.plan as ClientPlan)
    : 'essencial'

  const [dup] = await db
    .select({ id: clients.id })
    .from(clients)
    .where(eq(clients.slug, slug))
    .limit(1)
  if (dup) {
    return NextResponse.json(
      { error: `Já existe um cliente com o slug "${slug}"`, id: dup.id },
      { status: 409 },
    )
  }

  const [inserted] = await db
    .insert(clients)
    .values({
      slug,
      businessName,
      plan,
      contactName: String(body.contactName ?? '').trim() || null,
      contactEmail: String(body.contactEmail ?? '').trim() || null,
      createdBy: guard.session.user.id,
    })
    .returning({ id: clients.id, publicToken: clients.publicToken })

  return NextResponse.json(
    { id: inserted.id, url: clientAreaUrl(inserted.publicToken) },
    { status: 201 },
  )
}
