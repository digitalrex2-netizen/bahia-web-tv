// Aplica as migrações de db/ que ainda não estão em schema_migracoes, em ordem, cada uma numa transação.
// Uso: DATABASE_URL=... node scripts/migrar.mjs [--ver]   (--ver só lista o que falta, sem aplicar)
import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL ausente"); process.exit(1); }
const soVer = process.argv.includes("--ver");
const arquivos = (await readdir(new URL("../db/", import.meta.url))).filter((n) => /^\d{3}_[a-z0-9_]+\.sql$/.test(n)).sort();

const c = new pg.Client({ connectionString: url });
await c.connect();
try {
  await c.query("create table if not exists schema_migracoes (nome text primary key, aplicada_em timestamptz not null default now())");
  const feitas = new Set((await c.query("select nome from schema_migracoes")).rows.map((r) => r.nome));
  const faltam = arquivos.filter((n) => !feitas.has(n));
  if (faltam.length === 0) { console.log("Banco em dia."); process.exit(0); }
  console.log(`Faltam: ${faltam.join(", ")}`);
  if (soVer) process.exit(0);
  for (const nome of faltam) {
    const sql = await readFile(new URL(`../db/${nome}`, import.meta.url), "utf8");
    await c.query("begin");
    try {
      await c.query(sql);
      await c.query("insert into schema_migracoes (nome) values ($1) on conflict do nothing", [nome]);
      await c.query("commit");
      console.log(`Aplicada: ${nome}`);
    } catch (e) {
      await c.query("rollback");
      console.error(`Falhou em ${nome}: ${e.message}`);
      process.exit(1);
    }
  }
} finally {
  await c.end();
}
