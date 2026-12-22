// RSS e sitemap do Google Notícias. Funções puras, testadas em tests/feeds.test.ts.
import { NOME_SITE, resumo } from "./seo.ts";

export const escXml = (s: string) =>
  s.replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c]!);

export type ItemFeed = { slug: string; titulo: string; texto: string; publicada_em: Date };

export function rssXml(o: { titulo: string; link: string; descricao: string; base: string; itens: ItemFeed[] }): string {
  const itens = o.itens
    .slice(0, 30)
    .map((m) => {
      const url = `${o.base}/noticias/${m.slug}`;
      return `<item><title>${escXml(m.titulo)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${m.publicada_em.toUTCString()}</pubDate><description>${escXml(resumo(m.texto, 280))}</description></item>`;
    })
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${escXml(o.titulo)}</title><link>${escXml(o.link)}</link><description>${escXml(o.descricao)}</description><language>pt-BR</language>${itens}</channel></rss>`;
}

// Google Notícias aceita só matérias das últimas 48 horas, no máximo 1000.
export function sitemapNoticiasXml(itens: ItemFeed[], base: string, agora = new Date()): string {
  const limite = agora.getTime() - 48 * 3600 * 1000;
  const urls = itens
    .filter((m) => m.publicada_em.getTime() >= limite)
    .slice(0, 1000)
    .map(
      (m) =>
        `<url><loc>${base}/noticias/${m.slug}</loc><news:news><news:publication><news:name>${escXml(NOME_SITE)}</news:name><news:language>pt</news:language></news:publication><news:publication_date>${m.publicada_em.toISOString()}</news:publication_date><news:title>${escXml(m.titulo)}</news:title></news:news></url>`,
    )
    .join("");
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${urls}</urlset>`;
}
