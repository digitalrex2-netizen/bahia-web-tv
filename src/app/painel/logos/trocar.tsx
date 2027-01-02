"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { trocarImagemLogo } from "./actions";

// Substituir a arte por outro arquivo (JPG, PNG ou WebP, até 2 MB).
export default function TrocarArquivo({ id }: { id: string }) {
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);
  const router = useRouter();
  return (
    <form
      style={{ marginTop: 6, fontSize: 12 }}
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        const arq = fd.get("logo");
        if (!(arq instanceof File) || arq.size === 0) { setAviso("Escolha a imagem."); return; }
        if (arq.size > 2 * 1024 * 1024) { setAviso("A imagem passou de 2 MB."); return; }
        setEnviando(true);
        setAviso("");
        fd.append("origem", "arquivo");
        const r = await trocarImagemLogo(fd).catch(() => ({ ok: false, msg: "Falhou ao enviar." }));
        setEnviando(false);
        if (r.ok) { setAviso("Imagem trocada."); form.reset(); router.refresh(); } else setAviso(r.msg ?? "Falhou ao enviar.");
      }}
    >
      <input type="hidden" name="id" value={id} />
      <label>Substituir por outro arquivo
        <input type="file" name="logo" accept="image/png,image/jpeg,image/webp" style={{ width: "100%" }} />
      </label>
      <button disabled={enviando}>{enviando ? "Enviando..." : "Substituir imagem"}</button>
      {aviso && <p role="status">{aviso}</p>}
    </form>
  );
}
