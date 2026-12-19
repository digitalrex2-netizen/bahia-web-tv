import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { pool } from "./db";
import type { Papel } from "./papeis";

export type Usuario = { id: string; email: string; nome: string; papel: Papel; doisFatores: boolean };

export async function exigirUsuario(): Promise<Usuario> {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) redirect("/login");
  const r = await pool().query<{ id: string; papel: Papel; nome: string }>(
    "select id, papel, nome from perfis where lower(email) = lower($1) and ativo",
    [s.user.email],
  );
  const p = r.rows[0];
  if (!p) redirect("/login");
  return {
    id: p.id,
    email: s.user.email,
    nome: p.nome,
    papel: p.papel,
    doisFatores: Boolean((s.user as { twoFactorEnabled?: boolean }).twoFactorEnabled),
  };
}
