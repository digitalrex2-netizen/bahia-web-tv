import { notFound } from "next/navigation";
import { listarRelacionadas, obterPublicada, secoesDaMateria } from "@/lib/publico";
import { obterCapa, tagsDaMateria } from "@/lib/publico";
import { minutosDeLeitura } from "@/lib/texto";
import { jsonLdSeguro, noticiaJsonLd, resumo, urlBase } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const m = await obterPublicada((await params).slug);
  if (!m) return {};
  const d = resumo(m.texto);
  const img = m.capa_url ? { url: m.capa_url, alt: m.capa_alt ?? m.titulo } : { url: "/logo.webp", alt: "Bahia Web TV" };
  const url = `/noticias/${m.slug}`;
  return {
    title: `${m.titulo} | Bahia Web TV`,
    description: d,
    alternates: { canonical: url },
    openGraph: {
      title: m.titulo, description: d, type: "article", locale: "pt_BR", siteName: "Bahia Web TV", url,
      images: [img],
      publishedTime: m.publicada_em?.toISOString(), modifiedTime: m.atualizada_em.toISOString(), authors: [m.autor_nome],
    },
    twitter: { card: m.capa_url ? "summary_large_image" : "summary", title: m.titulo, description: d, images: [img.url] },
  };
}

export const dynamic = "force-dynamic";

export default async function Noticia({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = await obterPublicada(slug);
  if (!m) notFound();
  const [sec, relacionadas, capa, tags] = await Promise.all([secoesDaMateria(m), listarRelacionadas(m), obterCapa(m.id), tagsDaMateria(m.id)]);
  return (
    <article className="leitura">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSeguro(noticiaJsonLd(m, sec, urlBase(), capa?.url)) }} />
      <p><a href="/noticias">← Notícias</a></p>
      <p className="chapeu">
        {sec.editoria && <a href={`/editoria/${sec.editoria.slug}`}>{sec.editoria.nome}</a>}
        {sec.editoria && sec.territorio && " · "}
        {sec.territorio && <a href={`/territorio/${sec.territorio.slug}`}>{sec.territorio.nome}</a>}
      </p>
      <h1>{m.titulo}</h1>
      <p className="meta">
        Por <strong>{m.autor_nome}</strong> · <time dateTime={m.publicada_em?.toISOString()}>{m.publicada_em?.toLocaleDateString("pt-BR", { timeZone: "America/Bahia" })}</time> · {minutosDeLeitura(m.texto)} min de leitura
        {m.teve_ia ? <> · <span className="selo-ia">Com apoio de inteligência artificial e revisão humana</span></> : null}
      </p>
      {capa && (
        <figure className="foto-capa">
          <img src={capa.url} alt={capa.texto_alternativo ?? ""} width={capa.largura ?? undefined} height={capa.altura ?? undefined} fetchPriority="high" />
          {(capa.legenda || capa.credito) && (
            <figcaption>{capa.legenda}{capa.legenda && capa.credito ? " · " : ""}{capa.credito ? `Foto: ${capa.credito}` : ""}</figcaption>
          )}
        </figure>
      )}
      <div className="corpo">{m.texto.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}</div>
      {tags.length > 0 && (
        <ul className="chips" aria-label="Tags">
          {tags.map((t) => <li key={t.slug}><a href={`/tag/${t.slug}`}>#{t.nome}</a></li>)}
        </ul>
      )}
      <h2>Fontes</h2>
      <ul className="fontes">
        {m.fontes.map((f) => <li key={f}><a href={f} rel="noopener noreferrer nofollow">{f}</a></li>)}
      </ul>
      {relacionadas.length > 0 && (
        <>
          <h2>Matérias relacionadas</h2>
          <ul className="lista">
            {relacionadas.map((r) => (
              <li key={r.id}>
                <a href={`/noticias/${r.slug}`}>{r.titulo}</a>
                <small style={{ display: "block" }}>{r.publicada_em?.toLocaleDateString("pt-BR", { timeZone: "America/Bahia" })}</small>
              </li>
            ))}
          </ul>
        </>
      )}
    </article>
  );
}
