import { redirect } from "next/navigation";
import { exigirUsuario } from "@/lib/sessao";
import { pode } from "@/lib/papeis";
import { pool } from "@/lib/db";
import { QUADRADOS } from "@/lib/logo-regras";
import { aprovarLogo, apagarLogo, desfazerRecusa, recusarLogo, salvarLinkLogo, salvarNomeLogo, tirarLogo, voltarOriginal } from "./actions";
import EditorLogo from "./editor";
import TrocarArquivo from "./trocar";

export const dynamic = "force-dynamic";

type Logo = {
  id: string; empresa: string; whatsapp: string; url: string; criada_em: Date;
  posicao: number | null; recusada_em: Date | null; url_original: string | null; link: string | null;
};

// Logos que empresas enviaram no cadastro de anunciante da página oficial.
// Só aparecem em bahiawebtv.com.br depois de aprovadas aqui, no próximo dos 8 quadrados livres.
export default async function Logos() {
  const u = await exigirUsuario();
  if (!pode(u.papel, "editar_de_outros")) redirect("/painel");
  const r = await pool().query<Logo>(
    `select id, empresa, whatsapp, url, criada_em, posicao, recusada_em, url_original, link from logos_empresas
      order by posicao nulls last, (recusada_em is not null), criada_em desc limit 200`,
  );
  const ocupados = r.rows.filter((l) => l.posicao !== null).length;
  const cheio = ocupados >= QUADRADOS;
  const bloco = { marginTop: 6, display: "flex", gap: 6, flexWrap: "wrap" as const, alignItems: "center" };
  return (
    <>
      <h1>Logos de empresas</h1>
      <p>
        Enviadas no cadastro de anunciante da página oficial. Ao aprovar, a logo entra no próximo quadrado livre do site
        oficial. Se estiver no quadrado, a troca ou o ajuste da arte aparece no site em seguida. Quadrados ocupados: {ocupados} de {QUADRADOS}.
      </p>
      {cheio && <p><strong>Os {QUADRADOS} quadrados estão ocupados.</strong> Tire uma logo para liberar um quadrado.</p>}
      {r.rows.length === 0 && <p>Nenhuma logo ainda.</p>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 12 }}>
        {r.rows.map((l) => (
          <figure key={l.id} style={{ margin: 0, border: l.posicao ? "2px solid #1f4fb8" : "1px solid #ddd", borderRadius: 8, padding: 8, opacity: l.recusada_em ? 0.6 : 1 }}>
            <a href={l.url} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.url} alt={`Logo de ${l.empresa}`} style={{ width: "100%", height: 120, objectFit: "contain", background: "#f6f6f6" }} />
            </a>
            <figcaption style={{ fontSize: 13 }}>
              WhatsApp {l.whatsapp}<br />
              <small>{l.criada_em.toLocaleString("pt-BR", { timeZone: "America/Bahia" })}</small><br />
              {l.posicao ? <strong>No site: quadrado {l.posicao}</strong> : l.recusada_em ? <strong>Recusada</strong> : <span>Aguardando aprovação</span>}
            </figcaption>
            <form action={salvarNomeLogo} style={bloco}>
              <input type="hidden" name="id" value={l.id} />
              <label style={{ fontSize: 12, width: "100%" }}>Nome que aparece no site
                <input name="empresa" defaultValue={l.empresa} minLength={2} maxLength={60} required style={{ width: "100%", boxSizing: "border-box" }} />
              </label>
              <button>Salvar nome</button>
            </form>
            <form action={salvarLinkLogo} style={bloco}>
              <input type="hidden" name="id" value={l.id} />
              <label style={{ fontSize: 12, width: "100%" }}>Site ou Instagram (o quadrado abre este link)
                <input name="link" defaultValue={l.link ?? ""} maxLength={200} placeholder="https://… ou @perfil" style={{ width: "100%", boxSizing: "border-box" }} />
              </label>
              <button>Salvar link</button>
              {l.link && <a href={l.link} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12 }}>Testar link</a>}
            </form>
            <div style={bloco}>
              {l.posicao ? (
                <form action={tirarLogo}><input type="hidden" name="id" value={l.id} /><button>Tirar do quadrado</button></form>
              ) : l.recusada_em ? (
                <form action={desfazerRecusa}><input type="hidden" name="id" value={l.id} /><button>Desfazer recusa</button></form>
              ) : (
                <form action={aprovarLogo}><input type="hidden" name="id" value={l.id} /><button disabled={cheio}>Aprovar e pôr no site</button></form>
              )}
              {!l.recusada_em && (
                <form action={recusarLogo}><input type="hidden" name="id" value={l.id} /><button>Recusar</button></form>
              )}
            </div>
            <details style={{ marginTop: 6 }}>
              <summary>Trocar ou ajustar a arte</summary>
              <TrocarArquivo id={l.id} />
              <EditorLogo id={l.id} src={`/painel/logos/imagem/${l.id}?v=${encodeURIComponent(l.url.slice(-12))}`} />
              {l.url_original && (
                <form action={voltarOriginal} style={bloco}>
                  <input type="hidden" name="id" value={l.id} />
                  <button>Voltar à imagem original</button>
                </form>
              )}
            </details>
            <form action={apagarLogo} style={bloco}>
              <input type="hidden" name="id" value={l.id} />
              <label style={{ fontSize: 12 }}><input type="checkbox" name="confirmo" value="sim" required /> Confirmo</label>
              <button style={{ color: "#b00020" }}>Apagar de vez</button>
            </form>
          </figure>
        ))}
      </div>
      <p><a href="/painel">← Painel</a></p>
    </>
  );
}
