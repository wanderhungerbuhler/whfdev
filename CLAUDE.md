# WHFDEV

Portfolio e site institucional da **WHFDEV Consultoria em Tecnologia LTDA** — agência fundada por Wander Hungerbühler, com 14 anos de experiência em desenvolvimento de produtos digitais (CRMs, dashboards, landing pages, apps iOS/Android, web apps e e-commerce).

CNPJ: 46.185.304/0001-71
Contato: talkto@whfdev.com

## Stack

- **Next.js 14** (App Router) com TypeScript
- **next-intl** para i18n (pt, en, fr) — locale em segmento de rota `[locale]`
- **Tailwind CSS** + tokens HSL via `globals.css`
- **Framer Motion** para animações
- **Tabler Icons** + **Phosphor Icons**
- **pnpm** como gerenciador (lockfile `pnpm-lock.yaml` é o ativo; `yarn.lock` é resquício antigo)

## Estrutura

```
src/
  app/
    [locale]/              # Páginas por idioma (pt|en|fr)
      layout.tsx           # Metadata + i18n provider
      page.tsx             # Home (hero, serviços, cases, processo, contato)
      head.tsx             # Tags de SEO/OG/Twitter
    layout.tsx             # Root shell (apenas pass-through)
  components/
    ui/                    # Componentes reutilizáveis (Menu, Button, etc)
    sections/              # Seções da home (Hero, Services, Cases, Contact...)
  assets/                  # SVGs (logos de clientes, bandeiras, ícones)
  i18n.ts                  # Config next-intl
  middleware.ts            # Rotas locale-aware
messages/                  # JSON de traduções por idioma
public/                    # Estáticos (og-image, favicon, etc)
```

## Comandos

```bash
pnpm dev      # Dev server (localhost:3000)
pnpm build    # Build de produção
pnpm start    # Servir build
pnpm lint     # ESLint
```

## Convenções de código

- **Imports**: organizados via `eslint-plugin-simple-import-sort` (não reordenar manualmente).
- **Paths**: usar alias `@/*` para `src/*` (ver `tsconfig.json`).
- **Componentes client**: marcar com `'use client'` no topo apenas quando necessário (interatividade, hooks).
- **i18n**: toda string visível ao usuário deve vir de `messages/*.json` via `useTranslations()`. Adicionar nova chave nos três arquivos (pt/en/fr) ao mesmo tempo.
- **Imagens**: usar `next/image` com `quality={100}` para logos.

## Padrão de commits

- Use mensagens curtas no formato `<tipo>: <descrição imperativa>` (ex: `feat: add contact form`, `fix: typo in hero copy`, `chore: bump deps`).
- **NÃO incluir Claude como co-author**. Não adicionar trailers `Co-Authored-By: Claude …` nem `Generated with Claude Code`. Commits devem aparecer apenas com a autoria do desenvolvedor.

## Tema

- O site público (`[locale]`: home, blog, legal) usa o **tema claro**: classe `theme-light` no `<html>` de `src/app/[locale]/layout.tsx`, com os tokens e ajustes no fim de `src/styles/global.css`.
- `/admin`, `/p` e `/proposal` continuam no tema escuro padrão (`:root`).
- Usar sempre os tokens (`bg-canvas`, `text-ink`, `border-rule`…), nunca branco/preto fixos, para funcionar nos dois temas. Logo e coral `#FF4D6D` são os mesmos nos dois.
- Conteúdo dentro de `<Reveal>` é visível sem JavaScript; só o que está abaixo da dobra anima ao entrar no ecrã.

## SEO

- Metadata canônica fica em `src/app/[locale]/layout.tsx` (`generateMetadata`).
- Dados estruturados (JSON-LD) e viewport/theme-color também ficam em `src/app/[locale]/layout.tsx`.
- OG image padrão: `/og-image.png` (1200×630).

## Privacidade (RGPD / LGPD)

