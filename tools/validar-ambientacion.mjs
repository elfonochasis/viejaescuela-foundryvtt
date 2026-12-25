/**
 * Comprueba que una ambientación JSON es coherente antes de importarla en la Forja.
 *   npm run validar -- <id|ruta.json>     (sin argumentos valida todas; acepta paquetes de la Forja)
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(RAIZ, "ambientaciones");
const { validarAmbientacion } = await import(pathToFileURL(path.join(RAIZ, "module", "config", "validar.mjs")).href);
const validar = (a) => { const { errores, avisos } = validarAmbientacion(a); return { e: errores, w: avisos }; };

const arg = process.argv[2];
const archivos = arg ? [arg.endsWith(".json") ? path.resolve(arg) : path.join(DIR, `${arg}.json`)]
  : (await readdir(DIR)).filter(f => f.endsWith(".json")).map(f => path.join(DIR, f));
let fallos = 0;
for (const f of archivos) {
  const datos = JSON.parse(await readFile(f, "utf8"));
  const a = datos?.formato === "vieja-escuela-ambientacion" ? datos.ambientacion : datos;  // paquete de la Forja o definición sola
  const { e, w } = validar(a);
  console.log(`${e.length ? "✘" : "✔"} ${path.basename(f)}${w.length ? `  (${w.length} avisos)` : ""}`);
  e.forEach(x => console.log(`   error: ${x}`)); w.forEach(x => console.log(`   aviso: ${x}`));
  fallos += e.length;
}
process.exit(fallos ? 1 : 0);
