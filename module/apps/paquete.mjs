/**
 * Exportación e importación de ambientaciones de la Forja:
 *  - Definición sola (.json).
 *  - Paquete completo (.json): definición + documentos de sus compendios de mundo.
 *  - Módulo de Foundry (.zip): instalable en cualquier mundo; registra la ambientación
 *    y ofrece importar sus compendios la primera vez.
 * También copia el contenido del juego base a compendios de mundo editables.
 */
import { SYSTEM_ID, slug } from "../helpers.mjs";
import { todas, obtener, invalidarCache, ambientacionDePack } from "../config/registry.mjs";
import { ORDEN_AMBIENTACIONES } from "../config/ambientaciones.mjs";
import { crearZip, descargar } from "./zip.mjs";
import { documentoDiario } from "../config/diario.mjs";
import { pdfAmbientacion } from "../config/pdf.mjs";

export const FORMATO = "vieja-escuela-ambientacion";
const CC = () => foundry.documents.collections.CompendiumCollection;

/** Definición limpia para exportar (sin marcas internas). */
export function definicionExportable(a) {
  const d = foundry.utils.deepClone(a);
  delete d.integrada; delete d.externa;
  return d;
}

/** Compendios de mundo que pertenecen a una ambientación. */
export function packsDeMundo(id) {
  return game.packs.filter(p => p.metadata.packageType === "world" && ambientacionDePack(p) === id);
}

/** Sufijo de un compendio (lo que va detrás de «<id>-»). */
function sufijo(pack, id) {
  const n = pack.metadata.name;
  return n.startsWith(`${id}-`) ? n.slice(id.length + 1) : n;
}

function limpiarDoc(o) {
  delete o.folder; delete o._stats; delete o.ownership; delete o.sort;
  return o;
}

export async function documentosDe(pack) {
  const docs = await pack.getDocuments();
  return docs.map(d => limpiarDoc(d.toObject()));
}

/** Crea el paquete completo de una ambientación. */
export async function crearPaquete(id, { conCompendios = true } = {}) {
  const a = obtener(id);
  const paquete = { formato: FORMATO, version: 2, sistema: game.system.version, exportado: new Date().toISOString(), ambientacion: definicionExportable(a), compendios: [] };
  if (conCompendios) {
    for (const pack of packsDeMundo(id)) {
      paquete.compendios.push({ sufijo: sufijo(pack, id), label: pack.metadata.label, type: pack.metadata.type, documentos: await documentosDe(pack) });
    }
    if (a.diario) incluirDiario(paquete, a);
  }
  return paquete;
}

/** Id fijo del diario de una ambientación, para que reimportar lo sustituya en lugar de duplicarlo. */
export const idDiario = (id) => `diario${String(id).replace(/[^a-zA-Z0-9]/g, "")}0000000000000000`.slice(0, 16);

/** Mete (o sustituye) el diario explicativo en el compendio de referencia del paquete. */
export function incluirDiario(paquete, a) {
  const doc = documentoDiario(a, { id: idDiario(a.id) });
  let ref = paquete.compendios.find(c => c.type === "JournalEntry" && c.sufijo === "referencia") ?? paquete.compendios.find(c => c.type === "JournalEntry");
  if (!ref) paquete.compendios.push(ref = { sufijo: "referencia", label: `${a.corto || a.nombre} · Referencia`, type: "JournalEntry", documentos: [] });
  ref.documentos = [doc, ...ref.documentos.filter(d => d._id !== doc._id && !d.flags?.[SYSTEM_ID]?.diario)];
  return paquete;
}

/**
 * Libro en PDF de una ambientación hecha con la Forja (propia o llegada en un módulo exportado de la Forja).
 * Los juegos incluidos vienen de libros publicados: no se exportan. Por lo mismo, los documentos copiados del juego base
 * (mismo id que en los compendios del sistema) se quedan fuera: el libro solo recoge el contenido propio.
 */
