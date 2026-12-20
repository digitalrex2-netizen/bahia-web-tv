import { notFound } from "next/navigation";
import { listarPorSecao, obterSecao, type Secao } from "@/lib/materias";

export async function PaginaSecao({ tipo, slug }: { tipo: Secao["tipo"]; slug: string }) {
  const s = await obterSecao(tipo, slug);
  if (!s) notFound();
  const lista = await listarPorSecao(s);
  return (
    <>
      <p><a href="/secoes">← Seções</a></p>
      <h1>{s.nome}</h1>
      {lista.length === 0 ? (
        <p>Nenhuma matéria publicada nesta seção ainda.</p>
      ) : (
        <ul>
          {lista.map((m) => (
            <li key={m.id}>
              <a href={`/noticias/${m.slug}`}>{m.titulo}</a>
              <small style={{ display: "block" }}>{m.publicada_em?.toLocaleDateString("pt-BR", { timeZone: "America/Bahia" })}</small>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
