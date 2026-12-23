import { redirect } from "next/navigation";
import { exigirUsuario } from "@/lib/sessao";
import { pode } from "@/lib/papeis";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

const nomes: Record<string, string> = {
  criar_rascunho: "criou rascunho", editar: "editou", foto_capa: "trocou a foto de capa", foto_capa_removida: "tirou a foto de capa",
  manchete_fixada: "fixou como manchete", manchete_solta: "soltou da manchete", convidar: "convidou alguém para a equipe",
  reativar: "reativou alguém da equipe", entrou: "entrou no painel", desativar: "desativou alguém da equipe",
};

function descrever(acao: string): string {
  if (acao.startsWith("situacao:")) return `mudou para ${acao.slice(9).replace("_", " ")}`;
  return nomes[acao] ?? acao;
}

// Registro somente leitura para o administrador (a tabela não aceita alteração nem exclusão).
export default async function Auditoria({ searchParams }: { searchParams: Promise<{ antes?: string }> }) {
  const u = await exigirUsuario();
  if (!pode(u.papel, "ver_auditoria") || !u.doisFatores) redirect("/painel");
  const antes = Number((await searchParams).antes);
  const r = await pool().query<{
    id: string; criada_em: Date; acao: string; entidade: string; entidade_id: string | null; nome: string | null; titulo: string | null;
  }>(
    `select a.id::text, a.criada_em, a.acao, a.entidade, a.entidade_id, p.nome,
            case when a.entidade = 'materia' then (select m.titulo from materias m where m.id::text = a.entidade_id) end as titulo
       from auditoria a left join perfis p on p.id = a.usuario_id
      where ($1::bigint is null or a.id < $1::bigint)
      order by a.id desc limit 50`,
    [Number.isSafeInteger(antes) && antes > 0 ? antes : null],
  );
  const ultimo = r.rows.at(-1);
  return (
    <>
      <p><a href="/painel">← Painel</a></p>
      <h1>Auditoria</h1>
      <p className="meta">Tudo o que a equipe fez no painel, do mais novo ao mais antigo. Este registro não pode ser alterado.</p>
      {r.rows.length === 0 ? <p className="vazio">Nada registrado.</p> : (
        <ul className="lista">
          {r.rows.map((a) => (
            <li key={a.id}>
              <span>
                <strong>{a.nome ?? "?"}</strong> {descrever(a.acao)}{" "}
                {a.entidade === "materia" && a.entidade_id
                  ? <a href={`/painel/materias/${a.entidade_id}`}>{a.titulo ?? "matéria"}</a>
                  : a.entidade === "sessao" ? null : <span>{a.entidade}</span>}
              </span>
              <time className="meta" dateTime={a.criada_em.toISOString()}>
                {a.criada_em.toLocaleString("pt-BR", { timeZone: "America/Bahia", dateStyle: "short", timeStyle: "short" })}
              </time>
            </li>
          ))}
        </ul>
      )}
      {r.rows.length === 50 && ultimo && <p><a href={`/painel/auditoria?antes=${ultimo.id}`}>Mais antigos →</a></p>}
    </>
  );
}
