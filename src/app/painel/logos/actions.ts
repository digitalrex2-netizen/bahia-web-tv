"use server";
import { revalidatePath } from "next/cache";
import { exigirUsuario } from "@/lib/sessao";
import { pode } from "@/lib/papeis";
import { pool } from "@/lib/db";
import { QUADRADOS } from "@/lib/logo-regras";

// Aprovar: a logo entra no próximo quadrado livre (1 a 8) da página oficial. O índice único impede dois no mesmo quadrado.
export async function aprovarLogo(f: FormData) {
  const u = await exigirUsuario();
  if (!pode(u.papel, "editar_de_outros")) return;
  const id = String(f.get("id"));
  try {
    const r = await pool().query<{ posicao: number }>(
      `update logos_empresas set posicao = livre.p, aprovada_em = now(), aprovada_por = $2
         from (select min(g) as p from generate_series(1, $3::int) g
                where g not in (select posicao from logos_empresas where posicao is not null)) livre
        where id = $1 and posicao is null and livre.p is not null
        returning logos_empresas.posicao`,
      [id, u.id, QUADRADOS],
    );
    if (r.rows[0]) {
      await pool().query(
        "insert into auditoria (usuario_id, acao, entidade, entidade_id) values ($1,$2,'logo',$3)",
        [u.id, `logo_quadrado_${r.rows[0].posicao}`, id],
      );
    }
  } catch {
    // corrida com outra aprovação no mesmo quadrado: nada muda, a pessoa tenta de novo
  }
  revalidatePath("/painel/logos");
}

// Tirar do quadrado: a logo sai do site oficial e o quadrado fica livre para a próxima aprovada.
export async function tirarLogo(f: FormData) {
  const u = await exigirUsuario();
  if (!pode(u.papel, "editar_de_outros")) return;
  const id = String(f.get("id"));
  const r = await pool().query(
    "update logos_empresas set posicao = null, aprovada_em = null, aprovada_por = null where id = $1 and posicao is not null returning id",
    [id],
  );
  if (r.rows[0]) {
    await pool().query(
      "insert into auditoria (usuario_id, acao, entidade, entidade_id) values ($1,'logo_retirada','logo',$2)",
      [u.id, id],
    );
  }
  revalidatePath("/painel/logos");
}
