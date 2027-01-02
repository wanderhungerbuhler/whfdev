/**
 * Produtos digitais de Portugal e Espanha vendidos em /loja/<slug>/comprar.
 * Para mudar um preço, mude `priceCents` (cêntimos de euro, IVA incluído) e publique.
 * Os PDFs ficam no Vercel Blob PRIVADO em loja/<slug>/<ficheiro> (nunca no repositório).
 */
export const STORE_PROJECT = 'lowticket'

/** 'es': espanhol de Espanha. 'br': português do Brasil. */
export type Lang = 'es' | 'br'

/** Cara de um parceiro na página de obrigado e no e-mail (nome no topo e cores). */
export type Brand = { name: string; background: string; text: string; button: string; buttonText: string }

export type Product = {
  slug: string
  name: string
  /** Texto por baixo do nome no checkout. */
  description?: string
  /** Sem valor: a moldura da WHFDEV. */
  brand?: Brand
  /** Fim do nome na fatura do cartão ("WHFDEV.COM* <sufixo>", até 22 no total). Sem valor: só o da conta. */
  statementSuffix?: string
  priceCents: number
  /**
   * Sem valor: euros. Em dólares o checkout aceita só cartão e não fala em IVA.
   * Em reais (Brasil) usa os métodos da conta (cartão e Pix) e não fala em IVA.
   */
  currency?: 'usd' | 'brl'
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
  /**
   * Extra com botão "Adicionar" dentro do checkout (optional_items do Stripe, que só
   * aceita um Price já criado: metadata project=lowticket e produto=<slug do extra>).
   */
  bump?: { slug: string; priceId: string }
  /** Aplicação web incluída: o código vem da variável de ambiente `codeEnv` (nunca no repositório). */
  app?: { url: string; codeEnv: string }
  /** Subir quando a imagem mudar com o mesmo nome: o Stripe guarda a antiga em cache. */
  imageVersion?: number
  /** Ficheiro em public/loja/, quando não é `<slug>.jpg`. */
  image?: string
  /** Só se vende como extra: não tem link de compra próprio. */
  bumpOnly?: boolean
}

const ROTA_LEGAL: Omit<Product, 'slug' | 'priceCents'> = {
  name: 'Guia Rota Legal Europa em PDF',
  shortName: 'Guia Rota Legal Europa em PDF',
  description:
    'Guia em PDF, edição 2027. 80 páginas, 19 caminhos legais (10 em Portugal e 9 na Espanha), com documentos, custos, passo a passo e links oficiais. Conteúdo informativo, não é consulta jurídica e não garante visto.',
  lang: 'br',
  salesUrl: 'https://rotalegaleuropa.com',
  background: '#001a43',
  button: '#ffc632',
  brand: { name: 'Rota Legal Europa', background: '#001a43', text: '#fff6e6', button: '#ffc632', buttonText: '#001a43' },
  statementSuffix: 'ROTA LEGAL',
  image: 'rota-legal-capa-2027.jpg',
  pixelId: '1733040028351331',
  files: [{ file: 'Rota-Legal-Portugal-ou-Espanha.pdf', label: 'Guia Rota Legal Europa (PDF)' }],
}

