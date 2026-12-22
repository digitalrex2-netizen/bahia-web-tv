import { pool } from "./db";

export type Foto = {
  id: string;
  url: string;
  legenda: string | null;
  credito: string | null;
  texto_alternativo: string | null;
  largura: number | null;
  altura: number | null;
};

export async function obterCapa(materiaId: string): Promise<Foto | null> {
  const r = await pool().query<Foto>(
    "select id, url, legenda, credito, texto_alternativo, largura, altura from midias where materia_id = $1 and capa",
    [materiaId],
  );
  return r.rows[0] ?? null;
}

// Troca a capa sem apagar a anterior (fica no histórico de mídias).
export async function definirCapa(materiaId: string, autorId: string, f: Omit<Foto, "id">): Promise<void> {
  const c = await pool().connect();
  try {
    await c.query("begin");
    await c.query("update midias set capa = false where materia_id = $1 and capa", [materiaId]);
    await c.query(
      `insert into midias (materia_id, autor_id, url, tipo, credito, autorizacao_de_uso, legenda, texto_alternativo, largura, altura, capa)
       values ($1,$2,$3,'foto',$4,true,$5,$6,$7,$8,true)`,
      [materiaId, autorId, f.url, f.credito, f.legenda || null, f.texto_alternativo, f.largura, f.altura],
    );
    await c.query("commit");
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
}

export async function tirarCapa(materiaId: string): Promise<void> {
  await pool().query("update midias set capa = false where materia_id = $1 and capa", [materiaId]);
}
