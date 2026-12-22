import { urlBase } from "@/lib/seo";
import { rssXml } from "@/lib/feeds";
import { todasPublicadasParaIndice } from "@/lib/materias";

export const dynamic = "force-dynamic";

export async function GET() {
  const base = urlBase();
  const xml = rssXml({ titulo: "Bahia Web TV", link: base, descricao: "A Bahia em movimento.", base, itens: await todasPublicadasParaIndice() });
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
