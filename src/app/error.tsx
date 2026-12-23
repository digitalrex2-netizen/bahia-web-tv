"use client";

// Tela de erro amigável: não mostra detalhes técnicos ao público, só um código para a equipe.
export default function Erro({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="leitura">
      <h1>Algo deu errado</h1>
      <p>Não conseguimos abrir esta página agora. Tente de novo em instantes.</p>
      <p><button type="button" onClick={reset}>Tentar de novo</button> · <a href="/">Voltar ao início</a></p>
      {error.digest && <p className="meta">Código para a redação: {error.digest}</p>}
    </section>
  );
}
