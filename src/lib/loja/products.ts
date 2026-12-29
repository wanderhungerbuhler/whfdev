/**
 * Produtos digitais de Portugal vendidos em /loja/<slug>/comprar.
 * Para mudar um preço, mude `priceCents` (cêntimos de euro, IVA incluído) e publique.
 * Os PDFs ficam no Vercel Blob PRIVADO em loja/<slug>/<ficheiro> (nunca no repositório).
 */
export const STORE_PROJECT = 'lowticket'

export type Product = {
  slug: string
  name: string
  priceCents: number
  salesUrl: string
  pixelId: string
  /** Cores da página de venda (--dk e --cta), usadas no checkout. */
  background: string
  button: string
  /** Nome do ficheiro (igual no Blob e no download) e o texto do botão. */
  files: { file: string; label: string }[]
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

export const blobPath = (p: Product, file: string) => `loja/${p.slug}/${file}`
