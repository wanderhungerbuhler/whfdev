'use client'

import { IconArrowUpRight } from '@tabler/icons-react'
import Image, { type StaticImageData } from 'next/image'
import Link from 'next/link'
import { useTranslations } from 'next-intl'

import ExpressoSvg from '@/assets/expresso.svg'
import PemMovelImg from '@/assets/pemmovel.png'
import SicNoticiasSvg from '@/assets/sicnoticias.svg'
import SpmsAppImg from '@/assets/spms-app.png'
import ZionStorySvg from '@/assets/zionstory.svg'
import { Reveal } from '@/components/ui/Reveal'
import { BRANDS } from '@/data/brands'

import { SectionHeader } from './SectionHeader'

type Case = {
  title: string
  role: string
  hint: string
  href?: string
  // Either a full preview image (cover) or a centered logo over a gradient
  preview?: string
  logo?: StaticImageData
  gradient: string
}

const featured: Case[] = [
  {
    title: 'Gestal',
    role: 'SaaS · Plataforma para alojamento local',
    hint: 'Check-in digital, AIMA, faturação e taxas turísticas para Portugal.',
    href: 'https://gestal.app',
    preview: '/gestal-app.png',
    gradient: 'from-stone-100/10 to-amber-200/5',
  },
  {
    title: 'Ria Casa',
    role: 'Web · Marca de serviços de limpeza',
    hint: 'Limpeza doméstica profissional em Aveiro, Portugal.',
    href: 'https://riacasa.pt',
    preview: '/riacasa.png',
    gradient: 'from-emerald-700/20 to-emerald-400/5',
  },
  {
    title: 'Futebolada',
    role: 'iOS · Android · App nativo',
    hint: 'Encontre as melhores partidas de futebol entre amigos.',
    preview: '/futebolada.png',
    gradient: 'from-emerald-500/15 to-neutral-900/40',
  },
  {
    title: 'Dra. Paloma Hungerbühler',
    role: 'Web · Site institucional · Advocacia',
    hint: 'Landing page premium para escritório de advocacia em Nova Iguaçu, RJ.',
    href: 'https://drapaloma.adv.br',
    preview: '/drapaloma.png',
    gradient: 'from-amber-400/15 to-yellow-200/5',
  },
]

const selected: Case[] = [
  {
    title: 'SIC Notícias',
    role: 'iOS · Android · App Store',
    hint: 'Veículo de notícias #1 em Portugal.',
    href: 'https://apps.apple.com/pt/app/sic-not%C3%ADcias/id1478878799?l=en-GB',
    logo: SicNoticiasSvg,
    gradient: 'from-coral-orange/15 to-coral/5',
  },
  {
    title: 'PEM Móvel',
    role: 'iOS · Android · SPMS',
    hint: 'Prescrição eletrónica de medicamentos do Serviço Nacional de Saúde.',
    href: 'https://apps.apple.com/pt/app/pem-m%C3%B3vel/id1432889918',
    logo: PemMovelImg,
    gradient: 'from-coral-orange/15 to-coral-pink/5',
  },
  {
    title: 'SPMS',
    role: 'Apps · Saúde pública · Portugal',
    hint: 'Serviços Partilhados do Ministério da Saúde.',
    href: 'https://www.spms.min-saude.pt/',
    logo: SpmsAppImg,
    gradient: 'from-coral-pink/15 to-coral/5',
  },
  {
    title: 'Zion Story',
    role: 'App nativo · App Store + Play Store',
    hint: 'Plataforma de conteúdo religioso.',
    href: 'https://apps.apple.com/pt/app/zion-story/id6476232761?l=en-GB',
    logo: ZionStorySvg,
    gradient: 'from-coral/15 to-coral-pink/5',
  },
  {
    title: 'Expresso',
    role: 'Aplicativo de leitura · iOS',
    hint: 'Semanário de referência em Portugal.',
    href: 'https://apps.apple.com/pt/app/expresso/id416836970?l=en-GB',
    logo: ExpressoSvg,
    gradient: 'from-coral-pink/15 to-coral-orange/5',
  },
]

