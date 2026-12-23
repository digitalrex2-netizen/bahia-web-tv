"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { pool } from "@/lib/db";
import { envioSchema } from "@/lib/validacao";
import { horaUtc, impressaoAnonima, ipDaRequisicao } from "@/lib/leituras-servidor";

const POR_PESSOA_HORA = 3;
const TOTAL_HORA = 60;

export async function enviarPauta(f: FormData) {
  if (String(f.get("site") ?? "") !== "") redirect("/participe?ok=1"); // isca anti-robô
  const p = envioSchema.safeParse({
    pauta: f.get("pauta"),
    contato: String(f.get("contato") ?? "") || undefined,
    consentimento: f.get("consentimento") === "on",
  });
  if (!p.success) redirect("/participe?erro=1");
  // Limite por pessoa (impressão HMAC do IP na hora, sem gravar o IP) e um teto geral.
  const segredo = process.env.BETTER_AUTH_SECRET ?? "";
  const h = await headers();
  const origem = segredo ? impressaoAnonima(segredo, "envio", [horaUtc(new Date()), ipDaRequisicao(h)]) : null;
  const lim = await pool().query<{ total: number; meus: number }>(
    `select count(*)::int as total, count(*) filter (where origem = $1)::int as meus
       from envios_publico where criado_em > now() - interval '1 hour'`,
    [origem],
  );
  const l = lim.rows[0]!;
  if (l.meus >= POR_PESSOA_HORA || l.total >= TOTAL_HORA) redirect("/participe?erro=2");
  await pool().query(
    "insert into envios_publico (pauta, contato, consentimento, origem) values ($1,$2,true,$3)",
    [p.data.pauta, p.data.contato ?? null, origem],
  );
  redirect("/participe?ok=1");
}
