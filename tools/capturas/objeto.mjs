// Banco visual de la hoja de objeto: arma, clase y talento de varios juegos (tools/capturas/html/objeto-*.png).
import Handlebars from "handlebars";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const SYS = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "..");
const OUT = path.join(SYS, "tools", "capturas", "html");
fs.mkdirSync(OUT, { recursive: true });
globalThis.Handlebars = Handlebars;
globalThis.foundry = { utils: { escapeHTML: s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])) } };
const H = await import(pathToFileURL(path.join(SYS, "module", "helpers.mjs")));
H.registrarHelpersHandlebars();
const tpl = Handlebars.compile(fs.readFileSync(path.join(SYS, "templates", "item", "objeto.hbs"), "utf8"));
const css = JSON.parse(fs.readFileSync(path.join(SYS, "system.json"), "utf8")).styles.map(s => `<link rel="stylesheet" href="file://${SYS}/${s}">`).join("\n");
const FA = ["/opt/npm-tools/node_modules/@fortawesome/fontawesome-free/css/all.min.css"].find(p => fs.existsSync(p));
const leer = (pack) => fs.readdirSync(path.join(SYS, "src", "packs", pack)).map(f => JSON.parse(fs.readFileSync(path.join(SYS, "src", "packs", pack, f), "utf8")));
const casos = [["revisada", "clases", "clase"], ["cyber", "equipo", "arma"], ["oeste", "talentos", "talento"], ["cyber", "implantes", "implante"], ["mitos", "poderes", "poder"]];
const paginas = [];
for (const [amb, pack, tipo] of casos) {
  const a = JSON.parse(fs.readFileSync(path.join(SYS, "ambientaciones", `${amb}.json`), "utf8"));
  const it = leer(`${amb}-${pack}`).find(i => i.type === tipo && (tipo !== "clase" || i.system.progresion?.length));
  if (!it) continue;
  const S = it.system;
  const campos = a.progresion?.campos ?? [];
  const ctx = {
    item: { ...it, id: it._id }, system: S, amb: a, tema: a.tema, editable: true, tipo, descripcion: S.descripcion ?? "", etiquetas: ["Etiqueta", "Otra"],
    recursos: [{ key: "", label: "—" }, ...(a.recursos ?? []).map(r => ({ key: r.key, label: `${r.label} (${r.abbr})` }))], ejes: a.ejes ?? [],
    tiposRasgo: { secuela: "Secuela", fobia: "Fobia" }, tiposArmadura: { ligera: "Ligera", media: "Media", pesada: "Pesada", escudo: "Escudo" },
    reinicios: { "": "—", sesion: "Por sesión", dia: "Por día" }, dados: ["", "d4", "d6", "d8", "d10", "d12", "d20"], ambitos: ["habilidad:*", "ataque:*", "cordura"],
    campos, filas: (S.progresion ?? []).map((f, i) => ({ i, nivel: f.nivel, valores: campos.map(c => ({ key: c.key, valor: f[c.key] ?? "", dado: c.tipo === "dado" })), talento: !!f.talento, trasfondo: !!f.trasfondo, atributo: !!f.atributo, poder: !!f.poder, pvExtra: f.pvExtra ?? "" })),
    listaIniciales: (S.talentosIniciales ?? []).map((t, i) => ({ i, t })), listaOpciones: (S.talentosLista ?? []).map((t, i) => ({ i, t })),
    modos: ["TT", "RF", "FA"].map(k => ({ k, v: S.modos?.[k] ?? "" }))
  };
  const usa = (v) => v !== null && v !== undefined && v !== "" && v !== 0 && v !== false;
  const reglas = { pvBase: a.reglas?.pvInicial === "pvBase+con", pvNivel: a.reglas?.pvSubida === "eje", rama: a.tema === "peplum", honor: (a.recursos ?? []).some(r => r.key === "honor"),
    armasFuego: !!(a.subsistemas?.competenciaArmasFuego || a.reglas?.armasFuegoDificultad), sintetico: ["cyber", "cosmo"].includes(a.tema), androide: a.tema === "estrella", debilidad: a.tema === "ciudad" };
  ctx.ver = Object.fromEntries(Object.entries(reglas).map(([k, v]) => [k, v || usa(S[k])]));
  ctx.hayOcultos = Object.values(ctx.ver).some(v => !v);
  let html;
  try { html = tpl(ctx); } catch (e) { html = `<pre style="color:red">${e.message}</pre>`; }
  const w = tipo === "clase" ? 760 : 600, h = tipo === "clase" ? 720 : 640;
  const pagina = `<!doctype html><html><head><meta charset="utf-8">${FA ? `<link rel="stylesheet" href="file://${FA}">` : ""}${css}
  <style>body{margin:0;padding:20px;background:#26262a} .application{position:relative;display:flex;flex-direction:column;width:${w}px;height:${h}px;box-shadow:0 0 20px #000;overflow:hidden}
  .window-header{background:#111;color:#ddd;padding:4px 10px;font-size:13px;height:30px} .window-content{flex:1;min-height:0;overflow:hidden;display:flex;flex-direction:column}</style></head>
  <body><div class="application vieja-escuela ve-hoja ve-objeto ve-tema-${a.tema} ve-amb-${amb} ve-tipo-${tipo}"><header class="window-header">${it.name}</header><form class="window-content">${html.replaceAll("systems/vieja-escuela-ve/", `file://${SYS}/`)}</form></div></body></html>`;
  const f = path.join(OUT, `objeto-${amb}-${tipo}.html`);
  fs.writeFileSync(f, pagina);
  paginas.push([f, w + 40, h + 40]);
}
const exe = [process.env.CHROME, "/usr/bin/google-chrome", "/usr/bin/chromium"].filter(Boolean).find(p => fs.existsSync(p));
const nav = await chromium.launch({ executablePath: exe, args: ["--allow-file-access-from-files", "--no-sandbox"] });
for (const [f, w, h] of paginas) {
  const p = await nav.newPage({ viewport: { width: w, height: h } });
  await p.goto(pathToFileURL(f).href); await p.waitForTimeout(400);
  await p.screenshot({ path: f.replace(".html", ".png") }); await p.close();
  console.log(path.basename(f));
}
await nav.close();
