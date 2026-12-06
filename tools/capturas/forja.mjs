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
Object.assign(variante, { id: "frontera", nombre: "Frontera Salvaje", corto: "Frontera", base: "oeste", genero: "Weird west", version: "1.2.0",
  colores: { papel: "#efe1c6", acento: "#8f2d1c", acento2: "#3d5a6c" }, fuentes: { titulo: "Rye" }, aspecto: { radio: 2 } });
const ajustes = { ambientacion: "revisada", ambientacionesPersonalizadas: { frontera: variante } };
globalThis.Handlebars = Handlebars;
globalThis.CONFIG = {};
globalThis.foundry = {
  utils: { escapeHTML: s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])), getProperty, setProperty, deepClone: clon, mergeObject },
  applications: { api: { ApplicationV2: class {}, HandlebarsApplicationMixin: B => class extends B {}, DialogV2: {} } }
};
globalThis.game = { settings: { get: (s, k) => ajustes[k] }, packs: [], system: { version: "1.0.7" }, user: { name: "DJ" } };
const H = await import(pathToFileURL(path.join(SYS, "module", "helpers.mjs")));
H.registrarHelpersHandlebars();
const { variablesAspecto } = { variablesAspecto: (await import(pathToFileURL(path.join(SYS, "module", "apps", "selector.mjs")))) && null } ;
const { ForjaAmbientaciones } = await import(pathToFileURL(path.join(SYS, "module", "apps", "forja.mjs")));
const tpl = Handlebars.compile(fs.readFileSync(path.join(SYS, "templates", "apps", "forja.hbs"), "utf8"));
const css = JSON.parse(fs.readFileSync(path.join(SYS, "system.json"), "utf8")).styles.map(s => `<link rel="stylesheet" href="file://${SYS}/${s}">`).join("\n");
const FA = ["/opt/npm-tools/node_modules/@fortawesome/fontawesome-free/css/all.min.css"].find(p => fs.existsSync(p));
// Variables de aspecto (misma lógica que ve.mjs, que no se puede importar sin Foundry)
const vars = (a) => {
  const c = a.colores ?? {}, f = a.fuentes ?? {}, v = [];
  const m = { papel: "--ve-papel", tinta: "--ve-tinta", tintaSuave: "--ve-tinta-suave", acento: "--ve-acento", acento2: "--ve-acento-2", linea: "--ve-linea" };
  for (const [k, n] of Object.entries(m)) if (c[k]) v.push(`${n}:${c[k]}`);
  if (f.titulo) v.push(`--ve-fuente-titulo:'${f.titulo}'`);
  if (a.aspecto?.radio !== undefined) v.push(`--ve-radio:${a.aspecto.radio}px`);
  return v.join(";");
};
const capturas = [];
for (const [sel, seccion, nombre] of [["frontera", "aspecto", "forja"], ["frontera", "atributos", "forja-atributos"], ["frontera", "recursos", "forja-recursos"], ["revisada", "reglas", "forja-integrada"]]) {
  const f = new ForjaAmbientaciones();
  f.seleccion = sel; f.seccion = seccion;
  if (sel === "frontera" && seccion === "aspecto") f.sucio = true;
  const ctx = await f._prepareContext();
  let html = tpl(ctx);
  // La vista previa la pinta _pintarVista en Foundry: aquí se rellena a mano
  const d = ctx.d, t = (k, x) => d.terminos?.[k] || x;
  html = html.replace(`class="ve-forja-vista ve-tema-${d.tema}"`, `class="ve-forja-vista ve-tema-${d.tema}" style="${vars(d)}"`)
    .replace('<small data-vista="pj"></small>', `<small>${t("pj", "Personaje")} de ${t("nivel", "nivel")} 3</small>`)
    .replace('<strong data-vista="nombre"></strong>', `<strong>${d.corto}</strong>`).replace('<em data-vista="genero"></em>', `<em>${d.genero}</em>`)
    .replace('<p class="ve-sub" data-vista="dif"></p>', `<p class="ve-sub">contra ${d.dificultad?.base}</p>`)
    .replace('<span data-vista="asalto"></span>', `${t("asalto", "asalto")} 2`).replace('<span data-vista="critico"></span>', `Crítico con ${d.reglas?.critico ?? 20}`)
    .replace('<span data-vista="moneda"></span>', `120 ${t("moneda", "mo")}`)
    .replace('<div class="ve-forja-vista-recursos" data-vista="recursos"></div>', `<div class="ve-forja-vista-recursos">${(d.recursos ?? []).map(r => `<span class="ve-etiqueta">${r.abbr || r.label}</span>`).join("")}</div>`)
    .replace('<span class="ve-forja-vista-emblema"></span>', `<span class="ve-forja-vista-emblema" style="--ve-svg:url('${ctx.emblema}')"></span>`)
    .replaceAll("systems/vieja-escuela/", `file://${SYS}/`);
  const pagina = `<!doctype html><html><head><meta charset="utf-8">${FA ? `<link rel="stylesheet" href="file://${FA}">` : ""}${css}
  <style>body{margin:0;padding:20px;background:#26262a;width:1180px} .application{position:relative;display:flex;flex-direction:column;box-shadow:0 0 20px #000;border-radius:6px;overflow:hidden;width:1180px;height:780px}
  .window-header{background:#111;color:#ddd;padding:4px 10px;font-size:13px;height:30px;display:flex;align-items:center} .window-content{flex:1;min-height:0}</style></head>
  <body><div id="ve-forja" class="application vieja-escuela ve-forja"><header class="window-header">Forja de ambientaciones</header><form class="window-content">${html}</form></div></body></html>`;
  const archivo = path.join(OUT, `${nombre}.html`);
  fs.writeFileSync(archivo, pagina);
  capturas.push([archivo, nombre]);
}
const exe = [process.env.CHROME, "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].filter(Boolean).find(p => fs.existsSync(p));
const nav = await chromium.launch({ executablePath: exe, args: ["--allow-file-access-from-files", "--no-sandbox"] });
const pag = await nav.newPage({ viewport: { width: 1220, height: 820 } });
for (const [archivo, nombre] of capturas) {
  await pag.goto(pathToFileURL(archivo).href); await pag.waitForTimeout(500);
  const destino = nombre === "forja" ? path.join(SYS, "docs", "capturas", "forja.png") : path.join(OUT, `${nombre}.png`);
  await pag.screenshot({ path: destino }); console.log("captura:", path.relative(SYS, destino));
}
await nav.close();