- Banner de consentimento + Google Consent Mode v2 em `src/components/Consent.tsx` (montado via `SiteScripts.tsx`). O gtag arranca com tudo `denied`; ao aceitar, atualiza o consentimento e só então carrega o AdSense. Textos em `messages/*.json` → `Index.consent`.
- Google Analytics: `G-B4F22YPY1E`. Google AdSense: `ca-pub-2906000400105513`. Ambos **só colocam cookies depois de o visitante aceitar**.
- **Vercel Web Analytics** (`@vercel/analytics`) corre sempre: sem cookies nem identificadores persistentes, não precisa de consentimento. Precisa estar ativado no painel da Vercel (Project → Analytics).
- Cookies próprios do site público: `NEXT_LOCALE` (idioma) e `whfdev-consent` (escolha do banner, 6 meses), ambos estritamente necessários. O `/admin` usa cookies de sessão do NextAuth (área privada).
- "Gerir cookies" no rodapé reabre o banner (retirar consentimento tem de ser tão fácil como dá-lo). Ao recusar, os cookies `_ga*` são apagados.
- Qualquer tracker novo (Meta Pixel, Hotjar, etc.) tem de ficar atrás do mesmo banner e ser descrito em `content/legal/*/cookies.mdx`, `privacy.mdx` e `notice.mdx` nos 4 idiomas.
- Formulário de contacto: link para a Política de Privacidade junto ao botão de envio.

## Pagamentos (Stripe)

Fluxo: proposta com **valor total + % de sinal** → e-mail com botão "Ver proposta e pagar sinal" → página pública `/p/[token]` (anexos + pagamento) → Stripe Checkout → webhook marca o pagamento como pago e a proposta como `accepted`.

- Conta Stripe: WHFDEV Tech Consulting (PT, live). Métodos ativos na conta: cartão, MB WAY, Multibanco, Link, Klarna, etc. — o Checkout mostra os relevantes (dynamic payment methods); MB WAY/Multibanco só em EUR.
- Env: `STRIPE_SECRET_KEY` (chave restrita), `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_SITE_URL` (www). Sem a chave, o painel mostra "chave em falta" e a página pública redireciona com `?error=config`.
- Código: `src/lib/stripe.ts` (cliente), `src/lib/payments.ts` (sinal, Checkout Session, fulfil idempotente, notificação por e-mail), `src/app/api/stripe/webhook/route.ts`, `src/app/api/p/[token]/checkout` (POST do formulário → 303 para o Stripe), `src/app/p/[token]/page.tsx` + `texts.ts` (4 idiomas), `src/components/admin/PaymentsPanel.tsx`.
- Tabelas: `payments` (kind `deposit` | `milestone`, status `pending` | `processing` | `paid` | `failed`) e colunas novas em `proposals` (`currency`, `total_amount_cents`, `deposit_percent`, `locale`, `public_token`, `accepted_at`) — migração `0003_payments.sql`.
- Sessões de Checkout expiram em 24h, por isso são criadas no clique (não no envio do e-mail). O regresso do Stripe (`?session_id=`) confirma de imediato; o webhook garante a confirmação mesmo sem regresso. Multibanco paga mais tarde → estado `processing` até `async_payment_succeeded`.
- Webhook em produção: `https://www.whfdev.com/api/stripe/webhook` com `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`.
- Faturação certificada (AT) **não** está integrada: o Stripe cobra, a fatura sai à parte (InvoiceXpress/Moloni/Vendus) — pendente.

## Contato (form)

O formulário da home compõe um e-mail estruturado e envia para `talkto@whfdev.com`. Campos: nome, e-mail, tipo de projeto (CRM, dashboard, landing page, iOS, Android, web app, e-commerce, outro), orçamento estimado, prazo e descrição. Para mudar o destino, ajustar em `src/components/sections/Contact.tsx`.

## Painel /admin

