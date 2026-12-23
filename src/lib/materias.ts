import { randomBytes } from "node:crypto";
import { z } from "zod";
import { pool } from "./db";
import type { Situacao } from "./fluxo";
import { escaparLike } from "./busca";

export type Materia = {
  id: string;
  titulo: string;
  slug: string;
  texto: string;
  situacao: Situacao;
  fontes: string[];
  teve_ia: boolean;
  autor_id: string;
  autor_nome: string;
  editoria_id: number | null;
  territorio_id: number | null;
  publicada_em: Date | null;
  atualizada_em: Date;
  capa_url: string | null;
  capa_alt: string | null;
  destaque: boolean;
};

const colunas = `m.id, m.titulo, m.slug, m.texto, m.situacao, m.fontes, m.teve_ia, m.autor_id,
  p.nome as autor_nome, m.editoria_id, m.territorio_id, m.publicada_em, m.atualizada_em, m.destaque,
  (select f.url from midias f where f.materia_id = m.id and f.capa) as capa_url,
  (select f.texto_alternativo from midias f where f.materia_id = m.id and f.capa) as capa_alt`;
const juncao = "from materias m join perfis p on p.id = m.autor_id";

export const esquemaMateria = z.object({
  titulo: z.string().trim().min(5, "Título muito curto").max(200),
  texto: z.string().trim().max(50000),
  fontes: z
    .string()
    .transform((s) => s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean))
    .pipe(z.array(z.url({ protocol: /^https?$/ })).max(10, "No máximo 10 fontes")),
  editoria_id: z.coerce.number().int().positive().nullable(),
  territorio_id: z.coerce.number().int().positive().nullable(),
  teve_ia: z.boolean(),
});

export function criarSlug(titulo: string): string {
  const base = titulo
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return `${base || "materia"}-${randomBytes(3).toString("hex")}`;
}

export async function listarParaPainel(usuarioId: string, vePodeTodas: boolean): Promise<Materia[]> {
  const r = await pool().query<Materia>(
    `select ${colunas} ${juncao} ${vePodeTodas ? "" : "where m.autor_id = $1"} order by m.atualizada_em desc limit 100`,
    vePodeTodas ? [] : [usuarioId],
  );
  return r.rows;
}

export async function obterPorId(id: string): Promise<Materia | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const r = await pool().query<Materia>(`select ${colunas} ${juncao} where m.id = $1`, [id]);
  return r.rows[0] ?? null;
}

export async function listarPublicadas(): Promise<Materia[]> {
  const r = await pool().query<Materia>(
    `select ${colunas} ${juncao} where m.situacao = 'publicada' order by m.destaque desc, m.publicada_em desc limit 50`,
  );
  return r.rows;
}

export async function obterPublicada(slug: string): Promise<Materia | null> {
  const r = await pool().query<Materia>(
    `select ${colunas} ${juncao} where m.situacao = 'publicada' and m.slug = $1`,
    [slug],
  );
  return r.rows[0] ?? null;
}

export async function listarOpcoes() {
  const [e, t] = await Promise.all([
    pool().query<{ id: number; nome: string }>("select id, nome from editorias order by nome"),
    pool().query<{ id: number; nome: string }>("select id, nome from territorios order by nome"),
  ]);
  return { editorias: e.rows, territorios: t.rows };
}

export type Secao = { tipo: "editoria" | "territorio"; nome: string; slug: string };

export async function obterSecao(tipo: Secao["tipo"], slug: string): Promise<Secao | null> {
  const tabela = tipo === "editoria" ? "editorias" : "territorios";
  const r = await pool().query<{ nome: string; slug: string }>(`select nome, slug from ${tabela} where slug = $1`, [slug]);
  return r.rows[0] ? { tipo, ...r.rows[0] } : null;
}

// Território inclui os filhos (Bahia reúne Chapada Diamantina e Jacobina).
export async function listarPorSecao(s: Secao): Promise<Materia[]> {
  const filtro =
    s.tipo === "editoria"
      ? "m.editoria_id = (select id from editorias where slug = $1)"
      : "m.territorio_id in (with recursive t as (select id from territorios where slug = $1 union all select x.id from territorios x join t on x.superior_id = t.id) select id from t)";
  const r = await pool().query<Materia>(
    `select ${colunas} ${juncao} where m.situacao = 'publicada' and ${filtro} order by m.publicada_em desc limit 50`,
    [s.slug],
  );
  return r.rows;
}

export async function listarSecoes() {
  const [e, t] = await Promise.all([
    pool().query<{ nome: string; slug: string }>("select nome, slug from editorias order by nome"),
    pool().query<{ nome: string; slug: string }>("select nome, slug from territorios order by id"),
  ]);
  return { editorias: e.rows, territorios: t.rows };
}

