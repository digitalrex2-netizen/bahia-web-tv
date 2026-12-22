import test from "node:test";
import assert from "node:assert/strict";
import { esquemaFoto, validarArquivoFoto, FOTO_MAX_BYTES } from "../src/lib/foto-regras.ts";

test("aceita JPG, PNG e WebP até 4 MB", () => {
  assert.deepEqual(validarArquivoFoto({ type: "image/webp", size: 1000 }), { ok: true, ext: "webp" });
  assert.equal(validarArquivoFoto({ type: "image/jpeg", size: FOTO_MAX_BYTES }).ok, true);
});
test("recusa vazio, tipo errado e arquivo grande", () => {
  assert.equal(validarArquivoFoto(null).ok, false);
  assert.equal(validarArquivoFoto({ type: "image/jpeg", size: 0 }).ok, false);
  assert.equal(validarArquivoFoto({ type: "image/svg+xml", size: 10 }).ok, false);
  assert.equal(validarArquivoFoto({ type: "image/png", size: FOTO_MAX_BYTES + 1 }).ok, false);
});
test("exige crédito, texto alternativo e autorização", () => {
  const base = { legenda: "", credito: "Fulano", texto_alternativo: "Prédio da prefeitura", largura: "1600", altura: "900", autorizacao: true };
  const ok = esquemaFoto.safeParse(base);
  assert.equal(ok.success, true);
  assert.equal(ok.success && ok.data.largura, 1600);
  assert.equal(esquemaFoto.safeParse({ ...base, credito: "" }).success, false);
  assert.equal(esquemaFoto.safeParse({ ...base, texto_alternativo: "x" }).success, false);
  assert.equal(esquemaFoto.safeParse({ ...base, autorizacao: false }).success, false);
  assert.equal(esquemaFoto.safeParse({ ...base, largura: "" }).success, true);
});
