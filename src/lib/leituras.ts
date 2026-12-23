// Regras puras do contador de leituras (testadas em tests/leituras.test.ts).
export const PREFIXO_MATERIA = "m:";

export function chaveLeitura(slug: unknown): string | null {
  if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 120) return null;
  return PREFIXO_MATERIA + slug;
}

export function slugDaPagina(caminho: string): string | null {
  const m = /^\/noticias\/([a-z0-9-]+)\/?$/.exec(caminho);
  return m ? m[1]! : null;
}

