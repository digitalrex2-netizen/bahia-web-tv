-- Manchete fixada pelo editor (aditiva). Só uma matéria por vez.
alter table materias add column if not exists destaque boolean not null default false;
create unique index if not exists materias_uma_manchete on materias ((true)) where destaque;
-- Leituras por matéria ficam em visitas, com pagina = 'm:<slug>' (mesma tabela e papel "contador" do total do portal).
