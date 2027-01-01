import { randomUUID } from "node:crypto";
import { put } from "@vercel/blob";
import { pool } from "@/lib/db";
import { horaUtc, impressaoAnonima, ipDaRequisicao } from "@/lib/leituras-servidor";
import { LOGO_MAX_BYTES, origemPermitida, validarDadosLogo, validarLogo } from "@/lib/logo-regras";

// Recebe a logo (opcional) do cadastro de anunciante da página oficial bahiawebtv.com.br.
// Só aceita a origem oficial, imagem JPG/PNG/WebP conferida pelos bytes, até 2 MB, 3 por pessoa por hora.
const POR_PESSOA_HORA = 3;
const TOTAL_HORA = 40;

function cors(origem: string | null): Record<string, string> {
  const h: Record<string, string> = { "Cache-Control": "no-store", Vary: "Origin" };
  if (origemPermitida(origem)) {
    h["Access-Control-Allow-Origin"] = origem!;
    h["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    h["Access-Control-Max-Age"] = "600";
  }
  return h;
}

function resposta(origem: string | null, corpo: object, status = 200) {
  return Response.json(corpo, { status, headers: cors(origem) });
}

export function OPTIONS(req: Request) {
  const origem = req.headers.get("origin");
  return new Response(null, { status: origemPermitida(origem) ? 204 : 403, headers: cors(origem) });
}

export async function POST(req: Request) {
  const origem = req.headers.get("origin");
  if (!origemPermitida(origem)) return resposta(origem, { ok: false, msg: "Origem não permitida." }, 403);
  if (Number(req.headers.get("content-length") ?? 0) > LOGO_MAX_BYTES + 64 * 1024) {
    return resposta(origem, { ok: false, msg: "Logo acima de 2 MB." }, 413);
  }
  const segredo = process.env.BETTER_AUTH_SECRET;
  if (!segredo) return resposta(origem, { ok: false, msg: "Indisponível agora." }, 503);
  try {
    const f = await req.formData();
    if (String(f.get("site") ?? "")) return resposta(origem, { ok: true }); // isca de robô
    const d = validarDadosLogo(f.get("empresa"), f.get("whatsapp"));
    if (!d.ok) return resposta(origem, { ok: false, msg: d.motivo }, 400);
    const arq = f.get("logo");
    if (!(arq instanceof File)) return resposta(origem, { ok: false, msg: "Escolha a imagem da logo." }, 400);
    const bytes = new Uint8Array(await arq.arrayBuffer());
    const v = validarLogo({ type: arq.type, size: bytes.length, inicio: bytes.slice(0, 16) });
    if (!v.ok) return resposta(origem, { ok: false, msg: v.motivo }, 400);

    const marca = impressaoAnonima(segredo, "logo", [horaUtc(new Date()), ipDaRequisicao(req.headers)]);
    const lim = await pool().query<{ total: number; meus: number }>(
      `select count(*)::int as total, count(*) filter (where origem = $1)::int as meus
         from logos_empresas where criada_em > now() - interval '1 hour'`,
      [marca],
    );
    const l = lim.rows[0]!;
    if (l.meus >= POR_PESSOA_HORA || l.total >= TOTAL_HORA) {
      return resposta(origem, { ok: false, msg: "Muitos envios agora. Tente mais tarde." }, 429);
    }
    const blob = await put(`logos-empresas/${randomUUID()}.${v.ext}`, new Blob([bytes], { type: v.tipo }), {
      access: "public",
      contentType: v.tipo,
      addRandomSuffix: false,
    });
    await pool().query(
      "insert into logos_empresas (empresa, whatsapp, url, tipo, tamanho, origem) values ($1,$2,$3,$4,$5,$6)",
      [d.empresa, d.whatsapp, blob.url, v.tipo, bytes.length, marca],
    );
    return resposta(origem, { ok: true });
  } catch {
    return resposta(origem, { ok: false, msg: "Não deu certo. Tente de novo." }, 500);
  }
}
