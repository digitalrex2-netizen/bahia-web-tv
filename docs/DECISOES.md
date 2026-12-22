# Decisões técnicas

Formato: data · contexto · decisão · motivo.

- 22/12/2026 · O teste (teste.bahiawebtv.com.br) respondia 404 em todas as páginas: o projeto Vercel `bahia-web-tv` estava com framework vazio ("Other"), então o `next build` rodava mas a saída do Next não era servida. · Fixar `"framework": "nextjs"` em `vercel.json`. · Fica versionado no repositório e não depende de configuração manual no painel da Vercel.
- 22/12/2026 · Roteiro A (fundamentos). · CI no GitHub Actions (`ci.yml`: tsc, testes, build, `npm audit` só alerta) e Dependabot semanal (npm e Actions). · Pega erro antes de chegar ao teste; sem segredos, valores fictícios só para o build.
- 22/12/2026 · Roteiro B (SEO jornalístico). · JSON-LD `NewsArticle` + `BreadcrumbList` em cada matéria e `NewsMediaOrganization` no layout; canonical, Open Graph (com imagem, datas, autor) e `metadataBase`; URL base centralizada em `src/lib/seo.ts`. · Requisito do Google para notícias. Indexação continua bloqueada no teste (`robots` e `noindex` sem mudança).
