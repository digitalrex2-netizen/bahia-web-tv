export type Papel =
  | "administrador"
  | "editor"
  | "jornalista"
  | "colaborador"
  | "assistente_ia";

export type Acao =
  | "criar_rascunho"
  | "editar_de_outros"
  | "publicar"
  | "gerenciar_editorias"
  | "gerenciar_usuarios"
  | "ver_auditoria";

const matriz: Record<Papel, readonly Acao[]> = {
  administrador: [
    "criar_rascunho", "editar_de_outros", "publicar",
    "gerenciar_editorias", "gerenciar_usuarios", "ver_auditoria",
  ],
  editor: ["criar_rascunho", "editar_de_outros", "publicar", "gerenciar_editorias"],
  jornalista: ["criar_rascunho"],
  colaborador: ["criar_rascunho"],
  assistente_ia: ["criar_rascunho"],
};

export function pode(papel: Papel, acao: Acao): boolean {
  return matriz[papel].includes(acao);
}