const list: Product[] = [
  // Guia do canal Rota Legal: o mesmo PDF em euros (Europa), reais (Brasil) e dólares (resto do mundo).
  { ...ROTA_LEGAL, slug: 'rota-legal', priceCents: 990 },
  { ...ROTA_LEGAL, slug: 'rota-legal-br', priceCents: 4700, currency: 'brl' },
  { ...ROTA_LEGAL, slug: 'rota-legal-us', priceCents: 990, currency: 'usd' },
  // Edición en español para Latinoamérica (el mismo enlace /guia la elige por país).
  {
    ...ROTA_LEGAL,
    slug: 'rota-legal-es',
    priceCents: 990,
    currency: 'usd',
    lang: 'es',
    name: 'Guía Rota Legal Europa en PDF',
    shortName: 'Guía Rota Legal Europa en PDF',
    description:
      'Guía en PDF, edición 2027. 19 caminos legales (9 en España y 10 en Portugal), con requisitos, documentos, costos, paso a paso y enlaces oficiales. Contenido informativo, no es asesoría jurídica y no garantiza visado.',
    image: 'rota-legal-es.jpg',
    files: [{ file: 'Guia-Rota-Legal-Europa-ES.pdf', label: 'Guía Rota Legal Europa (PDF)' }],
  },
  {
    slug: 'fichas-de-tosquia',
    name: 'Fichas de Tosquia',
    priceCents: 990,
    salesUrl: 'https://fichas-de-tosquia.whfdev.com/',
    pixelId: '1785977222500481',
    bump: { slug: 'kit-balcao-fichas', priceId: 'price_1Us9NHIaeL9KflSk9N2i3mFi' },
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
    bump: { slug: 'mesa-de-festa-sem-acucar', priceId: 'price_1Us9NGIaeL9KflSkPoj7vqG0' },
    background: '#152B52',
    button: '#C8412B',
    files: [{ file: 'Doces-da-Avo-Sem-Acucar.pdf', label: 'Doces da Avó Sem Açúcar' }],
  },
  {
    slug: 'limpeza-portugal',
    name: 'Como abrir uma empresa de limpeza em Portugal',
    priceCents: 990,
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
    bump: { slug: 'kit-modelos-limpeza', priceId: 'price_1Us9NEIaeL9KflSk2ng71sZs' },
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
    priceCents: 990,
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
  {
    slug: 'tiktok-shop',
    name: 'TikTok Shop do zero à loja aberta',
    imageVersion: 2,
    priceCents: 4990,
    salesUrl: 'https://tiktokshop.whfdev.com/',
    pixelId: '1600027085488857',
    background: '#0E1017',
    button: '#FF3B6B',
    app: { url: 'https://app-tiktokshop.whfdev.com', codeEnv: 'LOJA_TIKTOK_APP_CODE' },
    files: [{ file: 'TikTok-Shop-do-zero-a-loja-aberta.pdf', label: 'Guia: TikTok Shop do zero à loja aberta' }],
    bump: { slug: 'kit-guioes-tiktok', priceId: 'price_1UsLs8IaeL9KflSkG6U3JnzZ' },
    offer: {
      slug: 'kit-guioes-tiktok',
      title: 'Grave os primeiros vídeos com um guião',
      text: 'Kit de guiões UGC em PDF, para gravar vídeos para o TikTok Shop sem ficar a olhar para a câmara sem saber o que dizer.',
      cta: 'Quero o Kit de guiões UGC',
    },
  },
  {
    slug: 'kit-guioes-tiktok',
    name: 'Kit de guiões UGC',
    priceCents: 990,
    salesUrl: 'https://tiktokshop.whfdev.com/',
    pixelId: '1600027085488857',
    background: '#0E1017',
    button: '#FF3B6B',
    files: [{ file: 'TikTok-Shop-kit-guioes-UGC.pdf', label: 'Kit de guiões UGC' }],
  },
  {
    slug: 'tiktok-shop-es',
    name: 'TikTok Shop de cero a tienda abierta',
    lang: 'es',
    priceCents: 990,
    salesUrl: 'https://guia-tienda-es.whfdev.com/',
    pixelId: '1600027085488857',
    background: '#0E1017',
    button: '#FF3B6B',
    app: { url: 'https://app-tiktokshop-es.whfdev.com', codeEnv: 'LOJA_TIKTOK_ES_APP_CODE' },
    files: [{ file: 'TikTok-Shop-de-cero-a-tienda-abierta.pdf', label: 'Guía: TikTok Shop de cero a tienda abierta' }],
    bump: { slug: 'kit-guiones-tiktok-es', priceId: 'price_1UsV3hIaeL9KflSkahol9h1V' },
    offer: {
      slug: 'kit-guiones-tiktok-es',
      title: 'Graba tus primeros vídeos con un guion',
      text: 'Kit de guiones UGC en PDF para grabar vídeos para TikTok Shop sin quedarte mirando a la cámara sin saber qué decir.',
      cta: 'Quiero el Kit de guiones UGC',
    },
  },
  {
    slug: 'kit-guiones-tiktok-es',
    name: 'Kit de guiones UGC',
    lang: 'es',
    priceCents: 990,
    salesUrl: 'https://guia-tienda-es.whfdev.com/',
    pixelId: '1600027085488857',
    background: '#0E1017',
    button: '#FF3B6B',
    files: [{ file: 'TikTok-Shop-kit-guiones-UGC-ES.pdf', label: 'Kit de guiones UGC' }],
  },
  {
    slug: 'tiktok-shop-br',
    name: 'TikTok Shop do zero à loja aberta',
    lang: 'br',
    currency: 'brl',
    priceCents: 2700,
    salesUrl: 'https://guia-loja-br.whfdev.com/',
    pixelId: '1600027085488857',
    background: '#0E1017',
    button: '#FF3B6B',
    app: { url: 'https://app-tiktokshop-br.whfdev.com', codeEnv: 'LOJA_TIKTOK_BR_APP_CODE' },
    files: [{ file: 'TikTok-Shop-do-zero-a-loja-aberta-BR.pdf', label: 'Guia: TikTok Shop do zero à loja aberta' }],
    bump: { slug: 'kit-roteiros-tiktok-br', priceId: 'price_1UsmlKIaeL9KflSk7ysTxsNt' },
    offer: {
      slug: 'kit-roteiros-tiktok-br',
      title: 'Grave seus primeiros vídeos com roteiro',
      text: 'Kit de roteiros UGC em PDF para gravar vídeos para o TikTok Shop sem ficar olhando para a câmera sem saber o que dizer.',
      cta: 'Quero o Kit de roteiros UGC',
    },
  },
  {
    slug: 'kit-roteiros-tiktok-br',
    name: 'Kit de roteiros UGC',
    lang: 'br',
    currency: 'brl',
    priceCents: 1990,
    salesUrl: 'https://guia-loja-br.whfdev.com/',
    pixelId: '1600027085488857',
    background: '#0E1017',
    button: '#FF3B6B',
    files: [{ file: 'TikTok-Shop-kit-roteiros-UGC-BR.pdf', label: 'Kit de roteiros UGC' }],
  },
  {
    slug: 'mesa-de-festa-sem-acucar',
    name: 'Mesa de Festa Sem Açúcar',
    bumpOnly: true,
    priceCents: 490,
    salesUrl: 'https://doces-da-avo.vercel.app/',
    background: '#152B52',
    button: '#C8412B',
    files: [{ file: 'Mesa-de-Festa-Sem-Acucar.pdf', label: 'Mesa de Festa Sem Açúcar' }],
  },
  {
    slug: 'kit-balcao-fichas',
    name: 'Kit Balcão: fichas de atendimento para banho e tosquia',
    bumpOnly: true,
    priceCents: 490,
    salesUrl: 'https://fichas-de-tosquia.whfdev.com/',
    background: '#0E3431',
    button: '#D9562B',
    files: [{ file: 'Kit-Balcao-Fichas-de-Atendimento.pdf', label: 'Kit Balcão: fichas de atendimento' }],
  },
]

export function getProduct(slug: string | null | undefined): Product | null {
  return list.find((p) => p.slug === slug) ?? null
}

/** Imagem quadrada do produto (public/loja/), em URL pública porque é o Stripe que a lê. */
export const productImage = (p: Product) => 
  `https://www.whfdev.com/loja/${p.image ?? `${p.slug}.jpg`}${p.imageVersion ? `?v=${p.imageVersion}` : ''}`

const CONTENT_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
}

