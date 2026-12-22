import { ListaMaterias } from "../_ui/listas";
import { listarPublicadasPaginado, normalizarPagina, POR_PAGINA } from "@/lib/materias";

export const dynamic = "force-dynamic";

export default async function Noticias({ searchParams }: { searchParams: Promise<{ pagina?: string | string[] }> }) {
  const pagina = normalizarPagina((await searchParams).pagina);
  const { itens: lista, total } = await listarPublicadasPaginado(pagina);
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  return (
    <>
      <h1>Notícias</h1>
      {lista.length === 0 ? (
        <p className="vazio">{total === 0 ? "Nenhuma matéria publicada ainda." : "Esta página não existe."}</p>
      ) : (
        <ListaMaterias itens={lista} />
      )}
      {totalPaginas > 1 && (
        <nav aria-label="Paginação" className="paginacao">
          {pagina > 1 && <a href={pagina === 2 ? "/noticias" : `/noticias?pagina=${pagina - 1}`}>← Mais recentes</a>}
          <span>Página {Math.min(pagina, totalPaginas)} de {totalPaginas}</span>
          {pagina < totalPaginas && <a href={`/noticias?pagina=${pagina + 1}`}>Mais antigas →</a>}
        </nav>
      )}
    </>
  );
}
