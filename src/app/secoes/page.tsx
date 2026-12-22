import { listarSecoes } from "@/lib/materias";

export const dynamic = "force-dynamic";
export const metadata = { title: "Seções | Bahia Web TV" };

export default async function Secoes() {
  const { editorias, territorios } = await listarSecoes();
  return (
    <>
      <h1>Seções</h1>
      <h2>Editorias</h2>
      <ul className="chips">{editorias.map((e) => <li key={e.slug}><a href={`/editoria/${e.slug}`}>{e.nome}</a></li>)}</ul>
      <h2>Onde aconteceu</h2>
      <ul className="chips">{territorios.map((t) => <li key={t.slug}><a href={`/territorio/${t.slug}`}>{t.nome}</a></li>)}</ul>
    </>
  );
}
