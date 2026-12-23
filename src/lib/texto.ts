// Ferramentas de texto do editor (puras, testadas em tests/texto.test.ts).

export function contarPalavras(t: string): number {
  const m = t.trim().match(/[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu);
  return m ? m.length : 0;
}

// 200 palavras por minuto, mínimo 1 minuto.
export function minutosDeLeitura(t: string): number {
  return Math.max(1, Math.round(contarPalavras(t) / 200));
}

export type Aviso = { nivel: "erro" | "atencao"; texto: string };

// Checagem editorial antes de enviar para revisão. "erro" impede publicar; "atencao" é só lembrete.
export function checarMateria(m: { titulo: string; texto: string; fontes: string[]; editoria_id?: number | null; territorio_id?: number | null }): Aviso[] {
  const a: Aviso[] = [];
  const palavras = contarPalavras(m.texto);
  if (m.fontes.length === 0) a.push({ nivel: "erro", texto: "Sem fonte: a matéria não pode ser publicada." });
  if (m.titulo.trim().length > 110) a.push({ nivel: "atencao", texto: "Título longo: o Google mostra até cerca de 110 caracteres." });
  if (palavras < 120) a.push({ nivel: "atencao", texto: `Texto curto (${palavras} palavras). Notícia costuma ter 150 ou mais.` });
  if (m.texto.split(/\n{2,}/).some((p) => contarPalavras(p) > 120)) a.push({ nivel: "atencao", texto: "Algum parágrafo passa de 120 palavras: quebre para facilitar a leitura no celular." });
  if (!m.editoria_id) a.push({ nivel: "atencao", texto: "Sem editoria." });
  if (!m.territorio_id) a.push({ nivel: "atencao", texto: "Sem território (onde aconteceu)." });
  return a;
}

export type Tag = { nome: string; slug: string };

export function slugTag(nome: string): string {
  return nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
}

// "Jacobina, chuva , Chuva" -> 2 tags sem repetir; até 8, cada uma de 2 a 40 caracteres.
export function normalizarTags(entrada: string): Tag[] {
  const vistas = new Set<string>();
  const r: Tag[] = [];
  for (const bruto of entrada.split(/[,;\n]/)) {
    const nome = bruto.replace(/\s+/g, " ").trim().slice(0, 40);
    const slug = slugTag(nome);
    if (nome.length < 2 || slug.length < 2 || vistas.has(slug)) continue;
    vistas.add(slug);
    r.push({ nome, slug });
    if (r.length === 8) break;
  }
  return r;
}
