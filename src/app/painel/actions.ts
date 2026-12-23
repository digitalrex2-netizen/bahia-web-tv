"use server";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { TAG_PUBLICO } from "@/lib/publico";
import { pool } from "@/lib/db";
import { exigirUsuario } from "@/lib/sessao";
import { pode } from "@/lib/papeis";
import { podeEditar, podeMudar, type Situacao } from "@/lib/fluxo";
import { randomUUID } from "node:crypto";
import { put } from "@vercel/blob";
import { criarSlug, esquemaMateria, obterPorId } from "@/lib/materias";
import { esquemaFoto, validarArquivoFoto } from "@/lib/foto-regras";
import { definirCapa, tirarCapa } from "@/lib/fotos";
import { definirTags } from "@/lib/tags";
import { normalizarTags } from "@/lib/texto";

function lerForm(f: FormData) {
  const vazio = (v: FormDataEntryValue | null) => (v === null || v === "" ? null : v);
  return esquemaMateria.safeParse({
    titulo: String(f.get("titulo") ?? ""),
    texto: String(f.get("texto") ?? ""),
    fontes: String(f.get("fontes") ?? ""),
    editoria_id: vazio(f.get("editoria_id")),
    territorio_id: vazio(f.get("territorio_id")),
    teve_ia: f.get("teve_ia") === "on",
  });
}

const CONFLITO = "Outra pessoa mudou esta matéria enquanto você editava. Nada foi gravado; copie seu texto, recarregue a página e aplique de novo.";

function versaoValida(v: FormDataEntryValue | null): string | null {
  const t = typeof v === "string" ? v : "";
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(t) && !Number.isNaN(Date.parse(t)) ? t : null;
}

// Toda mudança de matéria renova o cache do site público.
async function auditar(usuarioId: string, acao: string, id: string) {
  updateTag(TAG_PUBLICO);
  await pool().query(
    "insert into auditoria (usuario_id, acao, entidade, entidade_id) values ($1, $2, 'materia', $3)",
    [usuarioId, acao, id],
  );
}

export async function criarMateria(f: FormData) {
  const u = await exigirUsuario();
  if (!pode(u.papel, "criar_rascunho")) redirect("/painel");
  const d = lerForm(f);
  if (!d.success) redirect("/painel/materias/nova?erro=" + encodeURIComponent(d.error.issues[0]?.message ?? "Dados inválidos"));
  const v = d.data;
  const r = await pool().query<{ id: string }>(
    `insert into materias (titulo, slug, texto, fontes, teve_ia, autor_id, editoria_id, territorio_id)
     values ($1,$2,$3,$4::jsonb,$5,$6,$7,$8) returning id`,
    [v.titulo, criarSlug(v.titulo), v.texto, JSON.stringify(v.fontes), v.teve_ia, u.id, v.editoria_id, v.territorio_id],
  );
  const id = r.rows[0]!.id;
  await definirTags(pool(), id, normalizarTags(String(f.get("tags") ?? "")));
  await auditar(u.id, "criar_rascunho", id);
  redirect(`/painel/materias/${id}`);
}

