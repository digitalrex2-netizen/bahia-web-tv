-- Tags das matérias (aditiva).
create table if not exists tags (
  id serial primary key,
  nome text not null,
  slug text not null unique
);
create table if not exists materias_tags (
  materia_id uuid not null references materias(id) on delete cascade,
  tag_id integer not null references tags(id) on delete cascade,
  primary key (materia_id, tag_id)
);
create index if not exists materias_tags_tag on materias_tags (tag_id);
alter table tags enable row level security;
alter table materias_tags enable row level security;