export const contentType = (file: string) =>
  CONTENT_TYPES[file.split('.').pop() ?? ''] ?? 'application/octet-stream'

export const formatEur = (cents: number) => `${(cents / 100).toFixed(2).replace('.', ',')} €`

/** Preço na moeda do produto (R$ 19,90 · 9,90 € · $9.90). */
export const formatPrice = (p: Product, cents: number) =>
  p.currency === 'brl' ? `R$ ${(cents / 100).toFixed(2).replace('.', ',')}` : p.currency === 'usd' ? `$${(cents / 100).toFixed(2)}` : formatEur(cents)

/** Garantia comercial de 15 dias (decisão de 29/12/2026): os produtos com página de venda. */
export const hasGuarantee = (p: Product) =>
  ['fichas-de-tosquia', 'doces-da-avo', 'limpeza-portugal', 'limpeza-espanha', 'limpeza-eua', 'fritas-de-cookie-pt', 'tiktok-shop', 'kit-guioes-tiktok', 'tiktok-shop-es', 'kit-guiones-tiktok-es', 'tiktok-shop-br', 'kit-roteiros-tiktok-br'].includes(p.slug)

/** Ficheiros a entregar, pela ordem dos links: os do produto e depois os do extra comprado. */
export function deliveryFiles(p: Product, withBump: boolean) {
  const extra = withBump ? getProduct(p.bump?.slug) : null
  return [p, ...(extra ? [extra] : [])].flatMap((owner) => owner.files.map((f) => ({ ...f, owner })))
}

/** Endereço e código da aplicação incluída. Lança se o código faltar: antes falhar e repetir do que entregar sem ele. */
export function appAccess(p: Product) {
  if (!p.app) return null
  const code = process.env[p.app.codeEnv]?.trim()
  if (!code) throw new Error(`${p.app.codeEnv} is not configured`)
  return { url: p.app.url, code }
}

export const blobPath = (p: Product, file: string) => `loja/${p.slug}/${file}`