export async function salvarMateria(id: string, f: FormData) {
  const u = await exigirUsuario();
  const m = await obterPorId(id);
  if (!m) redirect("/painel");
  const ok = podeEditar(m.situacao, { papel: u.papel, ehAutor: m.autor_id === u.id });
  if (!ok.ok) redirect(`/painel/materias/${id}?erro=${encodeURIComponent(ok.motivo)}`);
  const d = lerForm(f);
  if (!d.success) redirect(`/painel/materias/${id}?erro=${encodeURIComponent(d.error.issues[0]?.message ?? "Dados inválidos")}`);
  const v = d.data;
  // Trava otimista: só grava se ninguém salvou depois que o formulário foi aberto.
  const versao = versaoValida(f.get("versao"));
  if (!versao) redirect(`/painel/materias/${id}?erro=${encodeURIComponent("Recarregue a página e tente de novo.")}`);
  const c = await pool().connect();
  let gravou = false;
  try {
    await c.query("begin");
    const r = await c.query(
      `update materias set titulo=$2, texto=$3, fontes=$4::jsonb, teve_ia=$5, editoria_id=$6, territorio_id=$7, atualizada_em=now()
        where id=$1 and situacao=$9::situacao_materia and date_trunc('milliseconds', atualizada_em) = $8::timestamptz
        returning id`,
      [id, v.titulo, v.texto, JSON.stringify(v.fontes), v.teve_ia, v.editoria_id, v.territorio_id, versao, m.situacao],
    );
    if (r.rowCount === 1) {
      await c.query(
        "insert into revisoes (materia_id, autor_id, titulo, texto) values ($1,$2,$3,$4)",
        [id, u.id, m.titulo, m.texto],
      );
      await definirTags(c, id, normalizarTags(String(f.get("tags") ?? "")));
      gravou = true;
    }
    await c.query(gravou ? "commit" : "rollback");
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
  if (!gravou) redirect(`/painel/materias/${id}?erro=${encodeURIComponent(CONFLITO)}`);
  await auditar(u.id, "editar", id);
  redirect(`/painel/materias/${id}?ok=salvo`);
}

export async function mudarSituacao(id: string, para: Situacao) {
  const u = await exigirUsuario();
  const m = await obterPorId(id);
  if (!m) redirect("/painel");
  const r = podeMudar(m.situacao, para, {
    papel: u.papel,
    doisFatores: u.doisFatores,
    ehAutor: m.autor_id === u.id,
    fontes: m.fontes.length,
  });
  if (!r.ok) redirect(`/painel/materias/${id}?erro=${encodeURIComponent(r.motivo)}`);
  // Só muda se a situação ainda for a que foi conferida (evita corrida entre duas pessoas).
  const r2 = para === "publicada"
    ? await pool().query(
      "update materias set situacao='publicada', aprovada_por=$2, publicada_em=now(), atualizada_em=now() where id=$1 and situacao='em_revisao' and situacao=$3::situacao_materia",
      [id, u.id, m.situacao],
    )
    : await pool().query(
      "update materias set situacao=$2::situacao_materia, destaque=false, aprovada_por=case when $2::text in ('rascunho','em_revisao') then null else aprovada_por end, publicada_em=case when $2::text in ('rascunho','em_revisao') then null else publicada_em end, atualizada_em=now() where id=$1 and situacao=$3::situacao_materia",
      [id, para, m.situacao],
    );
  if (r2.rowCount !== 1) redirect(`/painel/materias/${id}?erro=${encodeURIComponent(CONFLITO)}`);
  await auditar(u.id, `situacao:${para}`, id);
  redirect(`/painel/materias/${id}?ok=${para}`);
}

async function exigirEdicao(id: string) {
  const u = await exigirUsuario();
  const m = await obterPorId(id);
  if (!m) redirect("/painel");
  const ok = podeEditar(m.situacao, { papel: u.papel, ehAutor: m.autor_id === u.id });
  if (!ok.ok) redirect(`/painel/materias/${id}?erro=${encodeURIComponent(ok.motivo)}`);
  return u;
}

export async function salvarFoto(id: string, f: FormData) {
  const u = await exigirEdicao(id);
  const arq = f.get("foto");
  const v = validarArquivoFoto(arq instanceof File ? arq : null);
  if (!v.ok) redirect(`/painel/materias/${id}?erro=${encodeURIComponent(v.motivo)}`);
  const d = esquemaFoto.safeParse({
    legenda: String(f.get("legenda") ?? ""),
    credito: String(f.get("credito") ?? ""),
    texto_alternativo: String(f.get("texto_alternativo") ?? ""),
    largura: f.get("largura"),
    altura: f.get("altura"),
    autorizacao: f.get("autorizacao") === "on",
  });
  if (!d.success) redirect(`/painel/materias/${id}?erro=${encodeURIComponent(d.error.issues[0]?.message ?? "Dados da foto inválidos")}`);
  const arquivo = arq as File;
  const blob = await put(`materias/${id}/${randomUUID()}.${v.ext}`, arquivo, {
    access: "public",
    contentType: arquivo.type,
    addRandomSuffix: false,
    cacheControlMaxAge: 31536000,
  });
  await definirCapa(id, u.id, { url: blob.url, ...d.data });
  await auditar(u.id, "foto_capa", id);
  redirect(`/painel/materias/${id}?ok=foto`);
}

export async function removerFoto(id: string) {
  const u = await exigirEdicao(id);
  await tirarCapa(id);
  await auditar(u.id, "foto_capa_removida", id);
  redirect(`/painel/materias/${id}?ok=foto_removida`);
}

// Fixa (ou solta) a manchete da capa. Só editor/administrador, só matéria publicada; uma por vez.
export async function fixarManchete(id: string, fixar: boolean) {
  const u = await exigirUsuario();
  if (!pode(u.papel, "publicar")) redirect(`/painel/materias/${id}?erro=${encodeURIComponent("Só editor ou administrador fixa a manchete.")}`);
  const m = await obterPorId(id);
  if (!m) redirect("/painel");
  if (m.situacao !== "publicada") redirect(`/painel/materias/${id}?erro=${encodeURIComponent("Só matéria publicada vira manchete.")}`);
  const c = await pool().connect();
  try {
    await c.query("begin");
    await c.query("update materias set destaque = false where destaque");
    if (fixar) await c.query("update materias set destaque = true where id = $1 and situacao = 'publicada'", [id]);
    await c.query("commit");
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
  await auditar(u.id, fixar ? "manchete_fixada" : "manchete_solta", id);
  redirect(`/painel/materias/${id}?ok=${fixar ? "manchete" : "manchete_solta"}`);
}
