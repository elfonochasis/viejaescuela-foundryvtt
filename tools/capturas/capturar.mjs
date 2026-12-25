/**
 * Genera las capturas del README: renderiza las plantillas reales con datos de los compendios
 * (render.mjs) y fotografía cada ambientación con Chrome.
 *   cd tools && npm install && npm run capturas
 * Usa el Chrome del sistema; indica otra ruta con CHROME=/ruta/al/navegador.
 */
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, "..", "..");
await import("./render.mjs");
const DEST = path.join(RAIZ, "docs", "capturas");
fs.mkdirSync(DEST, { recursive: true });
const candidatos = [process.env.CHROME, "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"].filter(Boolean);
const exe = candidatos.find(p => fs.existsSync(p));
if (!exe) { console.error("No encuentro Chrome. Indica la ruta con CHROME=…"); process.exit(1); }
const nav = await chromium.launch({ executablePath: exe, args: ["--allow-file-access-from-files", "--no-sandbox"] });
const pag = await nav.newPage({ viewport: { width: 1220, height: 900 }, deviceScaleFactor: 1 });
for (const f of fs.readdirSync(path.join(AQUI, "html")).filter(f => f.endsWith(".html") && (process.env.TODO || !f.endsWith("-otros.html")))) {
  await pag.goto(`file://${path.join(AQUI, "html", f)}`);
  await pag.evaluate(() => document.fonts.ready);
  await pag.waitForTimeout(400);
  // Igual que ActorSheetBase#_ajustarNombre: el nombre largo encoge hasta caber
  await pag.evaluate(() => { for (const el of document.querySelectorAll(".ve-cabecera .cab-nombre")) { el.style.fontSize = ""; const b = parseFloat(getComputedStyle(el).fontSize); let t = b; while (el.scrollWidth > el.clientWidth + 1 && t > b * .55) el.style.fontSize = `${--t}px`; } });
  const destino = f.endsWith("-otros.html") ? path.join(AQUI, "html", f.replace(".html", ".png")) : path.join(DEST, f.replace(".html", ".png"));
  await pag.screenshot({ path: destino, fullPage: true });
  console.log("captura:", path.relative(RAIZ, destino));
}
await nav.close();