export async function secoesDaMateria(m: Pick<Materia, "editoria_id" | "territorio_id">) {
  const [e, t] = await Promise.all([
    m.editoria_id ? pool().query<{ nome: string; slug: string }>("select nome, slug from editorias where id=$1", [m.editoria_id]) : null,
    m.territorio_id ? pool().query<{ nome: string; slug: string }>("select nome, slug from territorios where id=$1", [m.territorio_id]) : null,
  ]);
  return { editoria: e?.rows[0] ?? null, territorio: t?.rows[0] ?? null };
}

export async function todasPublicadasParaIndice(): Promise<{ slug: string; titulo: string; texto: string; publicada_em: Date; atualizada_em: Date }[]> {
  const r = await pool().query(
    "select slug, titulo, texto, publicada_em, atualizada_em from materias where situacao='publicada' order by publicada_em desc limit 200",
  );
  return r.rows;
}

// Busca em português, sem acento e com radicais (fábrica = fabricas), índice em db/004_busca_portugues.sql.
// O ILIKE cobre pedaços de palavra (ex.: "Jaco"). Ordena por relevância e depois por data.
export async function buscarPublicadas(termo: string): Promise<Materia[]> {
  const doc = "to_tsvector('portuguese', f_unaccent(m.titulo || ' ' || m.texto))";
  const r = await pool().query<Materia>(
    `select ${colunas} ${juncao},
       websearch_to_tsquery('portuguese', f_unaccent($1)) as tq
     where m.situacao = 'publicada'
       and (${doc} @@ tq or f_unaccent(m.titulo) ilike f_unaccent($2) or f_unaccent(m.texto) ilike f_unaccent($2))
     order by ts_rank(${doc}, tq) desc, m.publicada_em desc limit 30`,
    [termo, `%${escaparLike(termo)}%`],
  );
  return r.rows;
}

export async function listarRelacionadas(m: Pick<Materia, "id" | "editoria_id" | "territorio_id">): Promise<Materia[]> {
  if (m.editoria_id == null && m.territorio_id == null) return [];
  const r = await pool().query<Materia>(
    `select ${colunas} ${juncao} where m.situacao = 'publicada' and m.id <> $1
       and (m.editoria_id = $2::int or m.territorio_id = $3::int) order by m.publicada_em desc limit 3`,
    [m.id, m.editoria_id, m.territorio_id],
  );
  return r.rows;
}

export const POR_PAGINA = 20;

export function normalizarPagina(v: unknown): number {
  const b = Array.isArray(v) ? v[0] : v;
  const n = typeof b === "string" && /^\d{1,6}$/.test(b) ? Number(b) : 1;
  return n >= 1 ? n : 1;
}

export async function listarPublicadasPaginado(pagina: number): Promise<{ itens: Materia[]; total: number }> {
  const [r, c] = await Promise.all([
    pool().query<Materia>(
      `select ${colunas} ${juncao} where m.situacao = 'publicada' order by m.publicada_em desc, m.id limit $1 offset $2`,
      [POR_PAGINA, (pagina - 1) * POR_PAGINA],
    ),
    pool().query<{ n: string }>("select count(*) as n from materias where situacao = 'publicada'"),
  ]);
  return { itens: r.rows, total: Number(c.rows[0]?.n ?? 0) };
}

// Mais lidas: leituras contadas em visitas ('m:<slug>'), só matérias publicadas.
export async function maisLidas(limite = 5): Promise<(Pick<Materia, "id" | "slug" | "titulo" | "publicada_em"> & { leituras: number })[]> {
  const r = await pool().query(
    `select m.id, m.slug, m.titulo, m.publicada_em, v.total::int as leituras
       from visitas v join materias m on v.pagina = 'm:' || m.slug
      where m.situacao = 'publicada' order by v.total desc, m.publicada_em desc limit $1`,
    [limite],
  );
  return r.rows;
}

export async function listarPublicadasPorTag(slug: string): Promise<Materia[]> {
  const r = await pool().query<Materia>(
    `select ${colunas} ${juncao}
      join materias_tags mt on mt.materia_id = m.id join tags t on t.id = mt.tag_id
      where t.slug = $1 and m.situacao = 'publicada' order by m.publicada_em desc limit 50`,
    [slug],
  );
  return r.rows;
}

export type Revisao = { id: string; titulo: string; texto: string; criada_em: Date; autor_nome: string | null };

// Versões anteriores (cada "Salvar" guarda a versão de antes). Só leitura no painel.
export async function listarRevisoes(materiaId: string, limite = 10): Promise<Revisao[]> {
  const r = await pool().query<Revisao>(
    `select r.id, r.titulo, r.texto, r.criada_em, p.nome as autor_nome
       from revisoes r left join perfis p on p.id = r.autor_id
      where r.materia_id = $1 order by r.criada_em desc limit $2`,
    [materiaId, limite],
  );
  return r.rows;
}
