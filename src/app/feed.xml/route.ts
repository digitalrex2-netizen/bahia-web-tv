import { todasPublicadasParaIndice } from "@/lib/materias";

export const dynamic = "force-dynamic";
const BASE = process.env.BETTER_AUTH_URL ?? "https://teste.bahiawebtv.com.br";
const esc = (s: string) => s.replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c]!);

export async function GET() {
  const itens = await todasPublicadasParaIndice();
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Bahia Web TV</title><link>${BASE}</link><description>A Bahia em movimento.</description><language>pt-BR</language>${itens
    .slice(0, 30)
    .map((m) => `<item><title>${esc(m.titulo)}</title><link>${BASE}/noticias/${m.slug}</link><guid>${BASE}/noticias/${m.slug}</guid><pubDate>${m.publicada_em.toUTCString()}</pubDate><description>${esc(m.texto.slice(0, 280))}</description></item>`)
    .join("")}</channel></rss>`;
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
