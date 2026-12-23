-- 008: registro de migrações e leitura única por pessoa/dia (aditiva).
-- Registro das migrações já aplicadas (o script scripts/migrar.mjs usa esta tabela).
create table if not exists schema_migracoes (
  nome text primary key,
  aplicada_em timestamptz not null default now()
);
alter table schema_migracoes enable row level security;

-- Leituras únicas: guarda só uma impressão HMAC (dia + IP + navegador + matéria), nunca o IP.
-- Evita inflar "Mais lidas" recarregando a página. Linhas com mais de 2 dias são apagadas pelo próprio contador.
create table if not exists leituras_vistas (
  impressao text primary key,
  dia date not null default current_date
);
create index if not exists leituras_vistas_dia on leituras_vistas (dia);
alter table leituras_vistas enable row level security;
grant select, insert, delete on leituras_vistas to contador;
drop policy if exists contador_leituras on leituras_vistas;
create policy contador_leituras on leituras_vistas for all to contador using (true) with check (true);

insert into schema_migracoes (nome) values
  ('001_base.sql'), ('002_auth.sql'), ('003_rate_limit.sql'), ('004_busca_portugues.sql'),
  ('005_fotos.sql'), ('006_destaque.sql'), ('007_tags.sql'), ('008_seguranca_estrutura.sql')
on conflict (nome) do nothing;

-- Auditoria só aceita inclusão: alterar, apagar ou truncar dá erro (aplicado em 23/12).
create or replace function auditoria_somente_inclusao() returns trigger language plpgsql as $$
begin raise exception 'auditoria é somente inclusão'; end $$;
drop trigger if exists auditoria_imutavel on auditoria;
create trigger auditoria_imutavel before update or delete or truncate on auditoria
  for each statement execute function auditoria_somente_inclusao();
create index if not exists auditoria_criada_em on auditoria (criada_em desc);