Painel privado para criar, fazer preview e enviar **propostas comerciais em PDF** (via Resend) para clientes. Fica fora do `[locale]` (não traduzido).

### Stack do admin
- **NextAuth v5** (Auth.js) — login com Google (produção e local) e GitHub (só local), sessão em database. Cada provedor só liga quando as duas variáveis dele existem
- **Drizzle ORM + Postgres** — Supabase Postgres via Transaction pooler
- **Supabase Storage** — bucket privado `proposal-attachments` pra arquivos anexos (PDF + imagens + outros)
- **Resend** — envio com múltiplos anexos

### Fluxo (upload-driven)

Você cria uma proposta com `Cliente + e-mail + assunto + mensagem`. O PDF da proposta é gerado **fora** do admin (skill CLI, Figma export, etc) e você sobe via drag-drop. Pode subir múltiplos arquivos (PDFs, mockups, catálogos). Antes de enviar, vê o preview do e-mail e de cada anexo. Clica enviar → todos os anexos vão junto via Resend → tracking de open/click no painel do Resend (link "Resend →" no histórico).

### Estrutura
```
src/
  app/
    admin/
      layout.tsx              # Nav, brand, sign-out
      page.tsx                # Lista de propostas
      sign-in/page.tsx        # Botões Google / GitHub
      proposals/
        new/page.tsx          # Form de criação
        [id]/
          page.tsx            # Preview PDF + email + envio + histórico
          edit/page.tsx       # Form de edição
    api/
      auth/[...nextauth]/     # Handler NextAuth
      admin/proposals/        # CRUD + /pdf + /email-preview + /send + /sends
  components/admin/
    ProposalForm.tsx          # Form simplificado (Cliente + Assunto + Mensagem)
    ProposalDetail.tsx        # Preview e-mail + anexos + send controls + histórico
    AttachmentsPanel.tsx      # Drag-drop, signed upload pra Supabase Storage
  lib/
    auth.ts                   # NextAuth config (allowlist via ADMIN_EMAILS)
    admin-guard.ts            # requireAdmin (API) / requireAdminPage (RSC)
    db/                       # Drizzle schema + client
    email/                    # Resend client + template HTML branded
    supabase/storage.ts       # Signed upload/download URLs, bucket helpers
drizzle/migrations/
  0001_init.sql               # Schema inicial
  0002_attachments.sql        # attachments table + brief nullable
  0003_payments.sql           # payments + colunas de pagamento nas propostas
  0004_client_area.sql        # área do cliente: clients, client_files, client_requests
```

Sobre `@react-pdf/renderer` no projeto: foi instalado mas **não é mais usado** pelo admin (upload-driven). A skill CLI em `~/.claude/skills/whfdev-proposal/` ainda usa pra gerar PDFs por conversa.

### Setup local

1. **Supabase**: criar projeto, copiar connection string (Transaction pooler, porta 6543) e colar em `DATABASE_URL`. Em Settings → API: copiar `Project URL` pra `SUPABASE_URL` e `service_role` key pra `SUPABASE_SERVICE_ROLE_KEY`. **Cuidado**: se a senha do banco tiver caracteres especiais (`@`, `:`, `/`, `?`, `#`, `&`, `%`), precisam de URL-encoding (`@` vira `%40`, etc.). Opcionalmente, defina `DIRECT_URL` apontando para a conexão direta (porta 5432) — usado só pelo `drizzle-kit` em migrations locais.
2. **SQL**: rodar, em ordem, todos os arquivos de `drizzle/migrations/` (`0001_init.sql` até `0004_client_area.sql`) no SQL Editor do Supabase.
2a. **Storage**: Storage → New bucket → nome `proposal-attachments` → marcar **Private** → Save.
3. **Google (o login de produção, desde 15/12/2026)**: projeto `WHFDEV` (id `whfdev`) no Google Cloud da conta do Wander → Google Auth Platform → Clients → `WHFDEV admin`. Retornos registados: `https://www.whfdev.com/api/auth/callback/google`, `http://localhost:3000/...` e `http://localhost:3001/...`. Variáveis `GOOGLE_ID` e `GOOGLE_SECRET`. O app está em modo "Testing": só entra quem estiver em Audience → Test users **e** em `ADMIN_EMAILS`. Para dar acesso a outra pessoa, juntar o e-mail nos dois sítios.
3a. **GitHub OAuth (opcional, só local; em produção `GITHUB_ID`/`GITHUB_SECRET` não existem)**: Settings → Developer settings → OAuth Apps. Cada OAuth App aceita **um único** Callback URL, então crie **duas**:
   - `whfdev-admin (dev)` → `http://localhost:3000/api/auth/callback/github` → use no `.env.local`
   - `whfdev-admin (prod)` → `https://whfdev.com/api/auth/callback/github` → use nas env vars do deploy

   Cada uma com seu próprio `GITHUB_ID`/`GITHUB_SECRET`.
