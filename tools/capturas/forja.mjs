// Banco de pruebas visual de la Forja: ejecuta el _prepareContext real con un Foundry mínimo
// y captura varias secciones (docs/capturas/forja-*.png).
import Handlebars from "handlebars";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const SYS = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "..");
const OUT = path.join(SYS, "tools", "capturas", "html");
fs.mkdirSync(OUT, { recursive: true });
const clon = o => o === undefined ? o : structuredClone(o);
const getProperty = (o, p) => p.split(".").reduce((a, k) => a?.[k], o);
const setProperty = (o, p, v) => { const k = p.split("."); const u = k.pop(); let t = o; for (const x of k) t = (t[x] ??= {}); t[u] = v; return true; };
function mergeObject(a, b, { inplace = true } = {}) {
  const t = inplace ? a : clon(a);
  for (const [k, v] of Object.entries(b ?? {})) t[k] = v && typeof v === "object" && !Array.isArray(v) && t[k] && typeof t[k] === "object" && !Array.isArray(t[k]) ? mergeObject(t[k], v, { inplace: false }) : clon(v);
  return t;
}
const variante = JSON.parse(fs.readFileSync(path.join(SYS, "ambientaciones", "oeste.json"), "utf8"));
Object.assign(variante, { id: "frontera", nombre: "Frontera Salvaje", corto: "Frontera", base: "oeste", genero: "Weird west", version: "1.2.0", modificada: Date.parse("2026-12-20T18:30:00"),
  descripcion: "El Oeste de siempre, pero con algo que acecha más allá de la última estación: maldiciones, predicadores y pólvora bendita.", terminos: { ...variante.terminos, dj: "Narrador" },
  colores: { papel: "#efe1c6", acento: "#8f2d1c", acento2: "#3d5a6c" }, fuentes: { titulo: "Rye" }, aspecto: { radio: 2, textura: "pergamino", marco: "doble", ornamento: "✠", titulos: "centro" } });
const saurio = JSON.parse(fs.readFileSync(path.join(SYS, "ambientaciones-forja", "viejo-saurio", "viejo-saurio.json"), "utf8")).ambientacion;
const ajustes = { ambientacion: "revisada", ambientacionesPersonalizadas: { frontera: variante, saurio } };
globalThis.Handlebars = Handlebars;
globalThis.CONFIG = {};
globalThis.foundry = {
  utils: { escapeHTML: s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])), getProperty, setProperty, deepClone: clon, mergeObject },
  applications: { api: { ApplicationV2: class {}, HandlebarsApplicationMixin: B => class extends B {}, DialogV2: {} } }
};
globalThis.game = { settings: { get: (s, k) => ajustes[k] }, packs: [], system: { version: "1.0.7" }, user: { name: "DJ" } };
{ const ES = JSON.parse(fs.readFileSync(new URL("../../lang/es.json", import.meta.url), "utf8")); const buscaEs = k => k.split(".").reduce((a, x) => a?.[x], ES);
  globalThis.game.i18n = { lang: "es", translations: ES, has: k => typeof buscaEs(k) === "string", localize: k => (typeof buscaEs(k) === "string" ? buscaEs(k) : k), format: (k, d = {}) => globalThis.game.i18n.localize(k).replace(/\{(\w+)\}/g, (m, n) => (n in d ? d[n] : m)) };
  if (globalThis.Handlebars) globalThis.Handlebars.registerHelper("localize", (k, o) => (o?.hash && Object.keys(o.hash).length ? globalThis.game.i18n.format(k, o.hash) : globalThis.game.i18n.localize(k))); }
