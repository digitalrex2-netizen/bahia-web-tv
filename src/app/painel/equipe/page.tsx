import { exigirUsuario } from "@/lib/sessao";
import { pode } from "@/lib/papeis";
import { pool } from "@/lib/db";
import { convidar, alternarAtivo } from "./actions";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
const msgs: Record<string, string> = {
  dados: "Confira nome, e-mail e papel.", existe: "Esse e-mail já está na equipe.", voce: "Você não pode desativar a si mesmo.",
};

export default async function Equipe({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const u = await exigirUsuario();
  if (!pode(u.papel, "gerenciar_usuarios")) redirect("/painel");
  const q = await searchParams;
  const r = await pool().query<{ id: string; email: string; nome: string; papel: string; ativo: boolean }>(
    "select id, email, nome, papel, ativo from perfis order by ativo desc, criado_em",
  );
  return (
    <>
      <h1>Equipe</h1>
      {!u.doisFatores && <p><strong>Ative a verificação em duas etapas no painel para gerenciar a equipe.</strong></p>}
      {q.erro && <p role="alert">{msgs[q.erro] ?? "Erro."}</p>}
      {q.ok && <p>Convite registrado. A pessoa deve usar &quot;Primeiro acesso (com convite)&quot; na tela de login, com este e-mail.</p>}
      <ul>
        {r.rows.map((p) => (
          <li key={p.id}>
            {p.nome} · {p.email} · {p.papel} · {p.ativo ? "ativo" : "desativado"}{" "}
            {p.papel !== "assistente_ia" && p.id !== u.id && (
              <form action={alternarAtivo} style={{ display: "inline" }}>
                <input type="hidden" name="id" value={p.id} />
                <button>{p.ativo ? "Desativar" : "Reativar"}</button>
              </form>
            )}
          </li>
        ))}
      </ul>
      <h2>Convidar</h2>
      <form action={convidar} style={{ display: "grid", gap: 8, maxWidth: 360 }}>
        <input name="nome" placeholder="Nome" required />
        <input name="email" type="email" placeholder="E-mail" required />
        <select name="papel" defaultValue="jornalista">
          <option value="jornalista">Jornalista (escreve rascunhos)</option>
          <option value="colaborador">Colaborador (escreve rascunhos)</option>
          <option value="editor">Editor (revisa e publica)</option>
        </select>
        <button>Convidar</button>
      </form>
      <p><a href="/painel">← Painel</a></p>
    </>
  );
}
