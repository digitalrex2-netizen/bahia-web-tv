import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const arquivos = readdirSync(new URL("../db/", import.meta.url)).filter((n) => n.endsWith(".sql")).sort();

test("migrações numeradas em sequência, sem buraco nem repetição", () => {
  arquivos.forEach((n, i) => {
    assert.match(n, /^\d{3}_[a-z0-9_]+\.sql$/);
    assert.equal(Number(n.slice(0, 3)), i + 1, `esperado ${String(i + 1).padStart(3, "0")}, veio ${n}`);
  });
});

test("migrações são aditivas: sem drop de tabela/coluna nem truncate", () => {
  for (const n of arquivos) {
    const sql = readFileSync(new URL(`../db/${n}`, import.meta.url), "utf8").replace(/--.*$/gm, "").toLowerCase();
    assert.doesNotMatch(sql, /drop\s+table|drop\s+column|(^|;)\s*truncate\b|delete\s+from\s+(materias|perfis|auditoria|revisoes)/m, n);
  }
});