4. **AUTH_SECRET**: `openssl rand -base64 32`. Em prod defina também `AUTH_URL=https://whfdev.com` (a Vercel já injeta isso automaticamente).
5. **ADMIN_EMAILS**: lista de e-mails permitidos (CSV), vale para Google e GitHub. Em prod, sem isso o login falha closed.
6. **Resend**: domínio `whfdev.com` precisa estar **verificado** (Domains → Add → DKIM + SPF + Return-Path no DNS). Sem verificação, o envio retorna 403. API key em `RESEND_API_KEY`, sender em `RESEND_FROM_EMAIL`.

Ver `.env.example` para a lista completa.

### Banco em produção (desde 15/12/2026)

- Projeto Supabase `whfdev` (região `eu-west-1`, plano Free) na conta `talkto@whfdev.com`. O projeto anterior (us-east-1) deixou de existir e os dados dele não foram recuperados; o novo começou vazio com as migrações `0001`–`0004` e o bucket privado `proposal-attachments`.
- `SUPABASE_SERVICE_ROLE_KEY` guarda a *secret key* nova (`sb_secret_…`), não a `service_role` antiga.
- Todas as tabelas têm RLS ligado e sem políticas, e `anon`/`authenticated` não têm permissões: só o servidor (dono das tabelas) lê e escreve.
- O plano Free pausa o projeto depois de 1 semana sem uso. `vercel.json` agenda `GET /api/cron/keepalive` uma vez por dia (uma consulta ao banco e uma chamada ao Storage); protegido por `CRON_SECRET`. Se o banco cair, ver primeiro os logs desse cron na Vercel.
- `vercel.json` põe as funções em `dub1` (Dublin), ao lado do banco.

### Migrations

```bash
# Gerar nova migration após editar src/lib/db/schema.ts
npx drizzle-kit generate

# Aplicar
npx drizzle-kit push    # dev
# ou: rodar o SQL gerado no Supabase SQL Editor
```

### Skill `whfdev-proposal`

A skill global em `~/.claude/skills/whfdev-proposal/` é o caminho **alternativo** pra gerar PDFs via CLI/conversa. Os componentes React-PDF são duplicados em `src/lib/proposal/` (sincronizados manualmente). Se mexer num lado, replicar no outro.

## Área do cliente (WHFDEV Express, dez/2026)

Página privada por cliente em `/cliente/[token]` (sem login, só português de Portugal, tema claro, `noindex` + `X-Robots-Tag` + `Referrer-Policy: no-referrer`; fora do menu e do sitemap). O cliente preenche o briefing, envia logótipo e fotos, escolhe o domínio (2–3 nomes + dados do titular) e pede alterações.

