import { EXPEDIENTE, a_informar } from "@/lib/institucional";

export const metadata = { title: "Expediente | Bahia Web TV" };

export default function Expediente() {
  const e = EXPEDIENTE;
  return (
    <>
      <h1>Expediente</h1>
      <dl>
        <dt><strong>Veículo</strong></dt><dd>{e.nomeFantasia}</dd>
        <dt><strong>Responsável</strong></dt><dd>{a_informar(e.responsavel)}</dd>
        <dt><strong>Registro profissional</strong></dt><dd>{a_informar(e.registroProfissional)}</dd>
        <dt><strong>CNPJ/CPF</strong></dt><dd>{a_informar(e.cnpjOuCpf)}</dd>
        <dt><strong>Endereço</strong></dt><dd>{a_informar(e.endereco)}</dd>
        <dt><strong>Cidade</strong></dt><dd>{e.cidade}</dd>
        <dt><strong>E-mail</strong></dt><dd>{a_informar(e.email)}</dd>
        <dt><strong>WhatsApp</strong></dt><dd>{a_informar(e.whatsapp)}</dd>
      </dl>
    </>
  );
}
