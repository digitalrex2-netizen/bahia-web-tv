"use client";
import { useState, type FormEvent } from "react";
import QRCode from "qrcode";
import { authClient } from "@/lib/auth-client";

export function Ativar2FA() {
  const [qr, setQr] = useState("");
  const [codigosReserva, setCodigosReserva] = useState<string[]>([]);
  const [erro, setErro] = useState("");

  async function iniciar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro("");
    const senha = String(new FormData(e.currentTarget).get("senha"));
    const r = await authClient.twoFactor.enable({ password: senha });
    if (r.error || !r.data) return setErro("Senha incorreta.");
    setQr(await QRCode.toDataURL(r.data.totpURI));
    setCodigosReserva(r.data.backupCodes);
  }

  async function confirmar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const codigo = String(new FormData(e.currentTarget).get("codigo"));
    const r = await authClient.twoFactor.verifyTotp({ code: codigo });
    if (r.error) setErro("Código inválido.");
    else window.location.reload();
  }

  if (!qr) {
    return (
      <form onSubmit={iniciar}>
        <p><strong>Ative a verificação em duas etapas</strong> para poder publicar.</p>
        <input name="senha" type="password" placeholder="Sua senha" required />
        <button type="submit">Ativar</button>
        {erro && <p role="alert">{erro}</p>}
      </form>
    );
  }
  return (
    <form onSubmit={confirmar}>
      <p>Leia o QR no aplicativo autenticador e digite o código.</p>
      <img src={qr} alt="QR code" width={200} height={200} />
      <p>Guarde estes códigos de reserva em lugar seguro:</p>
      <pre>{codigosReserva.join("\n")}</pre>
      <input name="codigo" inputMode="numeric" required />
      <button type="submit">Confirmar</button>
      {erro && <p role="alert">{erro}</p>}
    </form>
  );
}