export async function exportarPdf(id) {
  const a = obtener(id);
  if (a.integrada !== false && !a.externa) throw new Error("los juegos incluidos provienen de libros publicados; el PDF solo se genera para ambientaciones de la Forja");
  ui.notifications.info(`Preparando el libro de «${a.corto || a.nombre}»…`);
  const paquete = await crearPaquete(id);
  if (a.base) {
    const delLibro = new Set();
    for (const pack of game.packs.filter(p => p.metadata.packageType === "system" && ambientacionDePack(p) === a.base)) for (const e of await pack.getIndex()) delLibro.add(e._id);
    for (const c of paquete.compendios) c.documentos = c.documentos.filter(d => !delLibro.has(d._id));
    paquete.compendios = paquete.compendios.filter(c => c.documentos.length);
  }
  // Colores reales del tema, con los retoques de la Forja ya aplicados
  const muestra = Object.assign(document.createElement("div"), { className: `vieja-escuela ve-hoja ve-tema-${a.tema} ve-amb-${a.id}`, hidden: true });
  document.body.append(muestra);
  const cs = getComputedStyle(muestra), v = (k) => cs.getPropertyValue(k).trim();
  const colores = { acento: v("--ve-acento"), acento2: v("--ve-acento-2"), tinta: v("--ve-tinta"), papel: v("--ve-papel") };
  muestra.remove();
  let emblemaSvg = "";
  const ruta = a.emblema || `systems/${SYSTEM_ID}/icons/emblemas/${a.integrada !== false && !a.externa ? a.id : a.base}.svg`;  // si no existe, portada sin emblema
  if (/\.svg$/i.test(ruta)) emblemaSvg = await fetch(ruta.startsWith("/") || /^https?:/.test(ruta) ? ruta : `/${ruta}`).then(r => (r.ok ? r.text() : "")).catch(() => "");
  const bytes = await pdfAmbientacion(paquete, { colores, emblemaSvg, fecha: new Date().toLocaleDateString() });
  descargar(bytes, `${slug(a.corto || a.nombre) || id}.pdf`, "application/pdf");
}

export async function exportarDefinicion(id) {
  foundry.utils.saveDataToFile(JSON.stringify(definicionExportable(obtener(id)), null, 2), "application/json", `ambientacion-${id}.json`);
}

export async function exportarPaquete(id) {
  const p = await crearPaquete(id);
  const n = p.compendios.reduce((s, c) => s + c.documentos.length, 0);
  foundry.utils.saveDataToFile(JSON.stringify(p), "application/json", `ambientacion-${id}-paquete.json`);
  ui.notifications.info(`Paquete exportado: definición y ${p.compendios.length} compendios (${n} documentos).`);
}

