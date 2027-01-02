/**
 * Prueba de extremo a extremo del paquete de Viejo Saurio con el código real de la Forja (module/apps/paquete.mjs),
 * sobre un Foundry simulado:
 *   1. importarArchivo(paquete)  → crea la ambientación personalizada y sus compendios de mundo.
 *   2. exportarModulo(id)  → genera el .zip del módulo (se guarda junto al paquete).
 *   3. En un mundo limpio, el script del módulo registra la ambientación e importarContenido crea los compendios.
 * Uso: node tools/probar_paquete.mjs ambientaciones-forja/viejo-saurio/viejo-saurio.json
 */
import { readFile, writeFile, mkdtemp } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
if (!process.argv[2]) { console.error("Uso: node tools/probar_paquete.mjs <paquete.json>"); process.exit(2); }
const ARCHIVO = path.resolve(process.argv[2]);
const DIR = path.dirname(ARCHIVO);
const paqueteTxt = await readFile(ARCHIVO, "utf8");
const paquete = JSON.parse(paqueteTxt);
const ID = paquete.ambientacion.id, MOD = `ve-${ID}`;

// ---------- Foundry simulado ----------
const clone = (o) => structuredClone(o);
function setProperty(o, k, v) { const ps = k.split("."); let x = o; for (const p of ps.slice(0, -1)) x = x[p] ??= {}; x[ps.at(-1)] = v; }
function mergeObject(a, b) {
  const out = clone(a);
  for (const [k, v] of Object.entries(b ?? {})) out[k] = v && typeof v === "object" && !Array.isArray(v) && out[k] && typeof out[k] === "object" ? mergeObject(out[k], v) : v;
  return out;
}
let ajustes, packs, avisos;
function mundoNuevo() {
  ajustes = { ambientacionesPersonalizadas: {}, ambientacion: "revisada" };
  packs = new Map(); packs.filter = (fn) => [...packs.values()].filter(fn);
  avisos = [];
}
mundoNuevo();
class Pack {
  constructor(meta) { this.metadata = { ...meta, packageType: "world" }; this.collection = `world.${meta.name}`; this.docs = new Map(); }
  get index() { return { size: this.docs.size }; }
  async getIndex() { return [...this.docs.values()].map(d => ({ _id: d._id, name: d.name })); }
  async getDocuments() { return [...this.docs.values()].map(d => ({ toObject: () => clone(d) })); }
  async deleteCompendium() { packs.delete(this.collection); }
}
const docClass = { createDocuments: async (arr, { pack, keepId }) => { assert.ok(keepId); const p = packs.get(pack); for (const d of arr) { assert.ok(d._id, "documento sin _id"); p.docs.set(d._id, d); } } };
let ultimoBlob = null;
Object.assign(globalThis, {
  game: {
    system: { id: "vieja-escuela-ve", version: JSON.parse(await readFile(path.join(RAIZ, "system.json"), "utf8")).version },
    user: { name: "Forja de Vieja Escuela", isGM: true },
    settings: { get: (_s, k) => ajustes[k], set: async (_s, k, v) => { ajustes[k] = v; } },
    get packs() { return packs; }
  },
  foundry: {
    utils: { deepClone: clone, setProperty, mergeObject, saveDataToFile: () => {} },
    documents: { collections: { CompendiumCollection: { createCompendium: async (meta) => { const p = new Pack(meta); packs.set(p.collection, p); return p; } } } },
    applications: { api: { DialogV2: { confirm: async () => true } } }
  },
  CONFIG: { Item: { documentClass: docClass }, Actor: { documentClass: docClass }, RollTable: { documentClass: docClass }, JournalEntry: { documentClass: docClass } },
  ui: { notifications: { info: (m) => avisos.push(m), warn: (m) => avisos.push(m), error: (m) => avisos.push(m) } },
  document: { createElement: () => ({ click() {}, remove() {} }), body: { append() {} } }
});
URL.createObjectURL = (b) => { ultimoBlob = b; return "blob:prueba"; };
URL.revokeObjectURL = () => {};

const P = await import(path.join(RAIZ, "module", "apps", "paquete.mjs"));
const R = await import(path.join(RAIZ, "module", "config", "registry.mjs"));

// ---------- 1. Importar el paquete ----------
const esperado = Object.fromEntries(paquete.compendios.map(c => [c.sufijo, c.documentos.length]));
const id = await P.importarArchivo(paqueteTxt);
assert.equal(id, ID);
assert.equal(R.todas()[ID]?.nombre, paquete.ambientacion.nombre);
for (const [suf, n] of Object.entries(esperado)) assert.equal(packs.get(`world.${ID}-${suf}`)?.docs.size, n, `compendio ${suf}`);
// Segunda importación: no pisa la primera, crea «<id>-2»
assert.equal(await P.importarArchivo(paqueteTxt), `${ID}-2`);
console.log(`✔ importarArchivo: ${Object.keys(esperado).length} compendios, ${Object.values(esperado).reduce((a, b) => a + b)} documentos; reimportar crea «${ID}-2»`);

