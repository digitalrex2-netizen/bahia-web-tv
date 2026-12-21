import test from "node:test";
import assert from "node:assert/strict";
import { normalizarTermo, escaparLike } from "../src/lib/busca.ts";

test("remove espaços extras e controles", () => {
  assert.equal(normalizarTermo("  chapada \n  diamantina\t"), "chapada diamantina");
});
test("rejeita vazio, curto e não-texto", () => {
  assert.equal(normalizarTermo(""), null);
  assert.equal(normalizarTermo(" a "), null);
  assert.equal(normalizarTermo(undefined), null);
  assert.equal(normalizarTermo(42), null);
});
test("aceita 2 caracteres e limita a 100", () => {
  assert.equal(normalizarTermo("ab"), "ab");
  assert.equal(normalizarTermo("x".repeat(300))?.length, 100);
});
test("usa o primeiro valor se vier lista", () => {
  assert.equal(normalizarTermo(["jacobina", "outro"]), "jacobina");
});
test("escapa curingas do LIKE", () => {
  assert.equal(escaparLike("100%_a\\b"), "100\\%\\_a\\\\b");
});
