-- Busca em português sem acento, com índice (aditiva).
create extension if not exists unaccent;
create or replace function f_unaccent(text) returns text
  language sql immutable parallel safe strict
  as $$ select public.unaccent('public.unaccent'::regdictionary, $1) $$;
create index if not exists materias_busca_idx on materias
  using gin (to_tsvector('portuguese', f_unaccent(titulo || ' ' || texto)))
  where situacao = 'publicada';
