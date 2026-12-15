'use client'

import { useState } from 'react'

import { formatDatePt, PRIVACY_URL, T } from '@/app/cliente/[token]/texts'
import {
  type DomainHolder,
  type DomainInfo,
  type DomainProblem,
  domainProblems,
  normalizeDomain,
  normalizeDomainName,
} from '@/lib/client-area-shared'

import {
  Feedback,
  Field,
  inputClass,
  Pill,
  primaryButton,
  secondaryButton,
  SectionCard,
} from './ui'

type Props = {
  token: string
  plan: string
  initial: DomainInfo
  submittedAt: string | null
  hasDraft: boolean
  disabled: boolean
  onSubmitted: (iso: string) => void
}

const t = T.domain
const TLDS = ['.pt', '.com'] as const

/** "cafe-central.pt" → ["cafe-central", ".pt"] */
function split(full: string): [string, string] {
  const m = /^(.*?)(\.pt|\.com)$/.exec(full)
  return m ? [m[1], m[2]] : [full, '.pt']
}

export function DomainSection({
  token,
  plan,
  initial,
  submittedAt,
  hasDraft,
  disabled,
  onSubmitted,
}: Props) {
  const oneOff = plan === 'unico'
  const [mode, setMode] = useState(initial.mode)
  const [options, setOptions] = useState(() =>
    initial.options.map((o) => {
      const [name, tld] = split(o)
      return { name, tld }
    }),
  )
  const [existing, setExisting] = useState(initial.existing)
  const [holder, setHolder] = useState<DomainHolder>(initial.holder)
  const [sentAt, setSentAt] = useState(submittedAt)
  const [draft, setDraft] = useState(hasDraft)
  const [busy, setBusy] = useState(false)
  const [ok, setOk] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [problems, setProblems] = useState<DomainProblem[]>([])

  function setH<K extends keyof DomainHolder>(key: K, value: DomainHolder[K]) {
    setHolder((prev) => ({ ...prev, [key]: value }))
    setOk(null)
  }

  function current(): DomainInfo {
    return normalizeDomain({
      mode,
      options: options.map((o) => (o.name ? `${o.name}${o.tld}` : '')),
      existing,
      holder,
    })
  }

  async function save(submit: boolean) {
    setOk(null)
    setError(null)
    setProblems([])
    const domain = current()
    if (submit) {
      const found = domainProblems(domain, plan)
      if (found.length > 0) {
        setProblems(found)
        return
      }
    }
    setBusy(true)
    try {
      const res = await fetch(`/api/cliente/${token}/domain`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain, submit }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.status === 422 && Array.isArray(data.problems)) {
        setProblems(data.problems)
        return
      }
      if (!res.ok) {
        setError(res.status === 403 ? T.common.closed : T.common.networkError)
        return
      }
      setDraft(true)
      if (data.submittedAt) {
        setSentAt(data.submittedAt)
        onSubmitted(data.submittedAt)
      }
      setOk(submit && !sentAt ? T.common.sent : T.common.saved)
    } catch {
      setError(T.common.networkError)
    } finally {
      setBusy(false)
    }
  }

  const badge = sentAt ? (
    <Pill tone="done">{T.status.sent(formatDatePt(sentAt))}</Pill>
  ) : draft ? (
    <Pill tone="draft">{T.status.draft}</Pill>
  ) : (
    <Pill tone="todo">{T.status.todo}</Pill>
  )

  return (
    <SectionCard
      id="dominio"
      number={3}
      title={t.title}
      lead={oneOff ? t.leadOneOff : t.leadIncluded}
      badge={badge}
    >
      <form
        className="flex flex-col gap-6"
        onSubmit={(e) => {
          e.preventDefault()
          save(true)
        }}
        noValidate
      >
        <fieldset disabled={disabled || busy} className="flex flex-col gap-6">
          <div
            role="radiogroup"
            aria-label={t.title}
            className="grid gap-3 sm:grid-cols-2"
          >
            {(
              [
                ['new', t.modeNew],
                ['own', t.modeOwn],
              ] as const
            ).map(([value, label]) => (
              <label
                key={value}
                className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                  mode === value
                    ? 'border-ink bg-canvas-card text-ink'
                    : 'border-rule text-ink-soft hover:bg-canvas-card'
                }`}
              >
                <input
                  type="radio"
                  name="domain-mode"
                  value={value}
                  checked={mode === value}
                  onChange={() => {
                    setMode(value)
                    setProblems([])
                    setOk(null)
                  }}
                  className="h-4 w-4 accent-[#0f0f10]"
                />
                {label}
              </label>
            ))}
          </div>

          {mode === 'own' ? (
            <Field
              label={t.existing}
              htmlFor="d-existing"
              hint={t.existingHint}
            >
              <input
                id="d-existing"
                className={inputClass}
                value={existing}
                maxLength={80}
                placeholder={t.existingPh}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                inputMode="url"
                onChange={(e) => {
                  setExisting(e.target.value.toLowerCase().replace(/\s/g, ''))
                  setOk(null)
                }}
                onBlur={() => setExisting(normalizeDomainName(existing))}
              />
            </Field>
          ) : (
            <>
              <div>
                <p className="text-sm font-medium text-ink">{t.options}</p>
                <p className="mt-1 text-sm text-ink-muted">
                  {oneOff ? t.optionsHintOneOff : t.optionsHint}
                </p>
                <ul className="mt-3 flex flex-col gap-3">
                  {options.map((o, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="w-6 shrink-0 font-mono text-xs text-ink-muted">
                        {i + 1}.
                      </span>
                      <input
                        aria-label={t.option(i + 1)}
                        className={`${inputClass} mt-0 min-w-0 flex-1`}
                        value={o.name}
                        maxLength={63}
                        placeholder={i === 0 ? t.optionPh : ''}
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        onChange={(e) => {
                          const name = normalizeDomainName(
                            e.target.value,
                          ).replace(/\./g, '')
                          setOptions((prev) =>
                            prev.map((p, idx) =>
                              idx === i ? { ...p, name } : p,
                            ),
                          )
                          setOk(null)
                        }}
                      />
                      <select
                        aria-label={`${t.option(i + 1)}: .pt / .com`}
                        className={`${inputClass} mt-0 w-24 shrink-0`}
                        value={o.tld}
                        onChange={(e) => {
                          const tld = e.target.value
                          setOptions((prev) =>
                            prev.map((p, idx) =>
                              idx === i ? { ...p, tld } : p,
                            ),
                          )
                          setOk(null)
                        }}
                      >
                        {TLDS.map((tld) => (
                          <option key={tld} value={tld}>
                            {tld}
                          </option>
                        ))}
                      </select>
                    </li>
                  ))}
                </ul>
              </div>

              {!oneOff && (
                <div className="rounded-xl border border-rule-soft bg-canvas p-4 sm:p-6">
                  <p className="text-sm font-semibold text-ink">{t.holder}</p>
                  <p className="mt-1 text-sm text-ink-muted">{t.holderHint}</p>

                  <div className="mt-5 grid gap-6 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <p className="text-sm font-medium text-ink">
                        {t.holderType}
                      </p>
                      <div className="mt-2 flex gap-6">
                        {(
                          [
                            ['particular', t.holderParticular],
                            ['empresa', t.holderEmpresa],
                          ] as const
                        ).map(([value, label]) => (
                          <label
                            key={value}
                            className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink"
                          >
                            <input
                              type="radio"
                              name="holder-type"
                              value={value}
                              checked={holder.type === value}
                              onChange={() => setH('type', value)}
                              className="h-4 w-4 accent-[#0f0f10]"
                            />
                            {label}
                          </label>
                        ))}
                      </div>
                    </div>
                    <Field
                      label={
                        holder.type === 'empresa'
                          ? t.holderNameEmpresa
                          : t.holderName
                      }
                      htmlFor="h-name"
                    >
                      <input
                        id="h-name"
                        className={inputClass}
                        value={holder.name}
                        maxLength={160}
                        autoComplete={
                          holder.type === 'empresa' ? 'organization' : 'name'
                        }
                        onChange={(e) => setH('name', e.target.value)}
                      />
                    </Field>
                    <Field label={t.holderNif} htmlFor="h-nif">
                      <input
                        id="h-nif"
                        className={inputClass}
                        value={holder.nif}
                        maxLength={11}
                        inputMode="numeric"
                        autoComplete="off"
                        onChange={(e) =>
                          setH('nif', e.target.value.replace(/[^\d]/g, ''))
                        }
                      />
                    </Field>
                    <div className="sm:col-span-2">
                      <Field label={t.holderAddress} htmlFor="h-address">
                        <input
                          id="h-address"
                          className={inputClass}
                          value={holder.address}
                          maxLength={200}
                          autoComplete="street-address"
                          onChange={(e) => setH('address', e.target.value)}
                        />
                      </Field>
                    </div>
                    <Field label={t.holderPostalCode} htmlFor="h-postal">
                      <input
                        id="h-postal"
                        className={inputClass}
                        value={holder.postalCode}
                        maxLength={8}
                        inputMode="numeric"
                        placeholder={t.holderPostalCodePh}
                        autoComplete="postal-code"
                        onChange={(e) => {
                          const d = e.target.value
                            .replace(/[^\d]/g, '')
                            .slice(0, 7)
                          setH(
                            'postalCode',
                            d.length > 4 ? `${d.slice(0, 4)}-${d.slice(4)}` : d,
                          )
                        }}
                      />
                    </Field>
                    <Field label={t.holderCity} htmlFor="h-city">
                      <input
                        id="h-city"
                        className={inputClass}
                        value={holder.city}
                        maxLength={80}
                        autoComplete="address-level2"
                        onChange={(e) => setH('city', e.target.value)}
                      />
                    </Field>
                    <Field
                      label={t.holderEmail}
                      htmlFor="h-email"
                      hint={t.holderEmailHint}
                    >
                      <input
                        id="h-email"
                        type="email"
                        className={inputClass}
                        value={holder.email}
                        maxLength={160}
                        autoComplete="email"
                        onChange={(e) => setH('email', e.target.value)}
                      />
                    </Field>
                    <Field label={t.holderPhone} htmlFor="h-phone">
                      <input
                        id="h-phone"
                        type="tel"
                        className={inputClass}
                        value={holder.phone}
                        maxLength={40}
                        autoComplete="tel"
                        onChange={(e) => setH('phone', e.target.value)}
                      />
                    </Field>
                  </div>

                  <p className="mt-5 text-xs leading-relaxed text-ink-muted">
                    {t.privacy}{' '}
                    <a
                      href={PRIVACY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-ink"
                    >
                      {t.privacyLink}
                    </a>
                    .
                  </p>
                </div>
              )}
            </>
          )}
        </fieldset>

        <Feedback
          ok={ok}
          error={error}
          problems={problems.map((p) => T.domainProblems[p])}
          problemsTitle={T.common.fixErrors}
        />

        {!disabled && (
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="submit" className={primaryButton} disabled={busy}>
              {busy ? T.common.saving : sentAt ? t.saveChanges : t.send}
            </button>
            {!sentAt && (
              <button
                type="button"
                className={secondaryButton}
                disabled={busy}
                onClick={() => save(false)}
              >
                {t.saveDraft}
              </button>
            )}
          </div>
        )}
      </form>
    </SectionCard>
  )
}
