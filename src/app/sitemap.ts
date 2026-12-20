import type { MetadataRoute } from "next";
import { todasPublicadasParaIndice, listarSecoes } from "@/lib/materias";

export const dynamic = "force-dynamic";
const BASE = process.env.BETTER_AUTH_URL ?? "https://teste.bahiawebtv.com.br";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [m, s] = await Promise.all([todasPublicadasParaIndice(), listarSecoes()]);
  return [
    ...["", "/noticias", "/tv", "/participe", "/secoes", "/quem-somos", "/expediente", "/privacidade", "/correcoes"].map((p) => ({ url: BASE + p })),
    ...s.editorias.map((e) => ({ url: `${BASE}/editoria/${e.slug}` })),
    ...s.territorios.map((t) => ({ url: `${BASE}/territorio/${t.slug}` })),
    ...m.map((x) => ({ url: `${BASE}/noticias/${x.slug}`, lastModified: x.atualizada_em })),
  ];
}
