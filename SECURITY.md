# Segurança — Bahia Web TV

## Como avisar de uma falha
Não abra *issue* pública. Use o aviso privado de segurança do GitHub (aba **Security** › **Report a vulnerability**) ou o formulário em `/participe` dizendo que é sobre segurança. Respondemos o quanto antes; pedimos que não divulgue antes da correção.

## O que já existe (resumo)
- Login só por convite, senha de 12+ caracteres, verificação em duas etapas obrigatória para publicar e administrar; limite de tentativas guardado no banco; sessão de 2 dias.
- Papéis com permissões fixas (`src/lib/papeis.ts`) e fluxo editorial (`src/lib/fluxo.ts`): nada é publicado sem aprovação humana e fonte.
- Trava de edição (ninguém sobrescreve o trabalho de outra pessoa) e histórico de versões.
- Auditoria somente inclusão (gatilho no banco) com entradas no painel.
- RLS em todas as tabelas; papel `contador` com acesso só a `visitas` e `leituras_vistas`.
- Cabeçalhos: CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, COOP; painel e login sem cache e sem indexação.
- Contadores e limites anônimos (impressão HMAC, sem gravar IP).
- Testes no CI barram segredos em arquivos versionados e migrações que apagam dados; Actions fixadas por SHA; Dependabot semanal.
- Conferência automática do site no ar após cada publicação e a cada 6 h.

## Regras para quem contribui
Nenhum segredo no código, em commits ou no navegador. Variáveis ficam só na Vercel/GitHub Secrets. Migrações em `db/` são numeradas, aditivas e aplicadas com `npm run migrar`.
