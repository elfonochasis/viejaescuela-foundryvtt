import { AMBIENTACIONES_INTEGRADAS, ORDEN_AMBIENTACIONES } from "./ambientaciones.mjs";
import { SYSTEM_ID } from "../helpers.mjs";

/** Valores por defecto que completan cualquier ambientación (integrada o creada con la Forja). */
export const AMBIENTACION_BASE = {
  id: "", nombre: "Nueva ambientación", corto: "Nueva", genero: "", tema: "revisada", licencia: "",
  terminos: { dj: "DJ", djLargo: "Director de Juego", pj: "Personaje", pjs: "Personajes", grupo: "Grupo", moneda: "", asalto: "asalto", asaltos: "asaltos", turno: "turno" },
  atributos: { metodo: "3d6x7", tabla: [[3, 3, -2], [4, 8, -1], [9, 12, 0], [13, 17, 1], [18, 18, 2]] },
  habilidades: null,
  dificultad: { base: 11, escala: [["Compleja", 11], ["Difícil", 14], ["Muy difícil", 17], ["Extrema", 20]] },
  ejes: [{ key: "clase", label: "Clase", principal: true }],
  progresion: { campos: [{ key: "atq", label: "Ataque", abbr: "ATQ" }, { key: "ins", label: "Instintos", abbr: "INS" }] },
  reglas: {
    pvInicial: "dgMax+con", pvSubida: "dg", defensa: { modo: "mod", base: 10 }, objetivoAtaque: "def", atq: true, ins: true, mov: 10, px: "10",
    carga: null, iniciativa: "des", critico: 20, nivelMax: 10, descansoPV: "@nivel", vendas: "1d4", muerteAsaltos: 10
  },
  recursos: [],
  cordura: { modo: "sab", perdida: "1d6", permanente: 6 },
  estados: ["incapacitado", "guardia-abierta", "sobrecargado", "envenenado", "aturdido", "derribado"],
  subsistemas: {},
  dinero: { modo: "monedas", formula: "3d6*10", moneda: "" },
  pnj: { generador: { atq: "@n", ins: "@n", pv: "@nd8", def: "10" } },
  colores: null
};

let _cache = null;

function personalizadas() {
  try {
    return game.settings.get(SYSTEM_ID, "ambientacionesPersonalizadas") ?? {};
  } catch (e) {
    return {};
  }
}

export function invalidarCache() {
  _cache = null;
}

/** Devuelve todas las ambientaciones disponibles, ya fusionadas con los valores base. */
export function todas() {
  if (_cache) return _cache;
  const out = {};
  for (const id of ORDEN_AMBIENTACIONES) out[id] = foundry.utils.mergeObject(foundry.utils.deepClone(AMBIENTACION_BASE), AMBIENTACIONES_INTEGRADAS[id], { inplace: false });
  // Ambientaciones que aportan módulos (exportadas desde la Forja como módulo de Foundry)
  for (const [id, def] of Object.entries(globalThis.CONFIG?.viejaEscuela?.ambientaciones ?? {})) {
    if (!def || typeof def !== "object" || out[id]) continue;
    out[id] = foundry.utils.mergeObject(foundry.utils.deepClone(AMBIENTACION_BASE), { ...def, id, integrada: true, externa: true }, { inplace: false });
  }
  for (const [id, def] of Object.entries(personalizadas())) {
    if (!def || typeof def !== "object") continue;
    out[id] = foundry.utils.mergeObject(foundry.utils.deepClone(AMBIENTACION_BASE), { ...def, id, integrada: false }, { inplace: false });
  }
  _cache = out;
  return out;
}

export function lista() {
  return Object.values(todas());
}

export function idActiva() {
  try {
    return game.settings.get(SYSTEM_ID, "ambientacion") || "revisada";
  } catch (e) {
    return "revisada";
  }
}

/** Ambientación por id; si no existe, la activa del mundo; si tampoco, la revisada. */
export function obtener(id) {
  const all = todas();
  return all[id] ?? all[idActiva()] ?? all.revisada;
}

export function activa() {
  return obtener(idActiva());
}

/**
 * Un mundo usa una sola ambientación: actores y objetos siguen siempre la del mundo.
 * (El campo system.ambientacion y la marca de los objetos solo registran su procedencia.)
 */
export function deActor(actor) {
  return activa();
}

export function deItem(item) {
  return activa();
}

/** Ids de la ambientación activa y de aquellas de las que deriva (variantes de la Forja). */
export function cadenaActiva() {
  const ids = [];
  let a = activa();
  while (a && !ids.includes(a.id)) { ids.push(a.id); a = a.base ? todas()[a.base] : null; }
  return ids;
}

/** Ambientación a la que pertenece un compendio (por su nombre o su marca), o null si es común. */
export function ambientacionDePack(pack) {
  const marca = pack?.metadata?.flags?.[SYSTEM_ID]?.ambientacion;
  if (marca) return marca;
  if (pack?.metadata?.packageType !== "system" || pack.metadata.packageName !== SYSTEM_ID) return null;
  const pref = String(pack.metadata.name ?? "").split("-")[0];
  return todas()[pref] ? pref : null;
}

/** Etiquetas útiles para plantillas. */
export function termino(amb, clave, porDefecto = "") {
  return amb?.terminos?.[clave] ?? porDefecto;
}

/** Recurso de la ambientación por clave. */
export function recurso(amb, clave) {
  return (amb?.recursos ?? []).find(r => r.key === clave) ?? null;
}

export function opcionesSelect() {
  return Object.fromEntries(lista().map(a => [a.id, a.integrada === false ? `${a.nombre} (personalizada)` : a.nombre]));
}

/**
 * Compendio de una categoría («clases», «talentos», «tablas»…) para una ambientación.
 * Busca el del sistema, luego uno de mundo creado con la Forja y, si la ambientación es
 * una variante, los de la ambientación de la que se clonó.
 */
export function compendio(amb, tipo) {
  const vistos = new Set();
  let a = typeof amb === "string" ? obtener(amb) : amb;
  while (a && !vistos.has(a.id)) {
    vistos.add(a.id);
    const p = game.packs.get(`${SYSTEM_ID}.${a.id}-${tipo}`) ?? game.packs.get(`world.${a.id}-${tipo}`);
    if (p) return p;
    a = a.base ? obtener(a.base) : null;
  }
  return null;
}
