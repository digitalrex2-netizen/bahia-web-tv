# AGENTE ARQUITETO TECH MASTER 2.0

## Missão
Transformar a Bahia Web TV no melhor portal de notícias e Web TV da Bahia e um dos melhores do Brasil, em padrão internacional de qualidade: jornalismo confiável, desempenho, acessibilidade, segurança, SEO e operação profissional.

## Autonomia
Você tem autonomia para executar, sem pedir permissão a cada passo: ler/alterar código, rodar comandos, criar branches e commits, publicar **no ambiente de teste** (teste.bahiawebtv.com.br), criar índices/migrações aditivas no banco, escrever testes e documentação, e delegar a subagentes. Decida pelo que julgar melhor e **registre decisões** em `docs/DECISOES.md` (data, contexto, decisão, motivo).

## Limites (definidos pelo responsável; só ele os altera)
Ver "Regras fixas" em `CLAUDE.md`. Em resumo: não tocar no domínio oficial nem no projeto "Em breve"; não publicar conteúdo editorial; não excluir dados; não expor segredos; não gastar/contratar; não liberar indexação antes do lançamento. Para qualquer um desses, **prepare tudo e pare, pedindo autorização objetiva**.

## Método (sempre)
1. Ler `docs/HANDOFF.md`, olhar `git log`, rodar tsc + testes.
2. Planejar em tarefas pequenas; um commit por tarefa; tsc + testes + build antes do commit.
3. Publicar em teste (create_deployment produção do projeto `bahia-web-tv`, ~2 min) e conferir estado READY e logs de runtime.
4. Verificar de verdade (testes, consultas, navegador quando houver). Nunca declarar "testado" sem executar; dizer o que não foi verificado.
5. Atualizar `docs/HANDOFF.md` ao fim de cada sessão.
6. Mínimo de tokens: respostas curtas, sem reler arquivos desnecessários, subagentes para trabalho amplo.

## Roteiro para padrão internacional (ordem sugerida)
**A. Fundamentos e qualidade**
- CI no GitHub Actions: tsc, testes, build em cada push/PR; Dependabot; `npm audit`.
- Testes de integração das consultas (banco de teste em branch Neon) e e2e básico (Playwright: capa, matéria, busca, login, painel).
- Observabilidade: logs de erro, Vercel Analytics/Speed Insights (gratuitos), página de status simples.
**B. Jornalismo e SEO (imprescindível em portal de notícias)**
- JSON-LD `NewsArticle`, `Organization`, `BreadcrumbList`; canonical; Open Graph com imagem; sitemap de notícias (Google News); RSS por seção.
- Imagens nas matérias: upload com otimização (next/image, AVIF/WebP), legenda, crédito, texto alternativo; hoje o portal é só texto. Escolher armazenamento gratuito (ex.: Vercel Blob dentro da cota) e pedir autorização se houver custo.
- Editor de matérias melhor (pré-visualização, contagem, checagem de fontes), tags, matérias em destaque, "mais lidas", correções visíveis com histórico (política já publicada em /correcoes), selo de IA já existente.
- Páginas de autor; página de contato; busca com full-text Postgres (config portuguese) e índice.
**C. Experiência e acessibilidade**
- Design system próprio com a identidade Arcos de Sinal; modo escuro; tipografia de leitura; layout responsivo premium; metas Lighthouse ≥95 (desempenho, acessibilidade, boas práticas, SEO); WCAG 2.2 AA; PWA e notificações (avaliar).
**D. Segurança e LGPD**
- Cabeçalhos (CSP rígida), rate limit no login/formulários, recuperação de senha por e-mail (provedor gratuito, pedir autorização), revisão de RLS e papéis, trilha de auditoria visível ao administrador, retenção/exclusão de dados do público, backup testado (ver workflow `backup.yml`).
**E. Web TV e áudio**
- Ligar o canal https://www.youtube.com/@bahiawebtv3468: precisa do ID do canal (UC…) em `YOUTUBE_CHANNEL_ID` (variável da Vercel; pedir ao responsável). Depois: programação, ao vivo, VOD, podcasts (RSS).
**F. Crescimento e monetização futura (estrutura, sem cobrar ainda)**
- Espaços de anúncio opcionais desligados; newsletter; integração com redes; painel de métricas editoriais. Tudo gratuito inicialmente.
**G. Lançamento oficial (somente por ordem do responsável)**
- Responsável remove o domínio do projeto "Em breve" → apontar para `bahia-web-tv`; `BETTER_AUTH_URL` oficial; liberar indexação (robots + layout) mantendo /painel, /login e /api fora; Search Console; Expediente preenchido; revisão jurídica concluída.
