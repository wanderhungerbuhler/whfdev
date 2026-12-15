import { eq } from 'drizzle-orm'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import {
  ClientControls,
  RequestStatusSelect,
} from '@/components/admin/ClientAdmin'
import { requireAdminPage } from '@/lib/admin-guard'
import {
  clientAreaUrl,
  listClientFiles,
  listClientRequests,
  requestQuota,
} from '@/lib/client-area'
import {
  formatBytes,
  isImageFile,
  isUuid,
  normalizeBriefing,
  normalizeDomain,
  PLAN_LABEL,
  STAGE_LABEL,
} from '@/lib/client-area-shared'
import { db } from '@/lib/db/client'
import { clients } from '@/lib/db/schema'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Cliente · WHFDEV Admin' }

const KIND_LABEL: Record<string, string> = {
  logo: 'Logo',
  photo: 'Fotos',
  other: 'Outros documentos',
}

function fmt(d: Date | null): string {
  if (!d) return '—'
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'Europe/Lisbon',
  }).format(d)
}

export default async function AdminClientPage({
  params,
}: {
  params: { id: string }
}) {
  await requireAdminPage()
  if (!isUuid(params.id)) notFound()

  const [client] = await db
    .select()
    .from(clients)
    .where(eq(clients.id, params.id))
    .limit(1)
  if (!client) notFound()

  const [files, requests] = await Promise.all([
    listClientFiles(client.id),
    listClientRequests(client.id),
  ])
  const briefing = client.briefing ? normalizeBriefing(client.briefing) : null
  const domain = client.domain ? normalizeDomain(client.domain) : null
  const quota = requestQuota(client, requests)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
          <Link href="/admin/clients" className="hover:text-ink">
            ← Clientes
          </Link>{' '}
          · {client.slug}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-ink">
          {client.businessName}
        </h1>
        <p className="mt-1 font-mono text-sm text-ink-muted">
          {PLAN_LABEL[client.plan] ?? client.plan} ·{' '}
          {STAGE_LABEL[client.stage] ?? client.stage}
          {client.contactName ? ` · ${client.contactName}` : ''}
          {client.contactEmail ? ` · ${client.contactEmail}` : ''}
        </p>
      </div>

      <ClientControls
        clientId={client.id}
        businessName={client.businessName}
        url={clientAreaUrl(client.publicToken)}
        plan={client.plan}
        stage={client.stage}
        notes={client.notes}
      />

      {/* Briefing */}
      <Panel
        title="Briefing"
        meta={
          client.briefingSubmittedAt
            ? `Enviado em ${fmt(client.briefingSubmittedAt)}`
            : briefing
              ? 'Rascunho guardado, ainda não enviado'
              : 'Ainda não preenchido'
        }
        done={!!client.briefingSubmittedAt}
      >
        {briefing ? (
          <div className="flex flex-col gap-5">
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <Row label="Nome do negócio" value={briefing.businessName} />
              <Row label="O que faz" value={briefing.activity} />
              <Row label="Telefone" value={briefing.phone} />
              <Row label="WhatsApp" value={briefing.whatsapp} />
              <Row label="E-mail de contato" value={briefing.email} />
              <Row
                label="Morada"
                value={[
                  briefing.address,
                  [briefing.postalCode, briefing.city]
                    .filter(Boolean)
                    .join(' '),
                ]
                  .filter(Boolean)
                  .join(', ')}
              />
              <Row label="Instagram" value={briefing.instagram} />
              <Row label="Facebook" value={briefing.facebook} />
            </dl>
            <Row label="Sobre o negócio" value={briefing.about} long />
            <Row label="Horário" value={briefing.hours} long />
            <div>
              <Label>Serviços e preços</Label>
              {briefing.services.length > 0 ? (
                <table className="mt-1 w-full text-left text-sm">
                  <tbody className="divide-y divide-rule-soft">
                    {briefing.services.map((s, i) => (
                      <tr key={i}>
                        <td className="py-2 pr-4 text-ink">{s.name || '—'}</td>
                        <td className="whitespace-nowrap py-2 pr-4 font-mono text-ink-soft">
                          {s.price || '—'}
                        </td>
                        <td className="py-2 text-ink-muted">{s.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-sm text-ink-dim">—</p>
              )}
            </div>
            <Row label="Outras ligações" value={briefing.otherLinks} long />
            <Row label="Observações" value={briefing.notes} long />
          </div>
        ) : (
          <Empty>O cliente ainda não abriu ou não guardou o briefing.</Empty>
        )}
      </Panel>

      {/* Arquivos */}
      <Panel
        title="Logo, fotos e documentos"
        meta={`${files.length} arquivo${files.length === 1 ? '' : 's'}`}
        done={files.length > 0}
      >
        {files.length === 0 ? (
          <Empty>Nenhum arquivo enviado.</Empty>
        ) : (
          <div className="flex flex-col gap-6">
            {Object.keys(KIND_LABEL).map((kind) => {
              const group = files.filter((f) => f.kind === kind)
              if (group.length === 0) return null
              return (
                <div key={kind}>
                  <Label>
                    {KIND_LABEL[kind]} · {group.length}
                  </Label>
                  <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                    {group.map((f) => {
                      const href = `/api/admin/clients/${client.id}/files/${f.id}`
                      return (
                        <li
                          key={f.id}
                          className="overflow-hidden rounded-xl border border-rule-soft bg-canvas"
                        >
                          <a
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex aspect-square items-center justify-center bg-canvas-card"
                          >
                            {isImageFile(f.filename) ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={href}
                                alt={f.filename}
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span className="font-mono text-xs uppercase tracking-[0.14em] text-ink-muted">
                                {f.filename.split('.').pop()}
                              </span>
                            )}
                          </a>
                          <div className="px-3 py-2">
                            <p
                              className="truncate text-xs text-ink"
                              title={f.filename}
                            >
                              {f.filename}
                            </p>
                            <p className="flex items-center justify-between font-mono text-[10px] text-ink-dim">
                              {formatBytes(f.sizeBytes)}
                              <a
                                href={`${href}?download=1`}
                                className="text-coral hover:underline"
                              >
                                ↓ baixar
                              </a>
                            </p>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )
            })}
          </div>
        )}
      </Panel>

      {/* Domínio */}
      <Panel
        title="Domínio"
        meta={
          client.domainSubmittedAt
            ? `Enviado em ${fmt(client.domainSubmittedAt)}`
            : domain
              ? 'Rascunho guardado, ainda não enviado'
              : 'Ainda não preenchido'
        }
        done={!!client.domainSubmittedAt}
      >
        {!domain ? (
          <Empty>O cliente ainda não escolheu o domínio.</Empty>
        ) : domain.mode === 'own' ? (
          <dl className="grid gap-4 sm:grid-cols-2">
            <Row label="Já tem domínio" value={domain.existing} mono />
          </dl>
        ) : (
          <div className="flex flex-col gap-5">
            <div>
              <Label>Nomes por ordem de preferência</Label>
              <ol className="mt-1 list-decimal pl-5 font-mono text-sm text-ink">
                {domain.options.filter(Boolean).map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ol>
            </div>
            {client.plan !== 'unico' && (
              <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                <Row
                  label="Titular"
                  value={`${domain.holder.name}${
                    domain.holder.name
                      ? ` (${domain.holder.type === 'empresa' ? 'empresa' : 'particular'})`
                      : ''
                  }`}
                />
                <Row label="NIF" value={domain.holder.nif} mono />
                <Row
                  label="Morada"
                  value={[
                    domain.holder.address,
                    [domain.holder.postalCode, domain.holder.city]
                      .filter(Boolean)
                      .join(' '),
                  ]
                    .filter(Boolean)
                    .join(', ')}
                />
                <Row label="E-mail" value={domain.holder.email} />
                <Row label="Telemóvel" value={domain.holder.phone} />
              </dl>
            )}
          </div>
        )}
      </Panel>

      {/* Pedidos */}
      <Panel
        title="Pedidos de alteração"
        meta={
          quota.phase === 'pre'
            ? `Rondas antes de publicar: ${quota.used} de ${quota.included}`
            : `Este mês: ${quota.used} de ${quota.included} incluída${quota.included === 1 ? '' : 's'}`
        }
        done={false}
      >
        {requests.length === 0 ? (
          <Empty>Nenhum pedido.</Empty>
        ) : (
          <ul className="flex flex-col gap-3">
            {requests.map((r) => (
              <li
                key={r.id}
                className="rounded-xl border border-rule-soft bg-canvas p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                    {fmt(r.createdAt)} ·{' '}
                    {r.phase === 'pre' ? 'antes de publicar' : 'do mês'}
                    {r.doneAt ? ` · feito em ${fmt(r.doneAt)}` : ''}
                  </p>
                  <RequestStatusSelect
                    clientId={client.id}
                    requestId={r.id}
                    status={r.status}
                  />
                </div>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm text-ink">
                  {r.message}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}

function Panel({
  title,
  meta,
  done,
  children,
}: {
  title: string
  meta: string
  done: boolean
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-rule-soft bg-canvas-elev p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-coral">
          {title}
        </p>
        <p
          className={`font-mono text-[10px] uppercase tracking-[0.14em] ${
            done ? 'text-emerald-400' : 'text-ink-muted'
          }`}
        >
          {done ? '✓ ' : ''}
          {meta}
        </p>
      </div>
      {children}
    </section>
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
      {children}
    </p>
  )
}

function Row({
  label,
  value,
  long,
  mono,
}: {
  label: string
  value: string
  long?: boolean
  mono?: boolean
}) {
  return (
    <div>
      <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
        {label}
      </dt>
      <dd
        className={`mt-1 break-words text-sm ${value ? 'text-ink' : 'text-ink-dim'} ${
          long ? 'whitespace-pre-wrap' : ''
        } ${mono ? 'font-mono' : ''}`}
      >
        {value || '—'}
      </dd>
    </div>
  )
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-ink-muted">{children}</p>
}
