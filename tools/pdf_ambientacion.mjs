/**
 * Genera el libro PDF de un paquete de la Forja con el mismo código que usa Foundry (module/config/pdf.mjs).
 * Toma los colores del tema (styles/temas/<tema>.css) y el emblema del sistema.
 * Uso: node tools/pdf_ambientacion.mjs ambientaciones-forja/viejo-saurio/viejo-saurio.json [salida.pdf]
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pdfAmbientacion } from "../module/config/pdf.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const entrada = process.argv[2];
if (!entrada) { console.error("Uso: node tools/pdf_ambientacion.mjs <paquete.json> [salida.pdf]"); process.exit(2); }
const paquete = JSON.parse(await readFile(entrada, "utf8"));
const a = paquete.ambientacion;
if (paquete.formato !== "vieja-escuela-ambientacion" || a.integrada) { console.error("Solo paquetes de ambientaciones de la Forja: los juegos incluidos provienen de libros publicados."); process.exit(1); }
const css = await readFile(path.join(RAIZ, "styles", "temas", `${a.tema}.css`), "utf8").catch(() => "");
const v = (k) => new RegExp(`--ve-${k}:\\s*(#[0-9a-f]{6})`, "i").exec(css)?.[1];
const colores = { acento: v("acento"), acento2: v("acento-2"), tinta: v("tinta"), papel: v("papel") };
const emblemaSvg = a.emblema ? await readFile(path.join(RAIZ, a.emblema.replace(/^systems\/vieja-escuela-ve\//, "")), "utf8").catch(() => "") : "";
const bytes = await pdfAmbientacion(paquete, { colores, emblemaSvg, fecha: "" });
const salida = process.argv[3] ?? path.join(path.dirname(entrada), `${path.basename(entrada, ".json")}.pdf`);
await writeFile(salida, bytes);
console.log(`✔ ${path.relative(process.cwd(), salida)} (${(bytes.length / 1024).toFixed(0)} KB)`);
