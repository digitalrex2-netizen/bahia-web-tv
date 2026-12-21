export const BUSCA_MIN = 2;
export const BUSCA_MAX = 100;

// Normaliza o termo digitado: tira controles, junta espaços, limita a 100 caracteres.
// Retorna null se ficar abaixo do mínimo (2).
export function normalizarTermo(entrada: unknown): string | null {
  const bruto = Array.isArray(entrada) ? entrada[0] : entrada;
  if (typeof bruto !== "string") return null;
  const t = bruto
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, BUSCA_MAX)
    .trim();
  return t.length >= BUSCA_MIN ? t : null;
}

// Escapa curingas do LIKE para o termo ser tratado como texto literal.
export function escaparLike(t: string): string {
  return t.replace(/[\\%_]/g, "\\$&");
}
