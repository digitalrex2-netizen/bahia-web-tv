"use client";
import { useState, useTransition } from "react";

const MAX_LADO = 1600;
const MAX_BYTES = 4 * 1024 * 1024;

// Reduz no navegador para até 1600 px em WebP (fica leve e cabe no limite da Vercel).
async function reduzir(arquivo: File): Promise<{ arquivo: File; largura: number; altura: number }> {
  const bmp = await createImageBitmap(arquivo);
  const original = { largura: bmp.width, altura: bmp.height };
  const escala = Math.min(1, MAX_LADO / Math.max(bmp.width, bmp.height));
  const largura = Math.round(bmp.width * escala);
  const altura = Math.round(bmp.height * escala);
  const canvas = document.createElement("canvas");
  canvas.width = largura;
  canvas.height = altura;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, largura, altura);
  bmp.close();
  const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/webp", 0.82));
  if (!blob || blob.type !== "image/webp") return { arquivo, ...original };
  return { arquivo: new File([blob], "foto.webp", { type: "image/webp" }), largura, altura };
}

export function FotoCapa(props: {
  enviar: (f: FormData) => Promise<void>;
  remover: () => Promise<void>;
  atual: { url: string; legenda: string | null; credito: string | null; texto_alternativo: string | null } | null;
}) {
  const [erro, setErro] = useState<string | null>(null);
  const [previa, setPrevia] = useState<string | null>(null);
  const [enviando, iniciar] = useTransition();
  const campo = { display: "grid", gap: 4 } as const;

  async function aoEnviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    const fd = new FormData(e.currentTarget);
    const original = fd.get("foto");
    if (!(original instanceof File) || original.size === 0) return setErro("Escolha uma foto.");
    try {
      const r = await reduzir(original);
      if (r.arquivo.size > MAX_BYTES) return setErro("Foto acima de 4 MB mesmo depois de reduzida.");
      fd.set("foto", r.arquivo);
      fd.set("largura", String(r.largura));
      fd.set("altura", String(r.altura));
    } catch {
      return setErro("Não consegui ler esta foto. Use JPG, PNG ou WebP.");
    }
    iniciar(() => props.enviar(fd));
  }

  return (
    <section style={{ marginTop: 24, padding: 16, border: "1px solid var(--borda)", borderRadius: 12 }}>
      <h2 style={{ marginTop: 0 }}>Foto de capa</h2>
      {props.atual && (
        <figure style={{ margin: "0 0 12px" }}>
          <img src={props.atual.url} alt={props.atual.texto_alternativo ?? ""} style={{ maxWidth: 320, borderRadius: 8 }} />
          <figcaption className="meta">{props.atual.legenda} {props.atual.credito ? `Foto: ${props.atual.credito}` : ""}</figcaption>
          <form action={props.remover}><button type="submit">Tirar foto de capa</button></form>
        </figure>
      )}
      <form onSubmit={aoEnviar} style={{ display: "grid", gap: 12 }}>
        <label style={campo}>{props.atual ? "Trocar a foto" : "Foto"} (JPG, PNG ou WebP)
          <input type="file" name="foto" accept="image/jpeg,image/png,image/webp" required
            onChange={(e) => { const a = e.target.files?.[0]; setPrevia(a ? URL.createObjectURL(a) : null); }} />
        </label>
        {previa && <img src={previa} alt="Prévia da foto escolhida" style={{ maxWidth: 320, borderRadius: 8 }} />}
        <label style={campo}>Legenda
          <input name="legenda" maxLength={300} defaultValue={props.atual?.legenda ?? ""} />
        </label>
        <label style={campo}>Crédito (quem fez a foto)
          <input name="credito" required minLength={2} maxLength={120} defaultValue={props.atual?.credito ?? ""} />
        </label>
        <label style={campo}>Texto alternativo (descreva a foto para quem não enxerga)
          <input name="texto_alternativo" required minLength={5} maxLength={200} defaultValue={props.atual?.texto_alternativo ?? ""} />
        </label>
        <label><input type="checkbox" name="autorizacao" required /> A Bahia Web TV tem autorização para usar esta foto</label>
        {erro && <p role="alert">{erro}</p>}
        <button type="submit" disabled={enviando}>{enviando ? "Enviando…" : "Salvar foto"}</button>
      </form>
    </section>
  );
}
