// O cache do Next guarda os dados como JSON: datas voltam como texto. Isto as restaura.
const CAMPOS_DATA = new Set(["publicada_em", "atualizada_em", "criada_em"]);

export function reviverDatas<T>(v: T): T {
  if (Array.isArray(v)) return v.map((x) => reviverDatas(x)) as T;
  if (v && typeof v === "object" && !(v instanceof Date)) {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) {
      o[k] = CAMPOS_DATA.has(k) && typeof x === "string" ? new Date(x) : reviverDatas(x);
    }
    return o as T;
  }
  return v;
}
