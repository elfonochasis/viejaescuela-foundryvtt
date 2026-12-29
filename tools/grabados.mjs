#!/usr/bin/env node
/**
 * Material gráfico de las hojas, el chat y la Forja: icons/grabados/ y icons/tramas/.
 * Ninguna pieza está generada por IA; todas vienen de repositorios con licencia libre:
 *  - vintageart de WelshPixie (https://github.com/WelshPixie/vintageart), CC0 1.0: ornamentos de publicaciones del siglo XIX.
 *  - Kenney (https://kenney.nl), CC0 1.0: Cartography Pack y Crosshair Pack (descomprime «PNG/Black Retina.zip» antes).
 *  - Hero Patterns de Steve Schoger (https://heropatterns.com), CC BY 4.0, vía el paquete hero-patterns (MIT) de Alec Lomas.
 *
 * Los grabados se rasterizan a unas tres veces su tamaño en pantalla y se vuelven a vectorizar (potrace) y optimizar (svgo):
 * conservan el trazo y pesan una fracción. Las tramas se extraen tal cual en negro. Ambos se usan como máscaras CSS teñidas.
 *
 * Uso: VINTAGEART=… KENNEY=… HERO_PATTERNS=… node tools/grabados.mjs   (requiere rsvg-convert y python3 con Pillow)
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import potrace from "potrace";
import { optimize } from "svgo";
import { GRABADOS, TRAMAS } from "../module/config/aspecto.mjs";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FUENTES = { vintageart: process.env.VINTAGEART, kenney: process.env.KENNEY };
const HERO = process.env.HERO_PATTERNS;
for (const [k, v] of Object.entries({ ...FUENTES, hero_patterns: HERO })) {
  if (!v || !fs.existsSync(v)) { console.error(`Indica la carpeta de ${k} con ${k.toUpperCase()}=…`); process.exit(1); }
}
const CREDITO = { vintageart: "vintageart (WelshPixie), CC0 1.0", kenney: "Kenney, CC0 1.0" };

const trazar = (png) => new Promise((ok, mal) => potrace.trace(png, { threshold: 160, turdSize: 4, optTolerance: 0.4 }, (e, svg) => e ? mal(e) : ok(svg)));

// Grabados
const DG = path.join(RAIZ, "icons", "grabados");
fs.mkdirSync(DG, { recursive: true });
const lg = ["# Créditos de los grabados", "",
  "Ninguno está generado por IA. Proceden de dos repositorios con licencia **CC0 1.0** (dominio público):", "",
  "- **vintageart** de WelshPixie (https://github.com/WelshPixie/vintageart): ornamentos de revistas y publicaciones de finales del siglo XIX y principios del XX, ya en dominio público y pasados a vectores.",
  "- **Kenney** (https://kenney.nl): Cartography Pack y Crosshair Pack.", "",
  "Aquí se han revectorizado a tamaño de pantalla con `tools/grabados.mjs`.", "", "| Archivo | Pieza original | Fuente | Uso |", "|---|---|---|---|"];
for (const [id, g] of Object.entries(GRABADOS)) {
  const fuente = g.fuente ?? "vintageart", entrada = path.join(FUENTES[fuente], g.origen), png = path.join(DG, `${id}.png`);
  if (entrada.endsWith(".svg")) execFileSync("rsvg-convert", ["-h", String(g.alto), "-b", "white", entrada, "-o", png]);
  else execFileSync("python3", ["-c", `import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGBA"); fondo = Image.new("RGBA", im.size, "white"); fondo.alpha_composite(im)
h = int(sys.argv[3]); fondo.convert("L").resize((round(im.width * h / im.height), h), Image.LANCZOS).save(sys.argv[2])`, entrada, png, String(g.alto)]);
  const svg = (await trazar(png)).replace(/ fill="black"/, "");
  fs.unlinkSync(png);
  const { data } = optimize(svg, { multipass: true, floatPrecision: 1 });
  fs.writeFileSync(path.join(DG, `${id}.svg`), data);
  lg.push(`| \`${id}.svg\` | \`${g.origen}\` | ${CREDITO[fuente]} | ${g.label} (${g.uso}) |`);
  console.log(`grabado ${id}.svg  ${(data.length / 1024).toFixed(1)} KB`);
}
fs.writeFileSync(path.join(DG, "CREDITOS.md"), lg.join("\n") + "\n");

// Tramas: cada patrón de hero-patterns es una función que devuelve url('data:image/svg+xml,…') con el color y la opacidad
const DT = path.join(RAIZ, "icons", "tramas");
fs.mkdirSync(DT, { recursive: true });
const lt = ["# Créditos de las tramas", "",
  "Patrones de **Hero Patterns**, de Steve Schoger (https://heropatterns.com), con licencia **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/).",
  "Extraídos del paquete hero-patterns de Alec Lomas (MIT) con `tools/grabados.mjs`, en negro, para usarlos como máscaras teñidas con la paleta de cada tema. No están generados por IA.", "",
  "| Archivo | Patrón original | Uso |", "|---|---|---|"];
for (const [id, t] of Object.entries(TRAMAS)) {
  const js = fs.readFileSync(path.join(HERO, "src", "patterns", `${t.origen}.js`), "utf8");
  const m = js.match(/url\('data:image\/svg\+xml,(.*?)'\)/s);
  if (!m) throw new Error(`No encuentro el SVG de ${t.origen}`);
  const svg = decodeURIComponent(m[1].replace(/\$\{unhex\(\s*fill\s*\)\}/g, "000000").replace(/\$\{opacity\}/g, "1"));
  const { data } = optimize(svg, { multipass: true, floatPrecision: 1 });
  fs.writeFileSync(path.join(DT, `${id}.svg`), data);
  lt.push(`| \`${id}.svg\` | ${t.origen} | ${t.label} (${t.uso}) |`);
  console.log(`trama ${id}.svg  ${(data.length / 1024).toFixed(1)} KB`);
}
fs.writeFileSync(path.join(DT, "CREDITOS.md"), lt.join("\n") + "\n");
