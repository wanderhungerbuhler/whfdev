'use client'

import { useState } from 'react'

import { formatDatePt, T } from '@/app/cliente/[token]/texts'
import {
  type Briefing,
  type BriefingProblem,
  briefingProblems,
  LIMITS,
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
  initial: Briefing
  submittedAt: string | null
  hasDraft: boolean
  disabled: boolean
  onSubmitted: (iso: string) => void
}

const t = T.briefing

export function BriefingSection({
  token,
  initial,
  submittedAt,
  hasDraft,
  disabled,
  onSubmitted,
}: Props) {
  const [b, setB] = useState<Briefing>(initial)
  const [sentAt, setSentAt] = useState(submittedAt)
  const [draft, setDraft] = useState(hasDraft)
  const [busy, setBusy] = useState(false)
  const [ok, setOk] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [problems, setProblems] = useState<BriefingProblem[]>([])

  function set<K extends keyof Briefing>(key: K, value: Briefing[K]) {
    setB((prev) => ({ ...prev, [key]: value }))
    setOk(null)
  }

  function setService(i: number, key: 'name' | 'price' | 'note', v: string) {
    set(
      'services',
      b.services.map((s, idx) => (idx === i ? { ...s, [key]: v } : s)),
    )
  }

  async function save(submit: boolean) {
    setOk(null)
    setError(null)
    setProblems([])
    if (submit) {
      const found = briefingProblems({
        ...b,
        businessName: b.businessName.trim(),
        phone: b.phone.trim(),
        whatsapp: b.whatsapp.trim(),
        email: b.email.trim(),
      })
      if (found.length > 0) {
        setProblems(found)
        return
      }
    }
    setBusy(true)
    try {
      const res = await fetch(`/api/cliente/${token}/briefing`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ briefing: b, submit }),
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
      id="briefing"
      number={1}
      title={t.title}
      lead={t.lead}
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
          <div className="grid gap-6 sm:grid-cols-2">
            <Field label={t.businessName} htmlFor="b-name">
              <input
                id="b-name"
                className={inputClass}
                value={b.businessName}
                maxLength={120}
                autoComplete="organization"
                onChange={(e) => set('businessName', e.target.value)}
              />
            </Field>
            <Field label={t.activity} htmlFor="b-activity">
              <input
                id="b-activity"
                className={inputClass}
                value={b.activity}
                maxLength={120}
                placeholder={t.activityPh}
                onChange={(e) => set('activity', e.target.value)}
              />
            </Field>
          </div>

          <Field label={t.about} htmlFor="b-about" hint={t.aboutHint}>
            <textarea
              id="b-about"
              className={inputClass}
              rows={5}
              maxLength={4000}
              value={b.about}
              onChange={(e) => set('about', e.target.value)}
            />
          </Field>

          <div>
            <p className="text-sm font-medium text-ink">{t.services}</p>
            <p className="mt-1 text-sm text-ink-muted">{t.servicesHint}</p>
            <ul className="mt-3 flex flex-col gap-3">
              {b.services.map((s, i) => (
                <li
                  key={i}
                  className="grid grid-cols-[1fr_1fr_auto] items-center gap-2 rounded-xl border border-rule-soft bg-canvas p-3 sm:grid-cols-[2fr_1fr_2fr_auto]"
                >
                  <input
                    aria-label={`${t.serviceName} ${i + 1}`}
                    placeholder={t.serviceName}
                    className={`${inputClass} col-span-2 mt-0 sm:col-span-1`}
                    value={s.name}
                    maxLength={120}
                    onChange={(e) => setService(i, 'name', e.target.value)}
                  />
                  <input
                    aria-label={`${t.servicePrice} ${i + 1}`}
                    placeholder={t.servicePrice}
                    className={`${inputClass} row-start-2 mt-0 sm:row-start-1`}
                    value={s.price}
                    maxLength={60}
                    onChange={(e) => setService(i, 'price', e.target.value)}
                  />
                  <input
                    aria-label={`${t.serviceNote} ${i + 1}`}
                    placeholder={t.serviceNote}
                    className={`${inputClass} col-span-2 row-start-2 mt-0 sm:col-span-1 sm:row-start-1`}
                    value={s.note}
                    maxLength={300}
                    onChange={(e) => setService(i, 'note', e.target.value)}
                  />
                  <button
                    type="button"
                    aria-label={`${t.removeService} ${i + 1}`}
                    title={t.removeService}
                    className="col-start-3 row-start-1 h-11 w-11 rounded-full border border-rule text-lg text-ink-muted transition hover:bg-canvas-card hover:text-ink sm:col-start-4"
                    onClick={() =>
                      set(
                        'services',
                        b.services.filter((_, idx) => idx !== i),
                      )
                    }
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
            {b.services.length < LIMITS.maxServices && (
              <button
                type="button"
                className="mt-3 inline-flex min-h-11 items-center rounded-full border border-dashed border-rule px-5 text-sm font-medium text-ink transition hover:bg-canvas-card"
                onClick={() =>
                  set('services', [
                    ...b.services,
                    { name: '', price: '', note: '' },
                  ])
                }
              >
                {t.addService}
              </button>
            )}
          </div>

          <Field label={t.hours} htmlFor="b-hours">
            <textarea
              id="b-hours"
              className={inputClass}
              rows={3}
              maxLength={600}
              placeholder={t.hoursPh}
              value={b.hours}
              onChange={(e) => set('hours', e.target.value)}
            />
          </Field>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">
              {t.groupContacts}
            </p>
            <div className="mt-4 grid gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field label={t.address} htmlFor="b-address">
                  <input
                    id="b-address"
                    className={inputClass}
                    value={b.address}
                    maxLength={200}
                    autoComplete="street-address"
                    onChange={(e) => set('address', e.target.value)}
                  />
                </Field>
              </div>
              <Field label={t.postalCode} htmlFor="b-postal">
                <input
                  id="b-postal"
                  className={inputClass}
                  value={b.postalCode}
                  maxLength={20}
                  inputMode="numeric"
                  autoComplete="postal-code"
                  onChange={(e) => set('postalCode', e.target.value)}
                />
              </Field>
              <Field label={t.city} htmlFor="b-city">
                <input
                  id="b-city"
                  className={inputClass}
                  value={b.city}
                  maxLength={80}
                  autoComplete="address-level2"
                  onChange={(e) => set('city', e.target.value)}
                />
              </Field>
              <Field label={t.phone} htmlFor="b-phone">
                <input
                  id="b-phone"
                  type="tel"
                  className={inputClass}
                  value={b.phone}
                  maxLength={40}
                  autoComplete="tel"
                  onChange={(e) => set('phone', e.target.value)}
                />
              </Field>
              <Field
                label={t.whatsapp}
                htmlFor="b-whatsapp"
                hint={t.whatsappHint}
              >
                <input
                  id="b-whatsapp"
                  type="tel"
                  className={inputClass}
                  value={b.whatsapp}
                  maxLength={40}
                  onChange={(e) => set('whatsapp', e.target.value)}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label={t.email} htmlFor="b-email" hint={t.emailHint}>
                  <input
                    id="b-email"
                    type="email"
                    className={inputClass}
                    value={b.email}
                    maxLength={160}
                    autoComplete="email"
                    onChange={(e) => set('email', e.target.value)}
                  />
                </Field>
              </div>
            </div>
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">
              {t.groupSocial}
            </p>
            <div className="mt-4 grid gap-6 sm:grid-cols-2">
              <Field
                label={t.instagram}
                htmlFor="b-instagram"
                optional={T.common.optional}
              >
                <input
                  id="b-instagram"
                  className={inputClass}
                  value={b.instagram}
                  maxLength={200}
                  placeholder="@onomedonegocio"
                  autoCapitalize="none"
                  onChange={(e) => set('instagram', e.target.value)}
                />
              </Field>
              <Field
                label={t.facebook}
                htmlFor="b-facebook"
                optional={T.common.optional}
              >
                <input
                  id="b-facebook"
                  className={inputClass}
                  value={b.facebook}
                  maxLength={200}
                  placeholder="facebook.com/onomedonegocio"
                  autoCapitalize="none"
                  onChange={(e) => set('facebook', e.target.value)}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field
                  label={t.otherLinks}
                  htmlFor="b-links"
                  optional={T.common.optional}
                >
                  <textarea
                    id="b-links"
                    className={inputClass}
                    rows={2}
                    maxLength={600}
                    placeholder={t.otherLinksPh}
                    value={b.otherLinks}
                    onChange={(e) => set('otherLinks', e.target.value)}
                  />
                </Field>
              </div>
            </div>
          </div>

          <Field
            label={t.notes}
            htmlFor="b-notes"
            optional={T.common.optional}
          >
            <textarea
              id="b-notes"
              className={inputClass}
              rows={3}
              maxLength={2000}
              placeholder={t.notesPh}
              value={b.notes}
              onChange={(e) => set('notes', e.target.value)}
            />
          </Field>
        </fieldset>

        <Feedback
          ok={ok}
          error={error}
          problems={problems.map((p) => T.briefingProblems[p])}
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