- Tabelas (migração `0004_client_area.sql`, só acrescenta; RLS ligado sem políticas): `clients` (slug, plano `essencial|negocio|unico`, fase `briefing|producao|online|encerrado`, `public_token`, `briefing` e `domain` em JSON), `client_files`, `client_requests`.
- Ficheiros: mesmo bucket privado das propostas, em `clients/<id>/…`, com URL assinado (browser → Storage). O servidor confere tipo (lista em `client-area-shared.ts`), tamanho real (20 MB) e limite de 40 por cliente. Ficheiros de clientes nunca são servidos a partir do nosso domínio: sempre redirecionamento para URL assinado.
- Código: `src/lib/client-area-shared.ts` (tipos, limites, validação, NIF; usado no servidor e no browser), `src/lib/client-area.ts` (consultas, quota de pedidos, aviso por e-mail), `src/app/cliente/[token]/` (`page.tsx`, `texts.ts`), `src/components/client-area/`, `src/app/api/cliente/[token]/{briefing,domain,files,requests}`.
- Admin: `/admin/clients` (lista + criar link) e `/admin/clients/[id]` (o que o cliente enviou, plano, fase, estado dos pedidos, apagar cliente e ficheiros). API em `src/app/api/admin/clients/`.
- Pedidos: antes de `online` contam como rondas de ajustes (2); depois, como alterações do mês (Essencial 1, Negócio 3, por mês civil de Lisboa). Acima do incluído o pedido entra na mesma e o painel marca "Fora do plano".
- Fase `encerrado`: a página fica só de leitura e a API recusa escritas (403).
- Aviso interno por e-mail (Resend → `CONTACT_TO_EMAIL`) no primeiro envio do briefing, do domínio e em cada pedido; sem dados pessoais no e-mail.
- O repositório é público: dados de clientes ficam só na base de dados e no bucket privado.

## Ebook "Seus primeiros agentes de IA" (projeto ebook-ia, nov/2026)

- Produto e Payment Link único multimoeda na conta Stripe WHFDEV (EUR 12,90 padrão + BRL 47; métodos dinâmicos). Plano em `OpenBot/Shared/automacao-ia-ebook/pagamento-stripe-plano-2026-11-20.md`.
- O webhook `src/app/api/stripe/webhook/route.ts` manda sessões do ebook (`metadata.project=ebook-ia` ou vindas de Payment Link) para `handleEbookSession` (`src/lib/ebook.ts`), antes das propostas.
- **Bloqueio geo (decisão do Wander):** pagamento em BRL com cartão emitido fora do BR → não entrega, reembolso total (`metadata.reason=geo_price_mismatch`), e-mail `src/lib/email/ebook-email.ts` com link para `/api/ebook/checkout-eur` (Checkout criado na hora, só EUR, adaptive pricing off). Pix e cartões BR seguem normais. Idempotente: reusa o reembolso geo e usa a Idempotency-Key do Resend.
- `/api/ebook/checkout-eur` só abre com `EBOOK_SALES_OPEN=1`; usa o lote vigente.
- A chave Stripe restrita precisa de **Refunds: write** e **Charges: read** além das atuais.
- **Entrega:** o PDF fica num Vercel Blob PRIVADO (`whfdev-ebook-private`, `EBOOK_BLOB_PATH`); **nunca no repo, que é PÚBLICO**. Após o pagamento, e-mail com link `/api/ebook/download?t=` (token HMAC `EBOOK_DOWNLOAD_SECRET`, 72 h, `src/lib/ebook-download.ts`). O download e a página `/api/ebook/obrigado?session_id=` (que gera um link novo) só liberam se a sessão estiver paga, sem reembolso e sem bloqueio geo (`canDownload`).
- **Produção precisa de `STRIPE_SECRET_KEY`** (chave restrita: Checkout Sessions write, Payment Intents read, Charges read, Refunds write). Hoje NÃO está configurada: só o Wander cria.

