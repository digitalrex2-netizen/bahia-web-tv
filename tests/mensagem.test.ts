import { test } from "node:test";
import assert from "node:assert/strict";
import { erroVerificado, urlComErro } from "../src/lib/mensagem.ts";

test("erro assinado aparece; erro forjado ou sem assinatura não", () => {
  const url = new URL("https://x" + urlComErro("/painel/materias/1", "Falta fonte.", "segredo"));
  const erro = url.searchParams.get("erro") ?? undefined;
  const s = url.searchParams.get("s") ?? undefined;
  assert.equal(erroVerificado(erro, s, "segredo"), "Falta fonte.");
  assert.equal(erroVerificado("Ligue para 0800", s, "segredo"), null);
  assert.equal(erroVerificado(erro, undefined, "segredo"), null);
  assert.equal(erroVerificado(erro, s, "outro"), null);
  assert.equal(erroVerificado(erro, s, ""), null);
});
