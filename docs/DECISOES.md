# Decisões técnicas

Formato: data · contexto · decisão · motivo.

- 22/12/2026 · O teste (teste.bahiawebtv.com.br) respondia 404 em todas as páginas: o projeto Vercel `bahia-web-tv` estava com framework vazio ("Other"), então o `next build` rodava mas a saída do Next não era servida. · Fixar `"framework": "nextjs"` em `vercel.json`. · Fica versionado no repositório e não depende de configuração manual no painel da Vercel.
