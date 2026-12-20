import { enviarPauta } from "./actions";

export const metadata = { title: "Participe | Bahia Web TV" };

export default async function Participe({ searchParams }: { searchParams: Promise<{ ok?: string; erro?: string }> }) {
  const q = await searchParams;
  return (
    <>
      <h1>Participe</h1>
      <p>Viu algo que merece virar notícia? Conte para a gente. Nossa equipe lê cada mensagem; nada é publicado sem apuração e aprovação.</p>
      {q.ok && <p role="status"><strong>Recebido! Obrigado por participar.</strong></p>}
      {q.erro === "1" && <p role="alert">Confira o texto (mínimo 20 caracteres) e marque a concordância.</p>}
      {q.erro === "2" && <p role="alert">Muitos envios agora. Tente novamente mais tarde.</p>}
      <form action={enviarPauta} style={{ display: "grid", gap: 8 }}>
        <textarea name="pauta" rows={6} maxLength={4000} required placeholder="O que aconteceu, onde e quando?" />
        <input name="contato" maxLength={200} placeholder="Seu contato (opcional): WhatsApp ou e-mail" />
        <input name="site" tabIndex={-1} autoComplete="off" aria-hidden style={{ position: "absolute", left: -9999 }} />
        <label>
          <input type="checkbox" name="consentimento" required /> Concordo que a Bahia Web TV use as informações enviadas para apuração
          e, se eu informar contato, fale comigo, conforme a <a href="/privacidade">política de privacidade</a>.
        </label>
        <button>Enviar</button>
      </form>
    </>
  );
}
