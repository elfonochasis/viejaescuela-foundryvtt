/**
 * Comprueba que una ambientación JSON es coherente antes de importarla en la Forja.
 *   npm run validar -- <id|ruta.json>     (sin argumentos valida todas)
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(RAIZ, "ambientaciones");
const ATR = ["fue", "des", "con", "int", "sab", "car"];
const METODOS = ["3d6x7", "3d6x6", "4d6dlx6", "4d6dlx7"];
const REINICIOS = ["sesion", "dia", "descanso", "aventura", "nunca"];
const USOS = ["gasto", "ventaja", "moneda", "contador", "repetir"];
const CORDURA = ["sab", "zombi", "calma", "mitos", "verano", "ninguno"];
const temasSrc = await readFile(path.join(RAIZ, "module", "config", "temas.mjs"), "utf8");
const TEMAS = [...temasSrc.matchAll(/^\s+([a-z0-9-]+):/gm)].map(m => m[1]);

function validar(a) {
  const e = [], w = [];
  const req = (c, msg) => { if (!c) e.push(msg); };
  req(typeof a.id === "string" && /^[a-z][a-z0-9-]*$/.test(a.id), "id: minúsculas, números y guiones");
  req(a.nombre, "nombre obligatorio");
  req(TEMAS.includes(a.tema), `tema desconocido «${a.tema}» (disponibles: ${TEMAS.join(", ")})`);
  if (a.atributos) {
    req(METODOS.includes(a.atributos.metodo), `atributos.metodo debe ser uno de ${METODOS.join(", ")}`);
    const t = a.atributos.tabla ?? [];
    req(Array.isArray(t) && t.every(f => Array.isArray(f) && f.length === 3), "atributos.tabla: filas [min, max, mod]");
    for (let v = 3; v <= 18; v++) if (!t.some(([mi, ma]) => v >= mi && v <= ma)) w.push(`atributos.tabla no cubre el valor ${v}`);
  }
  if (a.habilidades) {
    req(Array.isArray(a.habilidades.lista) && a.habilidades.lista.every(h => h.key && h.label), "habilidades.lista: [{key, label}]");
  }
  req(Array.isArray(a.ejes) && a.ejes.length && a.ejes.some(x => x.principal), "ejes: al menos uno y uno marcado como principal");
  const campos = a.progresion?.campos ?? [];
  req(Array.isArray(campos), "progresion.campos debe ser una lista");
  for (const c of campos) req(c.key && c.label, `progresion.campos: falta key/label en ${JSON.stringify(c)}`);
  for (const r of a.recursos ?? []) {
    req(r.key && r.label, `recurso sin key/label: ${JSON.stringify(r)}`);
    if (r.reinicio) req(REINICIOS.includes(r.reinicio), `recurso ${r.key}: reinicio «${r.reinicio}» no válido`);
    if (r.uso) req(USOS.includes(r.uso), `recurso ${r.key}: uso «${r.uso}» no válido`);
    if (typeof r.max === "string" && /[^\d@a-zA-Z_.,+\-*/() ]/.test(r.max)) e.push(`recurso ${r.key}: fórmula de máximo con caracteres extraños`);
  }
  if (a.cordura) req(CORDURA.includes(a.cordura.modo), `cordura.modo debe ser uno de ${CORDURA.join(", ")}`);
  const d = a.dificultad;
  if (d) req(Number.isFinite(d.base), "dificultad.base numérica");
  const ref = JSON.stringify(a.reglas ?? {});
  for (const m of ref.matchAll(/@mods\.([a-z]+)/g)) if (!ATR.includes(m[1])) e.push(`reglas: @mods.${m[1]} no es un atributo`);
  if (!a.licencia) w.push("licencia vacía: indica la del texto original (OGL, CC BY-SA…)");
  return { e, w };
}

const arg = process.argv[2];
const archivos = arg ? [arg.endsWith(".json") ? path.resolve(arg) : path.join(DIR, `${arg}.json`)]
  : (await readdir(DIR)).filter(f => f.endsWith(".json")).map(f => path.join(DIR, f));
let fallos = 0;
for (const f of archivos) {
  const a = JSON.parse(await readFile(f, "utf8"));
  const { e, w } = validar(a);
  console.log(`${e.length ? "✘" : "✔"} ${path.basename(f)}${w.length ? `  (${w.length} avisos)` : ""}`);
  e.forEach(x => console.log(`   error: ${x}`)); w.forEach(x => console.log(`   aviso: ${x}`));
  fallos += e.length;
}
process.exit(fallos ? 1 : 0);
