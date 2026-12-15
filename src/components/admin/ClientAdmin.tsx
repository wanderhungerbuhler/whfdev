'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

import {
  PLAN_LABEL,
  REQUEST_STATUS_LABEL,
  slugify,
  STAGE_LABEL,
} from '@/lib/client-area-shared'

const inputCls =
  'w-full rounded-lg border border-rule bg-canvas px-3 py-2 text-sm text-ink placeholder:text-ink-dim focus:border-coral focus:outline-none'
const labelCls =
  'mb-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted'

/* ---------- Criar cliente + link ---------- */

export function ClientCreateForm() {
  const router = useRouter()
  const [businessName, setBusinessName] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [plan, setPlan] = useState('essencial')
  const [contactName, setContactName] = useState('')
  const [contactEmail, setContactEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit() {
    setError(null)
    setBusy(true)
    try {
      const res = await fetch('/api/admin/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName,
          slug,
          plan,
          contactName,
          contactEmail,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error ?? 'Erro ao criar o cliente')
        return
      }
      router.push(`/admin/clients/${data.id}`)
      router.refresh()
    } catch {
      setError('Erro de rede ao criar o cliente')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
      className="rounded-2xl border border-rule-soft bg-canvas-elev p-5"
    >
      <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.18em] text-coral">
        Novo cliente · criar link
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <label className={labelCls} htmlFor="c-name">
            Nome do negócio
          </label>
          <input
            id="c-name"
            className={inputCls}
            value={businessName}
            required
            maxLength={120}
            onChange={(e) => {
              setBusinessName(e.target.value)
              if (!slugTouched) setSlug(slugify(e.target.value))
            }}
          />
        </div>
        <div>
          <label className={labelCls} htmlFor="c-slug">
            Slug (pasta/tabela)
          </label>
          <input
            id="c-slug"
            className={`${inputCls} font-mono`}
            value={slug}
            required
            maxLength={60}
            onChange={(e) => {
              setSlugTouched(true)
              setSlug(slugify(e.target.value))
            }}
          />
        </div>
        <div>
          <label className={labelCls} htmlFor="c-plan">
            Plano
          </label>
          <select
            id="c-plan"
            className={inputCls}
            value={plan}
            onChange={(e) => setPlan(e.target.value)}
          >
            {Object.entries(PLAN_LABEL).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="c-contact">
            Contato (opcional)
          </label>
          <input
            id="c-contact"
            className={inputCls}
            value={contactName}
            maxLength={120}
            placeholder="Nome"
            onChange={(e) => setContactName(e.target.value)}
          />
        </div>
        <div className="lg:col-span-2">
          <label className={labelCls} htmlFor="c-email">
            E-mail (opcional)
          </label>
          <input
            id="c-email"
            type="email"
            className={inputCls}
            value={contactEmail}
            maxLength={160}
            onChange={(e) => setContactEmail(e.target.value)}
          />
        </div>
        <div className="flex items-end lg:col-span-3">
          <button
            type="submit"
            disabled={busy || !businessName.trim() || !slug}
            className="inline-flex items-center gap-2 rounded-full bg-coral px-5 py-2.5 text-sm font-medium text-white transition hover:bg-coral-soft disabled:opacity-50"
          >
            {busy ? 'Criando…' : 'Criar link do cliente →'}
          </button>
        </div>
      </div>
      {error && (
        <p className="mt-4 rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </p>
      )}
    </form>
  )
}

/* ---------- Link, plano, fase, notas, apagar ---------- */

export function ClientControls({
  clientId,
  businessName,
  url,
  plan,
  stage,
  notes,
}: {
  clientId: string
  businessName: string
  url: string
  plan: string
  stage: string
  notes: string | null
}) {
  const router = useRouter()
  const [copied, setCopied] = useState(false)
  const [curPlan, setCurPlan] = useState(plan)
  const [curStage, setCurStage] = useState(stage)
  const [curNotes, setCurNotes] = useState(notes ?? '')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function patch(body: Record<string, string>) {
    setBusy(true)
    setMsg(null)
    setError(null)
    try {
      const res = await fetch(`/api/admin/clients/${clientId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error ?? 'Erro ao salvar')
        return false
      }
      setMsg('Salvo')
      router.refresh()
      return true
    } catch {
      setError('Erro de rede')
      return false
    } finally {
      setBusy(false)
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('Não deu para copiar. Selecione o link e copie à mão.')
    }
  }

  async function remove() {
    if (
      !window.confirm(
        `Apagar ${businessName}?\n\nApaga o briefing, os dados do domínio, os pedidos e todos os arquivos enviados. Não dá para desfazer.`,
      )
    ) {
      return
    }
    setBusy(true)
    setError(null)
    try {
      const res = await fetch(`/api/admin/clients/${clientId}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        setError('Erro ao apagar')
        return
      }
      router.push('/admin/clients')
      router.refresh()
    } catch {
      setError('Erro de rede')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="rounded-2xl border border-rule-soft bg-canvas-elev p-5">
      <p className={labelCls}>Link privado do cliente</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          readOnly
          value={url}
          aria-label="Link privado do cliente"
          onFocus={(e) => e.currentTarget.select()}
          className={`${inputCls} font-mono text-xs`}
        />
        <button
          type="button"
          onClick={copy}
          className="shrink-0 rounded-full bg-coral px-5 py-2 text-sm font-medium text-white transition hover:bg-coral-soft"
        >
          {copied ? 'Copiado ✓' : 'Copiar link'}
        </button>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-full border border-rule px-5 py-2 text-center text-sm font-medium text-ink transition hover:bg-canvas-card"
        >
          Abrir
        </a>
      </div>
      <p className="mt-2 text-xs text-ink-muted">
        Quem tiver este link vê e altera os dados do cliente. Mande só para o
        próprio cliente.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="cc-plan">
            Plano
          </label>
          <select
            id="cc-plan"
            className={inputCls}
            value={curPlan}
            onChange={async (e) => {
              const v = e.target.value
              const prev = curPlan
              setCurPlan(v)
              if (!(await patch({ plan: v }))) setCurPlan(prev)
            }}
          >
            {Object.entries(PLAN_LABEL).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="cc-stage">
            Fase
          </label>
          <select
            id="cc-stage"
            className={inputCls}
            value={curStage}
            onChange={async (e) => {
              const v = e.target.value
              const prev = curStage
              setCurStage(v)
              if (!(await patch({ stage: v }))) setCurStage(prev)
            }}
          >
            {Object.entries(STAGE_LABEL).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-ink-muted">
            Online: os pedidos passam a contar como alterações do mês.
            Encerrado: a página do cliente fica só de leitura.
          </p>
        </div>
      </div>

      <div className="mt-4">
        <label className={labelCls} htmlFor="cc-notes">
          Notas internas (o cliente não vê)
        </label>
        <textarea
          id="cc-notes"
          className={inputCls}
          rows={3}
          maxLength={4000}
          value={curNotes}
          onChange={(e) => setCurNotes(e.target.value)}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={() => patch({ notes: curNotes })}
            className="rounded-full border border-rule px-4 py-2 text-sm font-medium text-ink transition hover:bg-canvas-card disabled:opacity-50"
          >
            Salvar notas
          </button>
          {msg && <span className="text-xs text-emerald-400">{msg}</span>}
          {error && <span className="text-xs text-red-300">{error}</span>}
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={remove}
          className="rounded-full border border-red-500/40 px-4 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
        >
          Apagar cliente e arquivos
        </button>
      </div>
    </section>
  )
}

/* ---------- Estado de um pedido ---------- */

export function RequestStatusSelect({
  clientId,
  requestId,
  status,
}: {
  clientId: string
  requestId: string
  status: string
}) {
  const router = useRouter()
  const [value, setValue] = useState(status)
  const [failed, setFailed] = useState(false)

  return (
    <span className="flex items-center gap-2">
      <select
        aria-label="Estado do pedido"
        className={`${inputCls} w-auto`}
        value={value}
        onChange={async (e) => {
          const next = e.target.value
          const prev = value
          setValue(next)
          setFailed(false)
          try {
            const res = await fetch(
              `/api/admin/clients/${clientId}/requests/${requestId}`,
              {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: next }),
              },
            )
            if (!res.ok) throw new Error()
            router.refresh()
          } catch {
            setValue(prev)
            setFailed(true)
          }
        }}
      >
        {Object.entries(REQUEST_STATUS_LABEL).map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
      {failed && <span className="text-xs text-red-300">Erro ao salvar</span>}
    </span>
  )
}
