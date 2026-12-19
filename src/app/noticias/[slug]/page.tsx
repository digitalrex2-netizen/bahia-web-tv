import { notFound } from "next/navigation";
import { obterPublicada } from "@/lib/materias";

export const dynamic = "force-dynamic";

export default async function Noticia({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = await obterPublicada(slug);
  if (!m) notFound();
  return (
    <article>
      <p><a href="/noticias">← Notícias</a></p>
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
    </article>
  );
}
