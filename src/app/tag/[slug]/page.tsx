import { notFound } from "next/navigation";
import { listarPublicadasPorTag, obterTag } from "@/lib/publico";
import { ListaMaterias } from "../../_ui/listas";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const t = await obterTag((await params).slug);
  return t ? { title: `#${t.nome} | Bahia Web TV`, alternates: { canonical: `/tag/${t.slug}` } } : {};
}

export default async function PaginaTag({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const t = await obterTag(slug);
  if (!t) notFound();
  const lista = await listarPublicadasPorTag(slug);
  return (
    <>
      <span className="chapeu">Tag</span>
      <h1>#{t.nome}</h1>
      {lista.length === 0 ? <p className="vazio">Nenhuma matéria publicada com esta tag ainda.</p> : <ListaMaterias itens={lista} />}
    </>
  );
}
