"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { trocarImagemLogo } from "./actions";

// Editor simples da arte: zoom, posição, giro e fundo, no formato do quadrado do site (160 x 100).
const L = 800;
const A = 500;
const FUNDOS: Record<string, string | null> = { Branco: "#ffffff", Transparente: null, Preto: "#000000" };

export default function EditorLogo({ id, src }: { id: string; src: string }) {
  const tela = useRef<HTMLCanvasElement>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const [giro, setGiro] = useState(0);
  const [fundo, setFundo] = useState("Branco");
  const [aviso, setAviso] = useState("");
  const [salvando, setSalvando] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const i = new Image();
    i.onload = () => setImg(i);
    i.onerror = () => setAviso("Não consegui abrir a imagem para ajustar.");
    i.src = src;
  }, [src]);

  useEffect(() => {
    const c = tela.current;
    if (!c || !img) return;
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, L, A);
    const cor = FUNDOS[fundo];
    if (cor) { g.fillStyle = cor; g.fillRect(0, 0, L, A); }
    const deitada = giro % 180 !== 0;
    const w = deitada ? img.height : img.width;
    const h = deitada ? img.width : img.height;
    const base = Math.min((L * 0.9) / w, (A * 0.9) / h); // começa encaixada com margem, como no site
    const s = base * zoom;
    g.save();
    g.translate(L / 2 + x * L * 0.5, A / 2 + y * A * 0.5);
    g.rotate((giro * Math.PI) / 180);
    g.drawImage(img, (-img.width * s) / 2, (-img.height * s) / 2, img.width * s, img.height * s);
    g.restore();
  }, [img, zoom, x, y, giro, fundo]);

  function zerar() { setZoom(1); setX(0); setY(0); setGiro(0); setFundo("Branco"); }

  async function salvar() {
    const c = tela.current;
    if (!c) return;
    setSalvando(true);
    setAviso("");
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/png"));
    if (!blob) { setAviso("Não consegui gerar a imagem."); setSalvando(false); return; }
    const fd = new FormData();
    fd.append("id", id);
    fd.append("origem", "ajuste");
    fd.append("logo", new File([blob], "ajuste.png", { type: "image/png" }));
    const r = await trocarImagemLogo(fd).catch(() => ({ ok: false, msg: "Falhou ao salvar." }));
    setSalvando(false);
    if (r.ok) { setAviso("Ajuste salvo."); router.refresh(); } else setAviso(r.msg ?? "Falhou ao salvar.");
  }

  const faixa = { width: "100%" };
  return (
    <div style={{ fontSize: 12 }}>
      <p style={{ margin: "6px 0 4px" }}>Prévia do quadrado no site:</p>
      <canvas ref={tela} width={L} height={A}
        style={{ width: "100%", aspectRatio: "160/100", border: "1px solid #cfdcef", borderRadius: 12,
          background: "repeating-conic-gradient(#eee 0 25%, #fff 0 50%) 0 0/16px 16px" }} />
      <label>Zoom<input type="range" min={0.2} max={3} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} style={faixa} /></label>
      <label>Esquerda / direita<input type="range" min={-1} max={1} step={0.02} value={x} onChange={(e) => setX(Number(e.target.value))} style={faixa} /></label>
      <label>Cima / baixo<input type="range" min={-1} max={1} step={0.02} value={y} onChange={(e) => setY(Number(e.target.value))} style={faixa} /></label>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center", marginTop: 4 }}>
        <button type="button" onClick={() => setGiro((giro + 90) % 360)}>Girar</button>
        <select value={fundo} onChange={(e) => setFundo(e.target.value)} aria-label="Fundo">
          {Object.keys(FUNDOS).map((f) => <option key={f}>{f}</option>)}
        </select>
        <button type="button" onClick={zerar}>Recomeçar</button>
        <button type="button" onClick={salvar} disabled={!img || salvando}>{salvando ? "Salvando..." : "Salvar ajuste"}</button>
      </div>
      {aviso && <p role="status">{aviso}</p>}
    </div>
  );
}
