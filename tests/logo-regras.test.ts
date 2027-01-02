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

import { proximoQuadrado, urlLogoSegura, montarVitrine } from "../src/lib/logo-regras.ts";

test("próximo quadrado livre vai do 1 ao 8 e para quando enche", () => {
  assert.equal(proximoQuadrado([]), 1);
  assert.equal(proximoQuadrado([1, 2]), 3);
  assert.equal(proximoQuadrado([1, 3]), 2);
  assert.equal(proximoQuadrado([1, 2, 3, 4, 5, 6, 7, 8]), null);
});

test("só URLs públicas do Blob de logos vão para a vitrine", () => {
  assert.ok(urlLogoSegura("https://9myspfoboupwin3d.public.blob.vercel-storage.com/logos-empresas/cf3befa9-9660-4f8d-87d5-32adc58b3f56.png"));
  assert.ok(!urlLogoSegura("https://evil.com/logos-empresas/a.png"));
  assert.ok(!urlLogoSegura("javascript:alert(1)"));
  assert.ok(!urlLogoSegura("https://x.public.blob.vercel-storage.com/outra/a.png"));
  assert.ok(!urlLogoSegura("https://x.public.blob.vercel-storage.com/logos-empresas/a.svg"));
});

test("vitrine fica em ordem, sem repetir quadrado e sem posições inválidas", () => {
  const u = (n: string) => `https://a.public.blob.vercel-storage.com/logos-empresas/${n}.png`;
  const v = montarVitrine([
    { posicao: 3, empresa: "C", url: u("c") },
    { posicao: 1, empresa: "A", url: u("a") },
    { posicao: 1, empresa: "A2", url: u("a2") },
    { posicao: 9, empresa: "X", url: u("x") },
    { posicao: null, empresa: "N", url: u("n") },
    { posicao: 2, empresa: "B", url: "https://evil.com/b.png" },
  ]);
  assert.deepEqual(v.map((i) => i.posicao), [1, 3]);
});

import { validarNomeVitrine } from "../src/lib/logo-regras.ts";

test("nome da vitrine: 2 a 60 letras, espaços arrumados", () => {
  assert.deepEqual(validarNomeVitrine("  Padaria   Pão  Quente "), { ok: true, nome: "Padaria Pão Quente" });
  assert.equal(validarNomeVitrine("A").ok, false);
  assert.equal(validarNomeVitrine("x".repeat(61)).ok, false);
  assert.equal(validarNomeVitrine(null).ok, false);
});

import { validarLinkAnunciante } from "../src/lib/logo-regras.ts";

test("link do anunciante: @perfil vira Instagram, site ganha https, perigosos barrados", () => {
  assert.deepEqual(validarLinkAnunciante("@padaria.jacobina"), { ok: true, link: "https://www.instagram.com/padaria.jacobina" });
  assert.deepEqual(validarLinkAnunciante("instagram.com/loja"), { ok: true, link: "https://instagram.com/loja" });
  assert.deepEqual(validarLinkAnunciante("http://loja.com.br"), { ok: true, link: "https://loja.com.br/" });
  assert.deepEqual(validarLinkAnunciante(""), { ok: true, link: null });
  assert.equal(validarLinkAnunciante("javascript:alert(1)").ok, false);
  assert.equal(validarLinkAnunciante("https://user:pw@x.com").ok, false);
  assert.equal(validarLinkAnunciante("https://localhost").ok, false);
  assert.equal(validarLinkAnunciante("https://x.com:8080").ok, false);
});
