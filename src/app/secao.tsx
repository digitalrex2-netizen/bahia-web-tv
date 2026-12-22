import { notFound } from "next/navigation";
import { ListaMaterias } from "./_ui/listas";
import { listarPorSecao, obterSecao, type Secao } from "@/lib/materias";

export async function PaginaSecao({ tipo, slug }: { tipo: Secao["tipo"]; slug: string }) {
  const s = await obterSecao(tipo, slug);
  if (!s) notFound();
  const lista = await listarPorSecao(s);
  return (
    <>
      <p><a href="/secoes">← Seções</a></p>
      <span className="chapeu">{s.tipo === "editoria" ? "Editoria" : "Onde aconteceu"}</span>
      <h1>{s.nome}</h1>
      <p className="meta"><a href={`/${s.tipo}/${s.slug}/feed.xml`}>Assinar o RSS desta seção</a></p>
      {lista.length === 0 ? (
        <p className="vazio">Nenhuma matéria publicada nesta seção ainda.</p>
      ) : (
        <ListaMaterias itens={lista} />
      )}
    </>
  );
}