const H = await import(pathToFileURL(path.join(SYS, "module", "helpers.mjs")));
H.registrarHelpersHandlebars();
const { ForjaAmbientaciones } = await import(pathToFileURL(path.join(SYS, "module", "apps", "forja.mjs")));
for (const f of fs.readdirSync(path.join(SYS, "templates", "actor", "cabeceras"))) Handlebars.registerPartial(`ve-cab-${f.replace(".hbs", "")}`, fs.readFileSync(path.join(SYS, "templates", "actor", "cabeceras", f), "utf8"));
const tpl = Handlebars.compile(fs.readFileSync(path.join(SYS, "templates", "apps", "forja.hbs"), "utf8"));
const css = JSON.parse(fs.readFileSync(path.join(SYS, "system.json"), "utf8")).styles.map(s => `<link rel="stylesheet" href="file://${SYS}/${s}">`).join("\n");
const FA = ["/opt/npm-tools/node_modules/@fortawesome/fontawesome-free/css/all.min.css"].find(p => fs.existsSync(p));
const capturas = [];
for (const [sel, seccion, nombre, vista, bajar] of [["frontera", "aspecto", "forja", "hoja"], ["saurio", "aspecto", "forja-diseno", "hoja", "Diseño"], ["saurio", "diario", "forja-diario", "hoja"], ["frontera", "cambios", "forja-cambios", "selector"], ["frontera", "recursos", "forja-recursos", "chat"], ["revisada", "reglas", "forja-integrada", "hoja"], ["saurio", "compendios", "forja-criaturas", "hoja"], ["frontera", "firma", "forja-firma", "hoja"], ["frontera", "reglas", "forja-reglas", "hoja"], ["frontera", "identidad", "forja-plegada", "hoja"]]) {
  const f = new ForjaAmbientaciones();
  f.seleccion = sel; f.seccion = seccion; f.vista = vista; f.listaPlegada = nombre === "forja-plegada";
  if (sel === "frontera" && seccion === "aspecto") f.sucio = true;
  if (seccion === "compendios") { f.calcNivel = 6; f.calcPapel = "elite"; }
  const ctx = await f._prepareContext();
  let html = tpl(ctx);
  // La vista previa la pinta el mismo código que en Foundry (forja-vista.mjs), ya en el navegador
  const d = ctx.d;
  html = html.replaceAll("systems/vieja-escuela-ve/", `file://${SYS}/`);
  html = html.replaceAll("icons/svg/mystery-man.svg", `file://${SYS}/icons/saurio/caveman.svg`);  // el retrato de muestra de Foundry no existe fuera de él
  const pagina = `<!doctype html><html><head><meta charset="utf-8">${FA ? `<link rel="stylesheet" href="file://${FA}">` : ""}${css}
  <style>body{margin:0;padding:20px;background:#26262a;width:1180px} .application{position:relative;display:flex;flex-direction:column;box-shadow:0 0 20px #000;border-radius:6px;overflow:hidden;width:1180px;height:780px}
  .window-header{background:#111;color:#ddd;padding:4px 10px;font-size:13px;height:30px;display:flex;align-items:center} .window-content{flex:1;min-height:0}</style></head>
  <body><div id="ve-forja" class="application vieja-escuela ve-forja"><header class="window-header">Forja de ambientaciones</header><form class="window-content">${html}</form></div>
  <script type="module">import { pintarVistaPrevia } from "file://${SYS}/module/apps/forja-vista.mjs"; pintarVistaPrevia(document, ${JSON.stringify(d)}, { emblema: ${JSON.stringify(String(ctx.emblema).replaceAll("systems/vieja-escuela-ve/", `file://${SYS}/`))} });</script></body></html>`;
  const archivo = path.join(OUT, `${nombre}.html`);
  fs.writeFileSync(archivo, pagina);
  capturas.push([archivo, nombre, bajar]);
}
const exe = [process.env.CHROME, "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean).find(p => fs.existsSync(p));
const nav = await chromium.launch({ executablePath: exe, args: ["--allow-file-access-from-files", "--no-sandbox"] });
const pag = await nav.newPage({ viewport: { width: 1220, height: 820 } });
for (const [archivo, nombre] of capturas) {
  await pag.goto(pathToFileURL(archivo).href); await pag.waitForTimeout(500);
  // Desplaza el formulario hasta un apartado (h4) para enseñarlo
  const bajar = capturas.find(c => c[0] === archivo)?.[2];
  if (bajar) await pag.evaluate((t) => { const h = [...document.querySelectorAll(".ve-forja-campos h4")].find(x => x.textContent.trim().startsWith(t)); h?.scrollIntoView({ block: "start" }); }, bajar);
  const destino = ["forja", "forja-diseno", "forja-diario", "forja-criaturas", "forja-firma", "forja-reglas", "forja-plegada", "forja-cambios", "forja-recursos"].includes(nombre) ? path.join(SYS, "docs", "capturas", `${nombre}.png`) : path.join(OUT, `${nombre}.png`);
  await pag.screenshot({ path: destino }); console.log("captura:", path.relative(SYS, destino));
}
await nav.close();
