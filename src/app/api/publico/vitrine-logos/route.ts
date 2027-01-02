import { pool } from "@/lib/db";
import { montarVitrine } from "@/lib/logo-regras";

// Lista pública das logos aprovadas para os 8 quadrados da página oficial (só posição, nome e imagem).
export const dynamic = "force-dynamic";

const CAB = {
  "Access-Control-Allow-Origin": "*",
  "Cache-Control": "public, max-age=0, s-maxage=20, stale-while-revalidate=20",
};

export async function GET() {
  try {
    const r = await pool().query<{ posicao: number | null; empresa: string; url: string; link: string | null }>(
      "select posicao, empresa, url, link from logos_empresas where posicao is not null order by posicao",
    );
    return Response.json({ logos: montarVitrine(r.rows) }, { headers: CAB });
  } catch {
    return Response.json({ logos: [] }, { status: 503, headers: { ...CAB, "Cache-Control": "no-store" } });
  }
}
