import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

// O repositório é público: nenhum arquivo versionado pode conter segredo.
const padroes: [string, RegExp][] = [
  ["conexão Postgres com senha", /postgres(?:ql)?:\/\/[^\s:@/]+:[^\s@/]{8,}@(?!localhost)[^\s/]+/i],
  ["token do Vercel Blob", /vercel_blob_rw_[A-Za-z0-9]{10,}/],
  ["chave privada", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ["token do GitHub", /gh[pousr]_[A-Za-z0-9]{30,}/],
  ["chave AWS", /AKIA[0-9A-Z]{16}/],
  ["chave de API Google", /AIza[0-9A-Za-z_-]{35}/],
  ["chave sk-", /\bsk-[A-Za-z0-9_-]{32,}/],
];

const arquivos = execFileSync("git", ["ls-files"], { encoding: "utf8" }).split("\n").filter(Boolean)
  .filter((f) => !/\.(png|jpe?g|webp|gif|ico|woff2?)$/i.test(f) && f !== "package-lock.json");

test("nenhum segredo em arquivo versionado", () => {
  const achados: string[] = [];
  for (const f of arquivos) {
    let txt = "";
    try { txt = readFileSync(f, "utf8"); } catch { continue; }
    for (const [nome, re] of padroes) if (re.test(txt)) achados.push(`${f}: ${nome}`);
  }
  assert.deepEqual(achados, []);
});

test("nenhum arquivo .env versionado", () => {
  assert.deepEqual(arquivos.filter((f) => /(^|\/)\.env(\..+)?$/.test(f) && !f.endsWith(".example")), []);
});
