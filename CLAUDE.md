# Bahia Web TV — contexto para o Claude Code

Portal de notícias + Web TV da Bahia (foco: Jacobina e Chapada Diamantina, alcance Bahia e Brasil). Responsável: João Paulo Barbosa (digitalrex2@gmail.com). Idioma: português do Brasil, sempre. Criação: óiaapp.com.br, Jacobina-BA-2026.

**Leia primeiro:** `docs/AGENTE-ARQUITETO-TECH-MASTER-2.0.md` (papel, autonomia, limites, roteiro) e `docs/HANDOFF.md` (estado atual, ids, pendências).

## Comandos
- `npm run dev` · `npx tsc --noEmit` · `npm test` (node --test) · `DATABASE_URL=x BETTER_AUTH_SECRET=x npx next build`
- Antes de todo commit: tsc + testes + build. Nunca declarar teste aprovado sem executá-lo.

## Stack
Next.js 16 (App Router, server actions) · TypeScript estrito · React 19 · Better Auth (e-mail+senha ≥12, 2FA TOTP, cadastro só por convite via tabela `perfis`) · Neon Postgres via `pg` (usuário dono; permissões aplicadas no servidor em `src/lib/papeis.ts` e `fluxo.ts`; RLS ligado em todas as tabelas) · Vercel.

## Regras fixas (definidas pelo responsável)
- Domínio oficial **bahiawebtv.com.br fica com a página "Em breve" (projeto Vercel `bahia-web-tv-embreve`) até o responsável ordenar o lançamento.** Todo trabalho acontece em **teste.bahiawebtv.com.br** (projeto Vercel `bahia-web-tv`).
- Portal de teste não é indexado (`robots.ts` bloqueia tudo; `noindex` no layout). Só liberar no lançamento.
- A IA só cria **rascunhos**; nada editorial é publicado sem aprovação humana (publicar = administrador/editor, com 2FA e ≥1 fonte).
- Nunca segredos no código/frontend/commits; credenciais só em variáveis de ambiente da Vercel/GitHub. Não expor credenciais administrativas.
- Não excluir dados existentes, não desabilitar proteções para "resolver" erro, não trocar a stack ou a identidade (logo Arcos de Sinal) sem justificativa técnica e autorização.
- Sem gastos nem contratação de serviços sem autorização.
- Repositório é **público**: nada sensível nele; backups só criptografados.
- Commits terminam com as linhas de atribuição pedidas pelo ambiente.

## Conectores: o que pode e o que não pode usar
- **Podem ser usados livremente (dentro das regras acima):** Vercel (projeto `bahia-web-tv`), Neon (projeto `broad-truth-99432652`), GitHub, Claude Docs (Documento Mestre).
- **Proibidos sem autorização escrita do responsável na conversa:**
  - **Hostinger** (pode controlar o DNS do domínio oficial; só no lançamento e quando ele mandar).
  - **ElevenLabs** (gera custo).
  - **Supabase** (não é mais usado; o banco é o Neon. Não ler, não criar, não alterar nada lá).
  - **Google Drive** (só se o responsável pedir um arquivo específico).
- Na Vercel, nunca alterar o projeto `bahia-web-tv-embreve` nem remover/adicionar domínios sem autorização.
