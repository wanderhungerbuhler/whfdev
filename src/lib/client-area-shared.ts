/**
 * Área do cliente (WHFDEV Express): tipos, limites e validação partilhados
 * entre o servidor e o browser. Sem dependências de servidor.
 */

export const PLANS = ['essencial', 'negocio', 'unico'] as const
export type ClientPlan = (typeof PLANS)[number]

export const STAGES = ['briefing', 'producao', 'online', 'encerrado'] as const
export type ClientStage = (typeof STAGES)[number]

export const FILE_KINDS = ['logo', 'photo', 'other'] as const
export type ClientFileKind = (typeof FILE_KINDS)[number]

export const REQUEST_STATUSES = ['new', 'doing', 'done', 'extra'] as const
export type ClientRequestStatus = (typeof REQUEST_STATUSES)[number]

/* Rótulos do painel /admin (português do Brasil). */
export const PLAN_LABEL: Record<string, string> = {
  essencial: 'Essencial',
  negocio: 'Negócio',
  unico: 'Pagamento único',
}

export const STAGE_LABEL: Record<string, string> = {
  briefing: 'Briefing',
  producao: 'Em produção',
  online: 'Online',
  encerrado: 'Encerrado',
}

export const REQUEST_STATUS_LABEL: Record<string, string> = {
  new: 'Novo',
  doing: 'Em curso',
  done: 'Feito',
  extra: 'Fora do plano',
}

export const LIMITS = {
  maxFileBytes: 20 * 1024 * 1024,
  maxFiles: 40,
  maxServices: 30,
  maxRequestChars: 3000,
  /** Pedidos ainda por tratar, por cliente (trava abuso do link). */
  maxOpenRequests: 20,
  /** Rondas de ajustes antes de publicar (termos, secção 3). */
  preLaunchRounds: 2,
} as const

/** Extensões aceites no envio do cliente (imagens, vetores e documentos). */
export const ALLOWED_EXTENSIONS = [
  'jpg',
  'jpeg',
  'png',
  'webp',
  'gif',
  'heic',
  'heif',
  'svg',
  'pdf',
  'ai',
  'eps',
  'doc',
  'docx',
  'txt',
] as const

export const FILE_ACCEPT = ALLOWED_EXTENSIONS.map((e) => `.${e}`).join(',')

export function fileExtension(name: string): string {
  const m = /\.([a-z0-9]+)$/i.exec(name.trim())
  return m ? m[1].toLowerCase() : ''
}

export function isAllowedFile(name: string): boolean {
  return (ALLOWED_EXTENSIONS as readonly string[]).includes(
    fileExtension(name),
  )
}

export function isImageFile(name: string): boolean {
  return ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'].includes(
    fileExtension(name),
  )
}

/** Alterações pequenas incluídas por mês (termos, secção 2). */
export function monthlyAllowance(plan: string): number {
  if (plan === 'negocio') return 3
  if (plan === 'essencial') return 1
  return 0
}

/* ---------- Briefing ---------- */

export type BriefingService = { name: string; price: string; note: string }

export type Briefing = {
  businessName: string
  activity: string
  about: string
  services: BriefingService[]
  hours: string
  address: string
  postalCode: string
  city: string
  phone: string
  whatsapp: string
  email: string
  instagram: string
  facebook: string
  otherLinks: string
  notes: string
}

export function emptyBriefing(businessName = ''): Briefing {
  return {
    businessName,
    activity: '',
    about: '',
    services: [],
    hours: '',
    address: '',
    postalCode: '',
    city: '',
    phone: '',
    whatsapp: '',
    email: '',
    instagram: '',
    facebook: '',
    otherLinks: '',
    notes: '',
  }
}

function str(v: unknown, max: number): string {
  if (typeof v !== 'string') return ''
  // Remove caracteres de controlo (mantém quebras de linha e tabulações).
  return v
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max)
}

function obj(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : {}
}

export function normalizeBriefing(input: unknown): Briefing {
  const o = obj(input)
  const services = Array.isArray(o.services) ? o.services : []
  return {
    businessName: str(o.businessName, 120),
    activity: str(o.activity, 120),
    about: str(o.about, 4000),
    services: services
      .slice(0, LIMITS.maxServices)
      .map((s) => {
        const so = obj(s)
        return {
          name: str(so.name, 120),
          price: str(so.price, 60),
          note: str(so.note, 300),
        }
      })
      .filter((s) => s.name || s.price || s.note),
    hours: str(o.hours, 600),
    address: str(o.address, 200),
    postalCode: str(o.postalCode, 20),
    city: str(o.city, 80),
    phone: str(o.phone, 40),
    whatsapp: str(o.whatsapp, 40),
    email: str(o.email, 160),
    instagram: str(o.instagram, 200),
    facebook: str(o.facebook, 200),
    otherLinks: str(o.otherLinks, 600),
    notes: str(o.notes, 2000),
  }
}

export type BriefingProblem = 'businessName' | 'contact' | 'email'

/** O que falta para o briefing poder ser enviado. */
export function briefingProblems(b: Briefing): BriefingProblem[] {
  const out: BriefingProblem[] = []
  if (!b.businessName) out.push('businessName')
  if (!b.phone && !b.whatsapp) out.push('contact')
  if (b.email && !isEmail(b.email)) out.push('email')
  return out
}

