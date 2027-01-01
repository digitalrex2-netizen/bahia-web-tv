import test from "node:test";
import assert from "node:assert/strict";
import { validarLogo, validarDadosLogo, origemPermitida, tipoPelosBytes, LOGO_MAX_BYTES } from "../src/lib/logo-regras.ts";

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
const webp = new Uint8Array([...Buffer.from("RIFF"), 0, 0, 0, 0, ...Buffer.from("WEBP")]);
const svg = new Uint8Array(Buffer.from("<svg xmlns="));

test("reconhece PNG, JPG e WebP pelos bytes", () => {
  assert.equal(tipoPelosBytes(png), "image/png");
  assert.equal(tipoPelosBytes(jpg), "image/jpeg");
  assert.equal(tipoPelosBytes(webp), "image/webp");
  assert.equal(tipoPelosBytes(svg), null);
});
test("aceita imagem boa até 2 MB", () => {
  assert.deepEqual(validarLogo({ type: "image/png", size: 1000, inicio: png }), { ok: true, ext: "png", tipo: "image/png" });
  assert.equal(validarLogo({ type: "", size: LOGO_MAX_BYTES, inicio: jpg }).ok, true);
});
test("recusa vazio, grande, SVG e tipo trocado", () => {
  assert.equal(validarLogo(null).ok, false);
  assert.equal(validarLogo({ type: "image/png", size: LOGO_MAX_BYTES + 1, inicio: png }).ok, false);
  assert.equal(validarLogo({ type: "image/svg+xml", size: 10, inicio: svg }).ok, false);
  assert.equal(validarLogo({ type: "image/png", size: 10, inicio: jpg }).ok, false);
});
test("valida empresa e WhatsApp", () => {
  assert.deepEqual(validarDadosLogo("  Loja  Boa ", "(74) 99999-0000"), { ok: true, empresa: "Loja Boa", whatsapp: "74999990000" });
  assert.deepEqual(validarDadosLogo("Loja", "5574999990000"), { ok: true, empresa: "Loja", whatsapp: "74999990000" });
  assert.equal(validarDadosLogo("L", "74999990000").ok, false);
  assert.equal(validarDadosLogo("Loja", "123").ok, false);
});
test("só a página oficial e suas prévias podem enviar", () => {
  assert.equal(origemPermitida("https://bahiawebtv.com.br"), true);
  assert.equal(origemPermitida("https://bahia-web-tv-embreve-abc123-digitalrex2-9947.vercel.app"), true);
  assert.equal(origemPermitida("https://bahiawebtv.com.br.mal.com"), false);
  assert.equal(origemPermitida("https://teste.bahiawebtv.com.br"), false);
  assert.equal(origemPermitida(null), false);
});
