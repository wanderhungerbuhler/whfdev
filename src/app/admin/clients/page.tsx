import { count, desc, sql } from 'drizzle-orm'
import Link from 'next/link'

import { ClientCreateForm } from '@/components/admin/ClientAdmin'
import { requireAdminPage } from '@/lib/admin-guard'
import { PLAN_LABEL, STAGE_LABEL } from '@/lib/client-area-shared'
import { db } from '@/lib/db/client'
import { clientFiles, clientRequests, clients } from '@/lib/db/schema'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Clientes · WHFDEV Admin' }

export default async function AdminClients() {
  await requireAdminPage()

  const [rows, fileCounts, requestCounts] = await Promise.all([
    db
      .select({
        id: clients.id,
        slug: clients.slug,
        businessName: clients.businessName,
        plan: clients.plan,
        stage: clients.stage,
        briefingSubmittedAt: clients.briefingSubmittedAt,
        domainSubmittedAt: clients.domainSubmittedAt,
        updatedAt: clients.updatedAt,
      })
      .from(clients)
      .orderBy(desc(clients.updatedAt))
      .limit(200),
    db
      .select({ clientId: clientFiles.clientId, n: count() })
      .from(clientFiles)
      .groupBy(clientFiles.clientId),
    db
      .select({
        clientId: clientRequests.clientId,
        open: sql<number>`count(*) filter (where ${clientRequests.status} = 'new')::int`,
      })
      .from(clientRequests)
      .groupBy(clientRequests.clientId),
  ])

  const files = new Map(fileCounts.map((r) => [r.clientId, r.n]))
  const open = new Map(requestCounts.map((r) => [r.clientId, r.open]))

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="mb-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">
          Painel · Clientes Express
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-ink">
          {rows.length === 0
            ? 'Nenhum cliente ainda'
            : `${rows.length} cliente${rows.length === 1 ? '' : 's'}`}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-soft">
          Cada cliente tem um link privado onde preenche o briefing, envia
          logo e fotos, escolhe o domínio e pede alterações.
        </p>
      </div>

      <ClientCreateForm />

      {rows.length > 0 && (
        <ul className="divide-y divide-rule-soft overflow-hidden rounded-2xl border border-rule-soft bg-canvas-elev">
          {rows.map((c) => {
            const nFiles = files.get(c.id) ?? 0
            const nOpen = open.get(c.id) ?? 0
            return (
              <li key={c.id}>
                <Link
                  href={`/admin/clients/${c.id}`}
                  className="flex flex-col gap-3 px-6 py-5 transition hover:bg-canvas-card sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="mb-1 flex flex-wrap items-center gap-3">
                      <span className="truncate text-[15px] font-medium text-ink">
                        {c.businessName}
                      </span>
                      <Tag>{PLAN_LABEL[c.plan] ?? c.plan}</Tag>
                      <Tag accent={c.stage === 'online'}>
                        {STAGE_LABEL[c.stage] ?? c.stage}
                      </Tag>
                    </div>
                    <p className="truncate font-mono text-[12px] text-ink-muted">
                      {c.slug}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Check ok={!!c.briefingSubmittedAt}>Briefing</Check>
                    <Check ok={nFiles > 0}>
                      {nFiles} arquivo{nFiles === 1 ? '' : 's'}
                    </Check>
                    <Check ok={!!c.domainSubmittedAt}>Domínio</Check>
                    {nOpen > 0 && (
                      <span className="rounded-full border border-coral/40 bg-coral/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-coral">
                        {nOpen} pedido{nOpen === 1 ? '' : 's'} novo
                        {nOpen === 1 ? '' : 's'}
                      </span>
                    )}
                    <span className="ml-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft">
                      {c.updatedAt.toISOString().slice(0, 10)}
                    </span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function Tag({
  children,
  accent,
}: {
  children: React.ReactNode
  accent?: boolean
}) {
  return (
    <span
      className={`rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] ${
        accent
          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
          : 'border-rule bg-canvas text-ink-soft'
      }`}
    >
      {children}
    </span>
  )
}

function Check({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <span
      className={`rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] ${
        ok
          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
          : 'border-rule text-ink-dim'
      }`}
    >
      {ok ? '✓ ' : '· '}
      {children}
    </span>
  )
}
