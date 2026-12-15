import type {
  BriefingProblem,
  DomainProblem,
} from '@/lib/client-area-shared'

/** Textos da área do cliente. Só português de Portugal. */
export const T = {
  eyebrow: 'Área do cliente',
  intro:
    'Aqui envia tudo o que precisamos para montar o seu site: os textos e contactos, o logótipo e as fotos, e o domínio que quer. Pode guardar e voltar mais tarde.',
  privateLink:
    'Este link é só seu. Quem o tiver pode ver e alterar estes dados, por isso não o partilhe.',
  stage: {
    producao: 'Já temos o seu material e o site está a ser montado.',
    online:
      'O seu site está online. Use esta página para pedir alterações ou atualizar os seus dados.',
    encerrado:
      'Esta área está fechada. Se precisar de alguma coisa, fale connosco.',
  },
  steps: {
    briefing: 'Briefing',
    files: 'Logótipo e fotos',
    domain: 'Domínio',
    requests: 'Alterações',
  },
  status: {
    todo: 'Por enviar',
    draft: 'Guardado, por enviar',
    sent: (date: string) => `Enviado em ${date}`,
    files: (n: number) =>
      n === 0 ? 'Nada enviado' : n === 1 ? '1 ficheiro' : `${n} ficheiros`,
    requests: (n: number) =>
      n === 0 ? 'Sem pedidos' : n === 1 ? '1 pedido' : `${n} pedidos`,
  },
  common: {
    optional: 'opcional',
    saving: 'A guardar…',
    saved: 'Guardado.',
    sent: 'Enviado. Obrigado!',
    networkError:
      'Não foi possível guardar. Verifique a ligação à internet e tente de novo.',
    closed: 'Esta área está fechada.',
    fixErrors: 'Falta corrigir:',
  },

  briefing: {
    title: 'Briefing',
    lead: 'Os textos e contactos que vão aparecer no site. Preencha o que souber: o que faltar, escrevemos nós e pode trocar depois.',
    businessName: 'Nome do negócio',
    activity: 'O que faz',
    activityPh: 'Ex.: cabeleireiro, café, oficina, clínica dentária',
    about: 'Sobre o negócio',
    aboutHint:
      'Em poucas linhas: quem são, há quanto tempo existem e o que vos distingue. Não precisa de ficar perfeito, nós arrumamos o texto.',
    services: 'Serviços e preços',
    servicesHint:
      'Um serviço por linha. O preço é opcional: pode escrever «desde 15 €» ou «sob orçamento».',
    serviceName: 'Serviço',
    servicePrice: 'Preço',
    serviceNote: 'Nota (opcional)',
    addService: '+ Adicionar serviço',
    removeService: 'Remover serviço',
    hours: 'Horário',
    hoursPh: 'Segunda a sexta: 9h–19h\nSábado: 9h–13h\nDomingo: fechado',
    address: 'Morada',
    postalCode: 'Código postal',
    city: 'Localidade',
    phone: 'Telefone',
    whatsapp: 'WhatsApp',
    whatsappHint: 'Número para o botão de WhatsApp do site.',
    email: 'E-mail de contacto',
    emailHint: 'Para onde vão as mensagens do formulário do site.',
    instagram: 'Instagram',
    facebook: 'Facebook',
    otherLinks: 'Outras ligações',
    otherLinksPh: 'Google Maps, TikTok, TripAdvisor…',
    notes: 'Observações',
    notesPh:
      'Cores de que gosta, sites que acha bonitos, coisas a evitar, quem trata do domínio…',
    groupContacts: 'Contactos e morada',
    groupSocial: 'Redes sociais',
    send: 'Enviar briefing',
    saveDraft: 'Guardar e continuar depois',
    saveChanges: 'Guardar alterações',
  },
  briefingProblems: {
    businessName: 'Indique o nome do negócio.',
    contact: 'Indique um telefone ou um número de WhatsApp.',
    email: 'O e-mail de contacto não parece válido.',
  } satisfies Record<BriefingProblem, string>,

  files: {
    title: 'Logótipo e fotos',
    lead: 'Envie os ficheiros originais, sem filtros nem texto por cima. Só imagens que são suas ou que tem direito a usar.',
    logo: 'Logótipo',
    logoHint:
      'De preferência em PNG, SVG ou PDF, com fundo transparente. Se não tiver logótipo, diga-nos nas observações do briefing.',
    photo: 'Fotos',
    photoHint:
      'Do espaço, da equipa, dos trabalhos ou dos produtos. Quanto melhores as fotos, melhor fica o site.',
    other: 'Outros documentos',
    otherHint: 'Tabela de preços, menu, textos que já tenha escritos.',
    choose: 'Escolher ficheiros',
    uploading: (name: string) => `A enviar ${name}…`,
    limits: 'JPG, PNG, WEBP, HEIC, SVG, PDF ou DOC · até 20 MB por ficheiro',
    empty: 'Ainda não enviou nada aqui.',
    remove: 'Remover',
    confirmRemove: (name: string) => `Remover ${name}?`,
    open: 'Abrir',
    errors: {
      file_type: (name: string) =>
        `${name}: este tipo de ficheiro não é aceite.`,
      file_too_big: (name: string) =>
        `${name}: é maior do que 20 MB. Envie uma versão mais pequena.`,
      file_empty: (name: string) => `${name}: o ficheiro está vazio.`,
      too_many_files: () =>
        'Chegou ao limite de 40 ficheiros. Remova algum ou fale connosco.',
      generic: (name: string) => `${name}: o envio falhou. Tente de novo.`,
    },
  },

  domain: {
    title: 'Domínio',
    leadIncluded:
      'O domínio é o endereço do site (por exemplo, onomedonegocio.pt). No seu plano, um domínio .pt ou .com está incluído enquanto o plano estiver ativo, e fica registado em seu nome.',
    leadOneOff:
      'O domínio é o endereço do site (por exemplo, onomedonegocio.pt). No pagamento único, o domínio e o alojamento ficam a seu cargo: diga-nos o domínio que já tem ou os nomes que quer, e ajudamos a publicar.',
    modeNew: 'Quero um domínio novo',
    modeOwn: 'Já tenho um domínio',
    options: 'Nomes por ordem de preferência',
    optionsHint:
      'Indique 2 ou 3 nomes. Registamos o primeiro que estiver livre. Sem espaços nem acentos.',
    optionsHintOneOff:
      'Indique os nomes que quer, por ordem de preferência. Sem espaços nem acentos.',
    option: (n: number) => `${n}.ª opção`,
    optionPh: 'onomedonegocio',
    existing: 'O seu domínio',
    existingPh: 'onomedonegocio.pt',
    existingHint:
      'Depois enviamos-lhe os 2 registos de DNS para apontar o domínio para o site. Se for outra pessoa a tratar do domínio, diga-nos quem nas observações do briefing.',
    holder: 'Titular do domínio',
    holderHint:
      'O domínio fica registado em seu nome e é sempre seu. Para registar, precisamos dos dados do titular, tal como estão nas Finanças.',
    holderType: 'O titular é',
    holderParticular: 'Particular',
    holderEmpresa: 'Empresa',
    holderName: 'Nome completo',
    holderNameEmpresa: 'Nome da empresa',
    holderNif: 'NIF',
    holderAddress: 'Morada',
    holderPostalCode: 'Código postal',
    holderPostalCodePh: '3800-000',
    holderCity: 'Localidade',
    holderEmail: 'E-mail',
    holderEmailHint:
      'O registo de domínios pode enviar um e-mail de confirmação para este endereço.',
    holderPhone: 'Telemóvel',
    privacy:
      'Usamos estes dados só para registar o domínio em seu nome e passamo-los apenas à entidade de registo.',
    privacyLink: 'Política de privacidade',
    send: 'Enviar domínio',
    saveDraft: 'Guardar e continuar depois',
    saveChanges: 'Guardar alterações',
  },
  domainProblems: {
    options: 'Indique pelo menos 2 nomes de domínio.',
    optionFormat:
      'Cada nome só pode ter letras, números e hífenes, e terminar em .pt ou .com.',
    optionDuplicate: 'Os nomes de domínio têm de ser diferentes.',
    existing: 'Indique o seu domínio (por exemplo, onomedonegocio.pt).',
    holderName: 'Indique o nome do titular.',
    holderNif: 'O NIF não é válido. Confirme os 9 dígitos.',
    holderAddress: 'Indique a morada do titular.',
    holderPostalCode: 'O código postal deve ter o formato 0000-000.',
    holderCity: 'Indique a localidade do titular.',
    holderEmail: 'O e-mail do titular não parece válido.',
    holderPhone: 'Indique o telemóvel do titular.',
  } satisfies Record<DomainProblem, string>,

  requests: {
    title: 'Alterações',
    leadPre:
      'Antes de publicar tem 2 rondas de ajustes. Cada ronda é uma lista única de pedidos, enviada de uma vez.',
    leadMonthly: (n: number) =>
      n === 1
        ? 'O seu plano inclui 1 alteração pequena por mês: trocar textos, fotos, preços, horários ou contactos numa secção que já existe. Fica feita em até 3 dias úteis.'
        : `O seu plano inclui até ${n} alterações pequenas por mês: trocar textos, fotos, preços, horários ou contactos numa secção que já existe. Ficam feitas em até 3 dias úteis.`,
    leadOneOff:
      'No pagamento único, as alterações depois da publicação são orçamentadas à parte. Envie o pedido e dizemos-lhe o valor antes de avançar.',
    usedPre: (used: number, total: number) =>
      `Rondas usadas: ${used} de ${total}`,
    usedMonthly: (used: number, total: number) =>
      `Este mês: ${used} de ${total}`,
    overQuota:
      'Já usou o que está incluído. Pode enviar o pedido na mesma: dizemos-lhe o valor antes de avançar.',
    extraNote:
      'Páginas ou secções novas são orçamentadas à parte. Se o pedido incluir fotos novas, envie-as acima em «Logótipo e fotos».',
    label: 'O que quer alterar?',
    placeholder:
      'Ex.: Trocar o horário de sábado para 9h–13h e o preço do corte para 14 €.',
    send: 'Enviar pedido',
    sent: 'Pedido enviado. Obrigado!',
    tooShort: 'Escreva o que quer alterar.',
    tooMany:
      'Tem muitos pedidos por tratar. Aguarde a nossa resposta ou fale connosco.',
    history: 'Pedidos enviados',
    statusLabel: {
      new: 'Recebido',
      doing: 'Em curso',
      done: 'Feito',
      extra: 'Orçamento à parte',
    } as Record<string, string>,
    phaseLabel: {
      pre: 'Ajustes antes de publicar',
      monthly: 'Alteração do mês',
    } as Record<string, string>,
  },

  footer: {
    questions: 'Dúvidas?',
    terms: 'Termos do serviço',
    privacy: 'Política de privacidade',
  },
  notFound: {
    title: 'Este link não é válido',
    body: 'O endereço pode estar incompleto ou ter sido substituído. Peça-nos um link novo.',
  },
}

export const TERMS_URL = 'https://express.whfdev.com/termos/'
export const PRIVACY_URL = 'https://whfdev.com/pt-PT/legal/privacy'
export const CONTACT_EMAIL = 'talkto@whfdev.com'

export function formatDatePt(iso: string): string {
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Europe/Lisbon',
  }).format(new Date(iso))
}
