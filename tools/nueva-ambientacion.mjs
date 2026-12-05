/**
 * Andamiaje para una nueva versión de Vieja Escuela.
 *
 *   npm run nueva -- <id> [--desde revisada] [--nombre "Vieja Escuela Vikingos"] [--tema-nuevo]
 *
 * Crea:
 *   ambientaciones/<id>.json                  reglas y terminología (clonadas de --desde)
 *   src/packs/<id>-{clases,talentos,equipo,bestiario}/   carpetas de compendio vacías
 * Con --tema-nuevo, además:
 *   styles/temas/<id>.css                     esqueleto de tema con todas las variables
 *   templates/actor/cabeceras/<id>.hbs        cabecera propia
 *   y registra el tema en module/config/temas.mjs y system.json
 *
 * Después: edita el JSON (ver docs/AMBIENTACIONES.md), llena los compendios
 * (o créalos en Foundry y extráelos con `npm run unpack`), y ejecuta `npm run validar -- <id>`.
 * Para jugar sin tocar código basta con importar el JSON desde la Forja dentro de Foundry.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : d; };
const id = args.find(a => !a.startsWith("--") && !Object.values({ d: opt("desde"), n: opt("nombre") }).includes(a));
if (!id || !/^[a-z][a-z0-9-]*$/.test(id)) {
  console.error("Uso: npm run nueva -- <id-en-minúsculas> [--desde revisada] [--nombre \"Nombre\"] [--tema-nuevo]");
  process.exit(1);
}
const desde = opt("desde", "revisada");
const nombre = opt("nombre", `Vieja Escuela ${id[0].toUpperCase()}${id.slice(1)}`);
const temaNuevo = args.includes("--tema-nuevo");

const destino = path.join(RAIZ, "ambientaciones", `${id}.json`);
if (existsSync(destino)) { console.error(`Ya existe ${destino}`); process.exit(1); }
const base = JSON.parse(await readFile(path.join(RAIZ, "ambientaciones", `${desde}.json`), "utf8"));
const amb = { ...base, id, nombre, corto: nombre.replace(/^Vieja Escuela\s*/i, "") || nombre, integrada: false, tema: temaNuevo ? id : base.tema };
await writeFile(destino, JSON.stringify(amb, null, 2));
console.log(`✔ ambientaciones/${id}.json (clonada de ${desde})`);

for (const p of ["clases", "talentos", "equipo", "bestiario"]) {
  await mkdir(path.join(RAIZ, "src", "packs", `${id}-${p}`), { recursive: true });
}
console.log(`✔ src/packs/${id}-*`);

if (temaNuevo) {
  const css = `/* ${nombre} — describe aquí la idea visual en una línea (época, material, objeto de referencia). */
.ve-tema-${id}, body.ve-ui[data-ve-tema="${id}"] {
  --ve-papel: #efe6d2;        /* fondo de hoja y tarjetas */
  --ve-papel-2: #e4d8bd;      /* fondo secundario (navegación) */
  --ve-tinta: #1d1a16;        /* texto principal y líneas */
  --ve-tinta-suave: #5a5246;  /* etiquetas y pistas */
  --ve-acento: #a5281b;       /* color de la ambientación */
  --ve-acento-2: #6b5a3a;     /* segundo color */
  --ve-fuente-titulo: "IM Fell English", serif;
  --ve-fuente-texto: "EB Garamond", serif;
  --ve-fuente-num: "EB Garamond", serif;
  --ve-mayus-titulo: none;    /* uppercase para rótulos en mayúsculas */
  --ve-tracking-titulo: .02em;
  --ve-radio: 2px;
  --ve-textura: none;         /* gradientes o SVG en data-URI para el papel */
}
/* Decoración propia: títulos de bloque, navegación, tarjetas de chat… */
.ve-tema-${id} .ve-titulo-bloque { }
.ve-tema-${id} .ve-nav { }
.ve-tarjeta.ve-tema-${id} { }
/* Cabecera (templates/actor/cabeceras/${id}.hbs) */
.cab-${id} { }
`;
  await writeFile(path.join(RAIZ, "styles", "temas", `${id}.css`), css);
  const cab = await readFile(path.join(RAIZ, "templates", "actor", "cabeceras", "revisada.hbs"), "utf8");
  await writeFile(path.join(RAIZ, "templates", "actor", "cabeceras", `${id}.hbs`), cab.replaceAll("cab-revisada", `cab-${id}`));
  const temasPath = path.join(RAIZ, "module", "config", "temas.mjs");
  let temas = await readFile(temasPath, "utf8");
  temas = temas.replace("  // ↑ temas nuevos", `  ${JSON.stringify(id).replaceAll('"', "")}: ${JSON.stringify(nombre)},\n  // ↑ temas nuevos`);
  await writeFile(temasPath, temas);
  const sysPath = path.join(RAIZ, "system.json");
  const sys = JSON.parse(await readFile(sysPath, "utf8"));
  const css2 = `styles/temas/${id}.css`;
  if (!sys.styles.includes(css2)) sys.styles.splice(sys.styles.indexOf("styles/interfaz.css"), 0, css2);
  await writeFile(sysPath, JSON.stringify(sys, null, 2));
  console.log(`✔ tema «${id}»: styles/temas/${id}.css, cabecera y registro en temas.mjs / system.json`);
}

console.log(`
Siguientes pasos
  1. Ajusta ambientaciones/${id}.json (términos, atributos, progresión, recursos, reglas).
  2. Valida: npm run validar -- ${id}
  3. Pruébala sin compilar nada: Forja → Importar JSON → Activar.
  4. Para distribuirla integrada, añádela a tools/generador/content/ (ver docs/AMBIENTACIONES.md).`);
