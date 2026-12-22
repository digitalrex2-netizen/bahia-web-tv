import type { ReactNode } from "react";
import { Visitas } from "./visitas";
import { jsonLdSeguro, organizacao, urlBase } from "@/lib/seo";

export const metadata = {
  metadataBase: new URL(urlBase()),
  title: "Bahia Web TV",
  description: "Notícias e Web TV de Jacobina, da Chapada Diamantina e de toda a Bahia.",
  // Teste não é indexado; liberar só no lançamento oficial.
  robots: { index: false, follow: false },
  icons: { icon: "/icone.png" },
  openGraph: { siteName: "Bahia Web TV", locale: "pt_BR", type: "website", images: [{ url: "/logo.webp", alt: "Bahia Web TV" }] },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, color: "#0B2A6F", background: "#fff" }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSeguro(organizacao(urlBase())) }} />
        <header style={{ borderBottom: "4px solid #d5121b", textAlign: "center", padding: 8 }}>
          <a href="/">
            <img src="/logo.webp" alt="Bahia Web TV" width={110} height={110} style={{ height: "auto" }} fetchPriority="high" />
          </a>
          <Visitas />
          <nav style={{ display: "flex", gap: 16, justifyContent: "center" }}>
            <a href="/">Início</a>
            <a href="/noticias">Notícias</a>
            <a href="/secoes">Seções</a>
            <a href="/tv">Web TV</a>
          </nav>
          <form action="/busca" method="get" role="search" style={{ marginTop: 8 }}>
            <input type="search" name="q" maxLength={100} placeholder="Buscar matérias" aria-label="Buscar matérias" style={{ fontSize: 13, padding: "2px 6px", width: 160 }} />
          </form>
        </header>
        <main style={{ maxWidth: 720, margin: "24px auto", padding: "0 16px" }}>{children}</main>
        <footer style={{ textAlign: "right", fontSize: 10, padding: 16 }}>
          <a href="/participe" style={{ color: "inherit" }}>Participe</a> · <a href="/quem-somos" style={{ color: "inherit" }}>Quem somos</a> · <a href="/expediente" style={{ color: "inherit" }}>Expediente</a> · <a href="/privacidade" style={{ color: "inherit" }}>Privacidade</a> · <a href="/correcoes" style={{ color: "inherit" }}>Correções</a> · <a href="/login" style={{ color: "inherit" }}>Redação</a> · Criação: óiaapp.com.br, Jacobina-BA-2026
        </footer>
      </body>
    </html>
  );
}
