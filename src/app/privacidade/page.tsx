import { EXPEDIENTE, a_informar } from "@/lib/institucional";

export const metadata = { title: "Privacidade | Bahia Web TV" };

export default function Privacidade() {
  return (
    <>
      <h1>Política de privacidade</h1>
      <p>Esta política explica quais dados o portal trata, por quê e quais são os seus direitos, conforme a Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018).</p>
      <h2>O que coletamos</h2>
      <ul>
        <li><strong>Leitores:</strong> não pedimos cadastro nem coletamos dados pessoais para ler as notícias. Contamos apenas o <em>número</em> de visitas, sem identificar quem visitou.</li>
        <li><strong>Equipe da redação:</strong> nome, e-mail e dados de acesso (senha protegida e verificação em duas etapas) para entrar no painel, além do registro das ações feitas (auditoria), para segurança e responsabilidade editorial.</li>
        <li><strong>Vídeos:</strong> usamos o player do YouTube em modo de privacidade aprimorado. O YouTube pode tratar dados de quem assiste, conforme a política dele.</li>
      </ul>
      <h2>Cookies</h2>
      <p>Usamos apenas cookies essenciais para manter a equipe conectada ao painel. Não usamos cookies de publicidade neste momento. Se isso mudar, esta página será atualizada e o consentimento será solicitado quando exigido.</p>
      <h2>Envios do público</h2>
      <p>Quando o recurso de envio de pautas, fotos e vídeos estiver disponível, ele pedirá o seu consentimento para o uso do material e para o contato, e você poderá revogá-lo.</p>
      <h2>Seus direitos</h2>
      <p>Você pode pedir confirmação de tratamento, acesso, correção, anonimização ou exclusão dos seus dados, entre outros direitos previstos na LGPD. Contato do responsável: {a_informar(EXPEDIENTE.email)}.</p>
      <h2>Onde ficam os dados</h2>
      <p>Os dados ficam em banco de dados com acesso restrito e protegido por regras de permissão, hospedado no Brasil (região de São Paulo).</p>
    </>
  );
}
