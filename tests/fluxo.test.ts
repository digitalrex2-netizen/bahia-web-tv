import test from "node:test";
import assert from "node:assert/strict";
import { podeMudar, podeEditar, type Contexto } from "../src/lib/fluxo.ts";

const base: Contexto = { papel: "editor", doisFatores: true, ehAutor: false, fontes: 1 };

test("publica em revisão com 2FA e fonte", () => {
  assert.equal(podeMudar("em_revisao", "publicada", base).ok, true);
});

test("não publica sem 2FA", () => {
  assert.equal(podeMudar("em_revisao", "publicada", { ...base, doisFatores: false }).ok, false);
});

test("não publica sem fonte", () => {
  assert.equal(podeMudar("em_revisao", "publicada", { ...base, fontes: 0 }).ok, false);
});

test("não publica direto do rascunho", () => {
  assert.equal(podeMudar("rascunho", "publicada", base).ok, false);
});

test("jornalista, colaborador e IA não publicam", () => {
  for (const papel of ["jornalista", "colaborador", "assistente_ia"] as const) {
    assert.equal(podeMudar("em_revisao", "publicada", { ...base, papel, ehAutor: true }).ok, false);
  }
});

test("autor envia o próprio rascunho para revisão; outro jornalista não", () => {
  const j = { ...base, papel: "jornalista" as const };
  assert.equal(podeMudar("rascunho", "em_revisao", { ...j, ehAutor: true }).ok, true);
  assert.equal(podeMudar("rascunho", "em_revisao", { ...j, ehAutor: false }).ok, false);
});

test("autor não edita matéria publicada; editor edita", () => {
  assert.equal(podeEditar("publicada", { papel: "jornalista", ehAutor: true }).ok, false);
  assert.equal(podeEditar("publicada", { papel: "editor", ehAutor: false }).ok, true);
});

test("jornalista não devolve nem arquiva", () => {
  const j = { ...base, papel: "jornalista" as const, ehAutor: true };
  assert.equal(podeMudar("em_revisao", "rascunho", j).ok, false);
  assert.equal(podeMudar("publicada", "arquivada", j).ok, false);
});
