-- 012: recusar logo no painel (não aparece no site e não pode ser aprovada sem voltar para "aguardando"). Aditiva.
alter table logos_empresas add column if not exists recusada_em timestamptz;
insert into schema_migracoes (nome) values ('012_logos_recusa.sql') on conflict (nome) do nothing;
