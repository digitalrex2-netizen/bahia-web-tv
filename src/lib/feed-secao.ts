import { rssXml } from "./feeds.ts";
import { listarPorSecao, obterSecao, type Secao } from "./materias";
import { urlBase } from "./seo.ts";

export async function respostaFeedSecao(tipo: Secao["tipo"], slug: string): Promise<Response> {
  const s = await obterSecao(tipo, slug);
  if (!s) return new Response("Seção não encontrada", { status: 404 });
  const base = urlBase();
  const caminho = `${base}/${tipo}/${s.slug}`;
  const xml = rssXml({ titulo: `${s.nome} | Bahia Web TV`, link: caminho, descricao: `Notícias de ${s.nome} na Bahia Web TV.`, base, itens: (await listarPorSecao(s)).map((m) => ({ ...m, publicada_em: m.publicada_em ?? m.atualizada_em })) });
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