function CaseCard({ c }: { c: Case }) {
  const cls =
    'card-gradient group relative flex flex-col overflow-hidden transition hover:bg-canvas-card'

  const body = (
    <>
      <div className="relative h-44 w-full overflow-hidden border-b border-rule-soft sm:h-56">
        <div
          className={`absolute inset-0 -z-10 bg-gradient-to-br ${c.gradient} opacity-90`}
        />
        <div className="bg-grid-pattern mask-fade-y absolute inset-0 -z-10 opacity-40" />

        {c.preview ? (
          <Image
            src={c.preview}
            alt={c.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover object-top transition duration-500 group-hover:scale-[1.03]"
          />
        ) : null}

        {c.preview && (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas-elev/80 via-transparent to-transparent" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-semibold tracking-tight">{c.title}</h3>
          {c.href && (
            <IconArrowUpRight
              size={18}
              className="shrink-0 text-ink-dim transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-coral"
            />
          )}
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-muted">
          {c.role}
        </p>
        <p className="mt-1 text-sm text-ink-soft">{c.hint}</p>
      </div>
    </>
  )

  if (!c.href) return <div className={cls}>{body}</div>

  return (
    <Link href={c.href} target="_blank" rel="noreferrer" className={cls}>
      {body}
    </Link>
  )
}

// App cases: the phone is large and bleeds off the bottom of its panel, so the
// card never shows a small mockup lost in empty space. Side by side on phones,
// stacked from the sm breakpoint up.
function AppCard({ c }: { c: Case }) {
  const cls =
    'card-gradient group relative flex w-full overflow-hidden transition hover:bg-canvas-card sm:flex-col'

  const body = (
    <>
      <div className="relative min-h-[152px] w-[38%] shrink-0 self-stretch overflow-hidden border-r border-rule-soft sm:h-64 sm:w-full sm:border-b sm:border-r-0">
        <div
          className={`absolute inset-0 bg-gradient-to-br ${c.gradient}`}
        />
        <div className="bg-grid-pattern absolute inset-0 opacity-60" />
        {c.logo && (
          <Image
            src={c.logo}
            alt=""
            sizes="(max-width: 640px) 40vw, 220px"
            className="absolute left-1/2 top-4 h-auto w-[74%] max-w-none -translate-x-1/2 drop-shadow-xl transition duration-500 group-hover:-translate-y-1 sm:top-7 sm:w-[46%]"
          />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 p-4 sm:justify-start sm:gap-2 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-semibold tracking-tight">{c.title}</h3>
          {c.href && (
            <IconArrowUpRight
              size={18}
              className="shrink-0 text-ink-dim transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-coral"
            />
          )}
        </div>
        <p className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-ink-muted sm:text-[11px] sm:tracking-[0.16em]">
          {c.role}
        </p>
        <p className="mt-0.5 text-sm text-ink-soft sm:mt-1">{c.hint}</p>
      </div>
    </>
  )

  if (!c.href) return <div className={cls}>{body}</div>

  return (
    <Link href={c.href} target="_blank" rel="noreferrer" className={cls}>
      {body}
    </Link>
  )
}

export function Work() {
  const t = useTranslations('Index.work')

  return (
    <section id="work" className="relative border-b border-rule-soft py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <SectionHeader
            eyebrow={t('eyebrow')}
            title={t('title')}
            lede={t('lede')}
          />
        </Reveal>

        <Reveal delay={0.1}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4">
            {featured.map((c) => (
              <CaseCard key={c.title} c={c} />
            ))}
          </div>
        </Reveal>

        <Reveal>
          <div className="mt-16 flex items-center gap-3">
            <span className="h-px flex-1 bg-rule-soft" />
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-muted">
              {t('moreLabel')}
            </span>
            <span className="h-px flex-1 bg-rule-soft" />
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            {selected.map((c) => (
              <div
                key={c.title}
                className="flex w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(20%-0.8rem)]"
              >
                <AppCard c={c} />
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal>
          <div className="mt-20 flex items-center gap-3">
            <span className="h-px flex-1 bg-rule-soft" />
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-muted">
              {t('clientsLabel')}
            </span>
            <span className="h-px flex-1 bg-rule-soft" />
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {BRANDS.map((b) => (
              <li
                key={b.alt}
                title={b.alt}
                className="card-gradient flex h-24 items-center justify-center p-3 transition hover:bg-canvas-card sm:h-32 sm:p-4"
              >
                <Image
                  src={b.src}
                  alt={b.alt}
                  quality={100}
                  className={`brand-logo ${b.dark ? 'brand-logo-dark ' : ''}max-h-12 w-auto max-w-full object-contain opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0 sm:max-h-20`}
                />
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
