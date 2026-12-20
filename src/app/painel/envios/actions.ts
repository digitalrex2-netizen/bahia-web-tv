"use server";
import { revalidatePath } from "next/cache";
import { exigirUsuario } from "@/lib/sessao";
import { pode } from "@/lib/papeis";
import { pool } from "@/lib/db";

export async function marcarEnvio(f: FormData) {
  const u = await exigirUsuario();
  if (!pode(u.papel, "editar_de_outros")) return;
  const s = String(f.get("situacao"));
  if (!["em_analise", "aprovado", "recusado"].includes(s)) return;
  const r = await pool().query(
    "update envios_publico set situacao = $2::situacao_envio, revisado_por = $3 where id = $1 returning id",
    [String(f.get("id")), s, u.id],
  );
  if (r.rows[0]) {
    await pool().query(
      "insert into auditoria (usuario_id, acao, entidade, entidade_id) values ($1,$2,'envio',$3)",
      [u.id, `envio_${s}`, r.rows[0].id],
    );
  }
  revalidatePath("/painel/envios");
}
