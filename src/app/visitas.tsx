"use client";
import { useEffect, useState } from "react";

export function Visitas() {
  const [total, setTotal] = useState<number | null>(null);
  useEffect(() => {
    fetch("/api/visit", { method: "POST" })
      .then((r) => r.json())
      .then((d: { total?: number }) => typeof d.total === "number" && setTotal(d.total))
      .catch(() => {});
  }, []);
  return (
    <p className="visitas" style={{ color: "#dfe7fb" }}>
      {total === null ? "" : `Visitas: ${total.toLocaleString("pt-BR")}`}
    </p>
  );
}
