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
    <p style={{ fontSize: 11, color: "#8a93a8", margin: 0, minHeight: 14 }}>
      {total === null ? "" : `Visitas: ${total.toLocaleString("pt-BR")}`}
    </p>
  );
}