/** Exporta un módulo de Foundry (.zip) que se instala con el gestor de módulos o descomprimiéndolo en Data/modules. */
export async function exportarModulo(id, { autor = game.user.name } = {}) {
  const a = obtener(id);
  const p = await crearPaquete(id);
  const modId = `ve-${id}`;
  const manifiesto = {
    id: modId, title: `Vieja Escuela · ${a.nombre}`,
    description: `${a.genero ? a.genero + ". " : ""}Ambientación para el sistema Vieja Escuela creada con la Forja.${a.descripcion ? " " + a.descripcion : ""}`,
    version: String(a.version || "1.0.0"), authors: [{ name: autor }],
    compatibility: { minimum: "13", verified: "14" },
    relationships: { systems: [{ id: SYSTEM_ID, type: "system", compatibility: { minimum: game.system.version } }] },
    esmodules: ["ambientacion.mjs"], languages: []
  };
  const script = `// Generado por la Forja de Vieja Escuela (${new Date().toISOString().slice(0, 10)}).
const RAIZ = "modules/${modId}";
const ID = ${JSON.stringify(id)};

// La definición va incrustada para que esté disponible antes de que el sistema prepare sus ambientaciones.
const DEF = ${JSON.stringify(p.ambientacion)};

Hooks.once("init", () => {
  CONFIG.viejaEscuela ??= {};
  CONFIG.viejaEscuela.ambientaciones ??= {};
  CONFIG.viejaEscuela.ambientaciones[ID] = DEF;
});

// La primera vez que el DJ abre un mundo que usa esta ambientación, se ofrece importar sus compendios.
Hooks.once("ready", async () => {
  if (!game.user.isGM || game.system.id !== "${SYSTEM_ID}") return;
  if (game.settings.get("${SYSTEM_ID}", "ambientacion") !== ID) return;
  const res = await fetch(\`\${RAIZ}/contenido.json\`).catch(() => null);
  if (!res?.ok) return;
  const contenido = await res.json();
  if (!contenido.compendios?.length) return;
  await game.viejaEscuela.importarContenido?.(contenido, { preguntar: true });
});
`;
  const leeme = `# ${a.nombre}

Ambientación para el sistema **Vieja Escuela** (Foundry VTT), exportada desde la Forja.

- Género: ${a.genero || "—"}
- Tema base: ${a.tema}
- Licencia y créditos: ${a.licencia || "sin indicar"}

## Instalación

1. Descomprime esta carpeta en \`Data/modules/${modId}\` (o súbela como módulo propio).
2. Activa el módulo en un mundo del sistema Vieja Escuela.
3. Elige «${a.corto || a.nombre}» en *Configurar ajustes → Vieja Escuela → Elegir juego*.
4. La primera vez, el sistema ofrece crear sus compendios (${p.compendios.length}).
`;
  const zip = crearZip([
    { nombre: `${modId}/module.json`, datos: JSON.stringify(manifiesto, null, 2) },
    { nombre: `${modId}/ambientacion.mjs`, datos: script },
    { nombre: `${modId}/ambientacion.json`, datos: JSON.stringify(p.ambientacion, null, 2) },
    { nombre: `${modId}/contenido.json`, datos: JSON.stringify({ formato: FORMATO, version: 2, id, compendios: p.compendios }) },
    { nombre: `${modId}/README.md`, datos: leeme }
  ]);
  descargar(zip, `${modId}.zip`);
  ui.notifications.info(`Módulo «${modId}» exportado. Descomprímelo en Data/modules y actívalo en el mundo.`);
}

/** Guarda una definición entre las personalizadas del mundo. */
export async function guardarPersonalizada(id, def) {
  const todasP = foundry.utils.deepClone(game.settings.get(SYSTEM_ID, "ambientacionesPersonalizadas") ?? {});
  const limpio = definicionExportable(def);
  limpio.id = id;
  todasP[id] = limpio;
  await game.settings.set(SYSTEM_ID, "ambientacionesPersonalizadas", todasP);
  invalidarCache();
}

/** Identificador libre a partir de uno sugerido. */
export function idLibre(base) {
  let id = slug(base || "ambientacion") || "ambientacion";
  if (!/^[a-z]/.test(id)) id = `a-${id}`;
  const ocupado = (x) => !!todas()[x] || ORDEN_AMBIENTACIONES.includes(x);
  if (!ocupado(id)) return id;
  let n = 2;
  while (ocupado(`${id}-${n}`)) n++;
  return `${id}-${n}`;
}

/**
 * Crea (o completa) compendios de mundo con documentos.
 * @param {string} id  ambientación destino
 * @param {{sufijo:string,label:string,type:string,documentos:object[]}[]} compendios
 * @param {{reemplazar?: boolean}} [opciones]
 */
export async function crearCompendios(id, compendios, { reemplazar = false } = {}) {
  const a = obtener(id);
  let docsN = 0, packsN = 0;
  for (const c of compendios) {
    const name = `${id}-${slug(c.sufijo)}`.slice(0, 60);
    let pack = game.packs.get(`world.${name}`);
    if (pack && reemplazar) { await pack.deleteCompendium(); pack = null; }
    if (!pack) {
      const label = String(c.label ?? c.sufijo).replace(/^[^·]+·\s*/, "");
      pack = await CC().createCompendium({ name, label: `${a.corto} · ${label}`, type: c.type, flags: { [SYSTEM_ID]: { ambientacion: id } },
        ...(c.type === "Actor" ? { ownership: { PLAYER: "NONE", ASSISTANT: "OWNER" } } : {}) }); // bestiario: solo el director
      packsN++;
    }
    const Cls = CONFIG[c.type]?.documentClass;
    if (!Cls) continue;
    const existentes = new Set((await pack.getIndex()).map(e => e._id));
    const nuevos = (c.documentos ?? []).filter(d => !existentes.has(d._id)).map(d => {
      const o = limpiarDoc(foundry.utils.deepClone(d));
      if (c.type === "Item") foundry.utils.setProperty(o, `flags.${SYSTEM_ID}.ambientacion`, id);
      if (c.type === "Actor") foundry.utils.setProperty(o, "system.ambientacion", id);
      return o;
    });
    for (let i = 0; i < nuevos.length; i += 200) {
      await Cls.createDocuments(nuevos.slice(i, i + 200), { pack: pack.collection, keepId: true, veForzar: true });
    }
    docsN += nuevos.length;
  }
  return { packsN, docsN };
}

