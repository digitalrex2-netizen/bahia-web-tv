import { redirect } from "next/navigation";
import { exigirUsuario } from "@/lib/sessao";
import { pode } from "@/lib/papeis";
import { pool } from "@/lib/db";
import { QUADRADOS } from "@/lib/logo-regras";
import { aprovarLogo, tirarLogo } from "./actions";

export const dynamic = "force-dynamic";

type Logo = { id: string; empresa: string; whatsapp: string; url: string; criada_em: Date; posicao: number | null };

// Logos que empresas enviaram no cadastro de anunciante da página oficial.
// Só aparecem em bahiawebtv.com.br depois de aprovadas aqui, no próximo dos 8 quadrados livres.
export default async function Logos() {
  const u = await exigirUsuario();
  if (!pode(u.papel, "editar_de_outros")) redirect("/painel");
  const r = await pool().query<Logo>(
    "select id, empresa, whatsapp, url, criada_em, posicao from logos_empresas order by posicao nulls last, criada_em desc limit 200",
  );
  const ocupados = r.rows.filter((l) => l.posicao !== null).length;
  const cheio = ocupados >= QUADRADOS;
  return (
    <>
      <h1>Logos de empresas</h1>
      <p>
        Enviadas no cadastro de anunciante da página oficial. Ao aprovar, a logo entra no próximo quadrado livre do site
        oficial. Quadrados ocupados: {ocupados} de {QUADRADOS}.
      </p>
      {cheio && <p><strong>Os {QUADRADOS} quadrados estão ocupados.</strong> Tire uma logo para liberar um quadrado.</p>}
      {r.rows.length === 0 && <p>Nenhuma logo ainda.</p>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 12 }}>
        {r.rows.map((l) => (
          <figure key={l.id} style={{ margin: 0, border: l.posicao ? "2px solid #1f4fb8" : "1px solid #ddd", borderRadius: 8, padding: 8 }}>
            <a href={l.url} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.url} alt={`Logo de ${l.empresa}`} style={{ width: "100%", height: 120, objectFit: "contain", background: "#f6f6f6" }} />
            </a>
            <figcaption style={{ fontSize: 13 }}>
              <strong>{l.empresa}</strong><br />WhatsApp {l.whatsapp}<br />
              <small>{l.criada_em.toLocaleString("pt-BR", { timeZone: "America/Bahia" })}</small><br />
              {l.posicao ? <strong>No site: quadrado {l.posicao}</strong> : <span>Aguardando aprovação</span>}
            </figcaption>
            <form action={l.posicao ? tirarLogo : aprovarLogo} style={{ marginTop: 6 }}>
              <input type="hidden" name="id" value={l.id} />
              {l.posicao
                ? <button>Tirar do quadrado</button>
                : <button disabled={cheio}>Aprovar e pôr no site</button>}
            </form>
          </figure>
        ))}
      </div>
      <p><a href="/painel">← Painel</a></p>
    </>
  );
}
