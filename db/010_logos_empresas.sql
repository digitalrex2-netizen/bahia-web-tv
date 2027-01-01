-- 010: logos que empresas enviam (opcional) no cadastro de anunciante da página oficial. Aditiva.
-- Guarda o endereço da imagem no Blob, nome da empresa e WhatsApp; origem é só impressão HMAC por hora (nunca o IP).
create table if not exists logos_empresas (
  id uuid primary key default gen_random_uuid(),
  empresa text not null check (char_length(empresa) between 2 and 60),
  whatsapp text not null check (whatsapp ~ '^[0-9]{10,13}$'),
  url text not null,
  tipo text not null,
  tamanho integer not null,
  origem text,
  criada_em timestamptz not null default now()
);
alter table logos_empresas enable row level security;
create index if not exists logos_empresas_origem on logos_empresas (origem, criada_em desc);
create index if not exists logos_empresas_criada on logos_empresas (criada_em desc);
insert into schema_migracoes (nome) values ('010_logos_empresas.sql') on conflict (nome) do nothing;
