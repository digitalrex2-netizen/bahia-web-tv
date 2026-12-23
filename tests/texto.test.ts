import test from "node:test";
import assert from "node:assert/strict";
import { checarMateria, contarPalavras, minutosDeLeitura, normalizarTags, slugTag } from "../src/lib/texto.ts";

test("conta palavras em português", () => {
  assert.equal(contarPalavras("  A prefeitura de Jacobina, nesta quarta-feira (16), anunciou R$ 23 milhões. "), 11);
  assert.equal(contarPalavras(""), 0);
});
test("tempo de leitura mínimo 1 minuto", () => {
  assert.equal(minutosDeLeitura("curto"), 1);
  assert.equal(minutosDeLeitura("palavra ".repeat(600)), 3);
});
test("checagem acusa falta de fonte como erro e texto curto como atenção", () => {
  const a = checarMateria({ titulo: "Título ok", texto: "pouco texto", fontes: [], editoria_id: 1, territorio_id: 1 });
  assert.ok(a.some((x) => x.nivel === "erro"));
  assert.ok(a.some((x) => x.nivel === "atencao" && x.texto.startsWith("Texto curto")));
  const b = checarMateria({ titulo: "Título ok", texto: "palavra ".repeat(200), fontes: ["https://x.br"], editoria_id: 1, territorio_id: 1 });
  assert.ok(b.some((x) => x.texto.startsWith("Algum parágrafo")));
  assert.equal(b.filter((x) => x.nivel === "erro").length, 0);
});
test("tags sem acento, sem repetir, no máximo 8", () => {
  assert.equal(slugTag("São João 2026"), "sao-joao-2026");
  assert.deepEqual(normalizarTags("Jacobina, chuva , Chuva;  x ,São João"), [
    { nome: "Jacobina", slug: "jacobina" }, { nome: "chuva", slug: "chuva" }, { nome: "São João", slug: "sao-joao" },
  ]);
  assert.equal(normalizarTags(Array.from({ length: 12 }, (_, i) => `tag ${i}`).join(",")).length, 8);
});
