import test from "node:test";
import assert from "node:assert/strict";
import { reviverDatas } from "../src/lib/datas.ts";

test("restaura datas conhecidas em objetos, listas e aninhados", () => {
  const json = JSON.parse(JSON.stringify({ itens: [{ titulo: "a", publicada_em: new Date("2026-12-19T16:00:00Z"), atualizada_em: null }], total: 1 }));
  const r = reviverDatas(json) as { itens: { publicada_em: Date; atualizada_em: null; titulo: string }[]; total: number };
  assert.ok(r.itens[0]!.publicada_em instanceof Date);
  assert.equal(r.itens[0]!.publicada_em.toISOString(), "2026-12-19T16:00:00.000Z");
  assert.equal(r.itens[0]!.atualizada_em, null);
  assert.equal(r.itens[0]!.titulo, "a");
  assert.equal(r.total, 1);
});

test("não mexe em outros campos de texto nem em null", () => {
  assert.deepEqual(reviverDatas({ slug: "2026-12-19" }), { slug: "2026-12-19" });
  assert.equal(reviverDatas(null), null);
});
