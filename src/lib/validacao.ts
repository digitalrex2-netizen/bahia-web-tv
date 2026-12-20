import { z } from "zod";

export const conviteSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  nome: z.string().trim().min(2).max(120),
  papel: z.enum(["editor", "jornalista", "colaborador"]),
});

export const envioSchema = z.object({
  pauta: z.string().trim().min(20, "Conte um pouco mais (mínimo 20 caracteres).").max(4000),
  contato: z.string().trim().max(200).optional(),
  consentimento: z.literal(true, { error: "É preciso concordar para enviar." }),
});
