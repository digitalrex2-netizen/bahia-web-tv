"use server";
import { redirect } from "next/navigation";
import { pool } from "@/lib/db";
import { exigirUsuario } from "@/lib/sessao";
import { pode } from "@/lib/papeis";
import { podeEditar, podeMudar, type Situacao } from "@/lib/fluxo";
import { criarSlug, esquemaMateria, obterPorId } from "@/lib/materias";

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

async function auditar(usuarioId: string, acao: string, id: string) {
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
  const c = await pool().connect();
  try {
    await c.query("begin");
    await c.query(
      "insert into revisoes (materia_id, autor_id, titulo, texto) values ($1,$2,$3,$4)",
      [id, u.id, m.titulo, m.texto],
    );
    await c.query(
      `update materias set titulo=$2, texto=$3, fontes=$4::jsonb, teve_ia=$5, editoria_id=$6, territorio_id=$7, atualizada_em=now() where id=$1`,
      [id, v.titulo, v.texto, JSON.stringify(v.fontes), v.teve_ia, v.editoria_id, v.territorio_id],
    );
    await c.query("commit");
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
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
  if (para === "publicada") {
    await pool().query(
      "update materias set situacao='publicada', aprovada_por=$2, publicada_em=now(), atualizada_em=now() where id=$1 and situacao='em_revisao'",
      [id, u.id],
    );
  } else {
    await pool().query(
      "update materias set situacao=$2::situacao_materia, aprovada_por=case when $2::text in ('rascunho','em_revisao') then null else aprovada_por end, publicada_em=case when $2::text in ('rascunho','em_revisao') then null else publicada_em end, atualizada_em=now() where id=$1",
      [id, para],
    );
  }
  await auditar(u.id, `situacao:${para}`, id);
  redirect(`/painel/materias/${id}?ok=${para}`);
}
