import test from "node:test";
import assert from "node:assert/strict";
import { escXml, rssXml, sitemapNoticiasXml } from "../src/lib/feeds.ts";

const agora = new Date("2026-12-22T12:00:00Z");
const itens = [
  { slug: "nova", titulo: "Nova & <boa>", texto: "Texto da nova.", publicada_em: new Date("2026-12-22T10:00:00Z") },
  { slug: "velha", titulo: "Velha", texto: "Texto da velha.", publicada_em: new Date("2026-12-18T10:00:00Z") },
];

test("escXml escapa os 5 caracteres", () => {
  assert.equal(escXml(`<a href="x">'&'</a>`), "&lt;a href=&quot;x&quot;&gt;&apos;&amp;&apos;&lt;/a&gt;");
});

test("RSS tem canal, itens escapados e links absolutos", () => {
  const x = rssXml({ titulo: "Economia | Bahia Web TV", link: "https://x.br/editoria/economia", descricao: "d", base: "https://x.br", itens });
  assert.match(x, /<title>Economia \| Bahia Web TV<\/title>/);
  assert.match(x, /<title>Nova &amp; &lt;boa&gt;<\/title>/);
  assert.match(x, /<link>https:\/\/x\.br\/noticias\/nova<\/link>/);
  assert.equal((x.match(/<item>/g) ?? []).length, 2);
});

test("sitemap de notícias só leva as últimas 48 horas", () => {
  const x = sitemapNoticiasXml(itens, "https://x.br", agora);
  assert.match(x, /xmlns:news=/);
  assert.match(x, /<loc>https:\/\/x\.br\/noticias\/nova<\/loc>/);
  assert.ok(!x.includes("/noticias/velha"));
  assert.match(x, /<news:language>pt<\/news:language>/);
});
