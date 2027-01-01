/**
 * Comprobaciones rápidas antes de publicar (las ejecuta también la integración continua):
 *  1. Todos los módulos se cargan y sus imports existen (con un Foundry simulado).
 *  2. Todas las plantillas Handlebars compilan y se renderizan con los helpers del sistema.
 *  3. system.json apunta a archivos que existen y cada compendio tiene su fuente en src/packs.
 *  4. Todas las ambientaciones pasan la validación.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import Handlebars from "handlebars";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const recorrer = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? recorrer(path.join(d, e.name)) : [path.join(d, e.name)]);
let errores = 0;
const fallo = (m) => { errores++; console.error("✘", m); };

// 1. Módulos
const manejador = {
  get(t, p) { if (p === Symbol.toPrimitive) return () => ""; if (p === "prototype") return t.prototype; if (p in t) return t[p]; return simulado(); },
  apply() { return simulado(); }, construct() { return simulado(); }
};
function simulado() { const f = function () {}; f.prototype = {}; return new Proxy(f, manejador); }
for (const g of ["foundry", "Hooks", "Actor", "Item", "Combatant", "ChatMessage", "Roll", "CONFIG", "game", "ui", "TextEditor", "fromUuid", "Combat", "TokenDocument", "ActiveEffect", "Macro"]) globalThis[g] = simulado();
const modulos = recorrer(path.join(RAIZ, "module")).filter(f => f.endsWith(".mjs"));
for (const m of modulos) { try { await import(pathToFileURL(m)); } catch (e) { fallo(`${path.relative(RAIZ, m)}: ${e.message}`); } }
console.log(`✔ ${modulos.length} módulos`);

// 2. Plantillas
globalThis.Handlebars = Handlebars;
globalThis.foundry = { utils: { escapeHTML: s => String(s), getProperty: (o, p) => p.split(".").reduce((a, k) => a?.[k], o) } };
const H = await import(pathToFileURL(path.join(RAIZ, "module", "helpers.mjs")));
H.registrarHelpersHandlebars();
{ const ES = JSON.parse(fs.readFileSync(new URL("../lang/es.json", import.meta.url), "utf8")); const buscaEs = k => k.split(".").reduce((a, x) => a?.[x], ES);
  const i18n = { lang: "es", translations: ES, has: k => typeof buscaEs(k) === "string", localize: k => (typeof buscaEs(k) === "string" ? buscaEs(k) : k), format: (k, d = {}) => i18n.localize(k).replace(/\{(\w+)\}/g, (m, n) => (n in d ? d[n] : m)) };
  globalThis.game = { ...(globalThis.game ?? {}), i18n };
  Handlebars.registerHelper("localize", (k, o) => (o?.hash && Object.keys(o.hash).length ? i18n.format(k, o.hash) : i18n.localize(k))); }
// urlCss: las rutas relativas se anclan a la raíz (en una variable CSS las resolvería la hoja de estilos)
globalThis.foundry.utils.getRoute = p => `/pre/${p}`;
for (const [e, s] of [["systems/x/a.svg", "/pre/systems/x/a.svg"], ["/systems/x/a.svg", "/systems/x/a.svg"], ["https://h/a.svg", "https://h/a.svg"], ["data:image/svg+xml,x", "data:image/svg+xml,x"], ["", ""]])
  if (H.urlCss(e) !== s) throw new Error(`urlCss(${e}) = ${H.urlCss(e)}, se esperaba ${s}`);
delete globalThis.foundry.utils.getRoute;
console.log("✔ rutas de iconos");
for (const [n, d] of [["Colt 45 Government", true], ["Yumi", true], ["Ametralladora (ráfaga)", true], ["Estrellas arrojadizas", true], ["Piedra lanzada", true], ["Red", true],
  ["Revólver", true], ["Garras", false], ["Espada corta", false], ["Redoble", false], ["Arco corto", true], ["Mordisco", false], ["Puños o porra", false]])
  if (H.esAtaqueDistancia(n) !== d) throw new Error(`esAtaqueDistancia(${n}) debería ser ${d}`);
console.log("✔ ataques a distancia de PNJ");
{ // campos repetidos en la hoja: se queda el editado, o el que cambia; las listas de verdad no se tocan
  const d = H.unificarRepetidos({ "system.nivel": [1, 3], "system.px": [5, 5], "system.recursos.adr.valor": [2, 0], "system.etiquetas": ["a", "b"], "name": "X" },
    { nombre: "system.nivel", indice: 1, actual: k => ({ "system.recursos.adr.valor": 0 })[k], esLista: k => k === "system.etiquetas" });
  // el recurso no es el campo editado: queda lo guardado (0) aunque una copia traiga otro valor
  const esperado = { "system.nivel": 3, "system.px": 5, "system.recursos.adr.valor": 0, "system.etiquetas": ["a", "b"], "name": "X" };
  if (JSON.stringify(d) !== JSON.stringify(esperado)) throw new Error(`unificarRepetidos: ${JSON.stringify(d)}`);
  console.log("✔ campos repetidos del formulario");
}
{ // evaluar: la v14 trae floor/max… y rechaza «Math.»; la v13 solo entiende «Math.»
  const reemplazar = (f, d) => f.replace(/@([a-z.]+)/gi, (_, k) => k.split(".").reduce((a, x) => a?.[x], d) ?? 0);
  const v14 = e => { if (/Math\./.test(e)) throw new Error("no numérico"); return Function("floor", "max", "min", "ceil", "round", "abs", `return (${e})`)(Math.floor, Math.max, Math.min, Math.ceil, Math.round, Math.abs); };
  const v13 = e => { if (/\b(floor|max|min|ceil|round|abs)\(/.test(e.replace(/Math\.\w+/g, ""))) throw new Error("sin Math"); return Function(`return (${e})`)(); };
  for (const [nombre, safeEval] of [["v14", v14], ["v13", v13]]) {
    globalThis.Roll = { replaceFormulaData: reemplazar, safeEval };
    for (const [f, d, esperado] of [["1+floor(@nivel/2)", { nivel: 3 }, 2], ["max(2, @m)", { m: 5 }, 5], ["@a + 2", { a: 1 }, 3], ["1d6", {}, -1]])
      if (H.evaluar(f, d, -1) !== esperado) throw new Error(`evaluar(${f}) en ${nombre} = ${H.evaluar(f, d, -1)}`);
  }
  delete globalThis.Roll;
  console.log("✔ fórmulas con floor y max (v13 y v14)");
}
const tpl = path.join(RAIZ, "templates");
for (const f of fs.readdirSync(path.join(tpl, "actor", "cabeceras"))) Handlebars.registerPartial(`ve-cab-${f.replace(".hbs", "")}`, fs.readFileSync(path.join(tpl, "actor", "cabeceras", f), "utf8"));
for (const [k, f] of [["ve-lista-objetos", "lista-objetos"], ["ve-efectos", "efectos"], ["ve-recursos", "recursos"]]) Handlebars.registerPartial(k, fs.readFileSync(path.join(tpl, "actor", "parciales", `${f}.hbs`), "utf8"));
const ctx = { parcialCabecera: "ve-cab-revisada", system: { pv: {}, ejes: {}, prog: {}, bio: {}, atributos: {}, recursos: {}, cordura: {}, batalla: {}, reserva: {}, base: {}, usos: {}, modos: {}, progresion: [{ nivel: 1 }], ventajas: [{}] },
  amb: { reglas: {}, terminos: {}, cordura: {} }, actor: {}, item: {}, tabs: {}, objetos: {}, combate: {}, px: {}, recursos: [{ key: "a", puntos: [true] }], lista: [{ system: {} }],
  tablas: [{ filas: [{ valores: [1] }], campos: [{}] }], botones: [{ datos: { a: 1 } }], partes: [{}], ataques: [{}], atributos: [{}], habilidades: [{}], ejes: [{ item: { system: {} } }], sel: { terminos: {}, reglas: {}, colores: {} } };
const plantillas = recorrer(tpl).filter(f => f.endsWith(".hbs"));
for (const f of plantillas) { try { Handlebars.compile(fs.readFileSync(f, "utf8"))(ctx); } catch (e) { fallo(`${path.relative(RAIZ, f)}: ${e.message.split("\n")[0]}`); } }
console.log(`✔ ${plantillas.length} plantillas`);

// 3. Manifiesto
const sys = JSON.parse(fs.readFileSync(path.join(RAIZ, "system.json"), "utf8"));
for (const f of [...sys.esmodules, ...sys.styles, ...sys.languages.map(l => l.path)]) if (!fs.existsSync(path.join(RAIZ, f))) fallo(`system.json cita ${f}, que no existe`);
for (const p of sys.packs) if (!fs.existsSync(path.join(RAIZ, "src", "packs", p.name))) fallo(`falta la fuente del compendio ${p.name}`);
for (const t of fs.readdirSync(path.join(tpl, "actor", "cabeceras"))) if (!sys.styles.includes(`styles/temas/${t.replace(".hbs", ".css")}`)) fallo(`el tema ${t} no tiene CSS registrado`);
console.log(`✔ system.json (${sys.packs.length} compendios)`);

// 4. Ambientaciones
try { execFileSync(process.execPath, [path.join(RAIZ, "tools", "validar-ambientacion.mjs")], { stdio: "pipe" }); console.log("✔ ambientaciones"); }
catch (e) { fallo(`ambientaciones:\n${e.stdout}`); }

// 5. Calculadora de criaturas de la Forja: valores válidos y PV que nunca bajan al subir de nivel
{
  const { criaturaEquilibrada, PAPELES } = await import(pathToFileURL(path.join(RAIZ, "module", "config", "equilibrio.mjs")));
  for (const papel of Object.keys(PAPELES)) {
    let prev = 0;
    for (let n = 0; n <= 12; n++) {
      const c = criaturaEquilibrada(n, papel);
      if (!(c.pv >= prev && c.def >= 10 && /^\d+d\d+([+-]\d+)?$/.test(c.dano) && c.cordura.dificultad >= 10)) fallo(`calculadora: ${papel} ${n} da ${JSON.stringify(c)}`);
      prev = c.pv;
    }
  }
  if (criaturaEquilibrada(99, "nada").nivel !== 12) fallo("calculadora: no limita el nivel ni el papel");
  console.log("✔ calculadora de criaturas");
}

// 6. Firma: las cuatro ambientaciones de ejemplo de la Forja cumplen toda la lista; una plantilla vacía, casi nada
{
  const { revisarFirma } = await import(pathToFileURL(path.join(RAIZ, "module", "config", "firma.mjs")));
  for (const p of ["saurio", "conflicto", "misterio", "comando"]) {
    const a = JSON.parse(fs.readFileSync(path.join(RAIZ, "ambientaciones-forja", `viejo-${p}`, `viejo-${p}.json`), "utf8")).ambientacion;
    const faltan = revisarFirma(a).filter(f => !f.ok).map(f => f.label);
    if (faltan.length) fallo(`firma de viejo-${p}: falta ${faltan.join(", ")}`);
  }
  const vacia = revisarFirma({ tema: "revisada", terminos: {}, recursos: [] }, { tema: "revisada" });
  if (vacia.filter(f => f.ok).length > 1) fallo("firma: una ambientación vacía no debería aprobar casi nada");
  console.log("✔ firma de las ambientaciones de la Forja");
}

// 7. Perfiles de género: cada uno produce una ambientación válida y solo toca palancas que el motor aplica
{
  const { PERFILES, aplicarPerfil } = await import(pathToFileURL(path.join(RAIZ, "module", "config", "perfiles.mjs")));
  const { validarAmbientacion } = await import(pathToFileURL(path.join(RAIZ, "module", "config", "validar.mjs")));
  const { AMBIENTACIONES_INTEGRADAS } = await import(pathToFileURL(path.join(RAIZ, "module", "config", "ambientaciones.mjs")));
  const base = { ...structuredClone(AMBIENTACIONES_INTEGRADAS.revisada), id: "prueba-perfil", integrada: false };
  for (const id of Object.keys(PERFILES)) {
    const { def, cambios } = aplicarPerfil(base, id);
    const r = validarAmbientacion(def);
    if (r.errores?.length) fallo(`perfil ${id}: ${r.errores.map(e => e.texto ?? e).join("; ")}`);
    if (id !== "clasico" && !cambios.length) fallo(`perfil ${id}: no cambia nada sobre Vieja Escuela`);
    if (JSON.stringify(base) === JSON.stringify(def) && cambios.length) fallo(`perfil ${id}: modificó el original`);
  }
  if (aplicarPerfil(aplicarPerfil(base, "tiroteos").def, "tiroteos").cambios.length) fallo("perfiles: aplicar dos veces no debería cambiar nada");
  console.log("✔ perfiles de género");
}

// Grabados: cada pieza del catálogo existe, tiene crédito y la Forja la acepta (y rechaza una inventada)
{
  const { GRABADOS, TRAMAS, reglasAspecto } = await import(pathToFileURL(path.join(RAIZ, "module", "config", "aspecto.mjs")));
  const { validarAmbientacion } = await import(pathToFileURL(path.join(RAIZ, "module", "config", "validar.mjs")));
  const { AMBIENTACIONES_INTEGRADAS } = await import(pathToFileURL(path.join(RAIZ, "module", "config", "ambientaciones.mjs")));
  const creditos = fs.readFileSync(path.join(RAIZ, "icons", "grabados", "CREDITOS.md"), "utf8");
  for (const id of Object.keys(GRABADOS)) {
    if (!fs.existsSync(path.join(RAIZ, "icons", "grabados", `${id}.svg`))) fallo(`grabado ${id}: falta icons/grabados/${id}.svg`);
    if (!creditos.includes(`${id}.svg`)) fallo(`grabado ${id}: sin entrada en CREDITOS.md`);
  }
  const creditosTramas = fs.readFileSync(path.join(RAIZ, "icons", "tramas", "CREDITOS.md"), "utf8");
  for (const id of Object.keys(TRAMAS)) {
    if (!fs.existsSync(path.join(RAIZ, "icons", "tramas", `${id}.svg`))) fallo(`trama ${id}: falta icons/tramas/${id}.svg`);
    if (!creditosTramas.includes(`${id}.svg`)) fallo(`trama ${id}: sin entrada en CREDITOS.md`);
  }
  // cada url de icons/grabados o icons/tramas citada en los temas existe
  for (const f of fs.readdirSync(path.join(RAIZ, "styles", "temas"))) {
    for (const [, ruta] of fs.readFileSync(path.join(RAIZ, "styles", "temas", f), "utf8").matchAll(/url\("\.\.\/\.\.\/(icons\/(?:grabados|tramas)\/[^"]+)"\)/g))
      if (!fs.existsSync(path.join(RAIZ, ruta))) fallo(`${f}: no existe ${ruta}`);
  }
  if (!validarAmbientacion({ ...structuredClone(AMBIENTACIONES_INTEGRADAS.revisada), id: "prueba-trama", integrada: false, aspecto: { trama: "nada" } }).errores?.length) fallo("trama: la Forja acepta una trama inexistente");
  const con = (grabado) => ({ ...structuredClone(AMBIENTACIONES_INTEGRADAS.revisada), id: "prueba-grabado", integrada: false, aspecto: { grabado } });
  if (validarAmbientacion(con("roseton")).errores?.length) fallo("grabado: la Forja rechaza un grabado válido");
  if (!validarAmbientacion(con("inventado")).errores?.length) fallo("grabado: la Forja acepta un grabado inexistente");
  if (!reglasAspecto(con("roseton"), { hoja: ".h", chat: ".c" }).includes("icons/grabados/roseton.svg")) fallo("grabado: reglasAspecto no lo aplica");
  console.log("✔ grabados y tramas");
}

if (errores) { console.error(`\n${errores} errores`); process.exit(1); }
console.log("\nTodo en orden.");
