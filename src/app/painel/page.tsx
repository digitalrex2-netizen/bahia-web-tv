import { exigirUsuario } from "@/lib/sessao";
import { pode } from "@/lib/papeis";
import { listarParaPainel } from "@/lib/materias";
import { Ativar2FA } from "./ativar";

export const dynamic = "force-dynamic";

const rotulos: Record<string, string> = {
  rascunho: "Rascunho", em_revisao: "Em revisão", aprovada: "Aprovada", publicada: "Publicada", arquivada: "Arquivada",
};

export default async function Painel() {
  const u = await exigirUsuario();
  const publica = pode(u.papel, "publicar");
  const lista = await listarParaPainel(u.id, pode(u.papel, "editar_de_outros"));
  return (
    <>
      <h1>Painel</h1>
      <p>{u.nome} · {u.papel}</p>
      {publica && !u.doisFatores && <Ativar2FA />}
      <p><a href="/painel/materias/nova">+ Nova matéria</a> · <a href="/noticias">Ver notícias publicadas</a>{pode(u.papel, "editar_de_outros") && <> · <a href="/painel/envios">Envios do público</a> · <a href="/painel/logos">Logos de empresas</a></>}{pode(u.papel, "gerenciar_usuarios") && <> · <a href="/painel/equipe">Equipe</a></>}{pode(u.papel, "ver_auditoria") && <> · <a href="/painel/auditoria">Auditoria</a></>}</p>
      <h2>Matérias</h2>
      {lista.length === 0 ? (
        <p>Nenhuma matéria ainda.</p>
      ) : (
        <ul>
          {lista.map((m) => (
            <li key={m.id}>
              <a href={`/painel/materias/${m.id}`}>{m.titulo}</a> — {rotulos[m.situacao]} · {m.autor_nome}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
