import { listarPublicadas } from "@/lib/materias";

export const dynamic = "force-dynamic";

const data = (d: Date | null) =>
  d?.toLocaleDateString("pt-BR", { timeZone: "America/Bahia", day: "2-digit", month: "long", year: "numeric" });

export default async function Capa() {
  const [manchete, ...demais] = await listarPublicadas();
  if (!manchete) {
    return (
      <>
        <h1>A Bahia em movimento</h1>
        <p>Informação, voz e conexão com a nossa gente. As primeiras matérias chegam em breve.</p>
      </>
    );
  }
  const resumo = manchete.texto.split(/\n{2,}/)[0] ?? "";
  return (
    <>
      <article>
        <small>Manchete · {data(manchete.publicada_em)}</small>
        <h1 style={{ margin: "4px 0" }}>
          <a href={`/noticias/${manchete.slug}`} style={{ color: "inherit", textDecoration: "none" }}>{manchete.titulo}</a>
        </h1>
        <p>{resumo.length > 280 ? `${resumo.slice(0, 280)}…` : resumo}</p>
        <p><a href={`/noticias/${manchete.slug}`}>Ler matéria completa</a></p>
      </article>
      {demais.length > 0 && (
        <>
          <h2>Últimas notícias</h2>
          <ul style={{ paddingLeft: 18 }}>
            {demais.slice(0, 8).map((m) => (
              <li key={m.id} style={{ marginBottom: 8 }}>
                <a href={`/noticias/${m.slug}`}>{m.titulo}</a>
                <small style={{ display: "block" }}>{data(m.publicada_em)}</small>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
