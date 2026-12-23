import { createHmac, timingSafeEqual } from "node:crypto";

// Mensagens de erro do painel passam pela URL assinadas: o painel só mostra texto gerado pelo próprio servidor
// (um link montado por terceiros com "?erro=..." não consegue exibir texto falso para a equipe).
function assinatura(segredo: string, texto: string): string {
  return createHmac("sha256", segredo).update("erro-painel\n" + texto).digest("base64url").slice(0, 22);
}

export function urlComErro(caminho: string, texto: string, segredo = process.env.BETTER_AUTH_SECRET ?? ""): string {
  const t = texto.slice(0, 300);
  const sep = caminho.includes("?") ? "&" : "?";
  return `${caminho}${sep}erro=${encodeURIComponent(t)}&s=${assinatura(segredo, t)}`;
}

export function erroVerificado(texto: string | undefined, s: string | undefined, segredo = process.env.BETTER_AUTH_SECRET ?? ""): string | null {
  if (!texto || !s || !segredo) return null;
  const esperado = Buffer.from(assinatura(segredo, texto));
  const recebido = Buffer.from(s);
  return esperado.length === recebido.length && timingSafeEqual(esperado, recebido) ? texto : null;
}
