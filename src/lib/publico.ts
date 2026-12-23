// Leituras do site público com cache do Next (Data Cache da Vercel).
// Evita acordar o Neon a cada visita. O painel limpa a etiqueta TAG_PUBLICO ao salvar,
// publicar, trocar foto ou manchete (updateTag), e o cache se renova sozinho a cada 5 min.
import { unstable_cache } from "next/cache";
import * as M from "./materias";
import { obterCapa as obterCapaBanco } from "./fotos";
import { reviverDatas } from "./datas.ts";
import { obterTag as obterTagBanco, tagsDaMateria as tagsBanco } from "./tags";

export const TAG_PUBLICO = "publico";
const opcoes = { tags: [TAG_PUBLICO], revalidate: 300 };

function emCache<A extends unknown[], R>(nome: string, f: (...a: A) => Promise<R>) {
  const c = unstable_cache(f, ["bwt", nome], opcoes);
  return async (...a: A): Promise<R> => reviverDatas(await c(...a));
}

export const listarPublicadas = emCache("listarPublicadas", M.listarPublicadas);
export const obterPublicada = emCache("obterPublicada", M.obterPublicada);
export const listarPublicadasPaginado = emCache("listarPublicadasPaginado", M.listarPublicadasPaginado);
export const obterSecao = emCache("obterSecao", M.obterSecao);
export const listarPorSecao = emCache("listarPorSecao", M.listarPorSecao);
export const listarSecoes = emCache("listarSecoes", M.listarSecoes);
const secoesC = emCache("secoesDaMateria", (e: number | null, t: number | null) => M.secoesDaMateria({ editoria_id: e, territorio_id: t }));
const relacionadasC = emCache("listarRelacionadas", (id: string, e: number | null, t: number | null) => M.listarRelacionadas({ id, editoria_id: e, territorio_id: t }));
type Ref = { id: string; editoria_id: number | null; territorio_id: number | null };
// Só os campos que importam entram na chave do cache.
export const secoesDaMateria = (m: Omit<Ref, "id">) => secoesC(m.editoria_id, m.territorio_id);
export const listarRelacionadas = (m: Ref) => relacionadasC(m.id, m.editoria_id, m.territorio_id);
export const todasPublicadasParaIndice = emCache("todasPublicadasParaIndice", M.todasPublicadasParaIndice);
export const obterCapa = emCache("obterCapa", obterCapaBanco);
// Mais lidas muda com as visitas: renova a cada 5 min (ou ao mexer no painel).
export const maisLidas = emCache("maisLidas", M.maisLidas);
export const tagsDaMateria = emCache("tagsDaMateria", tagsBanco);
export const obterTag = emCache("obterTag", obterTagBanco);
export const listarPublicadasPorTag = emCache("listarPublicadasPorTag", M.listarPublicadasPorTag);
export { normalizarPagina, POR_PAGINA, buscarPublicadas, type Secao, type Materia } from "./materias";
