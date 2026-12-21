# Bahia Web TV

Portal de notícias e Web TV. Fase 1: login com verificação em duas etapas e permissões.

- Next.js + TypeScript estrito, Better Auth, PostgreSQL (Neon).
- `db/` guarda o esquema do banco; `src/lib/papeis.ts` é a matriz de permissões.
- Variáveis: ver `.env.example`. Nunca versionar segredos.
- Testes: `npm test`.

## Backup e restauração

- Neon (plano gratuito) mantém histórico curto para restauração pontual (janela de horas); o agendamento de snapshots não está disponível neste plano.
- `.github/workflows/backup.yml` gera todo dia um dump **criptografado** (AES256) como artefato (30 dias). O repositório é público: nunca remover a criptografia.
- Restaurar: baixar o artefato, `gpg -d backup.dump.gpg > backup.dump`, depois `pg_restore --no-owner -d <URL de um banco NOVO> backup.dump`. Testar a restauração em um banco vazio antes de precisar dela.
