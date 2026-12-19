import { exigirUsuario } from "@/lib/sessao";
import { listarOpcoes } from "@/lib/materias";
import { criarMateria } from "../../actions";
import { Formulario } from "../formulario";

export const dynamic = "force-dynamic";

export default async function Nova({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  await exigirUsuario();
  const { erro } = await searchParams;
  const o = await listarOpcoes();
  return (
    <>
      <p><a href="/painel">← Painel</a></p>
      <h1>Nova matéria</h1>
      {erro && <p role="alert">{erro}</p>}
      <Formulario acao={criarMateria} editorias={o.editorias} territorios={o.territorios} rotulo="Salvar rascunho" />
    </>
  );
}
