import { sitemapNoticiasXml } from "@/lib/feeds";
import { todasPublicadasParaIndice } from "@/lib/materias";
import { urlBase } from "@/lib/seo";

// Sitemap do Google Notícias (últimas 48 h). No lançamento, citar em robots.ts e no Search Console.
export const dynamic = "force-dynamic";

export async function GET() {
  const xml = sitemapNoticiasXml(await todasPublicadasParaIndice(), urlBase());
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8" } });
}
