import test from "node:test";
import assert from "node:assert/strict";
import { pode, type Papel } from "../src/lib/papeis.ts";

const todos: Papel[] = ["administrador", "editor", "jornalista", "colaborador", "assistente_ia"];

test("só administrador e editor publicam", () => {
  for (const p of todos) {
    assert.equal(pode(p, "publicar"), p === "administrador" || p === "editor");
  }
});

test("assistente de IA nunca publica nem gerencia", () => {
  for (const a of ["publicar", "editar_de_outros", "gerenciar_usuarios", "gerenciar_editorias", "ver_auditoria"] as const) {
    assert.equal(pode("assistente_ia", a), false);
  }
});

test("só administrador gerencia usuários e vê auditoria", () => {
  for (const p of todos) {
    assert.equal(pode(p, "gerenciar_usuarios"), p === "administrador");
    assert.equal(pode(p, "ver_auditoria"), p === "administrador");
  }
});

test("todos criam rascunho", () => {
  for (const p of todos) assert.equal(pode(p, "criar_rascunho"), true);
});
