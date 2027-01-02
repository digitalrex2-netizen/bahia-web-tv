-- 014: link do anunciante (site ou Instagram) que o quadrado abre na página oficial. Aditiva.
alter table logos_empresas add column if not exists link text check (link is null or (link ~ '^https://' and char_length(link) <= 200));
insert into schema_migracoes (nome) values ('014_logos_link.sql') on conflict (nome) do nothing;
