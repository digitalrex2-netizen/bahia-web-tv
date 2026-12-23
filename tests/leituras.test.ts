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
