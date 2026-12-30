#!/usr/bin/env node
/**
 * Wiki de Vieja Escuela (docs/wiki/).
 *
 * 1. Escribe las dos páginas que salen del código, no a mano:
 *    - revision-forja.md: cada campo de la Forja, quién lo lee (motor, hojas, guía, PDF) y su veredicto; además valida
 *      los juegos incluidos y los paquetes de ambientaciones-forja/ con el código real (validación, firma, importación).
 *    - referencia-campos.md: qué hace cada campo, sección por sección.
 * 2. Une todas las páginas en docs/wiki/index.html: una web de una sola página, con índice lateral y buscador.
 *    Con --embebido <archivo.html> escribe además una copia con las imágenes dentro, para publicarla o enviarla.
 *
 * Uso: node tools/wiki/construir.mjs [--embebido /ruta/wiki.html]
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { marked } from "marked";
import { CAMPOS, SECCIONES_WIKI } from "./campos.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const WIKI = path.join(RAIZ, "docs", "wiki");
const imp = (r) => import(pathToFileURL(path.join(RAIZ, r)).href);
const { validarAmbientacion } = await imp("module/config/validar.mjs");
const { revisarFirma } = await imp("module/config/firma.mjs");
const { AMBIENTACIONES_INTEGRADAS } = await imp("module/config/ambientaciones.mjs");

// ---------------------------------------------------------------------------
// 1a. Quién lee cada campo
// ---------------------------------------------------------------------------
const leer = (dir, ext) => fs.readdirSync(path.join(RAIZ, dir), { recursive: true }).filter(f => f.endsWith(ext)).map(f => path.join(dir, f));
const FUERA = /apps\/forja(-vista)?\.mjs$|config\/validar\.mjs$|config\/firma\.mjs$|config\/perfiles\.mjs$/;
const fuentes = [...leer("module", ".mjs").filter(f => !FUERA.test(f)), ...leer("templates", ".hbs").filter(f => !f.includes("forja"))]
  .map(f => ({ f, s: fs.readFileSync(path.join(RAIZ, f), "utf8") }));
const tipo = (f) => /config\/(diario|pdf)\.mjs$/.test(f) ? "doc" : /apps\/(selector|paquete)\.mjs$/.test(f) ? "info" : f.startsWith("templates/") ? "hoja" : "motor";
// El código suele leer a través de un alias (const R = amb.reglas; R.critico): se busca «.critico» en los archivos
// que además nombran al padre («reglas»). Los nombres genéricos (abbr, formula…) llevan su propio «buscar» en el catálogo.
const lee = (c, s) => {
  if (c.buscar) return new RegExp(c.buscar).test(s);
  const partes = c.ruta.split(".");
  const ult = partes.at(-1), pad = partes.at(-2);
  return new RegExp(`[.?]${ult}\\b`).test(s) && (!pad || new RegExp(`\\b${pad}\\b`).test(s));
};
const cobertura = CAMPOS.map(c => {
  const usos = fuentes.filter(({ s }) => lee(c, s)).map(({ f }) => ({ f, t: tipo(f) }));
  // el diario se aplica creando el diario del mundo: para sus campos, la guía es su efecto
  const aplica = usos.some(u => u.t === "motor" || u.t === "hoja" || (c.seccion === "diario" && u.t === "doc"));
  const documenta = usos.some(u => u.t === "doc" || u.t === "info");
  const veredicto = aplica ? "ok" : (documenta && c.info) ? "info" : documenta ? "solo-doc" : "sin-uso";
  return { ...c, usos, veredicto };
});

// Campos del formulario que no están en el catálogo (para que el catálogo no se quede atrás)
const UTILIDAD = new Set(["copiarDe", "copiarRecursoDe", "json", "perfilGenero", "filtro"]);
const formulario = [...new Set([...fs.readFileSync(path.join(RAIZ, "templates/apps/forja.hbs"), "utf8").matchAll(/name="([^"]+)"/g)].map(m => m[1]))];
const conocidos = new Set(CAMPOS.flatMap(c => (c.form ?? c.ruta).split(",")));
const sinCatalogo = formulario.filter(n => !UTILIDAD.has(n) && !conocidos.has(n) && ![...conocidos].some(k => n.startsWith(k + ".")));

// ---------------------------------------------------------------------------
// 1b. Validación real de juegos y paquetes
// ---------------------------------------------------------------------------
const integradas = Object.values(AMBIENTACIONES_INTEGRADAS).map(a => ({ a, v: validarAmbientacion(a) }));
const paquetes = fs.readdirSync(path.join(RAIZ, "ambientaciones-forja")).flatMap(d => {
  const dir = path.join(RAIZ, "ambientaciones-forja", d);
  return fs.statSync(dir).isDirectory() ? fs.readdirSync(dir).filter(f => f.endsWith(".json")).map(f => path.join(dir, f)) : [];
}).map(archivo => {
  const p = JSON.parse(fs.readFileSync(archivo, "utf8"));
  const a = p.ambientacion;
  const v = validarAmbientacion(a, { ids: Object.keys(AMBIENTACIONES_INTEGRADAS) });
  const firma = revisarFirma(a);
  let prueba;
  // probar_paquete deja el .zip del módulo junto al paquete: se prueba una copia para no tocar el repositorio
  const copia = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "ve-wiki-")), path.basename(archivo));
  fs.copyFileSync(archivo, copia);
  try { prueba = { ok: true, salida: execFileSync("node", [path.join(RAIZ, "tools/probar_paquete.mjs"), copia], { cwd: RAIZ, encoding: "utf8", stdio: "pipe" }).trim().split("\n").at(-1) }; }
  catch (e) { prueba = { ok: false, salida: String(e.stdout || e.message).trim().split("\n").slice(-3).join(" · ") }; }
  const docs = (p.compendios ?? []).reduce((n, c) => n + (c.documentos?.length ?? c.docs?.length ?? c.contenido?.length ?? 0), 0);
  return { archivo: path.relative(RAIZ, archivo), a, v, firma, prueba, compendios: (p.compendios ?? []).length, docs };
});

// ---------------------------------------------------------------------------
// 1c. Páginas generadas
// ---------------------------------------------------------------------------
const MARCA = { ok: "✅ Lo aplica", info: "ℹ️ Informativo", "solo-doc": "⚠️ Solo en guía/PDF", "sin-uso": "❌ Nadie lo lee" };
const corto = (f) => f.replace(/^module\//, "").replace(/^templates\//, "plantillas/");
const hoy = new Date().toISOString().slice(0, 10);
const tabla = (cab, filas) => [`| ${cab.join(" | ")} |`, `|${cab.map(() => "---").join("|")}|`, ...filas.map(f => `| ${f.join(" | ")} |`)].join("\n");
const cuenta = (v) => cobertura.filter(c => c.veredicto === v).length;

const rev = [];
rev.push(`# Revisión de la Forja`, "",
  `> Página generada por \`tools/wiki/construir.mjs\` el ${hoy} a partir del código. No la edites a mano: vuelve a generarla.`, "",
  "Esta página responde a tres preguntas: si cada campo que se puede tocar en la Forja tiene efecto de verdad, si los juegos incluidos pasan la misma validación que la Forja, y si las ambientaciones de ejemplo se importan bien con el código real.", "",
  "## Resumen", "",
  tabla(["Comprobación", "Resultado"], [
    ["Campos de la Forja revisados", String(cobertura.length)],
    ["Los aplica el motor o las hojas", String(cuenta("ok"))],
    ["Informativos a propósito (selector, guía, PDF)", String(cuenta("info"))],
    ["Solo aparecen en la guía o el PDF sin estar marcados como informativos", String(cuenta("solo-doc"))],
    ["Nadie los lee", String(cuenta("sin-uso"))],
    ["Campos del formulario sin catalogar", sinCatalogo.length ? sinCatalogo.join(", ") : "ninguno"],
    ["Juegos incluidos sin errores de validación", `${integradas.filter(x => !x.v.errores.length).length} de ${integradas.length}`],
    ["Paquetes de ejemplo que se importan bien", `${paquetes.filter(p => p.prueba.ok).length} de ${paquetes.length}`]
  ]), "");

const problemas = cobertura.filter(c => ["solo-doc", "sin-uso"].includes(c.veredicto));
rev.push("## Lo que hay que revisar", "");
if (!problemas.length && !sinCatalogo.length) rev.push("Ningún campo de la Forja se queda sin efecto.", "");
for (const c of problemas) rev.push(`- **${c.etiqueta}** (\`${c.ruta}\`, sección ${c.seccion}): ${MARCA[c.veredicto]}. ${c.que}`);
// Reglas que guardan los juegos incluidos pero que el motor no consulta
const reglasMotor = new Set(cobertura.filter(c => c.ruta.startsWith("reglas.")).map(c => c.ruta.split(".")[1]));
const huerfanas = new Map();
for (const { a } of integradas) for (const k of Object.keys(a.reglas ?? {})) {
  if (reglasMotor.has(k)) continue;
  const re = new RegExp(`\\.${k}\\b`);
  if (fuentes.some(({ f, s }) => (tipo(f) === "motor" || tipo(f) === "hoja") && re.test(s))) continue;
  // la guía puede listarlas en una tabla de claves (REGLAS_MESA en diario.mjs): «clave:» también cuenta
  const reGuia = new RegExp(`\\.${k}\\b|\\b${k}\\s*:`);
  const h = huerfanas.get(k) ?? { juegos: [], guia: fuentes.some(({ f, s }) => tipo(f) === "doc" && reGuia.test(s)) };
  h.juegos.push(a.corto ?? a.nombre); huerfanas.set(k, h);
}
const huerfMotor = [...huerfanas].filter(([, h]) => !h.guia), huerfGuia = [...huerfanas].filter(([, h]) => h.guia);
if (huerfMotor.length) rev.push("", "Reglas que traen los juegos incluidos pero que **no lee nadie** (ni el motor, ni las hojas, ni la guía), y que la Forja tampoco muestra:", "",
  tabla(["Regla", "Juegos"], huerfMotor.map(([k, h]) => [`\`reglas.${k}\``, h.juegos.join(", ")])));
if (huerfGuia.length) rev.push("", "Reglas de los juegos incluidos que **solo explica la guía** (el motor no las aplica: las resuelve la mesa):", "",
  tabla(["Regla", "Juegos"], huerfGuia.map(([k, h]) => [`\`reglas.${k}\``, h.juegos.join(", ")])));
rev.push("");

rev.push("## Juegos incluidos", "", "La misma validación que hace la Forja antes de dejar guardar.", "",
  tabla(["Juego", "Tema", "Errores", "Avisos"], integradas.map(({ a, v }) => [a.nombre, a.tema, v.errores.length ? `❌ ${v.errores.length}: ${v.errores.slice(0, 2).join("; ")}` : "✅ 0", String(v.avisos.length) + (v.avisos.length ? `: ${v.avisos.slice(0, 2).join("; ")}` : "")])), "");

rev.push("## Ambientaciones de ejemplo hechas con la Forja", "");
for (const p of paquetes) {
  const ok = p.firma.filter(f => f.ok).length;
  rev.push(`### ${p.a.nombre}`, "",
    tabla(["Comprobación", "Resultado"], [
      ["Archivo", `\`${p.archivo}\``],
      ["Validación", p.v.errores.length ? `❌ ${p.v.errores.join("; ")}` : `✅ sin errores${p.v.avisos.length ? `, ${p.v.avisos.length} avisos` : ""}`],
      ["Importación con el código real (\`probar_paquete.mjs\`)", (p.prueba.ok ? "✅ " : "❌ ") + p.prueba.salida.replaceAll("|", "\\|")],
      ["Compendios en el paquete", String(p.compendios)],
      ["Firma (identidad propia)", `${ok} de ${p.firma.length}${p.firma.some(f => !f.ok) ? `; falta: ${p.firma.filter(f => !f.ok).map(f => f.label).join(", ")}` : ""}`]
    ]), "");
  if (p.v.avisos.length) rev.push("Avisos:", "", ...p.v.avisos.map(x => `- ${x}`), "");
}

rev.push("## Campo por campo", "", "Dónde se lee cada valor. *Motor*: tiradas, combate, hojas de datos, sesión, progresión. *Hoja*: plantillas. *Guía*: diario de reglas y PDF. *Selector*: selector de juego y paquete.", "");
for (const s of SECCIONES_WIKI) {
  const filas = cobertura.filter(c => c.seccion === s.id);
  if (!filas.length) continue;
  rev.push(`### ${s.grupo} · ${s.titulo}`, "", tabla(["Campo", "Ruta", "Veredicto", "Lo leen"], filas.map(c => {
    const por = ["motor", "hoja", "doc", "info"].map(t => [t, c.usos.filter(u => u.t === t).map(u => corto(u.f))]).filter(([, l]) => l.length);
    const nombre = { motor: "Motor", hoja: "Hoja", doc: "Guía", info: "Selector" };
    return [c.etiqueta, `\`${c.ruta}\``, MARCA[c.veredicto], por.map(([t, l]) => `${nombre[t]}: ${l.slice(0, 4).join(", ")}${l.length > 4 ? ` y ${l.length - 4} más` : ""}`).join("<br>") || "—"];
  })), "");
}
rev.push("## Cómo repetir esta revisión", "", "```bash", "node tools/wiki/construir.mjs      # regenera esta página y la web", "node tools/comprobar.mjs           # coherencia de datos, compendios y créditos", "node tools/capturas/auditar.mjs    # cifras y desbordes en las hojas", "```", "",
  "Un campo «solo en guía o PDF» no es necesariamente un error: puede ser una ayuda para el jugador. Si lo es a propósito, márcalo con `info: true` en `tools/wiki/campos.mjs`; si no, el motor debería aplicarlo.");
fs.mkdirSync(WIKI, { recursive: true });
fs.writeFileSync(path.join(WIKI, "revision-forja.md"), rev.join("\n") + "\n");

const ref = [`# Referencia de campos de la Forja`, "", `> Página generada por \`tools/wiki/construir.mjs\` desde \`tools/wiki/campos.mjs\`.`, "",
  "Cada sección de la Forja, campo a campo. La columna *Efecto* indica si el valor cambia el juego en las hojas y tiradas o si solo informa (selector, guía, PDF).", ""];
for (const s of SECCIONES_WIKI) {
  const filas = cobertura.filter(c => c.seccion === s.id);
  if (!filas.length) continue;
  ref.push(`## ${s.grupo} · ${s.titulo}`, "", tabla(["Campo", "Qué hace", "Efecto"], filas.map(c => [`**${c.etiqueta}**`, c.que, c.veredicto === "ok" ? "En juego" : "Informativo"])), "");
}
fs.writeFileSync(path.join(WIKI, "referencia-campos.md"), ref.join("\n") + "\n");

// La revisión es también una comprobación: sale con error si algún campo de la Forja o alguna regla de un juego no la lee nadie
const fallos = problemas.length + huerfMotor.length + sinCatalogo.length + integradas.filter(x => x.v.errores.length).length + paquetes.filter(p => !p.prueba.ok).length;
if (fallos) { process.exitCode = 1; console.error(`revisión: ${fallos} problemas; detalle en docs/wiki/revision-forja.md`); }
if (process.env.SOLO_REVISION) { console.log(`revisión: ${cobertura.length} campos, ${cuenta("solo-doc")} solo en guía, ${cuenta("sin-uso")} sin uso, sin catalogar: ${sinCatalogo.join(", ") || "ninguno"}`); process.exit(); }

// ---------------------------------------------------------------------------
// 2. La web
// ---------------------------------------------------------------------------
const PAGINAS = [
  ["inicio", "Inicio"], ["primeros-pasos", "Primeros pasos"], ["hoja", "La hoja de personaje"], ["tiradas", "Tiradas, daño y chat"],
  ["pnj-grupos", "PNJ, grupos y vehículos"], ["sesion", "Dirigir una sesión"], ["forja", "La Forja paso a paso"],
  ["forja-exportar", "Exportar y compartir"], ["referencia-campos", "Referencia de campos"], ["revision-forja", "Revisión de la Forja"], ["problemas", "Problemas frecuentes"]
];
const GRUPOS = { inicio: "Jugar", "primeros-pasos": "Jugar", hoja: "Jugar", tiradas: "Jugar", "pnj-grupos": "Jugar", sesion: "Jugar", forja: "Crear", "forja-exportar": "Crear", "referencia-campos": "Crear", "revision-forja": "Revisar", problemas: "Revisar" };
const slug = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "");
const secciones = PAGINAS.map(([id, titulo]) => {
  const md = fs.readFileSync(path.join(WIKI, `${id}.md`), "utf8")
    .replace(/\]\(([\w-]+)\.md(#[\w-]+)?\)/g, (_, p, h) => `](#${h ? h.slice(1) : p})`);
  const renderer = new marked.Renderer();
  renderer.heading = ({ tokens, depth }) => { const txt = renderer.parser.parseInline(tokens); const id2 = depth === 1 ? id : `${id}--${slug(txt.replace(/<[^>]+>/g, ""))}`; return `<h${depth} id="${id2}">${txt}</h${depth}>\n`; };
  return { id, titulo, html: marked.parse(md, { renderer, gfm: true }) };
});
const nav = Object.entries(Object.groupBy(PAGINAS, ([id]) => GRUPOS[id])).map(([g, ps]) =>
  `<p class="grupo">${g}</p>` + ps.map(([id, t]) => `<a href="#${id}" data-pagina="${id}">${t}</a>`).join("")).join("");
const plantilla = fs.readFileSync(path.join(RAIZ, "tools/wiki/plantilla.html"), "utf8");
const html = plantilla.replace("<!--NAV-->", nav).replace("<!--PAGINAS-->", secciones.map(s => `<article class="pagina" id="pag-${s.id}" data-titulo="${s.titulo}">${s.html}</article>`).join("\n")).replace("<!--FECHA-->", hoy);
fs.writeFileSync(path.join(WIKI, "index.html"), html);

const i = process.argv.indexOf("--embebido");
if (i > 0) {
  const destino = path.resolve(process.argv[i + 1]);
  const conImagenes = html.replace(/src="(\.\.\/capturas\/[^"]+)"/g, (m, rel) => {
    const f = path.join(WIKI, rel);
    if (!fs.existsSync(f)) return m;
    const webp = f.replace(/\.png$/, ".webp").replace(path.join(RAIZ, "docs"), "/tmp/wiki-img");
    fs.mkdirSync(path.dirname(webp), { recursive: true });
    try { execFileSync("python3", ["-c", "import sys\nfrom PIL import Image\nIm=Image.open(sys.argv[1]).convert('RGB'); Im.save(sys.argv[2],'WEBP',quality=80)", f, webp]); }
    catch { return `src="data:image/png;base64,${fs.readFileSync(f).toString("base64")}"`; }
    return `src="data:image/webp;base64,${fs.readFileSync(webp).toString("base64")}"`;
  });
  fs.writeFileSync(destino, conImagenes);
  console.log(`web con imágenes: ${destino} (${(conImagenes.length / 1048576).toFixed(1)} MB)`);
}
console.log(`wiki: ${cobertura.length} campos (${cuenta("ok")} aplicados, ${cuenta("info")} informativos, ${cuenta("solo-doc")} solo en guía, ${cuenta("sin-uso")} sin uso); ` +
  `${integradas.filter(x => !x.v.errores.length).length}/${integradas.length} juegos válidos; ${paquetes.filter(p => p.prueba.ok).length}/${paquetes.length} paquetes importan`);
if (sinCatalogo.length) console.log("campos del formulario sin catalogar:", sinCatalogo.join(", "));
