import type { NextConfig } from "next";

// CSP: Next injeta scripts inline de hidratação, por isso 'unsafe-inline' em script/style
// (sem nonce, para manter páginas estáticas). Vídeos só do YouTube sem cookies.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");

const config: NextConfig = {
  poweredByHeader: false,
  // Fotos chegam já reduzidas pelo navegador (até 1600 px); o limite da Vercel por requisição é 4,5 MB.
  experimental: { serverActions: { bodySizeLimit: "4.5mb" } },
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Content-Security-Policy", value: csp },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
        { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
        // Só HTTPS por 2 anos neste endereço (sem includeSubDomains, para não afetar outros subdomínios).
        { key: "Strict-Transport-Security", value: "max-age=63072000" },
      ],
    },
    {
      // Painel e login nunca ficam em cache compartilhado.
      source: "/(painel|login)(.*)",
      headers: [{ key: "Cache-Control", value: "private, no-store" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }],
    },
  ],
};

export default config;
