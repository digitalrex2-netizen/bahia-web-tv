import { notFound } from "next/navigation";
import { exigirUsuario } from "@/lib/sessao";
import { listarOpcoes, obterPorId } from "@/lib/materias";
import { podeEditar, podeMudar, type Situacao } from "@/lib/fluxo";
import { mudarSituacao, removerFoto, salvarFoto, salvarMateria } from "../../actions";
import { obterCapa } from "@/lib/fotos";
import { FotoCapa } from "../foto";
import { Formulario } from "../formulario";

export const dynamic = "force-dynamic";

const rotulos: Record<Situacao, string> = {
  rascunho: "Rascunho", em_revisao: "Em revisão", aprovada: "Aprovada", publicada: "Publicada", arquivada: "Arquivada",
};
const botoes: { para: Situacao; texto: string }[] = [
  { para: "em_revisao", texto: "Enviar para revisão" },
  { para: "publicada", texto: "Aprovar e publicar" },
  { para: "rascunho", texto: "Devolver a rascunho" },
  { para: "arquivada", texto: "Arquivar" },
];

export default async function Materia({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const u = await exigirUsuario();
  const { id } = await params;
  const { erro, ok } = await searchParams;
  const m = await obterPorId(id);
  if (!m) notFound();
  const ehAutor = m.autor_id === u.id;
  const ctx = { papel: u.papel, doisFatores: u.doisFatores, ehAutor, fontes: m.fontes.length };
  const edita = podeEditar(m.situacao, ctx);
  const visivel = edita.ok || ehAutor;
  if (!visivel) notFound();
  const [o, capa] = await Promise.all([listarOpcoes(), obterCapa(id)]);
  return (
    <>
      <p><a href="/painel">← Painel</a></p>
      <h1>{m.titulo}</h1>
      <p>Situação: <strong>{rotulos[m.situacao]}</strong> · Autor: {m.autor_nome}</p>
      {ok && <p>Feito: {rotulos[ok as Situacao] ?? ok}.</p>}
      {erro && <p role="alert">{erro}</p>}
      {edita.ok ? (
        <Formulario acao={salvarMateria.bind(null, id)} materia={m} editorias={o.editorias} territorios={o.territorios} rotulo="Salvar alterações" />
      ) : (
        <p>Esta matéria não pode mais ser editada por você.</p>
      )}
      {edita.ok && <FotoCapa enviar={salvarFoto.bind(null, id)} remover={removerFoto.bind(null, id)} atual={capa} />}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
        {botoes
          .filter((b) => podeMudar(m.situacao, b.para, { ...ctx, doisFatores: true, fontes: 1 }).ok)
          .map((b) => (
            <form key={b.para} action={mudarSituacao.bind(null, id, b.para)}>
              <button type="submit">{b.texto}</button>
            </form>
          ))}
      </div>
      {m.situacao === "publicada" && <p><a href={`/noticias/${m.slug}`}>Ver página pública</a></p>}
    </>
  );
}
