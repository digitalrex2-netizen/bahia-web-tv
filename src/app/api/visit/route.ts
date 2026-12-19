import { Pool } from "pg";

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

export async function POST() {
  try {
    const r = await contador().query<{ total: string }>(
      `insert into visitas (pagina, total) values ('portal', 1)
       on conflict (pagina) do update set total = visitas.total + 1 returning total`,
    );
    return Response.json({ total: Number(r.rows[0]?.total ?? 0) }, { headers: cabecalhos });
  } catch {
    return Response.json({ erro: "indisponivel" }, { status: 500, headers: cabecalhos });
  }
}
