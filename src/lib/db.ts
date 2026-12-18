import { Pool } from "pg";

declare global {
  var __pool: Pool | undefined;
}

export function pool(): Pool {
  if (!globalThis.__pool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL ausente");
    globalThis.__pool = new Pool({ connectionString: url, max: 3 });
  }
  return globalThis.__pool;
}
