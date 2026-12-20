import { EXPEDIENTE, a_informar } from "@/lib/institucional";

export const metadata = { title: "Política de correções | Bahia Web TV" };

export default function Correcoes() {
  return (
    <>
      <h1>Política de correções e direito de resposta</h1>
      <p>Errar é possível; esconder o erro não é. Quando identificamos uma informação incorreta, corrigimos a matéria e indicamos a correção no próprio texto, com data.</p>
      <h2>Como pedir uma correção</h2>
      <p>Envie o endereço da matéria, o trecho que considera errado e, se possível, a fonte que sustenta a correção. Contato: e-mail {a_informar(EXPEDIENTE.email)} ou WhatsApp {a_informar(EXPEDIENTE.whatsapp)}.</p>
      <h2>Direito de resposta</h2>
      <p>Quem for citado em uma matéria pode pedir para apresentar a sua versão. Avaliamos cada pedido com base na lei e, quando cabível, publicamos a resposta com destaque equivalente ao da matéria original.</p>
      <h2>Conteúdo com apoio de IA</h2>
      <p>Matérias preparadas com apoio de inteligência artificial são revisadas e aprovadas por uma pessoa e trazem aviso ao leitor. Erros nelas são tratados da mesma forma que os demais.</p>
    </>
  );
}
