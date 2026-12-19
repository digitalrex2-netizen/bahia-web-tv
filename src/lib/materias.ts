import { randomBytes } from "node:crypto";
import { z } from "zod";
import { pool } from "./db";
import type { Situacao } from "./fluxo";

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
};

const colunas = `m.id, m.titulo, m.slug, m.texto, m.situacao, m.fontes, m.teve_ia, m.autor_id,
  p.nome as autor_nome, m.editoria_id, m.territorio_id, m.publicada_em, m.atualizada_em`;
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
    `select ${colunas} ${juncao} where m.situacao = 'publicada' order by m.publicada_em desc limit 50`,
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
