'use client'

import { IconArrowRight, IconCheck } from '@tabler/icons-react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'

import { Reveal } from '@/components/ui/Reveal'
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

export function Express() {
  const t = useTranslations('Index.express')
  const bullets = ['b1', 'b2', 'b3'] as const

  return (
    <section id="express" className="border-b border-rule-soft py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="card-gradient relative isolate grid grid-cols-1 items-center gap-10 overflow-hidden p-6 sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:p-14">
          <div className="hero-mesh pointer-events-none absolute inset-0 -z-10 opacity-80" />

          <div>
            <div className="inline-flex items-center gap-2">
              <span className="h-px w-6 bg-coral" />
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-coral sm:text-[11px] sm:tracking-[0.22em]">
                {t('eyebrow')}
              </span>
            </div>

            <h2 className="mt-5 text-balance text-3xl font-semibold leading-[1.06] tracking-tighter2 sm:text-5xl">
              <span className="text-gradient block">{t('titlePre')}</span>
              <span className="text-gradient-accent block pb-1">
                {t('titleEm')}
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-pretty text-sm text-ink-muted sm:text-lg">
              {t('lede')}
            </p>

            <ul className="mt-6 flex flex-col gap-3">
              {bullets.map((key) => (
                <li
                  key={key}
                  className="flex items-start gap-3 text-sm text-ink-soft sm:text-base"
                >
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-coral/15 text-coral">
                    <IconCheck size={13} stroke={3} />
                  </span>
                  {t(key)}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href={`${EXPRESS_URL}/#rascunho`}
                className="btn-glow group inline-flex h-11 items-center justify-center gap-2 rounded-full bg-coral px-6 text-sm font-medium text-white transition hover:bg-coral-soft"
              >
                {t('ctaPrimary')}
                <IconArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </a>
              <a
                href={`${EXPRESS_URL}/#planos`}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-rule px-6 text-sm font-medium text-ink transition hover:bg-canvas-elev"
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
            className="relative mx-auto h-[300px] w-full max-w-[420px] sm:h-[400px]"
          >
            {phones.map((p) => (
              <div
                key={p.src}
                className={`absolute aspect-[1/2.04] rounded-[26px] border border-rule bg-black p-1.5 shadow-2xl shadow-black/60 sm:rounded-[32px] ${p.cls}`}
              >
                <div className="relative h-full w-full overflow-hidden rounded-[20px] sm:rounded-[26px]">
                  <Image
                    src={p.src}
                    alt=""
                    fill
                    sizes="200px"
                    className="object-cover object-top"
                  />
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
