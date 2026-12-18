import type { ReactNode } from "react";

export const metadata = { title: "Bahia Web TV", robots: { index: false } };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, color: "#0B2A6F" }}>
        <main style={{ maxWidth: 420, margin: "40px auto", padding: 16 }}>{children}</main>
      </body>
    </html>
  );
}
