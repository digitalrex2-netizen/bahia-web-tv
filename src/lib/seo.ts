// Dados estruturados (schema.org) e URLs canônicas. Funções puras, testadas em tests/seo.test.ts.

export const NOME_SITE = "Bahia Web TV";

export function urlBase(env: Record<string, string | undefined> = process.env): string {
  return (env.BETTER_AUTH_URL ?? "https://teste.bahiawebtv.com.br").replace(/\/+$/, "");
}

// Serializa JSON-LD para <script> sem permitir fechar a tag nem injetar HTML.
export function jsonLdSeguro(dados: unknown): string {
  return JSON.stringify(dados)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function organizacao(base: string) {
  return {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    name: NOME_SITE,
    url: base + "/",
    logo: { "@type": "ImageObject", url: base + "/logo.webp" },
    publishingPrinciples: base + "/quem-somos",
    correctionsPolicy: base + "/correcoes",
    areaServed: "Bahia, Brasil",
  };
}

type Secao = { nome: string; slug: string } | null;

export type DadosNoticia = {
  titulo: string;
  slug: string;
  texto: string;
  autor_nome: string;
  publicada_em: Date | null;
  atualizada_em: Date;
  fontes: string[];
};

export function resumo(texto: string, max = 160): string {
  const t = texto.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const corte = t.slice(0, max - 1);
  const espaco = corte.lastIndexOf(" ");
  return (espaco > max * 0.6 ? corte.slice(0, espaco) : corte) + "…";
}

export function noticiaJsonLd(m: DadosNoticia, sec: { editoria: Secao; territorio: Secao }, base: string, imagem?: string) {
  const url = `${base}/noticias/${m.slug}`;
  const noticia = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    headline: m.titulo.slice(0, 110),
    description: resumo(m.texto),
    inLanguage: "pt-BR",
    datePublished: (m.publicada_em ?? m.atualizada_em).toISOString(),
    dateModified: m.atualizada_em.toISOString(),
    author: { "@type": "Person", name: m.autor_nome },
    publisher: organizacao(base),
    image: [imagem ?? base + "/logo.webp"],
    ...(sec.editoria ? { articleSection: sec.editoria.nome } : {}),
    ...(sec.territorio ? { contentLocation: { "@type": "Place", name: sec.territorio.nome } } : {}),
    ...(m.fontes.length ? { citation: m.fontes } : {}),
  };
  const trilha = [
    { nome: "Início", url: base + "/" },
    { nome: "Notícias", url: base + "/noticias" },
    ...(sec.editoria ? [{ nome: sec.editoria.nome, url: `${base}/editoria/${sec.editoria.slug}` }] : []),
    { nome: m.titulo, url },
  ];
  const migalhas = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trilha.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.nome, item: t.url })),
  };
  return [noticia, migalhas];
}
