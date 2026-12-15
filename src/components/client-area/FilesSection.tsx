'use client'

import { useEffect, useRef, useState } from 'react'

import { T } from '@/app/cliente/[token]/texts'
import {
  type ClientFileKind,
  FILE_ACCEPT,
  formatBytes,
  isAllowedFile,
  isImageFile,
  LIMITS,
} from '@/lib/client-area-shared'

import { Feedback, Pill, secondaryButton, SectionCard } from './ui'

export type FileDTO = {
  id: string
  kind: string
  filename: string
  sizeBytes: number
}

type Props = {
  token: string
  initial: FileDTO[]
  disabled: boolean
  onCountChange: (n: number) => void
}

const t = T.files

const GROUPS: { kind: ClientFileKind; label: string; hint: string }[] = [
  { kind: 'logo', label: t.logo, hint: t.logoHint },
  { kind: 'photo', label: t.photo, hint: t.photoHint },
  { kind: 'other', label: t.other, hint: t.otherHint },
]

type ErrorCode = keyof typeof t.errors

export function FilesSection({
  token,
  initial,
  disabled,
  onCountChange,
}: Props) {
  const [items, setItems] = useState<FileDTO[]>(initial)
  const [progress, setProgress] = useState<string | null>(null)
  const [errors, setErrors] = useState<string[]>([])

  // Avisa o resumo do topo sempre que a lista muda.
  const count = items.length
  useEffect(() => {
    onCountChange(count)
  }, [count, onCountChange])

  async function uploadOne(file: File, kind: ClientFileKind): Promise<FileDTO> {
    const fail = (code: ErrorCode) => new Error(t.errors[code](file.name))
    if (!isAllowedFile(file.name)) throw fail('file_type')
    if (file.size === 0) throw fail('file_empty')
    if (file.size > LIMITS.maxFileBytes) throw fail('file_too_big')

    const urlRes = await fetch(`/api/cliente/${token}/files/upload-url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename: file.name, sizeBytes: file.size }),
    })
    const urlData = await urlRes.json().catch(() => ({}))
    if (!urlRes.ok) {
      throw fail(urlData.error in t.errors ? urlData.error : 'generic')
    }

    const mimeType = file.type || 'application/octet-stream'
    const putRes = await fetch(urlData.signedUrl, {
      method: 'PUT',
      body: file,
      headers: { 'Content-Type': mimeType, 'x-upsert': 'false' },
    })
    if (!putRes.ok) throw fail('generic')

    const regRes = await fetch(`/api/cliente/${token}/files`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: file.name,
        mimeType,
        storagePath: urlData.path,
        kind,
      }),
    })
    const regData = await regRes.json().catch(() => ({}))
    if (!regRes.ok) {
      throw fail(regData.error in t.errors ? regData.error : 'generic')
    }
    return {
      id: regData.id,
      kind,
      filename: file.name,
      sizeBytes: regData.sizeBytes ?? file.size,
    }
  }

  async function handleFiles(list: FileList | null, kind: ClientFileKind) {
    if (!list || list.length === 0) return
    setErrors([])
    const failed: string[] = []
    for (const file of Array.from(list)) {
      setProgress(t.uploading(file.name))
      try {
        const dto = await uploadOne(file, kind)
        setItems((prev) => [...prev, dto])
      } catch (err) {
        failed.push((err as Error).message || t.errors.generic(file.name))
      }
    }
    setProgress(null)
    setErrors(failed)
  }

  async function remove(file: FileDTO) {
    if (!window.confirm(t.confirmRemove(file.filename))) return
    setErrors([])
    try {
      const res = await fetch(`/api/cliente/${token}/files/${file.id}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error()
      setItems((prev) => prev.filter((f) => f.id !== file.id))
    } catch {
      setErrors([T.common.networkError])
    }
  }

  const busy = progress !== null

  return (
    <SectionCard
      id="ficheiros"
      number={2}
      title={t.title}
      lead={t.lead}
      badge={
        <Pill tone={items.length > 0 ? 'done' : 'todo'}>
          {T.status.files(items.length)}
        </Pill>
      }
    >
      <div className="flex flex-col gap-8">
        {GROUPS.map((g) => (
          <FileGroup
            key={g.kind}
            token={token}
            label={g.label}
            hint={g.hint}
            files={items.filter((f) => f.kind === g.kind)}
            disabled={disabled || busy}
            readOnly={disabled}
            onPick={(list) => handleFiles(list, g.kind)}
            onRemove={remove}
          />
        ))}

        {progress && (
          <p role="status" className="text-sm font-medium text-ink">
            {progress}
          </p>
        )}
        <Feedback problems={errors} />
        <p className="text-xs text-ink-dim">{t.limits}</p>
      </div>
    </SectionCard>
  )
}

function FileGroup({
  token,
  label,
  hint,
  files,
  disabled,
  readOnly,
  onPick,
  onRemove,
}: {
  token: string
  label: string
  hint: string
  files: FileDTO[]
  disabled: boolean
  readOnly: boolean
  onPick: (list: FileList | null) => void
  onRemove: (file: FileDTO) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div>
      <p className="text-sm font-medium text-ink">{label}</p>
      <p className="mt-1 text-sm text-ink-muted">{hint}</p>

      {files.length > 0 ? (
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {files.map((f) => (
            <li
              key={f.id}
              className="overflow-hidden rounded-xl border border-rule-soft bg-canvas"
            >
              <a
                href={`/api/cliente/${token}/files/${f.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex aspect-square items-center justify-center bg-canvas-card"
                aria-label={`${t.open} ${f.filename}`}
              >
                {isImageFile(f.filename) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`/api/cliente/${token}/files/${f.id}`}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="font-mono text-xs uppercase tracking-[0.14em] text-ink-muted">
                    {f.filename.split('.').pop()}
                  </span>
                )}
              </a>
              <div className="flex items-center justify-between gap-2 px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-xs text-ink" title={f.filename}>
                    {f.filename}
                  </p>
                  <p className="font-mono text-[10px] text-ink-dim">
                    {formatBytes(f.sizeBytes)}
                  </p>
                </div>
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => onRemove(f)}
                    disabled={disabled}
                    aria-label={`${t.remove} ${f.filename}`}
                    title={t.remove}
                    className="h-9 w-9 shrink-0 rounded-full border border-rule text-base text-ink-muted transition hover:bg-canvas-card hover:text-ink disabled:opacity-40"
                  >
                    ×
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-ink-dim">{t.empty}</p>
      )}

      {!readOnly && (
        <>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={FILE_ACCEPT}
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              onPick(e.target.files)
              e.target.value = ''
            }}
          />
          <button
            type="button"
            className={`${secondaryButton} mt-3`}
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
          >
            {t.choose}
            <span className="sr-only"> · {label}</span>
          </button>
        </>
      )}
    </div>
  )
}
