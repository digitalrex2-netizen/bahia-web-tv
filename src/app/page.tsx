import { listarPublicadas, maisLidas } from "@/lib/publico";
import { GradeMaterias, dataLonga } from "./_ui/listas";

export const dynamic = "force-dynamic";

export default async function Capa() {
  const [[manchete, ...demais], lidas] = await Promise.all([listarPublicadas(), maisLidas(5)]);
  if (!manchete) {
    return (
      <section className="manchete">
        <span className="chapeu">Bahia Web TV</span>
        <h1>A Bahia em movimento</h1>
        <p>Informação, voz e conexão com a nossa gente. As primeiras matérias chegam em breve.</p>
      </section>
    );
  }
  const resumo = manchete.texto.split(/\n{2,}/)[0] ?? "";
  return (
    <>
      <article className={manchete.capa_url ? "manchete com-foto" : "manchete"}>
        {manchete.capa_url && <img className="manchete-foto" src={manchete.capa_url} alt={manchete.capa_alt ?? ""} fetchPriority="high" width={1600} height={900} />}
        <span className="chapeu">{manchete.destaque ? "Destaque" : "Manchete"} · <time dateTime={manchete.publicada_em?.toISOString()}>{dataLonga(manchete.publicada_em)}</time></span>
        <h1><a href={`/noticias/${manchete.slug}`}>{manchete.titulo}</a></h1>
        <p>{resumo.length > 280 ? `${resumo.slice(0, 280)}…` : resumo}</p>
        <p><a className="botao" href={`/noticias/${manchete.slug}`}>Ler matéria completa</a></p>
      </article>
      {demais.length > 0 && (
        <section aria-labelledby="ultimas">
          <h2 id="ultimas">Últimas notícias</h2>
          <GradeMaterias itens={demais.slice(0, 9)} />
          <p style={{ textAlign: "center", marginTop: 24 }}><a href="/noticias">Ver todas as notícias →</a></p>
        </section>
      )}
      {lidas.length > 0 && (
        <section aria-labelledby="mais-lidas" className="mais-lidas">
          <h2 id="mais-lidas">Mais lidas</h2>
          <ol>
            {lidas.map((m) => <li key={m.id}><a href={`/noticias/${m.slug}`}>{m.titulo}</a></li>)}
          </ol>
        </section>
      )}
    </>
  );
}
