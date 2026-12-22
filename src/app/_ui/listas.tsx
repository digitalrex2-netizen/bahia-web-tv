import type { Materia } from "@/lib/materias";
import { resumo } from "@/lib/seo";

export const dataCurta = (d: Date | null) => d?.toLocaleDateString("pt-BR", { timeZone: "America/Bahia" }) ?? "";
export const dataLonga = (d: Date | null) =>
  d?.toLocaleDateString("pt-BR", { timeZone: "America/Bahia", day: "2-digit", month: "long", year: "numeric" }) ?? "";

type Item = Pick<Materia, "id" | "slug" | "titulo" | "publicada_em"> & { texto?: string; capa_url?: string | null; capa_alt?: string | null };

export function GradeMaterias({ itens }: { itens: Item[] }) {
  return (
    <ul className="grade">
      {itens.map((m) => (
        <li key={m.id} className="cartao">
          {m.capa_url && <img className="cartao-foto" src={m.capa_url} alt={m.capa_alt ?? ""} loading="lazy" width={400} height={225} />}
          <time className="meta" dateTime={m.publicada_em?.toISOString()}>{dataLonga(m.publicada_em)}</time>
          <h3><a href={`/noticias/${m.slug}`}>{m.titulo}</a></h3>
          {m.texto ? <p>{resumo(m.texto, 140)}</p> : null}
        </li>
      ))}
    </ul>
  );
}

export function ListaMaterias({ itens }: { itens: Item[] }) {
  return (
    <ul className="lista">
      {itens.map((m) => (
        <li key={m.id}>
          <a href={`/noticias/${m.slug}`}>{m.titulo}</a>
          <small style={{ display: "block" }}><time dateTime={m.publicada_em?.toISOString()}>{dataCurta(m.publicada_em)}</time></small>
        </li>
      ))}
    </ul>
  );
}
