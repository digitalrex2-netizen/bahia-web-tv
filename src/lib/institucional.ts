// Dados do expediente. Preencher antes do lançamento oficial (null = "a informar").
export const EXPEDIENTE = {
  nomeFantasia: "Bahia Web TV",
  responsavel: null as string | null, // nome do jornalista responsável
  registroProfissional: null as string | null, // MTb/DRT, se houver
  cnpjOuCpf: null as string | null,
  endereco: null as string | null,
  email: null as string | null,
  whatsapp: null as string | null,
  cidade: "Jacobina, Bahia",
};

export const a_informar = (v: string | null) => v ?? "a informar";
