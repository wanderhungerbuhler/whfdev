'use client'

import { useState } from 'react'

import { formatDatePt, T } from '@/app/cliente/[token]/texts'
import { LIMITS } from '@/lib/client-area-shared'

import { Feedback, inputClass, Pill, primaryButton, SectionCard } from './ui'

export type RequestDTO = {
  id: string
  phase: string
  message: string
  status: string
  createdAt: string
}

export type QuotaDTO = {
  phase: 'pre' | 'monthly'
  used: number
  included: number
}

type Props = {
  token: string
  plan: string
  initial: RequestDTO[]
  quota: QuotaDTO
  disabled: boolean
  onCountChange: (n: number) => void
}

const t = T.requests

export function RequestsSection({
  token,
  plan,
  initial,
  quota,
  disabled,
  onCountChange,
}: Props) {
  const [items, setItems] = useState<RequestDTO[]>(initial)
  const [used, setUsed] = useState(quota.used)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [ok, setOk] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const monthly = quota.phase === 'monthly'
  const oneOff = plan === 'unico'
  const lead = !monthly
    ? t.leadPre
    : oneOff
      ? t.leadOneOff
      : t.leadMonthly(quota.included)
  const showCounter = !(monthly && oneOff)
  const over = showCounter && used >= quota.included

  async function submit() {
    setOk(null)
    setError(null)
    const text = message.trim()
    if (text.length < 5) {
      setError(t.tooShort)
      return
    }
    setBusy(true)
    try {
      const res = await fetch(`/api/cliente/${token}/requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.request) {
        setError(
          res.status === 429
            ? t.tooMany
            : res.status === 403
              ? T.common.closed
              : T.common.networkError,
        )
        return
      }
      const next = [data.request as RequestDTO, ...items]
      setItems(next)
      setUsed((n) => n + 1)
      onCountChange(next.length)
      setMessage('')
      setOk(t.sent)
    } catch {
      setError(T.common.networkError)
    } finally {
      setBusy(false)
    }
  }

  return (
    <SectionCard
      id="alteracoes"
      number={4}
      title={t.title}
      lead={lead}
      badge={
        showCounter ? (
          <Pill tone={over ? 'draft' : 'todo'}>
            {monthly
              ? t.usedMonthly(used, quota.included)
              : t.usedPre(used, quota.included)}
          </Pill>
        ) : undefined
      }
    >
      <div className="flex flex-col gap-6">
        {!disabled && (
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              submit()
            }}
          >
            {over && (
              <p className="rounded-xl border border-amber-600/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-900">
                {t.overQuota}
              </p>
            )}
            <div>
              <label
                htmlFor="r-message"
                className="block text-sm font-medium text-ink"
              >
                {t.label}
              </label>
              <textarea
                id="r-message"
                className={inputClass}
                rows={4}
                maxLength={LIMITS.maxRequestChars}
                placeholder={t.placeholder}
                value={message}
                disabled={busy}
                onChange={(e) => {
                  setMessage(e.target.value)
                  setOk(null)
                }}
              />
              <p className="mt-2 text-xs text-ink-muted">{t.extraNote}</p>
            </div>
            <Feedback ok={ok} error={error} />
            <div>
              <button type="submit" className={primaryButton} disabled={busy}>
                {busy ? T.common.saving : t.send}
              </button>
            </div>
          </form>
        )}

        {items.length > 0 && (
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">
              {t.history}
            </p>
            <ul className="mt-3 flex flex-col gap-3">
              {items.map((r) => (
                <li
                  key={r.id}
                  className="rounded-xl border border-rule-soft bg-canvas p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-[11px] text-ink-muted">
                      {formatDatePt(r.createdAt)} ·{' '}
                      {t.phaseLabel[r.phase] ?? r.phase}
                    </p>
                    <Pill
                      tone={
                        r.status === 'done'
                          ? 'done'
                          : r.status === 'new'
                            ? 'todo'
                            : 'draft'
                      }
                    >
                      {t.statusLabel[r.status] ?? r.status}
                    </Pill>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-ink">
                    {r.message}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </SectionCard>
  )
}
