# Bahia Web TV

Portal de notícias e Web TV. Fase 1: login com verificação em duas etapas e permissões.

- Next.js + TypeScript estrito, Better Auth, PostgreSQL (Neon).
- `db/` guarda o esquema do banco; `src/lib/papeis.ts` é a matriz de permissões.
- Variáveis: ver `.env.example`. Nunca versionar segredos.
- Testes: `npm test`.
