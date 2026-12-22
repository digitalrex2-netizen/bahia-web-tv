import type { ReactNode } from "react";
import "./globals.css";
import { Visitas } from "./visitas";
import { jsonLdSeguro, organizacao, urlBase } from "@/lib/seo";

export const metadata = {
  metadataBase: new URL(urlBase()),
  title: "Bahia Web TV",
  description: "Notícias e Web TV de Jacobina, da Chapada Diamantina e de toda a Bahia.",
  // Teste não é indexado; liberar só no lançamento oficial.
  robots: { index: false, follow: false },
  icons: { icon: "/icone.png" },
  alternates: { types: { "application/rss+xml": [{ url: "/feed.xml", title: "Bahia Web TV" }] } },
  openGraph: { siteName: "Bahia Web TV", locale: "pt_BR", type: "website", images: [{ url: "/logo.webp", alt: "Bahia Web TV" }] },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdSeguro(organizacao(urlBase())) }} />
        <a className="pular" href="#conteudo">Pular para o conteúdo</a>
        <header className="topo">
          <div className="topo-faixa" aria-hidden="true" />
          <div className="topo-dentro">
            <a href="/" className="marca" aria-label="Bahia Web TV, página inicial">
              <img src="/logo.webp" alt="" width={56} height={56} fetchPriority="high" />
              <span>Bahia Web TV</span>
            </a>
            <nav className="menu" aria-label="Principal">
              <a href="/">Início</a>
              <a href="/noticias">Notícias</a>
              <a href="/secoes">Seções</a>
              <a href="/tv" className="tv">● Web TV</a>
              <a href="/participe">Participe</a>
            </nav>
            <form action="/busca" method="get" role="search" className="busca-topo">
              <input type="search" name="q" maxLength={100} placeholder="Buscar matérias" aria-label="Buscar matérias" />
            </form>
          </div>
        </header>
        <main id="conteudo" className="conteudo">{children}</main>
        <footer className="rodape">
          <div className="rodape-dentro">
            <div>
              <strong style={{ color: "#fff" }}>Bahia Web TV</strong>
              <div>Informação, cultura e entretenimento. Jacobina, Chapada Diamantina e toda a Bahia.</div>
              <Visitas />
            </div>
            <nav aria-label="Institucional">
              <a href="/quem-somos">Quem somos</a>
              <a href="/expediente">Expediente</a>
              <a href="/privacidade">Privacidade</a>
              <a href="/correcoes">Correções</a>
              <a href="/feed.xml">RSS</a>
              <a href="/login">Redação</a>
            </nav>
            <div className="assinatura">Criação: óiaapp.com.br, Jacobina-BA-2026</div>
          </div>
        </footer>
      </body>
    </html>
  );
}
