import Image from 'next/image'
import { notFound } from 'next/navigation'

import { ClientArea } from '@/components/client-area/ClientArea'
import {
  findClientByToken,
  listClientFiles,
  listClientRequests,
  requestQuota,
} from '@/lib/client-area'
import {
  emptyBriefing,
  emptyDomain,
  normalizeBriefing,
  normalizeDomain,
} from '@/lib/client-area-shared'

import { CONTACT_EMAIL, PRIVACY_URL, T, TERMS_URL } from './texts'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

type Props = { params: { token: string } }

export default async function ClientAreaPage({ params }: Props) {
  const client = await findClientByToken(params.token)
  if (!client) notFound()

  const [files, requests] = await Promise.all([
    listClientFiles(client.id),
    listClientRequests(client.id),
  ])

  const briefing = client.briefing
    ? normalizeBriefing(client.briefing)
    : emptyBriefing(client.businessName)
  const domain = client.domain ? normalizeDomain(client.domain) : emptyDomain()
  const stageNotice =
    client.stage in T.stage
      ? T.stage[client.stage as keyof typeof T.stage]
      : null

  return (
    <div className="relative isolate min-h-screen overflow-hidden">
      <div className="hero-mesh pointer-events-none absolute inset-x-0 top-0 -z-10 h-[40vh] opacity-60" />

      <header className="mx-auto flex max-w-3xl items-center px-5 pt-8 sm:px-8">
        <div className="flex items-center gap-3">
          <Image
            src="/whfdev.png"
            alt="WHFDEV"
            width={32}
            height={32}
            quality={100}
            priority
            className="rounded-lg"
          />
          <span className="font-mono text-[10px] font-light uppercase tracking-[0.22em] text-ink-muted">
            Tech Consulting
          </span>
        </div>
      </header>

      <main className="mx-auto flex max-w-3xl flex-col gap-6 px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
        <section>
          <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-coral">
            {T.eyebrow}
          </p>
          <h1 className="text-balance text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
            {client.businessName}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft">
            {T.intro}
          </p>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            {T.privateLink}
          </p>
        </section>

        {stageNotice && (
          <p
            role="status"
            className="rounded-2xl border border-rule bg-canvas-elev px-5 py-4 text-sm font-medium text-ink"
          >
            {stageNotice}
          </p>
        )}

        <ClientArea
          token={client.publicToken}
          plan={client.plan}
          stage={client.stage}
          briefing={briefing}
          briefingSubmittedAt={
            client.briefingSubmittedAt?.toISOString() ?? null
          }
          hasBriefingDraft={!!client.briefing}
          domain={domain}
          domainSubmittedAt={client.domainSubmittedAt?.toISOString() ?? null}
          hasDomainDraft={!!client.domain}
          files={files.map((f) => ({
            id: f.id,
            kind: f.kind,
            filename: f.filename,
            sizeBytes: f.sizeBytes,
          }))}
          requests={requests.map((r) => ({
            id: r.id,
            phase: r.phase,
            message: r.message,
            status: r.status,
            createdAt: r.createdAt.toISOString(),
          }))}
          quota={requestQuota(client, requests)}
        />

        <footer className="mt-4 flex flex-col gap-2 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            {T.footer.questions}{' '}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-coral hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
          </p>
          <p className="flex gap-4">
            <a
              href={TERMS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink"
            >
              {T.footer.terms}
            </a>
            <a
              href={PRIVACY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink"
            >
              {T.footer.privacy}
            </a>
          </p>
        </footer>
      </main>
    </div>
  )
}
