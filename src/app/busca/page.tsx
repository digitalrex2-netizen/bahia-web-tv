import { normalizarTermo } from "@/lib/busca";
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
      <form action="/busca" method="get" role="search">
        <input type="search" name="q" defaultValue={termo ?? ""} maxLength={100} aria-label="Termo de busca" style={{ padding: 4, width: "70%" }} />{" "}
        <button type="submit">Buscar</button>
      </form>
      {!termo ? (
        <p>Digite ao menos 2 caracteres para buscar nas matérias publicadas.</p>
      ) : lista.length === 0 ? (
        <p>Nenhuma matéria encontrada para “{termo}”.</p>
      ) : (
        <>
          <p><small>{lista.length} resultado(s) para “{termo}”{lista.length === 30 ? " (mostrando os 30 mais recentes)" : ""}</small></p>
          <ul>
            {lista.map((m) => (
              <li key={m.id}>
                <a href={`/noticias/${m.slug}`}>{m.titulo}</a>
                <small style={{ display: "block" }}>{m.publicada_em?.toLocaleDateString("pt-BR", { timeZone: "America/Bahia" })}</small>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
