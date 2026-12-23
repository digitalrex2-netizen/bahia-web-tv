import test from "node:test";
import assert from "node:assert/strict";
import { chaveLeitura, slugDaPagina } from "../src/lib/leituras.ts";

test("chave só para slug válido", () => {
  assert.equal(chaveLeitura("cbpm-valobras-3e9b41"), "m:cbpm-valobras-3e9b41");
  for (const r of ["", "A", "x;drop", "../x", "a--b-", 5, null, "a".repeat(121)]) assert.equal(chaveLeitura(r), null);
});

test("slug só nas páginas de matéria", () => {
  assert.equal(slugDaPagina("/noticias/abc-123"), "abc-123");
  assert.equal(slugDaPagina("/noticias/abc-123/"), "abc-123");
  assert.equal(slugDaPagina("/noticias"), null);
  assert.equal(slugDaPagina("/busca"), null);
});

import { diaBahia, horaUtc, impressaoAnonima, impressaoLeitura, ipDaRequisicao } from "../src/lib/leituras-servidor.ts";

test("impressão de leitura: estável, muda com dia/IP/matéria e não contém o IP", () => {
  const base = { dia: "2026-12-23", ip: "203.0.113.9", agente: "Mozilla", slug: "abc-1" };
  const a = impressaoLeitura("s", base);
  assert.equal(a, impressaoLeitura("s", { ...base }));
  assert.notEqual(a, impressaoLeitura("s", { ...base, dia: "2026-12-24" }));
  assert.notEqual(a, impressaoLeitura("s", { ...base, ip: "203.0.113.10" }));
  assert.notEqual(a, impressaoLeitura("s", { ...base, slug: "abc-2" }));
  assert.notEqual(a, impressaoLeitura("outro", base));
  assert.ok(!a.includes("203"));
});

test("IP do visitante e dia no fuso da Bahia", () => {
  const h = (o: Record<string, string>) => ({ get: (n: string) => o[n] ?? null });
  assert.equal(ipDaRequisicao(h({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" })), "1.2.3.4");
  assert.equal(ipDaRequisicao(h({ "x-real-ip": "5.6.7.8" })), "5.6.7.8");
  assert.equal(ipDaRequisicao(h({})), "desconhecido");
  assert.equal(diaBahia(new Date("2026-12-24T02:30:00Z")), "2026-12-23");
});

test("impressão anônima para limite de envios: muda por hora e por rótulo", () => {
  const a = impressaoAnonima("s", "envio", ["2026-12-23T08", "1.2.3.4"]);
  assert.equal(a, impressaoAnonima("s", "envio", ["2026-12-23T08", "1.2.3.4"]));
  assert.notEqual(a, impressaoAnonima("s", "envio", ["2026-12-23T09", "1.2.3.4"]));
  assert.notEqual(a, impressaoAnonima("s", "leitura", ["2026-12-23T08", "1.2.3.4"]));
  assert.equal(horaUtc(new Date("2026-12-23T08:59:59Z")), "2026-12-23T08");
});
