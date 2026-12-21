import { notFound } from "next/navigation";
import { listarRelacionadas, obterPublicada, secoesDaMateria } from "@/lib/materias";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const m = await obterPublicada((await params).slug);
  if (!m) return {};
  const d = m.texto.replace(/\s+/g, " ").slice(0, 160);
  return { title: `${m.titulo} | Bahia Web TV`, description: d, openGraph: { title: m.titulo, description: d, type: "article", locale: "pt_BR", siteName: "Bahia Web TV" } };
}

export const dynamic = "force-dynamic";

export default async function Noticia({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = await obterPublicada(slug);
  if (!m) notFound();
  const [sec, relacionadas] = await Promise.all([secoesDaMateria(m), listarRelacionadas(m)]);
  return (
    <article>
      <p><a href="/noticias">← Notícias</a></p>
      <p><small>
        {sec.editoria && <a href={`/editoria/${sec.editoria.slug}`}>{sec.editoria.nome}</a>}
        {sec.editoria && sec.territorio && " · "}
        {sec.territorio && <a href={`/territorio/${sec.territorio.slug}`}>{sec.territorio.nome}</a>}
      </small></p>
      <h1>{m.titulo}</h1>
      <p><small>
        Por {m.autor_nome} · {m.publicada_em?.toLocaleDateString("pt-BR", { timeZone: "America/Bahia" })}
        {m.teve_ia ? " · Com apoio de inteligência artificial e revisão humana" : ""}
      </small></p>
      {m.texto.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
      <h2>Fontes</h2>
      <ul>
        {m.fontes.map((f) => <li key={f}><a href={f} rel="noopener noreferrer nofollow">{f}</a></li>)}
      </ul>
      {relacionadas.length > 0 && (
        <>
          <h2>Matérias relacionadas</h2>
          <ul>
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
