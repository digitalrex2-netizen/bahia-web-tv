import { pode, type Papel } from "./papeis.ts";

export type Situacao = "rascunho" | "em_revisao" | "aprovada" | "publicada" | "arquivada";

export type Contexto = {
  papel: Papel;
  doisFatores: boolean;
  ehAutor: boolean;
  fontes: number;
};

export type Resultado = { ok: true } | { ok: false; motivo: string };

const nao = (motivo: string): Resultado => ({ ok: false, motivo });

export function podeEditar(de: Situacao, c: Pick<Contexto, "papel" | "ehAutor">): Resultado {
  if (pode(c.papel, "editar_de_outros")) return { ok: true };
  if (c.ehAutor && (de === "rascunho" || de === "em_revisao")) return { ok: true };
  return nao("Sem permissão para editar esta matéria.");
}

export function podeMudar(de: Situacao, para: Situacao, c: Contexto): Resultado {
  if (para === "em_revisao") {
    if (de !== "rascunho") return nao("Só rascunhos vão para revisão.");
    if (c.ehAutor || pode(c.papel, "editar_de_outros")) return { ok: true };
    return nao("Sem permissão.");
  }
  if (para === "rascunho") {
    if (de !== "em_revisao" && de !== "arquivada") return nao("Transição inválida.");
    return pode(c.papel, "editar_de_outros") ? { ok: true } : nao("Só editor ou administrador devolve.");
  }
  if (para === "publicada") {
    if (de !== "em_revisao") return nao("A matéria precisa passar pela revisão.");
    if (!pode(c.papel, "publicar")) return nao("Seu papel não publica.");
    if (!c.doisFatores) return nao("Ative a verificação em duas etapas para publicar.");
    if (c.fontes < 1) return nao("Informe ao menos uma fonte.");
    return { ok: true };
  }
  if (para === "arquivada") {
    if (de !== "publicada") return nao("Só matérias publicadas são arquivadas.");
    return pode(c.papel, "publicar") ? { ok: true } : nao("Seu papel não arquiva.");
  }
  return nao("Transição inválida.");
}
