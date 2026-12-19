import { listarPublicadas } from "@/lib/materias";

export const dynamic = "force-dynamic";

export default async function Noticias() {
  const lista = await listarPublicadas();
  return (
    <>
      <h1>Notícias</h1>
      {lista.length === 0 ? (
        <p>Nenhuma matéria publicada ainda.</p>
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
