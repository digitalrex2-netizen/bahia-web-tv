"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirUsuario } from "@/lib/sessao";
import { pode } from "@/lib/papeis";
import { pool } from "@/lib/db";
import { conviteSchema } from "@/lib/validacao";

async function exigirAdmin() {
  const u = await exigirUsuario();
  if (!pode(u.papel, "gerenciar_usuarios") || !u.doisFatores) redirect("/painel");
  return u;
}

export async function convidar(f: FormData) {
  const u = await exigirAdmin();
  const p = conviteSchema.safeParse({ email: f.get("email"), nome: f.get("nome"), papel: f.get("papel") });
  if (!p.success) redirect("/painel/equipe?erro=dados");
  const r = await pool().query(
    "insert into perfis (email, nome, papel) values ($1,$2,$3) on conflict do nothing returning id",
    [p.data.email, p.data.nome, p.data.papel],
  );
  if (!r.rows[0]) redirect("/painel/equipe?erro=existe");
  await pool().query(
    "insert into auditoria (usuario_id, acao, entidade, entidade_id) values ($1,'convidar','perfil',$2)",
    [u.id, r.rows[0].id],
  );
  revalidatePath("/painel/equipe");
  redirect("/painel/equipe?ok=1");
}

export async function alternarAtivo(f: FormData) {
  const u = await exigirAdmin();
  const id = String(f.get("id"));
  if (id === u.id) redirect("/painel/equipe?erro=voce");
  const r = await pool().query(
    "update perfis set ativo = not ativo where id = $1 and papel <> 'assistente_ia' returning ativo",
    [id],
  );
  if (r.rows[0]) {
    await pool().query(
      "insert into auditoria (usuario_id, acao, entidade, entidade_id) values ($1,$2,'perfil',$3)",
      [u.id, r.rows[0].ativo ? "reativar" : "desativar", id],
    );
  }
  revalidatePath("/painel/equipe");
}
