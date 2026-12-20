import { redirect } from "next/navigation";
import { exigirUsuario } from "@/lib/sessao";
import { pode } from "@/lib/papeis";
import { pool } from "@/lib/db";
import { marcarEnvio } from "./actions";

export const dynamic = "force-dynamic";

export default async function Envios() {
  const u = await exigirUsuario();
  if (!pode(u.papel, "editar_de_outros")) redirect("/painel");
  const r = await pool().query<{ id: string; pauta: string; contato: string | null; situacao: string; criado_em: Date }>(
    "select id, pauta, contato, situacao, criado_em from envios_publico order by (situacao='recebido') desc, criado_em desc limit 100",
  );
  return (
    <>
      <h1>Envios do público</h1>
      {r.rows.length === 0 && <p>Nenhum envio ainda.</p>}
      {r.rows.map((e) => (
        <article key={e.id} style={{ borderTop: "1px solid #ccc", padding: "8px 0" }}>
          <small>{e.criado_em.toLocaleString("pt-BR", { timeZone: "America/Bahia" })} · {e.situacao} · contato: {e.contato ?? "não informado"}</small>
          <p style={{ whiteSpace: "pre-wrap" }}>{e.pauta}</p>
          <form action={marcarEnvio}>
            <input type="hidden" name="id" value={e.id} />
            <button name="situacao" value="em_analise">Em análise</button>{" "}
            <button name="situacao" value="aprovado">Aprovar pauta</button>{" "}
            <button name="situacao" value="recusado">Recusar</button>
          </form>
        </article>
      ))}
      <p><a href="/painel">← Painel</a></p>
    </>
  );
}
