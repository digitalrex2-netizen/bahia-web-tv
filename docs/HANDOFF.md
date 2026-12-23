# Handoff — estado em 23/12/2026

## Onde está tudo
- Código: github.com/digitalrex2-netizen/bahia-web-tv (branch `main`, público). Produção de teste: https://teste.bahiawebtv.com.br
- Vercel: team `team_e1FqM5gINAQoUIoe30dZ5yxK`; projeto do portal `bahia-web-tv` (`prj_aU2IM6tSrM0L5XTy7PooJMidNiuD`); projeto "Em breve" `bahia-web-tv-embreve` (`prj_PiBK8scEO2Qsq1UuCo9SLXMq9zxz`, domínio oficial — não tocar).
- Deploy: `create_deployment` com gitSource {type:github, org:digitalrex2-netizen, repo:bahia-web-tv, ref:main}, target production (aprox. 2 min).
- Banco: Neon, projeto `broad-truth-99432652`, branch `br-steep-pine-b6ng6vmd`, db `neondb` (São Paulo, PG 18). Papéis: dono (usado pelo app) e `contador` (só tabela `visitas`).
- Variáveis na Vercel (valores NÃO estão no repo): `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (= https://teste.bahiawebtv.com.br), `COUNTER_DATABASE_URL`, `YOUTUBE_CHANNEL_ID`, `BLOB_READ_WRITE_TOKEN` (fotos).
- Ferramentas úteis (conectores MCP): Vercel, Neon, GitHub. Docs de apoio: Documento Mestre em https://claude.ai/artifact/DnyvC2abUo6RwrtAwKgRB3.

## Já implementado
Painel (login + 2FA, matérias com fluxo e auditoria, equipe/convites, envios do público), site público (capa, notícias com paginação, seções por editoria/território, busca, relacionadas, 404, Participe, Web TV preparada), institucionais (minutas), RSS, sitemap, robots bloqueado, contador de visitas, backup criptografado via Actions (**inativo até cadastrar segredos `BACKUP_DATABASE_URL` e `BACKUP_PASSPHRASE`**). 25 testes passando.

22/12: teste estava fora do ar (404 em tudo: projeto Vercel com framework vazio) → corrigido com `vercel.json` (`framework: nextjs`). SEO de notícia (JSON-LD NewsArticle/BreadcrumbList/Organization, canonical, Open Graph) em `src/lib/seo.ts`. CI (`.github/workflows/ci.yml`: tsc, testes, build) e Dependabot ligados. Decisões em `docs/DECISOES.md`.

22/12 (2ª rodada): visual novo (`src/app/globals.css`, modo escuro, capa com manchete e cartões), CSP e limite de tentativas do login no banco (tabela `rateLimit`, `db/003_rate_limit.sql`, já aplicada), `/sitemap-noticias.xml`, RSS por seção e busca em português sem acento com índice (`db/004_busca_portugues.sql`, aplicada). 28 testes. Conferido no navegador (computador e celular); sem erros de execução após publicar. Limite de tentativas não testado com login real.

22/12 (3ª rodada): foto de capa nas matérias com Vercel Blob (store `bahia-web-tv-fotos`, `store_9mySpFOBOupwIN3d`, gru1, público; autorizado pelo responsável). Envio pelo painel da matéria; `db/005_fotos.sql` aplicada. 31 testes. Envio real testado pelo responsável em 22/12 (foto na matéria da fábrica de cimento): aparece na matéria e no cartão da capa.

23/12: cache do site público (`src/lib/publico.ts`, etiqueta `publico`, 5 min; painel renova com `updateTag`), "Mais lidas" na capa (leituras em `visitas`, chave `m:<slug>`) e manchete fixada pelo editor (`materias.destaque`, `db/006_destaque.sql`, aplicada). 35 testes.

23/12 (2ª): editor do painel com contagem, checagem editorial e pré-visualização (`src/lib/texto.ts`); tags (`db/007_tags.sql`, aplicada; `/tag/<slug>`); tempo de leitura na matéria; botão "Assistir no YouTube" na Web TV. 39 testes. Tags não testadas com login real.
- Web TV: o YouTube mostra "a reprodução em outros sites foi desativada pelo proprietário" nos vídeos do canal. **Responsável precisa permitir incorporação** no YouTube Studio (padrão de envio e em cada vídeo). Ao vivo só aparece quando houver transmissão.

23/12 (3ª): segurança e estrutura (ver DECISOES). Migração `db/008_seguranca_estrutura.sql` aplicada no Neon; daqui em diante use `DATABASE_URL=... npm run migrar` (ou `migrar:ver`). Auditoria em `/painel/auditoria`. Saúde em `/api/saude`. 43 testes. Trava de edição e página de auditoria não testadas com login real.

23/12 (4ª): limite de envios por pessoa no Participe (`db/009`, aplicada), sessão de 2 dias com cookies `bwt` (todos entram de novo uma vez), Actions fixadas por SHA, workflow `conferir-no-ar` (`scripts/conferir-no-ar.mjs`). 44 testes.

23/12 (5ª): erros do painel assinados, entradas na auditoria, histórico de versões na matéria, teste anti-segredos, SECURITY.md e security.txt. 47 testes.

## Próximo passo técnico sugerido
Roteiro A: e2e com Playwright na CI. Roteiro B: mais lidas, páginas de autor. Roteiro C: Lighthouse ≥95.

## Pendências do responsável (peça-as com objetividade; não bloqueie o resto)
1. Arquivar a matéria de teste do Ancelotti e decidir rascunhos no painel.
2. Cadastrar os 2 segredos do backup no GitHub e rodar "backup-banco" uma vez.
3. Dados do Expediente (responsável, registro, CNPJ/CPF, endereço, e-mail, WhatsApp) → `src/lib/institucional.ts`.
4. ~~ID do canal YouTube~~ feito em 22/12 (`YOUTUBE_CHANNEL_ID` na Vercel).
5. Revisão jurídica de /privacidade e /correcoes.

## Cuidados conhecidos
- Capa, matéria (com relacionadas) e busca conferidas em navegador em 22/12. Paginação de /noticias não testada de verdade (só 4 publicadas).
- Dependabot: 6 atualizações aplicadas. Abertos de propósito: #5 (@types/node 26; CI roda Node 22) e #6 (TypeScript 7, salto grande).
- Outra sessão (Claude Code do responsável) também faz commits na `main`: sempre `git pull --rebase` antes de publicar.
- Push na `main` publica sozinho no teste (Vercel ligada ao Git); PRs geram pré-visualizações protegidas.
- Neon gratuito: o computação suspende após ~5 min ociosa (primeira requisição mais lenta); snapshots agendados indisponíveis.
- Login do responsável: digitalrex2@gmail.com (cadastro só por convite; `perfis`).
