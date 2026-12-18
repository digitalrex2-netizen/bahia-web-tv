"use client";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";

export default function Login() {
  const etapa2 =
    typeof window !== "undefined" && new URLSearchParams(window.location.search).get("etapa") === "2";
  const [erro, setErro] = useState("");
  const [criando, setCriando] = useState(false);

  async function entrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro("");
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    const senha = String(f.get("senha"));
    const r = criando
      ? await authClient.signUp.email({ email, password: senha, name: String(f.get("nome") || email) })
      : await authClient.signIn.email({ email, password: senha });
    if (r.error) setErro("Não foi possível entrar. Confira os dados ou peça convite.");
    else if (!("twoFactorRedirect" in (r.data ?? {}))) window.location.href = "/painel";
  }

  async function verificar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro("");
    const codigo = String(new FormData(e.currentTarget).get("codigo"));
    const r = await authClient.twoFactor.verifyTotp({ code: codigo });
    if (r.error) setErro("Código inválido.");
    else window.location.href = "/painel";
  }

  if (etapa2) {
    return (
      <form onSubmit={verificar}>
        <h1>Segunda etapa</h1>
        <p>Digite o código de 6 dígitos do aplicativo autenticador.</p>
        <input name="codigo" inputMode="numeric" autoComplete="one-time-code" required />
        <button type="submit">Confirmar</button>
        {erro && <p role="alert">{erro}</p>}
      </form>
    );
  }

  return (
    <form onSubmit={entrar} style={{ display: "grid", gap: 8 }}>
      <h1>{criando ? "Primeiro acesso" : "Entrar"}</h1>
      {criando && <input name="nome" placeholder="Nome" required />}
      <input name="email" type="email" placeholder="E-mail" autoComplete="username" required />
      <input name="senha" type="password" placeholder="Senha (mín. 12 caracteres)" minLength={12} autoComplete={criando ? "new-password" : "current-password"} required />
      <button type="submit">{criando ? "Criar acesso" : "Entrar"}</button>
      <button type="button" onClick={() => setCriando(!criando)}>
        {criando ? "Já tenho acesso" : "Primeiro acesso (com convite)"}
      </button>
      {erro && <p role="alert">{erro}</p>}
    </form>
  );
}
