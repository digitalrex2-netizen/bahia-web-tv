-- 011: vitrine dos 8 quadrados da página oficial. Aditiva.
-- Uma logo só aparece no site depois que alguém da equipe aprova no painel; ela ocupa o próximo quadrado livre (1 a 8).
alter table logos_empresas add column if not exists posicao smallint check (posicao between 1 and 8);
alter table logos_empresas add column if not exists aprovada_em timestamptz;
alter table logos_empresas add column if not exists aprovada_por text;
create unique index if not exists logos_empresas_posicao on logos_empresas (posicao) where posicao is not null;
insert into schema_migracoes (nome) values ('011_vitrine_logos.sql') on conflict (nome) do nothing;
