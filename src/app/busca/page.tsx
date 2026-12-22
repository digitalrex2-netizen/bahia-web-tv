import { normalizarTermo } from "@/lib/busca";
import { ListaMaterias } from "../_ui/listas";
import { buscarPublicadas } from "@/lib/materias";

export const dynamic = "force-dynamic";
export const metadata = { title: "Busca | Bahia Web TV" };

export default async function Busca({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const bruto = (await searchParams).q;
  const termo = normalizarTermo(bruto);
  const lista = termo ? await buscarPublicadas(termo) : [];
  return (
    <>
      <h1>Busca</h1>
      <form action="/busca" method="get" role="search" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input type="search" name="q" defaultValue={termo ?? ""} maxLength={100} aria-label="Termo de busca" style={{ width: "min(100%, 480px)" }} />{" "}
        <button type="submit">Buscar</button>
      </form>
      {!termo ? (
        <p>Digite ao menos 2 caracteres para buscar nas matérias publicadas.</p>
      ) : lista.length === 0 ? (
        <p>Nenhuma matéria encontrada para “{termo}”.</p>
      ) : (
        <>
          <p><small>{lista.length} resultado(s) para “{termo}”{lista.length === 30 ? " (mostrando os 30 mais recentes)" : ""}</small></p>
          <ListaMaterias itens={lista} />
        </>
      )}
    </>
  );
}
