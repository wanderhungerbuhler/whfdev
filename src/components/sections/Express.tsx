'use client'

import { IconArrowRight, IconCheck } from '@tabler/icons-react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'

import { EXPRESS_URL } from '@/data/express'

const phones = [
  {
    src: '/express/drapaloma.jpg',
    cls: 'left-0 top-10 w-[40%] -rotate-6',
  },
  {
    src: '/express/riacasa.jpg',
    cls: 'left-[28%] top-0 z-10 w-[44%]',
  },
  {
    src: '/express/gestal.jpg',
    cls: 'right-0 top-12 w-[40%] rotate-6',
  },
]

const steps = ['s1', 's2', 's3'] as const
const included = ['b1', 'b2', 'b3'] as const

// Rendered without scroll-reveal on purpose: this block is the main entrance
// to Express and must be visible even before JavaScript loads.
export function Express() {
  const t = useTranslations('Index.express')

  return (
    <section id="express" className="border-b border-rule-soft py-16 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="card-gradient relative isolate overflow-hidden">
          <div className="hero-mesh pointer-events-none absolute inset-0 -z-10 opacity-80" />

          <div className="grid grid-cols-1 items-center gap-8 p-6 pb-0 sm:p-10 sm:pb-0 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:p-14 lg:pb-0">
            <div className="lg:pb-14">
              <div className="inline-flex items-center gap-2">
                <span className="h-px w-6 bg-coral" />
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-coral sm:text-[11px] sm:tracking-[0.22em]">
                  {t('eyebrow')}
                </span>
              </div>

              <h2 className="mt-5 text-balance text-[2rem] font-semibold leading-[1.06] tracking-tighter2 sm:text-5xl">
                <span className="text-gradient block">{t('titlePre')}</span>
                <span className="text-gradient-accent block pb-1">
                  {t('titleEm')}
                </span>
              </h2>

              <p className="mt-4 max-w-xl text-pretty text-[15px] leading-relaxed text-ink-muted sm:mt-5 sm:text-lg">
                {t('lede')}
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href={`${EXPRESS_URL}/#rascunho`}
                  className="btn-glow group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-coral px-6 text-[15px] font-medium text-white transition hover:bg-coral-soft sm:h-11 sm:text-sm"
                >
                  {t('ctaPrimary')}
                  <IconArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-0.5"
                  />
                </a>
                <a
                  href={`${EXPRESS_URL}/#planos`}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-rule px-6 text-[15px] font-medium text-ink transition hover:bg-canvas-elev sm:h-11 sm:text-sm"
                >
                  {t('ctaSecondary')}
                </a>
              </div>

              <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-dim">
                {t('note')}
              </p>
            </div>

            <div
              aria-hidden
              className="relative mx-auto h-[280px] w-full max-w-[420px] self-end [clip-path:inset(-80px_-80px_0_-80px)] sm:h-[400px]"
            >
              {phones.map((p) => (
                <div
                  key={p.src}
                  className={`absolute aspect-[1/2.04] rounded-[26px] border border-rule bg-black p-1.5 shadow-2xl shadow-black/30 sm:rounded-[32px] ${p.cls}`}
                >
                  <div className="relative h-full w-full overflow-hidden rounded-[20px] sm:rounded-[26px]">
                    <Image
                      src={p.src}
                      alt=""
                      fill
                      sizes="(min-width: 640px) 190px, 45vw"
                      className="object-cover object-top"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <ol className="relative grid grid-cols-1 gap-px border-t border-rule-soft bg-rule-soft sm:grid-cols-3">
            {steps.map((key, i) => (
              <li
                key={key}
                className="flex flex-col gap-2 bg-canvas-elev p-6 sm:p-8"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] tracking-[0.2em] text-ink-dim">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="rounded-full border border-coral/30 bg-coral/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-coral">
                    {t(`${key}Tag`)}
                  </span>
                </div>
                <h3 className="mt-2 text-lg font-semibold tracking-tight text-ink">
                  {t(`${key}Title`)}
                </h3>
                <p className="text-sm leading-relaxed text-ink-muted">
                  {t(`${key}Desc`)}
                </p>
              </li>
            ))}
          </ol>

          <ul className="relative flex flex-col gap-3 border-t border-rule-soft bg-canvas-elev px-6 py-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
            {included.map((key) => (
              <li
                key={key}
                className="flex items-start gap-2.5 text-sm text-ink-soft"
              >
                <span className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-coral/15 text-coral">
                  <IconCheck size={12} stroke={3} />
                </span>
                {t(key)}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
