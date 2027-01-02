import { exigirUsuario } from "@/lib/sessao";
import { pode } from "@/lib/papeis";
import { pool } from "@/lib/db";
import { urlLogoSegura } from "@/lib/logo-regras";

// Entrega a imagem da logo pelo próprio painel, para o editor poder desenhá-la (mesma origem, sem bloqueio de CORS).
export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const u = await exigirUsuario();
  if (!pode(u.papel, "editar_de_outros")) return new Response("Sem permissão", { status: 403 });
  const { id } = await ctx.params;
  const r = await pool().query<{ url: string }>("select url from logos_empresas where id = $1", [id]).catch(() => null);
  const url = r?.rows[0]?.url;
  if (!url || !urlLogoSegura(url)) return new Response("Não encontrada", { status: 404 });
  const img = await fetch(url);
  if (!img.ok) return new Response("Indisponível", { status: 502 });
  return new Response(img.body, {
    headers: { "Content-Type": img.headers.get("content-type") ?? "image/png", "Cache-Control": "private, no-store" },
  });
}
