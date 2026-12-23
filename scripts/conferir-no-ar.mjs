// Conferência do site de teste no ar: saúde, páginas principais, proteções e "sem indexação".
// Uso: node scripts/conferir-no-ar.mjs [https://teste.bahiawebtv.com.br]
// Sai com erro se algo falhar (o GitHub avisa por e-mail quando o workflow falha).
const base = (process.argv[2] ?? "https://teste.bahiawebtv.com.br").replace(/\/$/, "");
const falhas = [];
const ok = (cond, msg) => { if (!cond) falhas.push(msg); console.log(`${cond ? "ok  " : "FALHA"} ${msg}`); };

async function buscar(caminho, opcoes = {}) {
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    try {
      return await fetch(base + caminho, { redirect: "manual", signal: AbortSignal.timeout(20000), ...opcoes });
    } catch (e) {
      if (tentativa === 3) throw e;
      await new Promise((r) => setTimeout(r, 3000 * tentativa)); // banco pode estar acordando
    }
  }
}

const saude = await buscar("/api/saude");
const s = await saude.json().catch(() => ({}));
ok(saude.status === 200 && s.ok === true, `saúde: banco ${s.banco ?? "?"}, versão ${s.versao ?? "?"}`);

const capa = await buscar("/");
const html = await capa.text();
ok(capa.status === 200 && html.includes("Bahia Web TV"), "capa abre");
ok(/<meta[^>]+name="robots"[^>]+noindex/i.test(html), "capa tem noindex (teste não indexado)");
ok((capa.headers.get("strict-transport-security") ?? "").includes("max-age="), "HSTS presente");
ok((capa.headers.get("content-security-policy") ?? "").includes("frame-ancestors 'none'"), "CSP presente");
ok(capa.headers.get("x-content-type-options") === "nosniff", "nosniff presente");

const robots = await (await buscar("/robots.txt")).text();
ok(/Disallow:\s*\/\s*$/m.test(robots), "robots.txt bloqueia tudo");

for (const caminho of ["/noticias", "/secoes", "/participe", "/tv", "/busca?q=jacobina"]) {
  const r = await buscar(caminho);
  ok(r.status === 200, `${caminho} abre (${r.status})`);
}
const feed = await buscar("/feed.xml");
ok(feed.status === 200 && (await feed.text()).startsWith("<?xml"), "RSS válido");

const painel = await buscar("/painel");
ok([302, 303, 307, 308].includes(painel.status) && (painel.headers.get("location") ?? "").includes("/login"), "painel sem login leva ao login");
const login = await buscar("/login");
ok((login.headers.get("cache-control") ?? "").includes("no-store"), "login sem cache");

if (falhas.length) {
  console.error(`\n${falhas.length} falha(s):\n- ${falhas.join("\n- ")}`);
  process.exit(1);
}
console.log("\nTudo certo.");
