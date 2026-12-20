"use server";
import { redirect } from "next/navigation";
import { pool } from "@/lib/db";
import { envioSchema } from "@/lib/validacao";

export async function enviarPauta(f: FormData) {
  if (String(f.get("site") ?? "") !== "") redirect("/participe?ok=1"); // isca anti-robô
  const p = envioSchema.safeParse({
    pauta: f.get("pauta"),
    contato: String(f.get("contato") ?? "") || undefined,
    consentimento: f.get("consentimento") === "on",
  });
  if (!p.success) redirect("/participe?erro=1");
  const lim = await pool().query(
    "select count(*)::int as n from envios_publico where criado_em > now() - interval '1 hour'",
  );
  if (lim.rows[0].n >= 30) redirect("/participe?erro=2");
  await pool().query(
    "insert into envios_publico (pauta, contato, consentimento) values ($1,$2,true)",
    [p.data.pauta, p.data.contato ?? null],
  );
  redirect("/participe?ok=1");
}
