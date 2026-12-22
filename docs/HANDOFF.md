# Handoff — estado em 22/12/2026

## Onde está tudo
- Código: github.com/digitalrex2-netizen/bahia-web-tv (branch `main`, público). Produção de teste: https://teste.bahiawebtv.com.br
- Vercel: team `team_e1FqM5gINAQoUIoe30dZ5yxK`; projeto do portal `bahia-web-tv` (`prj_aU2IM6tSrM0L5XTy7PooJMidNiuD`); projeto "Em breve" `bahia-web-tv-embreve` (`prj_PiBK8scEO2Qsq1UuCo9SLXMq9zxz`, domínio oficial — não tocar).
- Deploy: `create_deployment` com gitSource {type:github, org:digitalrex2-netizen, repo:bahia-web-tv, ref:main}, target production (aprox. 2 min).
- Banco: Neon, projeto `broad-truth-99432652`, branch `br-steep-pine-b6ng6vmd`, db `neondb` (São Paulo, PG 18). Papéis: dono (usado pelo app) e `contador` (só tabela `visitas`).
- Variáveis na Vercel (valores NÃO estão no repo): `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (= https://teste.bahiawebtv.com.br), `COUNTER_DATABASE_URL`; falta `YOUTUBE_CHANNEL_ID`.
- Ferramentas úteis (conectores MCP): Vercel, Neon, GitHub. Docs de apoio: Documento Mestre em https://claude.ai/artifact/DnyvC2abUo6RwrtAwKgRB3.

## Já implementado
Painel (login + 2FA, matérias com fluxo e auditoria, equipe/convites, envios do público), site público (capa, notícias com paginação, seções por editoria/território, busca, relacionadas, 404, Participe, Web TV preparada), institucionais (minutas), RSS, sitemap, robots bloqueado, contador de visitas, backup criptografado via Actions (**inativo até cadastrar segredos `BACKUP_DATABASE_URL` e `BACKUP_PASSPHRASE`**). 25 testes passando.

22/12: teste estava fora do ar (404 em tudo: projeto Vercel com framework vazio) → corrigido com `vercel.json` (`framework: nextjs`). SEO de notícia (JSON-LD NewsArticle/BreadcrumbList/Organization, canonical, Open Graph) em `src/lib/seo.ts`. CI (`.github/workflows/ci.yml`: tsc, testes, build) e Dependabot ligados. Decisões em `docs/DECISOES.md`.

## Próximo passo técnico sugerido
Roteiro A: e2e básico com Playwright (capa, matéria, busca, login). Roteiro B: sitemap de notícias (Google News) e RSS por seção.

## Pendências do responsável (peça-as com objetividade; não bloqueie o resto)
1. Arquivar a matéria de teste do Ancelotti e decidir rascunhos no painel.
2. Cadastrar os 2 segredos do backup no GitHub e rodar "backup-banco" uma vez.
3. Dados do Expediente (responsável, registro, CNPJ/CPF, endereço, e-mail, WhatsApp) → `src/lib/institucional.ts`.
4. ID do canal YouTube (UC…) → variável `YOUTUBE_CHANNEL_ID` na Vercel.
5. Revisão jurídica de /privacidade e /correcoes.

## Cuidados conhecidos
- Capa, matéria (com relacionadas) e busca conferidas em navegador em 22/12. Paginação de /noticias não testada de verdade (só 4 publicadas).
- Dependabot abriu PRs (#1 a #8). Não mesclados: revisar um a um; TypeScript 7 e @types/node 26 são saltos grandes.
- Push na `main` publica sozinho no teste (Vercel ligada ao Git); PRs geram pré-visualizações protegidas.
- Neon gratuito: o computação suspende após ~5 min ociosa (primeira requisição mais lenta); snapshots agendados indisponíveis.
- Login do responsável: digitalrex2@gmail.com (cadastro só por convite; `perfis`).
