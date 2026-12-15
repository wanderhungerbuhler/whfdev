import type { ReactNode } from 'react'

export const inputClass =
  'mt-2 block w-full rounded-xl border border-rule bg-canvas-elev px-4 py-3 text-base text-ink placeholder:text-ink-dim focus:border-ink focus:outline-none focus:ring-2 focus:ring-coral/30 disabled:opacity-60'

export const primaryButton =
  'inline-flex min-h-12 w-full items-center justify-center rounded-full bg-ink px-6 text-sm font-semibold text-canvas transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto'

export const secondaryButton =
  'inline-flex min-h-12 w-full items-center justify-center rounded-full border border-rule bg-canvas-elev px-6 text-sm font-medium text-ink transition hover:bg-canvas-card disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto'

export function SectionCard({
  id,
  number,
  title,
  lead,
  badge,
  children,
}: {
  id: string
  number: number
  title: string
  lead?: string
  badge?: ReactNode
  children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-6 rounded-2xl border border-rule-soft bg-canvas-elev p-5 shadow-sm sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-xs text-canvas">
            {number}
          </span>
          <h2
            id={`${id}-title`}
            className="text-xl font-semibold tracking-tight text-ink sm:text-2xl"
          >
            {title}
          </h2>
        </div>
        {badge}
      </div>
      {lead && (
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
          {lead}
        </p>
      )}
      <div className="mt-6">{children}</div>
    </section>
  )
}

export function Pill({
  tone,
  children,
}: {
  tone: 'done' | 'draft' | 'todo'
  children: ReactNode
}) {
  const cls =
    tone === 'done'
      ? 'border-emerald-600/30 bg-emerald-600/10 text-emerald-800'
      : tone === 'draft'
        ? 'border-amber-600/30 bg-amber-500/10 text-amber-800'
        : 'border-rule bg-canvas-card text-ink-muted'
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] ${cls}`}
    >
      {children}
    </span>
  )
}

export function Field({
  label,
  htmlFor,
  hint,
  optional,
  children,
}: {
  label: string
  htmlFor: string
  hint?: string
  optional?: string
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-ink">
        {label}
        {optional && (
          <span className="text-xs font-normal text-ink-dim">
            {' '}
            ({optional})
          </span>
        )}
      </label>
      {hint && <p className="mt-1 text-sm text-ink-muted">{hint}</p>}
      {children}
    </div>
  )
}

export function Feedback({
  ok,
  error,
  problems,
  problemsTitle,
}: {
  ok?: string | null
  error?: string | null
  problems?: string[]
  problemsTitle?: string
}) {
  if (problems && problems.length > 0) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-600/30 bg-red-600/5 px-4 py-3 text-sm text-red-800"
      >
        {problemsTitle && <p className="font-semibold">{problemsTitle}</p>}
        <ul className="mt-1 list-disc pl-5">
          {problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
    )
  }
  if (error) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-red-600/30 bg-red-600/5 px-4 py-3 text-sm text-red-800"
      >
        {error}
      </p>
    )
  }
  if (ok) {
    return (
      <p
        role="status"
        className="rounded-xl border border-emerald-600/30 bg-emerald-600/10 px-4 py-3 text-sm text-emerald-800"
      >
        {ok}
      </p>
    )
  }
  return null
}
