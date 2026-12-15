-- Área do cliente (WHFDEV Express): página privada /cliente/[token] onde o
-- cliente preenche o briefing, envia logótipo e fotos, escolhe o domínio e
-- pede alterações. Só acrescenta tabelas; não altera nem apaga nada.
-- Rode no Supabase SQL Editor após 0003_payments.sql.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS "clients" (
  "id"                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "slug"                  text NOT NULL,
  "business_name"         text NOT NULL,
  "contact_name"          text,
  "contact_email"         text,
  "plan"                  text NOT NULL DEFAULT 'essencial',  -- essencial | negocio | unico
  "stage"                 text NOT NULL DEFAULT 'briefing',   -- briefing | producao | online | encerrado
  "public_token"          text NOT NULL,
  "briefing"              jsonb,
  "briefing_submitted_at" timestamp,
  "domain"                jsonb,
  "domain_submitted_at"   timestamp,
  "notes"                 text,
  "created_by"            text REFERENCES "users"("id") ON DELETE SET NULL,
  "created_at"            timestamp NOT NULL DEFAULT now(),
  "updated_at"            timestamp NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS clients_slug_idx ON "clients" ("slug");
CREATE UNIQUE INDEX IF NOT EXISTS clients_public_token_idx ON "clients" ("public_token");

CREATE TABLE IF NOT EXISTS "client_files" (
  "id"           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "client_id"    uuid NOT NULL REFERENCES "clients"("id") ON DELETE CASCADE,
  "kind"         text NOT NULL DEFAULT 'photo',               -- logo | photo | other
  "filename"     text NOT NULL,
  "mime_type"    text NOT NULL,
  "size_bytes"   integer NOT NULL DEFAULT 0,
  "storage_path" text NOT NULL,
  "created_at"   timestamp NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS client_files_client_id_idx ON "client_files" ("client_id");

CREATE TABLE IF NOT EXISTS "client_requests" (
  "id"         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "client_id"  uuid NOT NULL REFERENCES "clients"("id") ON DELETE CASCADE,
  "phase"      text NOT NULL DEFAULT 'pre',                   -- pre | monthly
  "message"    text NOT NULL,
  "status"     text NOT NULL DEFAULT 'new',                   -- new | doing | done | extra
  "done_at"    timestamp,
  "created_at" timestamp NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS client_requests_client_id_idx ON "client_requests" ("client_id");

-- Estas tabelas guardam dados pessoais (titular do domínio). Com RLS ligado e
-- sem políticas, a API pública do Supabase (chaves anon/authenticated) não as
-- lê; o servidor do site liga-se como dono das tabelas e não é afetado.
ALTER TABLE "clients"         ENABLE ROW LEVEL SECURITY;
ALTER TABLE "client_files"    ENABLE ROW LEVEL SECURITY;
ALTER TABLE "client_requests" ENABLE ROW LEVEL SECURITY;
