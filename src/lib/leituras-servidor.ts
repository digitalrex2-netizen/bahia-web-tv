import { createHmac } from "node:crypto";

// Impressão de leitura única: HMAC de dia + IP + navegador + matéria. O IP nunca é gravado.
export function impressaoLeitura(segredo: string, p: { dia: string; ip: string; agente: string; slug: string }): string {
  return createHmac("sha256", segredo)
    .update(["leitura", p.dia, p.ip, p.agente.slice(0, 200), p.slug].join("\n"))
    .digest("base64url");
}

// Primeiro IP de x-forwarded-for (na Vercel é o do visitante), ou x-real-ip.
export function ipDaRequisicao(h: { get(nome: string): string | null }): string {
  const xff = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return xff || h.get("x-real-ip")?.trim() || "desconhecido";
}

// Dia no fuso da Bahia (AAAA-MM-DD).
export function diaBahia(agora: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bahia" }).format(agora);
}