/** Importa un archivo de la Forja: definición sola o paquete. Devuelve el id creado. */
export async function importarArchivo(texto) {
  const datos = JSON.parse(texto);
  const esPaquete = datos?.formato === FORMATO;
  const def = esPaquete ? datos.ambientacion : datos;
  if (!def || typeof def !== "object" || !def.nombre) throw new Error("no parece una ambientación de Vieja Escuela");
  const original = def.id;
  const id = idLibre(def.id || def.corto || def.nombre);
  await guardarPersonalizada(id, { ...def, id });
  let extra = "";
  if (esPaquete && datos.compendios?.length) {
    const compendios = datos.compendios.map(c => ({ ...c, sufijo: c.sufijo ?? String(c.name ?? "").replace(`${original}-`, "") }));
    const { packsN, docsN } = await crearCompendios(id, compendios);
    extra = ` y ${packsN} compendios (${docsN} documentos)`;
  }
  ui.notifications.info(`Ambientación «${def.corto ?? def.nombre}» importada${extra}${id !== original ? ` como «${id}»` : ""}.`);
  return id;
}

/** Contenido de un módulo exportado: se importa al abrir el mundo, si el DJ quiere. */
export async function importarContenido(contenido, { preguntar = true } = {}) {
  const id = contenido.id;
  if (!todas()[id]) return;
  const faltan = contenido.compendios.filter(c => !game.packs.get(`world.${id}-${slug(c.sufijo)}`));
  if (!faltan.length) return;
  if (preguntar) {
    const n = faltan.reduce((s, c) => s + c.documentos.length, 0);
    const ok = await foundry.applications.api.DialogV2.confirm({
      window: { title: `Compendios de ${obtener(id).corto}` },
      content: `<p>El módulo trae ${faltan.length} compendios (${n} documentos) para esta ambientación. ¿Crearlos en el mundo ahora?</p>`,
      rejectClose: false
    });
    if (!ok) return;
  }
  const { packsN, docsN } = await crearCompendios(id, faltan);
  ui.notifications.info(`${packsN} compendios creados (${docsN} documentos).`);
}

/**
 * Copia el contenido del juego base (compendios del sistema) a compendios de mundo de la
 * ambientación, para poder editarlo. Los compendios del base con copia quedan ocultos.
 */
export async function copiarContenidoBase(id, { tipos = null, progreso = null } = {}) {
  const a = obtener(id);
  if (!a.base) throw new Error("esta ambientación no deriva de otra");
  const origen = game.packs.filter(p => p.metadata.packageType === "system" && ambientacionDePack(p) === a.base)
    .filter(p => !tipos || tipos.includes(sufijo(p, a.base)));
  // Los compendios del base ya pueden estar retirados de la sesión: se buscan también en la lista del sistema
  const ocultos = (game.system.packs ?? []).filter(m => String(m.name).startsWith(`${a.base}-`) && !origen.some(p => p.metadata.name === m.name));
  if (ocultos.length && !origen.length) throw new Error("los compendios del juego base no están cargados en esta sesión; recarga el mundo con esta ambientación activa");
  const compendios = [];
  let i = 0;
  for (const pack of origen) {
    progreso?.(++i, origen.length, pack.metadata.label);
    compendios.push({ sufijo: sufijo(pack, a.base), label: pack.metadata.label, type: pack.metadata.type, documentos: await documentosDe(pack) });
  }
  return crearCompendios(id, compendios);
}