/* ---------- Domínio ---------- */

export type DomainHolder = {
  type: 'particular' | 'empresa'
  name: string
  nif: string
  address: string
  postalCode: string
  city: string
  email: string
  phone: string
}

export type DomainInfo = {
  /** new = registar um domínio novo · own = já tem domínio */
  mode: 'new' | 'own'
  options: string[]
  existing: string
  holder: DomainHolder
}

export function emptyDomain(): DomainInfo {
  return {
    mode: 'new',
    options: ['', '', ''],
    existing: '',
    holder: {
      type: 'particular',
      name: '',
      nif: '',
      address: '',
      postalCode: '',
      city: '',
      email: '',
      phone: '',
    },
  }
}

/** "https://www.Café-Central.PT/" → "cafe-central.pt" */
export function normalizeDomainName(v: string): string {
  return v
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/^[a-z]+:\/\//, '')
    .replace(/^www\./, '')
    .replace(/[/?#].*$/, '')
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9.-]/g, '')
    .slice(0, 80)
}

const LABEL = '[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?'

/** Domínio novo incluído no plano: nome + .pt ou .com */
export function isValidDomainOption(v: string): boolean {
  return new RegExp(`^${LABEL}\\.(pt|com)$`).test(v)
}

/** Qualquer domínio válido (para quem já tem o seu). */
export function isValidDomain(v: string): boolean {
  return new RegExp(`^(?:${LABEL}\\.)+[a-z]{2,24}$`).test(v)
}

export function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
}

/** NIF português: 9 dígitos com dígito de controlo (módulo 11). */
export function isValidNif(v: string): boolean {
  const nif = v.replace(/\s/g, '').replace(/^PT/i, '')
  if (!/^[1-9]\d{8}$/.test(nif)) return false
  let sum = 0
  for (let i = 0; i < 8; i++) sum += Number(nif[i]) * (9 - i)
  const mod = sum % 11
  const check = mod < 2 ? 0 : 11 - mod
  return check === Number(nif[8])
}

export function normalizeDomain(input: unknown): DomainInfo {
  const o = obj(input)
  const h = obj(o.holder)
  const options = (Array.isArray(o.options) ? o.options : [])
    .slice(0, 3)
    .map((x) => normalizeDomainName(typeof x === 'string' ? x : ''))
  while (options.length < 3) options.push('')
  return {
    mode: o.mode === 'own' ? 'own' : 'new',
    options,
    existing: normalizeDomainName(
      typeof o.existing === 'string' ? o.existing : '',
    ),
    holder: {
      type: h.type === 'empresa' ? 'empresa' : 'particular',
      name: str(h.name, 160),
      nif: str(h.nif, 20).replace(/\s/g, ''),
      address: str(h.address, 200),
      postalCode: str(h.postalCode, 20),
      city: str(h.city, 80),
      email: str(h.email, 160),
      phone: str(h.phone, 40),
    },
  }
}

export type DomainProblem =
  | 'options'
  | 'optionFormat'
  | 'optionDuplicate'
  | 'existing'
  | 'holderName'
  | 'holderNif'
  | 'holderAddress'
  | 'holderPostalCode'
  | 'holderCity'
  | 'holderEmail'
  | 'holderPhone'

/**
 * O que falta para a escolha do domínio poder ser enviada. No pagamento
 * único o domínio é registado pelo próprio cliente: basta um nome e não
 * pedimos os dados do titular.
 */
export function domainProblems(d: DomainInfo, plan: string): DomainProblem[] {
  const out: DomainProblem[] = []
  if (d.mode === 'own') {
    if (!isValidDomain(d.existing)) out.push('existing')
    return out
  }
  const oneOff = plan === 'unico'
  const filled = d.options.filter(Boolean)
  if (filled.length < (oneOff ? 1 : 2)) out.push('options')
  if (filled.some((x) => !isValidDomainOption(x))) out.push('optionFormat')
  if (new Set(filled).size !== filled.length) out.push('optionDuplicate')
  if (oneOff) return out
  if (!d.holder.name) out.push('holderName')
  if (!isValidNif(d.holder.nif)) out.push('holderNif')
  if (!d.holder.address) out.push('holderAddress')
  if (!/^\d{4}-\d{3}$/.test(d.holder.postalCode)) out.push('holderPostalCode')
  if (!d.holder.city) out.push('holderCity')
  if (!isEmail(d.holder.email)) out.push('holderEmail')
  if (d.holder.phone.replace(/\D/g, '').length < 9) out.push('holderPhone')
  return out
}

/* ---------- Vários ---------- */

/** "Café Central (Aveiro)" → "cafe-central-aveiro" */
export function slugify(v: string): string {
  return v
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

export function isUuid(v: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    v,
  )
}

/** "2026-12" no fuso de Lisboa: os pedidos do mês contam por mês civil. */
export function lisbonMonth(d: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Lisbon',
    year: 'numeric',
    month: '2-digit',
  })
    .format(d)
    .slice(0, 7)
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}
