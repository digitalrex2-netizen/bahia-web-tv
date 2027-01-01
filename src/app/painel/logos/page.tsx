import { redirect } from "next/navigation";
import { exigirUsuario } from "@/lib/sessao";
import { pode } from "@/lib/papeis";
import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

// Logos que empresas enviaram no cadastro de anunciante da página oficial (uso só com a parceria acertada).
export default async function Logos() {
  const u = await exigirUsuario();
  if (!pode(u.papel, "editar_de_outros")) redirect("/painel");
  const r = await pool().query<{ id: string; empresa: string; whatsapp: string; url: string; criada_em: Date }>(
    "select id, empresa, whatsapp, url, criada_em from logos_empresas order by criada_em desc limit 200",
  );
  return (
    <>
      <h1>Logos de empresas</h1>
      <p>Enviadas no cadastro de anunciante da página oficial. Use só depois de acertar a parceria com a empresa.</p>
      {r.rows.length === 0 && <p>Nenhuma logo ainda.</p>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 12 }}>
        {r.rows.map((l) => (
          <figure key={l.id} style={{ margin: 0, border: "1px solid #ddd", borderRadius: 8, padding: 8 }}>
            <a href={l.url} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.url} alt={`Logo de ${l.empresa}`} style={{ width: "100%", height: 120, objectFit: "contain", background: "#f6f6f6" }} />
            </a>
            <figcaption style={{ fontSize: 13 }}>
              <strong>{l.empresa}</strong><br />WhatsApp {l.whatsapp}<br />
              <small>{l.criada_em.toLocaleString("pt-BR", { timeZone: "America/Bahia" })}</small>
            </figcaption>
          </figure>
        ))}
      </div>
      <p><a href="/painel">← Painel</a></p>
    </>
  );
}
