import { pool } from "@/lib/db";

export const dynamic = "force-dynamic";

// Verificação de saúde para monitoramento: banco responde e qual versão está no ar. Nada sensível.
export async function GET() {
  const versao = (process.env.VERCEL_GIT_COMMIT_SHA ?? "local").slice(0, 7);
  const inicio = Date.now();
  try {
    await pool().query("select 1");
    return Response.json({ ok: true, banco: "ok", ms: Date.now() - inicio, versao }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ ok: false, banco: "indisponivel", versao }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
