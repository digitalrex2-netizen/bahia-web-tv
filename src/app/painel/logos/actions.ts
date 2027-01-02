"use server";
import { revalidatePath } from "next/cache";
import { exigirUsuario } from "@/lib/sessao";
import { pode } from "@/lib/papeis";
import { pool } from "@/lib/db";
import { randomUUID } from "node:crypto";
import { del, put } from "@vercel/blob";
import { QUADRADOS, urlLogoSegura, validarLinkAnunciante, validarLogo, validarNomeVitrine } from "@/lib/logo-regras";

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
  const r = await pool().query<{ url: string; url_original: string | null }>(
    "delete from logos_empresas where id = $1 returning url, url_original",
    [id],
  );
  const l = r.rows[0];
  if (!l) return;
  await registrar(u.id, "logo_apagada", id);
  await apagarImagem(l.url);
  if (l.url_original) await apagarImagem(l.url_original);
  revalidatePath("/painel/logos");
}

async function apagarImagem(url: string | null) {
  if (url && urlLogoSegura(url)) await del(url).catch(() => {});
}

// Trocar a arte (arquivo novo ou o ajuste feito no editor). A primeira troca guarda a original para poder voltar.
export async function trocarImagemLogo(f: FormData): Promise<{ ok: boolean; msg?: string }> {
  const u = await exigirUsuario();
  if (!pode(u.papel, "editar_de_outros")) return { ok: false, msg: "Sem permissão." };
  const id = String(f.get("id"));
  const arq = f.get("logo");
  if (!(arq instanceof File)) return { ok: false, msg: "Escolha a imagem." };
  const bytes = new Uint8Array(await arq.arrayBuffer());
  const v = validarLogo({ type: arq.type, size: bytes.length, inicio: bytes.slice(0, 16) });
  if (!v.ok) return { ok: false, msg: v.motivo };
  const atual = await pool().query<{ url: string; url_original: string | null }>(
    "select url, url_original from logos_empresas where id = $1",
    [id],
  );
  const l = atual.rows[0];
  if (!l) return { ok: false, msg: "Logo não encontrada." };
  const blob = await put(`logos-empresas/${randomUUID()}.${v.ext}`, new Blob([bytes], { type: v.tipo }), {
    access: "public",
    contentType: v.tipo,
    addRandomSuffix: false,
    cacheControlMaxAge: 31536000,
  });
  await pool().query(
    "update logos_empresas set url = $2, tipo = $3, tamanho = $4, url_original = coalesce(url_original, $5) where id = $1",
    [id, blob.url, v.tipo, bytes.length, l.url],
  );
  // A versão intermediária (nem original, nem a nova) não serve mais.
  if (l.url_original && l.url !== l.url_original) await apagarImagem(l.url);
  await registrar(u.id, f.get("origem") === "ajuste" ? "logo_ajustada" : "logo_substituida", id);
  revalidatePath("/painel/logos");
  return { ok: true };
}

// Voltar à imagem que a empresa enviou.
export async function voltarOriginal(f: FormData) {
  const u = await exigirUsuario();
  if (!pode(u.papel, "editar_de_outros")) return;
  const id = String(f.get("id"));
  const r = await pool().query<{ antiga: string }>(
    `update logos_empresas l set url = l.url_original, url_original = null
       from (select url as antiga from logos_empresas where id = $1) a
      where l.id = $1 and l.url_original is not null returning a.antiga`,
    [id],
  );
  if (!r.rows[0]) return;
  await apagarImagem(r.rows[0].antiga);
  await registrar(u.id, "logo_original_restaurada", id);
  revalidatePath("/painel/logos");
}

// Link do anunciante (site ou Instagram) que o quadrado abre no site oficial. Vazio tira o link.
export async function salvarLinkLogo(f: FormData) {
  const u = await exigirUsuario();
  if (!pode(u.papel, "editar_de_outros")) return;
  const id = String(f.get("id"));
  const v = validarLinkAnunciante(f.get("link"));
  if (!v.ok) return;
  const r = await pool().query("update logos_empresas set link = $2 where id = $1 returning id", [id, v.link]);
  if (r.rows[0]) await registrar(u.id, v.link ? "logo_link_salvo" : "logo_link_removido", id);
  revalidatePath("/painel/logos");
}
