// Regras da logo enviada pela empresa no cadastro de anunciante (puras, testadas em tests/logo-regras.test.ts).
export const LOGO_MAX_BYTES = 2 * 1024 * 1024;
const TIPOS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

// Confere o tipo pelo começo do arquivo, não só pelo que o navegador diz.
export function tipoPelosBytes(b: Uint8Array): string | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return "image/png";
  if (b.length >= 12 && String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

export function validarLogo(a: { type: string; size: number; inicio: Uint8Array } | null):
  | { ok: true; ext: string; tipo: string }
  | { ok: false; motivo: string } {
  if (!a || a.size === 0) return { ok: false, motivo: "Escolha a imagem da logo." };
  if (a.size > LOGO_MAX_BYTES) return { ok: false, motivo: "Logo acima de 2 MB." };
  const tipo = tipoPelosBytes(a.inicio);
  if (!tipo || !TIPOS[tipo] || (a.type && a.type !== tipo)) return { ok: false, motivo: "Use logo em JPG, PNG ou WebP." };
  return { ok: true, ext: TIPOS[tipo]!, tipo };
}

export function validarDadosLogo(empresa: unknown, whatsapp: unknown):
  | { ok: true; empresa: string; whatsapp: string }
  | { ok: false; motivo: string } {
  const e = String(empresa ?? "").trim().replace(/\s+/g, " ");
  let w = String(whatsapp ?? "").replace(/\D/g, "");
  if (w.length >= 12 && w.startsWith("55")) w = w.slice(2);
  if (e.length < 2 || e.length > 60) return { ok: false, motivo: "Nome da empresa inválido." };
  if (w.length < 10 || w.length > 11) return { ok: false, motivo: "WhatsApp inválido." };
  return { ok: true, empresa: e, whatsapp: w };
}

// Só a página oficial (e prévias do mesmo projeto na Vercel) podem enviar.
export function origemPermitida(origem: string | null): boolean {
  if (!origem) return false;
  return origem === "https://bahiawebtv.com.br" || origem === "https://www.bahiawebtv.com.br" ||
    /^https:\/\/bahia-web-tv-embreve(-[a-z0-9]+)?-digitalrex2-9947\.vercel\.app$/.test(origem);
}

export const QUADRADOS = 8;

// Primeiro quadrado livre (1 a 8), ou null se os 8 estão ocupados.
export function proximoQuadrado(ocupados: number[]): number | null {
  for (let p = 1; p <= QUADRADOS; p++) if (!ocupados.includes(p)) return p;
  return null;
}

// Só endereços públicos do Vercel Blob vão para a página oficial.
export function urlLogoSegura(url: string): boolean {
  return /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/logos-empresas\/[A-Za-z0-9-]+\.(png|jpg|webp)$/.test(url);
}

export type ItemVitrine = { posicao: number; empresa: string; url: string; link: string | null };

// Monta a lista pública: só posições válidas, sem repetição, só URLs seguras, em ordem.
export function montarVitrine(linhas: { posicao: number | null; empresa: string; url: string; link?: string | null }[]): ItemVitrine[] {
  const vistos = new Set<number>();
  return linhas
    .filter((l) => Number.isInteger(l.posicao) && l.posicao! >= 1 && l.posicao! <= QUADRADOS && urlLogoSegura(l.url))
    .map((l) => ({ ...l, posicao: l.posicao as number }))
    .filter((l) => (vistos.has(l.posicao) ? false : (vistos.add(l.posicao), true)))
    .sort((a, b) => a.posicao - b.posicao)
    .map((l) => {
      const v = l.link ? validarLinkAnunciante(l.link) : null;
      return { posicao: l.posicao, empresa: l.empresa.slice(0, 60), url: l.url, link: v && v.ok ? v.link : null };
    });
}

// Nome que aparece embaixo da logo no site oficial (editável no painel).
export function validarNomeVitrine(v: unknown): { ok: true; nome: string } | { ok: false; motivo: string } {
  const n = String(v ?? "").trim().replace(/\s+/g, " ");
  if (n.length < 2 || n.length > 60) return { ok: false, motivo: "O nome precisa ter de 2 a 60 letras." };
  return { ok: true, nome: n };
}

// Link do anunciante: site (https) ou Instagram (@perfil, instagram.com/perfil). Vazio apaga o link.
export function validarLinkAnunciante(v: unknown): { ok: true; link: string | null } | { ok: false; motivo: string } {
  let t = String(v ?? "").trim();
  if (!t) return { ok: true, link: null };
  const arroba = /^@([A-Za-z0-9._]{1,30})$/.exec(t);
  if (arroba) return { ok: true, link: `https://www.instagram.com/${arroba[1]}` };
  if (!/^[a-z]+:\/\//i.test(t)) t = `https://${t}`;
  let u: URL;
  try { u = new URL(t); } catch { return { ok: false, motivo: "Link inválido." }; }
  if (u.protocol === "http:") u.protocol = "https:";
  if (u.protocol !== "https:") return { ok: false, motivo: "Use um link que comece com https://." };
  if (u.username || u.password || u.port) return { ok: false, motivo: "Link inválido." };
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(u.hostname)) return { ok: false, motivo: "Link inválido." };
  const link = u.href;
  if (link.length > 200) return { ok: false, motivo: "Link longo demais." };
  return { ok: true, link };
}
