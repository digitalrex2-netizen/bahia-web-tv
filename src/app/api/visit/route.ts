import { Pool } from "pg";
import { chaveLeitura } from "@/lib/leituras";
import { diaBahia, impressaoLeitura, ipDaRequisicao } from "@/lib/leituras-servidor";
import { obterPublicada } from "@/lib/publico";

declare global {
  var __contador: Pool | undefined;
}

function contador(): Pool {
  if (!globalThis.__contador) {
    const url = process.env.COUNTER_DATABASE_URL;
    if (!url) throw new Error("COUNTER_DATABASE_URL ausente");
    globalThis.__contador = new Pool({ connectionString: url, max: 2 });
  }
  return globalThis.__contador;
}

const cabecalhos = { "Cache-Control": "no-store" };

export async function GET() {
  try {
    const r = await contador().query<{ total: string }>("select total from visitas where pagina = 'portal'");
    return Response.json({ total: Number(r.rows[0]?.total ?? 0) }, { headers: cabecalhos });
  } catch {
    return Response.json({ erro: "indisponivel" }, { status: 500, headers: cabecalhos });
  }
}

const somar = `insert into visitas (pagina, total) values ($1, 1)
  on conflict (pagina) do update set total = visitas.total + 1 returning total`;

// Leitura conta uma vez por pessoa (IP + navegador) por dia; guarda só a impressão HMAC.
async function leituraNova(req: Request, slug: string): Promise<boolean> {
  const segredo = process.env.BETTER_AUTH_SECRET;
  if (!segredo) return false;
  const dia = diaBahia(new Date());
  const impressao = impressaoLeitura(segredo, { dia, ip: ipDaRequisicao(req.headers), agente: req.headers.get("user-agent") ?? "", slug });
  const r = await contador().query("insert into leituras_vistas (impressao, dia) values ($1, $2) on conflict do nothing", [impressao, dia]);
  // Limpeza ocasional: impressões com mais de 2 dias não servem mais.
  if (Math.random() < 0.02) await contador().query("delete from leituras_vistas where dia < current_date - 2").catch(() => {});
  return r.rowCount === 1;
}

// Corpo opcional {"slug": "..."}: conta também a leitura da matéria, só se ela estiver publicada.
export async function POST(req: Request) {
  try {
    if (Number(req.headers.get("content-length") ?? 0) > 1024) {
      return Response.json({ erro: "grande demais" }, { status: 413, headers: cabecalhos });
    }
    const corpo = (await req.json().catch(() => null)) as { slug?: unknown } | null;
    const chave = chaveLeitura(corpo?.slug);
    if (chave && (await obterPublicada(String(corpo!.slug))) && (await leituraNova(req, String(corpo!.slug)).catch(() => false))) {
      await contador().query(somar, [chave]).catch(() => {});
    }
    const r = await contador().query<{ total: string }>(somar, ["portal"]);
    return Response.json({ total: Number(r.rows[0]?.total ?? 0) }, { headers: cabecalhos });
  } catch {
    return Response.json({ erro: "indisponivel" }, { status: 500, headers: cabecalhos });
  }
}
