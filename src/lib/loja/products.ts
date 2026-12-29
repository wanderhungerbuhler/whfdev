/**
 * Produtos digitais de Portugal e Espanha vendidos em /loja/<slug>/comprar.
 * Para mudar um preço, mude `priceCents` (cêntimos de euro, IVA incluído) e publique.
 * Os PDFs ficam no Vercel Blob PRIVADO em loja/<slug>/<ficheiro> (nunca no repositório).
 */
export const STORE_PROJECT = 'lowticket'

/** 'es': espanhol de Espanha. 'br': português do Brasil. */
export type Lang = 'es' | 'br'

export type Product = {
  slug: string
  name: string
  priceCents: number
  /** Sem valor: euros. Em dólares o checkout aceita só cartão e não fala em IVA. */
  currency?: 'usd'
  salesUrl: string
  /** Sem pixel: a página de obrigado não mede nada nem pede cookies. */
  pixelId?: string
  /** Língua do checkout, da página de obrigado e do e-mail. Sem valor: português de Portugal. */
  lang?: Lang
  /** Cores da página de venda (--dk e --cta), usadas no checkout. */
  background: string
  button: string
  /** Nome do ficheiro (igual no Blob e no download) e o texto do botão. */
  files: { file: string; label: string }[]
  /** Nome curto no topo do checkout, quando `name` é comprido. */
  shortName?: string
  /** Oferta mostrada na página de obrigado depois de pagar este produto. */
  offer?: { slug: string; title: string; text: string; cta: string }
}

const list: Product[] = [
  {
    slug: 'fichas-de-tosquia',
    name: 'Fichas de Tosquia',
    priceCents: 990,
    salesUrl: 'https://fichas-de-tosquia.whfdev.com/',
    pixelId: '1785977222500481',
    background: '#0E3431',
    button: '#D9562B',
    files: [
      { file: 'Fichas-de-Tosquia.pdf', label: 'Fichas de Tosquia' },
      { file: 'Menu-de-Cortes.pdf', label: 'Menu de Cortes' },
    ],
  },
  {
    slug: 'doces-da-avo',
    name: 'Doces da Avó Sem Açúcar',
    priceCents: 690,
    salesUrl: 'https://doces-da-avo.vercel.app/',
    pixelId: '29305514959077346',
    background: '#152B52',
    button: '#C8412B',
    files: [{ file: 'Doces-da-Avo-Sem-Acucar.pdf', label: 'Doces da Avó Sem Açúcar' }],
  },
  {
    slug: 'limpeza-portugal',
    name: 'Como abrir uma empresa de limpeza em Portugal',
    priceCents: 1490,
    salesUrl: 'https://www.riacasa.pt/ebook-empresa-limpeza/',
    pixelId: '1873957946943984',
    background: '#2C3D20',
    button: '#4A612C',
    files: [
      {
        file: 'Como-abrir-uma-empresa-de-limpeza-em-Portugal-Edicao-Portugal.pdf',
        label: 'Guia: empresa de limpeza em Portugal',
      },
      { file: 'Acesso-App-Plano-de-Abertura.pdf', label: 'Acesso à app Plano de Abertura' },
    ],
    offer: {
      slug: 'kit-modelos-limpeza',
      title: 'Poupe tempo com os primeiros clientes',
      text: 'Orçamento, termo de serviço e folheto para editar no Word, uma calculadora de preços em Excel e um guia com 24 mensagens prontas.',
      cta: 'Quero o Kit Modelos',
    },
  },
  {
    slug: 'kit-modelos-limpeza',
    name: 'Kit Modelos – Orçamento, contrato, folheto e mensagens para limpeza',
    shortName: 'Kit Modelos para limpeza',
    priceCents: 690,
    salesUrl: 'https://www.riacasa.pt/ebook-empresa-limpeza/',
    pixelId: '1873957946943984',
    background: '#2C3D20',
    button: '#4A612C',
    files: [
      { file: 'Guia-Kit-Modelos.pdf', label: 'Guia do Kit, com as mensagens (PDF)' },
      { file: 'Calculadora-de-precos-e-registos.xlsx', label: 'Calculadora de preços (Excel)' },
      { file: 'Orcamento-editavel.docx', label: 'Orçamento (Word)' },
      { file: 'Termo-de-servico-editavel.docx', label: 'Termo de serviço (Word)' },
      { file: 'Folheto-editavel.docx', label: 'Folheto (Word)' },
    ],
  },
  {
    slug: 'limpeza-espanha',
    name: 'Cómo abrir una empresa de limpieza en España',
    lang: 'es',
    pixelId: '1873957946943984',
    priceCents: 1490,
    salesUrl: 'https://www.riacasa.pt/ebook-empresa-limpeza/es/',
    background: '#2C3D20',
    button: '#4A612C',
    files: [
      { file: 'Como-abrir-una-empresa-de-limpieza-en-Espana.pdf', label: 'Ebook: empresa de limpieza en España' },
      { file: 'Acceso-App-Plan-de-apertura.pdf', label: 'Acceso a la app Plan de apertura' },
    ],
  },
  {
    slug: 'limpeza-eua',
    name: 'Como abrir uma empresa de limpeza nos EUA',
    priceCents: 990,
    currency: 'usd',
    lang: 'br',
    pixelId: '1873957946943984',
    salesUrl: 'https://www.riacasa.pt/ebook-empresa-limpeza/us/',
    background: '#2C3D20',
    button: '#4A612C',
    files: [
      {
        file: 'Como-abrir-uma-empresa-de-limpeza-nos-EUA-Edicao-EUA.pdf',
        label: 'Guia: empresa de limpeza nos EUA',
      },
    ],
  },
  {
    slug: 'fritas-de-cookie-pt',
    name: 'Fritas de Cookie',
    priceCents: 990,
    salesUrl: 'https://fritas-de-cookie-pt.whfdev.com/',
    pixelId: '1645294326861861',
    background: '#33170C',
    button: '#D42F3F',
    files: [
      { file: 'Fritas-de-Cookie-Livro.pdf', label: 'Livro Fritas de Cookie' },
      { file: 'Bonus-2-Kit-Festa-Imprimivel.pdf', label: 'Bónus: Kit Festa para imprimir' },
    ],
  },
]

export function getProduct(slug: string | null | undefined): Product | null {
  return list.find((p) => p.slug === slug) ?? null
}

/** Imagem quadrada do produto (public/loja/), em URL pública porque é o Stripe que a lê. */
export const productImage = (p: Product) => `https://www.whfdev.com/loja/${p.slug}.jpg`

const CONTENT_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
}

export const contentType = (file: string) =>
  CONTENT_TYPES[file.split('.').pop() ?? ''] ?? 'application/octet-stream'

export const formatEur = (cents: number) => `${(cents / 100).toFixed(2).replace('.', ',')} €`

/** Garantia comercial de 15 dias (decisão de 29/12/2026): os produtos com página de venda. */
export const hasGuarantee = (p: Product) =>
  ['fichas-de-tosquia', 'doces-da-avo', 'limpeza-portugal', 'limpeza-espanha', 'limpeza-eua', 'fritas-de-cookie-pt'].includes(p.slug)

export const blobPath = (p: Product, file: string) => `loja/${p.slug}/${file}`
