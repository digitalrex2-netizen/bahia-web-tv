import test from "node:test";
import assert from "node:assert/strict";
import { jsonLdSeguro, noticiaJsonLd, resumo, urlBase } from "../src/lib/seo.ts";

const m = {
  titulo: "Título </script><script>alert(1)</script>",
  slug: "titulo-abc123",
  texto: "Primeiro parágrafo.\n\nSegundo parágrafo com mais texto.",
  autor_nome: "Redação",
  publicada_em: new Date("2026-12-19T12:00:00Z"),
  atualizada_em: new Date("2026-12-20T08:00:00Z"),
  fontes: ["https://exemplo.com/a"],
};

test("urlBase usa a variável e tira a barra final", () => {
  assert.equal(urlBase({ BETTER_AUTH_URL: "https://teste.bahiawebtv.com.br/" }), "https://teste.bahiawebtv.com.br");
  assert.equal(urlBase({}), "https://teste.bahiawebtv.com.br");
});

test("JSON-LD não deixa fechar a tag script", () => {
  const s = jsonLdSeguro(noticiaJsonLd(m, { editoria: null, territorio: null }, "https://x.br"));
  assert.ok(!s.includes("</script>"));
  assert.ok(!s.includes("<"));
  assert.equal(JSON.parse(s)[0].headline, m.titulo);
});

test("NewsArticle tem datas, autor, URL e trilha com editoria", () => {
  const [n, b] = noticiaJsonLd(m, { editoria: { nome: "Economia", slug: "economia" }, territorio: { nome: "Jacobina", slug: "jacobina" } }, "https://x.br") as any[];
  assert.equal(n["@type"], "NewsArticle");
  assert.equal(n.url, "https://x.br/noticias/titulo-abc123");
  assert.equal(n.datePublished, "2026-12-19T12:00:00.000Z");
  assert.equal(n.dateModified, "2026-12-20T08:00:00.000Z");
  assert.equal(n.author.name, "Redação");
  assert.equal(n.articleSection, "Economia");
  assert.equal(n.contentLocation.name, "Jacobina");
  assert.deepEqual(b.itemListElement.map((i: any) => i.position), [1, 2, 3, 4]);
  assert.equal(b.itemListElement[2].item, "https://x.br/editoria/economia");
});

test("resumo corta em palavra inteira", () => {
  assert.equal(resumo("a b c", 160), "a b c");
  const r = resumo("palavra ".repeat(40), 50);
  assert.ok(r.length <= 50 && r.endsWith("…") && !r.includes("palavr…"));
});
