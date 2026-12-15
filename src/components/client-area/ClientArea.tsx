'use client'

import { useState } from 'react'

import { formatDatePt, T } from '@/app/cliente/[token]/texts'
import type { Briefing, DomainInfo } from '@/lib/client-area-shared'

import { BriefingSection } from './BriefingSection'
import { DomainSection } from './DomainSection'
import { type FileDTO, FilesSection } from './FilesSection'
import {
  type QuotaDTO,
  type RequestDTO,
  RequestsSection,
} from './RequestsSection'

export type ClientAreaProps = {
  token: string
  plan: string
  stage: string
  briefing: Briefing
  briefingSubmittedAt: string | null
  hasBriefingDraft: boolean
  domain: DomainInfo
  domainSubmittedAt: string | null
  hasDomainDraft: boolean
  files: FileDTO[]
  requests: RequestDTO[]
  quota: QuotaDTO
}

export function ClientArea(props: ClientAreaProps) {
  const closed = props.stage === 'encerrado'
  const [briefingAt, setBriefingAt] = useState(props.briefingSubmittedAt)
  const [domainAt, setDomainAt] = useState(props.domainSubmittedAt)
  const [fileCount, setFileCount] = useState(props.files.length)
  const [requestCount, setRequestCount] = useState(props.requests.length)

  const steps = [
    {
      href: '#briefing',
      label: T.steps.briefing,
      done: !!briefingAt,
      status: briefingAt
        ? T.status.sent(formatDatePt(briefingAt))
        : T.status.todo,
    },
    {
      href: '#ficheiros',
      label: T.steps.files,
      done: fileCount > 0,
      status: T.status.files(fileCount),
    },
    {
      href: '#dominio',
      label: T.steps.domain,
      done: !!domainAt,
      status: domainAt ? T.status.sent(formatDatePt(domainAt)) : T.status.todo,
    },
    {
      href: '#alteracoes',
      label: T.steps.requests,
      done: false,
      status: T.status.requests(requestCount),
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label={T.eyebrow}>
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.href}>
              <a
                href={s.href}
                className="flex h-full flex-col gap-1 rounded-2xl border border-rule-soft bg-canvas-elev px-4 py-3 transition hover:border-rule"
              >
                <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <span
                    aria-hidden
                    className={`flex h-5 w-5 items-center justify-center rounded-full font-mono text-[10px] ${
                      s.done
                        ? 'bg-emerald-600 text-white'
                        : 'bg-canvas-card text-ink-muted'
                    }`}
                  >
                    {s.done ? '✓' : i + 1}
                  </span>
                  {s.label}
                </span>
                <span className="text-xs text-ink-muted">{s.status}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <BriefingSection
        token={props.token}
        initial={props.briefing}
        submittedAt={props.briefingSubmittedAt}
        hasDraft={props.hasBriefingDraft}
        disabled={closed}
        onSubmitted={setBriefingAt}
      />
      <FilesSection
        token={props.token}
        initial={props.files}
        disabled={closed}
        onCountChange={setFileCount}
      />
      <DomainSection
        token={props.token}
        plan={props.plan}
        initial={props.domain}
        submittedAt={props.domainSubmittedAt}
        hasDraft={props.hasDomainDraft}
        disabled={closed}
        onSubmitted={setDomainAt}
      />
      <RequestsSection
        token={props.token}
        plan={props.plan}
        initial={props.requests}
        quota={props.quota}
        disabled={closed}
        onCountChange={setRequestCount}
      />
    </div>
  )
}
