import test from "node:test";
import assert from "node:assert/strict";
import { conviteSchema, envioSchema } from "../src/lib/validacao.ts";

test("convite não permite criar administrador", () => {
  assert.equal(conviteSchema.safeParse({ email: "a@b.com", nome: "Ana", papel: "administrador" }).success, false);
  assert.equal(conviteSchema.safeParse({ email: " A@B.com ", nome: "Ana", papel: "editor" }).data?.email, "a@b.com");
});

test("envio exige consentimento e texto mínimo", () => {
  assert.equal(envioSchema.safeParse({ pauta: "curta", consentimento: true }).success, false);
  assert.equal(envioSchema.safeParse({ pauta: "x".repeat(30), consentimento: false }).success, false);
  assert.equal(envioSchema.safeParse({ pauta: "x".repeat(30), consentimento: true }).success, true);
});