// Coherencia de los documentos importados
const actores = [...packs.get(`world.${ID}-bestiario`).docs.values()];
assert.ok(actores.every(a => a.system.ambientacion === ID && a.system.pv.max > 0 && a.system.ataques.length));
const items = [...packs.get(`world.${ID}-equipo`).docs.values()];
assert.ok(items.every(i => i.flags["vieja-escuela-ve"].ambientacion === ID));
const imgs = paquete.compendios.flatMap(c => c.documentos.map(d => d.img)).filter(Boolean);
for (const img of new Set(imgs)) {
  if (img.startsWith("icons/svg/")) continue;
  await readFile(path.join(RAIZ, img.replace("systems/vieja-escuela-ve/", "")));  // falla si el icono no existe
}
console.log(`✔ documentos coherentes; ${new Set(imgs).size} iconos distintos presentes en el sistema`);

// ---------- 2. Exportar como módulo ----------
for (const k of [...packs.keys()]) if (k.startsWith(`world.${ID}-2-`)) packs.delete(k);
await P.exportarModulo(ID);
assert.ok(ultimoBlob, "no se generó el zip");
const zip = Buffer.from(await ultimoBlob.arrayBuffer());
await writeFile(path.join(DIR, `${MOD}.zip`), zip);
const tmp = await mkdtemp(path.join(tmpdir(), `${MOD}-`));
execFileSync("unzip", ["-q", path.join(DIR, `${MOD}.zip`), "-d", tmp]);
const manifiesto = JSON.parse(await readFile(path.join(tmp, MOD, "module.json"), "utf8"));
assert.equal(manifiesto.id, MOD);
console.log(`✔ exportarModulo: ${MOD}.zip (${(zip.length / 1024).toFixed(0)} KB)`);

// ---------- 2b. Libro en PDF desde la Forja ----------
globalThis.getComputedStyle = () => ({ getPropertyValue: (k) => ({ "--ve-acento": "#a3261b", "--ve-acento-2": "#263f63", "--ve-tinta": "#1b2130", "--ve-papel": "#ece3cc" })[k] ?? "" });
globalThis.fetch = async (url) => ({ ok: true, text: async () => readFile(path.join(RAIZ, String(url).replace(/^\/?systems\/vieja-escuela-ve\//, "")), "utf8") });
ultimoBlob = null;
await P.exportarPdf(ID);
const pdf = Buffer.from(await ultimoBlob.arrayBuffer());
assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
const pdfTmp = path.join(await mkdtemp(path.join(tmpdir(), "pdf-")), "libro.pdf");
await writeFile(pdfTmp, pdf);
const paginas = Number(/Pages:\s+(\d+)/.exec(execFileSync("pdfinfo", [pdfTmp]).toString())?.[1]);
const texto = execFileSync("pdftotext", [pdfTmp, "-"]).toString();
// Aliados y compañeros salen sin el prefijo, bajo su propio apartado
const visible = (nom) => nom.replace(/^(aliad[oa]|compañer[oa]):\s*/i, "").replace(/^./, (c) => c.toUpperCase());
const plano = texto.replace(/\s+/g, " ");
for (const doc of paquete.compendios.filter(c => c.type === "Actor").flatMap(c => c.documentos)) assert.ok(plano.includes(visible(doc.name)), `falta ${doc.name} en el PDF`);
await assert.rejects(P.exportarPdf("revisada"), /libros publicados/);
console.log(`✔ exportarPdf: ${paginas} páginas, ${(pdf.length / 1024).toFixed(0)} KB, con todo el bestiario; los juegos incluidos se rechazan`);

// ---------- 3. Mundo limpio con el módulo activo ----------
mundoNuevo();
const ganchos = {};
globalThis.Hooks = { once: (h, fn) => { (ganchos[h] ??= []).push(fn); } };
globalThis.CONFIG.viejaEscuela = {};
const contenido = await readFile(path.join(tmp, MOD, "contenido.json"), "utf8");
globalThis.fetch = async () => ({ ok: true, json: async () => JSON.parse(contenido) });
globalThis.game.viejaEscuela = { importarContenido: P.importarContenido };
await import(path.join(tmp, MOD, "ambientacion.mjs"));
ganchos.init.forEach(f => f());
R.invalidarCache();
assert.equal(R.todas()[ID]?.externa, true, "el módulo no registró la ambientación");
ajustes.ambientacion = ID;
for (const f of ganchos.ready) await f();
for (const [suf, n] of Object.entries(esperado)) assert.equal(packs.get(`world.${ID}-${suf}`)?.docs.size, n, `módulo: compendio ${suf}`);
console.log(`✔ módulo en mundo limpio: registra «${ID}» en init y crea sus compendios al abrir el mundo`);
