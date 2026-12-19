import type { Materia } from "@/lib/materias";

type Opcao = { id: number; nome: string };

export function Formulario(props: {
  acao: (f: FormData) => Promise<void>;
  materia?: Materia;
  editorias: Opcao[];
  territorios: Opcao[];
  rotulo: string;
}) {
  const m = props.materia;
  const campo = { display: "grid", gap: 4 } as const;
  return (
    <form action={props.acao} style={{ display: "grid", gap: 12 }}>
      <label style={campo}>Título
        <input name="titulo" defaultValue={m?.titulo} required minLength={5} maxLength={200} />
      </label>
      <label style={campo}>Texto
        <textarea name="texto" defaultValue={m?.texto} rows={12} maxLength={50000} />
      </label>
      <label style={campo}>Fontes (um endereço por linha, obrigatório para publicar)
        <textarea name="fontes" defaultValue={m?.fontes.join("\n")} rows={3} />
      </label>
      <label style={campo}>Editoria
        <select name="editoria_id" defaultValue={m?.editoria_id ?? ""}>
          <option value="">—</option>
          {props.editorias.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}
        </select>
      </label>
      <label style={campo}>Território
        <select name="territorio_id" defaultValue={m?.territorio_id ?? ""}>
          <option value="">—</option>
          {props.territorios.map((o) => <option key={o.id} value={o.id}>{o.nome}</option>)}
        </select>
      </label>
      <label><input type="checkbox" name="teve_ia" defaultChecked={m?.teve_ia} /> Teve apoio de IA</label>
      <button type="submit">{props.rotulo}</button>
    </form>
  );
}
