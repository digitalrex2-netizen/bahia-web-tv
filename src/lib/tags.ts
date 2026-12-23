import type { PoolClient } from "pg";
import { pool } from "./db";
import type { Materia } from "./materias";
import type { Tag } from "./texto.ts";

type Executor = Pick<PoolClient, "query">;

// Troca as tags da matéria pelas informadas (cria as que faltarem).
export async function definirTags(db: Executor, materiaId: string, tags: Tag[]): Promise<void> {
  const ids: number[] = [];
  for (const t of tags) {
    const r = await db.query<{ id: number }>(
      "insert into tags (nome, slug) values ($1, $2) on conflict (slug) do update set slug = excluded.slug returning id",
      [t.nome, t.slug],
    );
    ids.push(r.rows[0]!.id);
  }
  await db.query("delete from materias_tags where materia_id = $1 and not (tag_id = any($2::int[]))", [materiaId, ids]);
  if (ids.length) {
    await db.query(
      "insert into materias_tags (materia_id, tag_id) select $1, unnest($2::int[]) on conflict do nothing",
      [materiaId, ids],
    );
  }
}

export async function tagsDaMateria(materiaId: string): Promise<Tag[]> {
  const r = await pool().query<Tag>(
    "select t.nome, t.slug from materias_tags mt join tags t on t.id = mt.tag_id where mt.materia_id = $1 order by t.nome",
    [materiaId],
  );
  return r.rows;
}

export async function obterTag(slug: string): Promise<Tag | null> {
  const r = await pool().query<Tag>("select nome, slug from tags where slug = $1", [slug]);
  return r.rows[0] ?? null;
}


export type { Tag, Materia };
