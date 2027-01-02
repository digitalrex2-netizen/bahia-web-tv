-- 013: guarda a imagem original enviada pela empresa quando a equipe troca ou ajusta a arte no painel. Aditiva.
alter table logos_empresas add column if not exists url_original text;
insert into schema_migracoes (nome) values ('013_logos_original.sql') on conflict (nome) do nothing;
