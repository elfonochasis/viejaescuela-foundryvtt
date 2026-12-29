#!/usr/bin/env node
/**
 * Grabados de época para hojas, chat y Forja (icons/grabados/).
 *
 * Origen: «vintageart» de WelshPixie (https://github.com/WelshPixie/vintageart), CC0 1.0: ornamentos de revistas y
 * publicaciones de finales del siglo XIX y principios del XX ya en dominio público y pasados a vectores.
 * Nada de este material está generado por IA.
 *
 * Cada pieza se rasteriza a unas tres veces su tamaño en pantalla y se vuelve a vectorizar (potrace) y optimizar (svgo):
 * el trazo del grabado se conserva y el archivo pesa una fracción. Se usan como máscaras CSS, teñidas con el color del tema.
 *
 * Uso: VINTAGEART=/ruta/a/vintageart node tools/grabados.mjs   (requiere rsvg-convert)
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import potrace from "potrace";
import { optimize } from "svgo";
import { GRABADOS } from "../module/config/aspecto.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ORIGEN = process.env.VINTAGEART;
if (!ORIGEN || !fs.existsSync(ORIGEN)) { console.error("Indica la carpeta de vintageart con VINTAGEART=…"); process.exit(1); }
const DESTINO = path.join(RAIZ, "icons", "grabados");
fs.mkdirSync(DESTINO, { recursive: true });

const trazar = (png) => new Promise((ok, mal) => potrace.trace(png, { threshold: 160, turdSize: 4, optTolerance: 0.4 }, (e, svg) => e ? mal(e) : ok(svg)));

const lineas = ["# Créditos de los grabados", "", "Todos proceden de **vintageart** de WelshPixie (https://github.com/WelshPixie/vintageart), publicado con licencia **CC0 1.0**:",
  "ornamentos de revistas y publicaciones de finales del siglo XIX y principios del XX, ya en dominio público y pasados a vectores. Ninguno está generado por IA.",
  "Aquí se han revectorizado a tamaño de pantalla con `tools/grabados.mjs`.", "", "| Archivo | Pieza original | Uso |", "|---|---|---|"];
for (const [id, g] of Object.entries(GRABADOS)) {
  const png = path.join(DESTINO, `${id}.png`);
  execFileSync("rsvg-convert", ["-h", String(g.alto), "-b", "white", path.join(ORIGEN, g.origen), "-o", png]);
  const svg = (await trazar(png)).replace(/ fill="black"/, "");
  fs.unlinkSync(png);
  const { data } = optimize(svg, { multipass: true, floatPrecision: 1 });
  fs.writeFileSync(path.join(DESTINO, `${id}.svg`), data);
  lineas.push(`| \`${id}.svg\` | \`${g.origen}\` | ${g.label} (${g.uso}) |`);
  console.log(`${id}.svg  ${(data.length / 1024).toFixed(1)} KB`);
}
fs.writeFileSync(path.join(DESTINO, "CREDITOS.md"), lineas.join("\n") + "\n");
