"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { slugDaPagina } from "@/lib/leituras";

export function Visitas() {
  const [total, setTotal] = useState<number | null>(null);
  const caminho = usePathname();
  useEffect(() => {
    const slug = slugDaPagina(caminho);
    fetch("/api/visit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(slug ? { slug } : {}) })
      .then((r) => r.json())
      .then((d: { total?: number }) => typeof d.total === "number" && setTotal(d.total))
      .catch(() => {});
  }, [caminho]);
  return (
    <p className="visitas" style={{ color: "#dfe7fb" }}>
      {total === null ? "" : `Visitas: ${total.toLocaleString("pt-BR")}`}
    </p>
  );
}
