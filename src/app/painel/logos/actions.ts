"use server";
import { revalidatePath } from "next/cache";
import { exigirUsuario } from "@/lib/sessao";
import { pode } from "@/lib/papeis";
import { pool } from "@/lib/db";
import { del } from "@vercel/blob";
import { QUADRADOS, urlLogoSegura, validarNomeVitrine } from "@/lib/logo-regras";

// Aprovar: a logo entra no próximo quadrado livre (1 a 8) da página oficial. O índice único impede dois no mesmo quadrado.
export async function aprovarLogo(f: FormData) {
  const u = await exigirUsuario();
  if (!pode(u.papel, "editar_de_outros")) return;
  const id = String(f.get("id"));
  try {
    const r = await pool().query<{ posicao: number }>(
      `update logos_empresas set posicao = livre.p, aprovada_em = now(), aprovada_por = $2
         from (select min(g) as p from generate_series(1, $3::int) g
                where g not in (select posicao from logos_empresas where posicao is not null)) livre
        where id = $1 and posicao is null and recusada_em is null and livre.p is not null
        returning logos_empresas.posicao`,
      [id, u.id, QUADRADOS],
    );
    if (r.rows[0]) {
      await pool().query(
        "insert into auditoria (usuario_id, acao, entidade, entidade_id) values ($1,$2,'logo',$3)",
        [u.id, `logo_quadrado_${r.rows[0].posicao}`, id],
      );
    }
  } catch {
    // corrida com outra aprovação no mesmo quadrado: nada muda, a pessoa tenta de novo
  }
  revalidatePath("/painel/logos");
}

// Tirar do quadrado: a logo sai do site oficial e o quadrado fica livre para a próxima aprovada.
export async function tirarLogo(f: FormData) {
  const u = await exigirUsuario();
  if (!pode(u.papel, "editar_de_outros")) return;
  const id = String(f.get("id"));
  const r = await pool().query(
    "update logos_empresas set posicao = null, aprovada_em = null, aprovada_por = null where id = $1 and posicao is not null returning id",
    [id],
  );
  if (r.rows[0]) {
    await pool().query(
      "insert into auditoria (usuario_id, acao, entidade, entidade_id) values ($1,'logo_retirada','logo',$2)",
      [u.id, id],
    );
  }
  revalidatePath("/painel/logos");
}

async function registrar(usuario: string, acao: string, id: string) {
  await pool().query("insert into auditoria (usuario_id, acao, entidade, entidade_id) values ($1,$2,'logo',$3)", [usuario, acao, id]);
}

// Editar o nome que aparece embaixo da logo no site oficial.
export async function salvarNomeLogo(f: FormData) {
  const u = await exigirUsuario();
  if (!pode(u.papel, "editar_de_outros")) return;
  const id = String(f.get("id"));
  const v = validarNomeVitrine(f.get("empresa"));
  if (!v.ok) return;
  const r = await pool().query("update logos_empresas set empresa = $2 where id = $1 returning id", [id, v.nome]);
  if (r.rows[0]) await registrar(u.id, "logo_nome_editado", id);
  revalidatePath("/painel/logos");
}

// Recusar: sai do quadrado (se estiver) e não pode ser aprovada até voltar para "aguardando".
export async function recusarLogo(f: FormData) {
  const u = await exigirUsuario();
  if (!pode(u.papel, "editar_de_outros")) return;
  const id = String(f.get("id"));
  const r = await pool().query(
    "update logos_empresas set recusada_em = now(), posicao = null, aprovada_em = null, aprovada_por = null where id = $1 and recusada_em is null returning id",
    [id],
  );
  if (r.rows[0]) await registrar(u.id, "logo_recusada", id);
  revalidatePath("/painel/logos");
}

export async function desfazerRecusa(f: FormData) {
  const u = await exigirUsuario();
  if (!pode(u.papel, "editar_de_outros")) return;
  const id = String(f.get("id"));
  const r = await pool().query("update logos_empresas set recusada_em = null where id = $1 and recusada_em is not null returning id", [id]);
  if (r.rows[0]) await registrar(u.id, "logo_recusa_desfeita", id);
  revalidatePath("/painel/logos");
}

// Apagar de vez: só com a caixa "Confirmo" marcada. Apaga a imagem do armazenamento e o registro.
export async function apagarLogo(f: FormData) {
  const u = await exigirUsuario();
  if (!pode(u.papel, "editar_de_outros")) return;
  if (f.get("confirmo") !== "sim") return;
  const id = String(f.get("id"));
  const r = await pool().query<{ url: string }>("delete from logos_empresas where id = $1 returning url", [id]);
  const l = r.rows[0];
  if (!l) return;
  await registrar(u.id, "logo_apagada", id);
  if (urlLogoSegura(l.url)) await del(l.url).catch(() => {});
  revalidatePath("/painel/logos");
}
