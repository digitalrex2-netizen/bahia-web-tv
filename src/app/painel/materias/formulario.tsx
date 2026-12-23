"use client";
import { useMemo, useState } from "react";
import type { Materia } from "@/lib/materias";
import { checarMateria, contarPalavras, minutosDeLeitura, normalizarTags } from "@/lib/texto";

type Opcao = { id: number; nome: string };

// Editor com contagem ao vivo, checagem editorial e pré-visualização.
export function Formulario(props: {
  acao: (f: FormData) => Promise<void>;
  materia?: Materia;
  tags?: string[];
  editorias: Opcao[];
  territorios: Opcao[];
  rotulo: string;
}) {
  const m = props.materia;
  const [titulo, setTitulo] = useState(m?.titulo ?? "");
  const [texto, setTexto] = useState(m?.texto ?? "");
  const [fontes, setFontes] = useState(m?.fontes.join("\n") ?? "");
  const [editoria, setEditoria] = useState(String(m?.editoria_id ?? ""));
  const [territorio, setTerritorio] = useState(String(m?.territorio_id ?? ""));
  const [tags, setTags] = useState((props.tags ?? []).join(", "));
  const [previa, setPrevia] = useState(false);

  const avisos = useMemo(
    () => checarMateria({
      titulo, texto,
      fontes: fontes.split(/\r?\n/).map((l) => l.trim()).filter(Boolean),
      editoria_id: editoria ? Number(editoria) : null,
      territorio_id: territorio ? Number(territorio) : null,
    }),
    [titulo, texto, fontes, editoria, territorio],
  );
  const campo = { display: "grid", gap: 4 } as const;
  const tagsLidas = normalizarTags(tags);

  return (
    <form action={props.acao} style={{ display: "grid", gap: 12 }}>
      {m && <input type="hidden" name="versao" value={new Date(m.atualizada_em).toISOString()} />}
      <label style={campo}>Título <small className="meta">{titulo.trim().length}/110</small>
        <input name="titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} required minLength={5} maxLength={200} />
      </label>
      <label style={campo}>Texto <small className="meta">{contarPalavras(texto)} palavras · {minutosDeLeitura(texto)} min de leitura · deixe uma linha em branco entre parágrafos</small>
        <textarea name="texto" value={texto} onChange={(e) => setTexto(e.target.value)} rows={14} maxLength={50000} />
      </label>
      <label style={campo}>Fontes (um endereço por linha, obrigatório para publicar)
        <textarea name="fontes" value={fontes} onChange={(e) => setFontes(e.target.value)} rows={3} />
      </label>
      <label style={campo}>Editoria
        <select name="editoria_id" value={editoria} onChange={(e) => setEditoria(e.target.value)}>
          <option value="">—</option>
          {props.editorias.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}
        </select>
      </label>
      <label style={campo}>Território
        <select name="territorio_id" value={territorio} onChange={(e) => setTerritorio(e.target.value)}>
          <option value="">—</option>
          {props.territorios.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}
        </select>
      </label>
      <label style={campo}>Tags (separadas por vírgula, até 8) <small className="meta">{tagsLidas.map((t) => t.nome).join(" · ")}</small>
        <input name="tags" value={tags} onChange={(e) => setTags(e.target.value)} maxLength={400} placeholder="ex.: Jacobina, chuva, Prefeitura" />
      </label>
      <label><input type="checkbox" name="teve_ia" defaultChecked={m?.teve_ia} /> Teve apoio de IA</label>

      {avisos.length > 0 && (
        <ul aria-label="Checagem da matéria" style={{ margin: 0, paddingLeft: 18 }}>
          {avisos.map((a) => (
            <li key={a.texto} style={{ color: a.nivel === "erro" ? "var(--vermelho)" : "var(--texto-2)" }}>{a.texto}</li>
          ))}
        </ul>
      )}

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="submit">{props.rotulo}</button>
        <button type="button" onClick={() => setPrevia((v) => !v)} style={{ background: "var(--superficie)", color: "var(--texto)", border: "1px solid var(--borda)" }}>
          {previa ? "Fechar pré-visualização" : "Pré-visualizar"}
        </button>
      </div>

      {previa && (
        <article className="leitura" aria-label="Pré-visualização" style={{ border: "1px dashed var(--borda)", borderRadius: 12, padding: 16 }}>
          <h1>{titulo || "(sem título)"}</h1>
          <p className="meta">{minutosDeLeitura(texto)} min de leitura</p>
          <div className="corpo">{texto.split(/\n{2,}/).filter((p) => p.trim()).map((p, i) => <p key={i}>{p}</p>)}</div>
          {tagsLidas.length > 0 && <ul className="chips">{tagsLidas.map((t) => <li key={t.slug}><span className="chip">#{t.nome}</span></li>)}</ul>}
        </article>
      )}
    </form>
  );
}
