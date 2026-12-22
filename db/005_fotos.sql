-- Foto de capa das matérias (aditiva). Arquivos no Vercel Blob (store bahia-web-tv-fotos, público).
alter table midias add column if not exists legenda text;
alter table midias add column if not exists texto_alternativo text;
alter table midias add column if not exists largura integer;
alter table midias add column if not exists altura integer;
alter table midias add column if not exists capa boolean not null default false;
create unique index if not exists midias_uma_capa_por_materia on midias (materia_id) where capa;