- **Lotes de preço automáticos (20/11):** `https://www.whfdev.com/ebook/comprar` cria na hora uma Checkout Session do lote vigente (`src/lib/ebook-checkout.ts`, regra pura em `src/lib/ebook-lots.ts`). n = sessões `complete`+`paid`+`metadata.project=ebook-ia` sem reembolso (contadas na Stripe, cache 60 s): n<25 lote 1, n<75 lote 2, senão lote 3. Pode passar 1–2 vendas do limite (cache e compras simultâneas): aceito. Falha da Stripe na contagem → último lote conhecido ou lote 1; falha ao criar a sessão → 307 para o Payment Link de contingência (`EBOOK_FALLBACK_URL`, padrão lote 1), nunca erro na tela. Log `[ebook]`. `EBOOK_LOT_PRICES=p1,p2,p3` troca os preços (teste). Links de contingência sem limite: lote 1 `plink_1UdvDqIaeL9KflSkeEf0mR6k`, lote 2 `plink_1UdxAHIaeL9KflSkbpnQc7No`, lote 3 `plink_1UdxAKIaeL9KflSkvIww3i1n`.

## Loja de produtos digitais (/loja, dez/2026)

- Rotas: `/loja/[slug]/comprar` (cria a Checkout Session e responde 303), `/loja/[slug]/obrigado`, `/api/loja/download`. Código em `src/lib/loja/`; produtos e preços em `src/lib/loja/products.ts`.
- PDFs só no Vercel Blob privado (`loja/<slug>/`), nunca no repositório. Entrega pelo webhook `/api/stripe/webhook`, só para `metadata.project=lowticket`.
- Oferta pós-compra: produto com `offer` mostra outro produto na página de obrigado; o botão vai para `/loja/<slug>/comprar?compra=<token>` (e-mail e utm da compra original, metadata `upsell_de`). Hoje: `limpeza-portugal` oferece `kit-modelos-limpeza`. O Kit entrega 5 ficheiros (PDF, XLSX, DOCX).
- Order bump: `bump: { slug, priceId }` mostra o extra com "Adicionar" no checkout (limpeza-portugal, doces-da-avo, fichas-de-tosquia). Os ficheiros do extra só seguem se foi pago. Extras `bumpOnly` não têm link de compra; o preço muda-se criando outro Price no Stripe.
- EUA: `currency: 'usd'` no produto cobra em dólares, só cartão, sem a frase do IVA; `lang: 'br'` põe os textos em português do Brasil (`limpeza-eua`, US$ 9,90, só o ebook).
- TikTok Shop: `tiktok-shop` (€49,90, extra/oferta `kit-guioes-tiktok` €9,90, pixel 1600027085488857). `app` no produto entrega o endereço e o código da aplicação no e-mail e na página de obrigado; o código vem de `LOJA_TIKTOK_APP_CODE` (Vercel), nunca do repositório.
- Espanha: `lang: 'es'` no produto põe checkout, obrigado, e-mail e erros em espanhol (`limpeza-espanha`, pixel 1873957946943984).
- Rota Legal (guia de um canal parceiro, nome no checkout "Guia Rota Legal Europa em PDF"): `rota-legal` (9,90 €), `rota-legal-br` (R$ 47) e `rota-legal-us` (US$ 9,90, só cartão), o mesmo PDF em `loja/<slug>/`. `brand` ("Rota Legal Europa") põe nome e cores do parceiro na página de obrigado, no e-mail e no remetente; `statementSuffix` faz a fatura do cartão dizer "WHFDEV.COM* ROTA LEGAL". Com pixel próprio; sem extra, oferta nem garantia comercial. Capa no checkout: `public/loja/rota-legal-capa-2027.jpg` (campo `image`; capa nova leva nome novo).
- Link público único: `/loja/rota-legal` (`src/app/loja/rota-legal/route.ts`) redireciona pelo país (`x-vercel-ip-country`): BR → `rota-legal-br`, Europa e país desconhecido → `rota-legal`, resto → `rota-legal-us`, mantendo a query.

