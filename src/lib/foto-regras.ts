// Regras da foto de capa (puras, testadas em tests/foto-regras.test.ts).
import { z } from "zod";

export const FOTO_MAX_BYTES = 4 * 1024 * 1024;
const EXTENSOES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export function validarArquivoFoto(a: { type: string; size: number } | null | undefined):
  | { ok: true; ext: string }
  | { ok: false; motivo: string } {
  if (!a || a.size === 0) return { ok: false, motivo: "Escolha uma foto." };
  const ext = EXTENSOES[a.type];
  if (!ext) return { ok: false, motivo: "Use foto JPG, PNG ou WebP." };
  if (a.size > FOTO_MAX_BYTES) return { ok: false, motivo: "Foto acima de 4 MB." };
  return { ok: true, ext };
}

const dimensao = z.preprocess((v) => (v === "" || v == null ? null : v), z.coerce.number().int().min(1).max(10000).nullable());

export const esquemaFoto = z.object({
  legenda: z.string().trim().max(300, "Legenda muito longa"),
  credito: z.string().trim().min(2, "Informe o crédito da foto").max(120),
  texto_alternativo: z.string().trim().min(5, "Descreva a foto para quem não enxerga (texto alternativo)").max(200),
  largura: dimensao,
  altura: dimensao,
  autorizacao: z.literal(true, { error: "Confirme que a Bahia Web TV pode usar esta foto" }),
});
