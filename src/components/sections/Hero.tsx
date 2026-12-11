'use client'

import { IconArrowRight } from '@tabler/icons-react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'

import { EXPRESS_URL } from '@/data/express'

export function Hero() {
  const t = useTranslations('Index.hero')

  return (
    <section
      id="home"
      className="relative isolate overflow-hidden border-b border-rule-soft pt-24 sm:pt-28"
    >
      {/* hero mesh + grid */}
      <div className="hero-mesh pointer-events-none absolute inset-0 -z-10" />
      <div className="bg-grid-pattern mask-fade-y pointer-events-none absolute inset-0 -z-10" />
      <div className="beam-top absolute inset-x-0 top-16 h-px" />

      <div className="mx-auto flex max-w-5xl flex-col items-center px-4 pb-20 pt-10 text-center sm:px-6 sm:pb-28 sm:pt-16 md:pt-20">
        <h1 className="text-balance text-[2.25rem] font-semibold leading-[1.05] tracking-tighter2 sm:text-6xl md:text-[5rem]">
          <span className="text-gradient block">{t('titlePre')}</span>
          <span className="text-gradient-accent block pb-2">
            {t('titleEm')}
          </span>
        </h1>

        <p className="mt-5 max-w-2xl text-pretty text-sm text-ink-muted sm:mt-7 sm:text-lg">
          {t('lede')}
        </p>

        {/* two doors: local business (Express) or custom project */}
        <div className="mt-8 grid w-full max-w-3xl grid-cols-1 gap-3 text-left sm:mt-10 sm:grid-cols-2">
          <a
            href={`${EXPRESS_URL}/#rascunho`}
            className="card-gradient group relative isolate flex flex-col gap-2 overflow-hidden p-5 transition hover:bg-canvas-card sm:p-6"
          >
            <span className="pointer-events-none absolute -right-14 -top-14 -z-10 h-40 w-40 rounded-full bg-coral/25 blur-3xl" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-coral">
              {t('doorLocalTag')}
            </span>
            <span className="text-lg font-semibold tracking-tight text-ink sm:text-xl">
              {t('doorLocalTitle')}
            </span>
            <span className="mb-3 text-sm leading-relaxed text-ink-muted">
              {t('doorLocalDesc')}
            </span>
            <span className="btn-glow mt-auto inline-flex h-10 w-fit items-center gap-2 rounded-full bg-coral px-5 text-sm font-medium text-white transition group-hover:bg-coral-soft">
              {t('doorLocalCta')}
              <IconArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </span>
          </a>

          <Link
            href="#contact"
            className="card-gradient group relative flex flex-col gap-2 overflow-hidden p-5 transition hover:bg-canvas-card sm:p-6"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
              {t('doorCustomTag')}
            </span>
            <span className="text-lg font-semibold tracking-tight text-ink sm:text-xl">
              {t('doorCustomTitle')}
            </span>
            <span className="mb-3 text-sm leading-relaxed text-ink-muted">
              {t('doorCustomDesc')}
            </span>
            <span className="mt-auto inline-flex h-10 w-fit items-center gap-2 rounded-full border border-rule px-5 text-sm font-medium text-ink transition group-hover:bg-canvas-elev">
              {t('doorCustomCta')}
              <IconArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </span>
          </Link>
        </div>

        {/* meta row */}
        <dl className="mt-12 grid w-full max-w-4xl grid-cols-2 gap-x-2 gap-y-6 border-t border-rule-soft pt-6 sm:mt-16 sm:grid-cols-4 sm:gap-8 sm:pt-8">
          <Meta value="14" label={t('metaYears')} />
          <Meta value="1000+" label={t('metaProjects')} />
          <Meta value="48h" label={t('metaOnline')} />
          <Meta value="€29" label={t('metaPrice')} />
        </dl>
      </div>
    </section>
  )
}

function Meta({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <div className="text-gradient-accent text-2xl font-semibold tracking-tighter2 sm:text-4xl">
        {value}
      </div>
      <div className="max-w-[11rem] font-mono text-[9px] uppercase leading-tight tracking-[0.14em] text-ink-muted sm:text-[11px] sm:tracking-[0.16em]">
        {label}
      </div>
    </div>
  )
}
