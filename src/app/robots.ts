import type { MetadataRoute } from "next";

// Até o lançamento oficial o portal de teste não deve ser indexado.
// No lançamento: trocar por allow "/" e disallow "/painel", "/login", "/api".
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
