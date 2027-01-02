import { registraDatos } from "./i18n.mjs";
/** Utilidades compartidas del sistema Vieja Escuela. */
export const SYSTEM_ID = "vieja-escuela-ve", ID_ANTIGUO = "vieja-escuela";
export const RUTA = `systems/${SYSTEM_ID}`;
export const ATRIBUTOS = ["fue", "des", "con", "int", "sab", "car"];
export const NOMBRES_ATRIBUTO = { fue: "Fuerza", des: "Destreza", con: "Constitución", int: "Inteligencia", sab: "Sabiduría", car: "Carisma" };
export const ABREV_ATRIBUTO = { fue: "FUE", des: "DES", con: "CON", int: "INT", sab: "SAB", car: "CAR" };

/** Modificador de atributo a partir de la tabla de la ambientación. */
export function modificador(valor, atributos) {
  const tabla = atributos?.tabla ?? [];
  const v = Number(valor) || 0;
  for (const [min, max, mod] of tabla) if (v >= min && v <= max) return mod;
  if (!tabla.length) return 0;
  const ultimo = tabla[tabla.length - 1];
  const primero = tabla[0];
  if (v > ultimo[1]) {
    // "Cada 2 puntos por encima, +1 adicional" (Zombies, Péplum)
    const extra = atributos.extraCada2 ? Math.floor((v - ultimo[1]) / 2) : 0;
    const maxExtra = (atributos.maxExtra ?? []).find(([a, b]) => v >= a && v <= b);
    if (maxExtra) return maxExtra[2];
    return ultimo[2] + extra;
  }
  if (v < primero[0]) return primero[2];
  return 0;
}

/**
 * Evalúa una fórmula determinista ("@nivel*2 + @mods.int") con los datos indicados.
 * Admite funciones max/min/floor/ceil/round/abs. Devuelve 0 si la fórmula no es válida.
 */
export function evaluar(formula, datos = {}, porDefecto = 0) {
  if (formula === null || formula === undefined || formula === "") return porDefecto;
  if (typeof formula === "number") return formula;
  try {
    const expr = Roll.replaceFormulaData(String(formula), datos, { missing: "0" });
    if (/d\d/i.test(expr)) return porDefecto; // contiene dados: no es determinista
    const limpio = expr.replace(/\bmax\b|\bmin\b|\bfloor\b|\bceil\b|\bround\b|\babs\b/g, m => `Math.${m}`);
    if (/[^0-9+\-*/().,\sMathmaxinflorceiudbs]/.test(limpio)) return porDefecto;
    // v14 trae floor, max… propios y rechaza «Math.floor»; se prueba primero sin prefijo
    for (const e of [expr, limpio]) {
      try { const v = Roll.safeEval(e); if (Number.isFinite(v)) return v; } catch (err) { /* siguiente forma */ }
    }
    return porDefecto;
  } catch (err) {
    return porDefecto;
  }
}

/** Valor máximo de un dado ("d8" -> 8, "d6+1" -> 7). */
export function maxDado(dado) {
  if (!dado) return 0;
  const m = String(dado).match(/d(\d+)\s*([+-]\s*\d+)?/i);
  if (!m) return Number(dado) || 0;
  return Number(m[1]) + (m[2] ? Number(m[2].replace(/\s/g, "")) : 0);
}

const CADENA_DADOS = ["d4", "d6", "d8", "d10", "d12", "d20"];
/** Dado de uso: devuelve el siguiente dado menor o "" si se agota. */
export function degradarDado(dado) {
  const i = CADENA_DADOS.indexOf(String(dado).toLowerCase());
  if (i <= 0) return "";
  return CADENA_DADOS[i - 1];
}
export function mayorDado(a, b) {
  return maxDado(a) >= maxDado(b) ? a : b;
}

export function firmar(n) {
  const v = Number(n) || 0;
  return v >= 0 ? `+${v}` : `${v}`;
}

/** Vida restante para la barra de la cabecera: porcentaje (0-100) y tramo («bajo» por debajo de un tercio). */
export function vitalidad(valor, max) {
  const m = Number(max) || 0, pct = m > 0 ? Math.round(Math.min(1, Math.max(0, (Number(valor) || 0) / m)) * 100) : 0;
  return { pct, tramo: pct <= 33 ? "bajo" : pct <= 66 ? "medio" : "alto" };
}

export function aRomano(n) {
  const m = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let r = "", v = Math.max(0, Math.floor(n));
  if (v === 0) return "0";
  for (const [k, s] of m) while (v >= k) { r += s; v -= k; }
  return r;
}

export function escapar(s) {
  return foundry.utils.escapeHTML ? foundry.utils.escapeHTML(String(s ?? "")) : String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** Ruta usable en `url()` de una variable CSS: si es relativa, la resolvería la hoja de estilos (styles/…), no la página. */
export const urlCss = (p) => !p || /^([a-z][a-z0-9+.-]*:|\/)/i.test(p) || !globalThis.foundry?.utils?.getRoute ? p : foundry.utils.getRoute(p);

/** Ataque de PNJ a distancia, deducido de su nombre (los PNJ no guardan el tipo de sus ataques). */
const RE_DISTANCIA = /arco|pistol|rifle|fusil|rev[oó]lver|escopeta|ballesta|honda|dispar|rayo|l[aá]ser|ca[nñ][oó]n|ametrall|carabina|colt|arrojadiz|lanzad[ao]|\blanzar\b|cohete|granada|lanzallamas|mortero|dardo|pilum|shuriken|kunai|yumi|plasma|aliento|\bred\b/i;
export const esAtaqueDistancia = (nombre) => RE_DISTANCIA.test(String(nombre ?? ""));

export function icono(nombre) {
  return urlCss(`${RUTA}/icons/ui/${nombre}.svg`);
}

/** Normaliza texto para comparaciones (sin tildes, minúsculas). */
export function normalizar(s) {
  return String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

export function registrarHelpersHandlebars() {
  const H = Handlebars;
  H.registerHelper("ve-firmar", n => firmar(n));
  H.registerHelper("ve-signo", n => Math.sign(Number(n) || 0));
  H.registerHelper("ve-vida", (valor, max) => { const v = vitalidad(valor, max); return new H.SafeString(`data-vida="${v.tramo}" style="--ve-vida:${v.pct}%"`); });
  H.registerHelper("ve-romano", n => aRomano(n));
  H.registerHelper("ve-eq", (a, b) => a === b);
  H.registerHelper("ve-ne", (a, b) => a !== b);
  H.registerHelper("ve-gt", (a, b) => Number(a) > Number(b));
  H.registerHelper("ve-lt", (a, b) => Number(a) < Number(b));
  H.registerHelper("ve-and", (...a) => a.slice(0, -1).every(Boolean));
  H.registerHelper("ve-or", (...a) => a.slice(0, -1).some(Boolean));
  H.registerHelper("ve-not", a => !a);
  H.registerHelper("ve-pct", (v, m) => Math.max(0, Math.min(100, Math.round(((Number(v) || 0) / (Number(m) || 1)) * 100))));
  H.registerHelper("ve-icono", n => icono(n));
  H.registerHelper("ve-rango", (n) => Array.from({ length: Math.min(200, Math.max(0, Number(n) || 0)) }, (_, i) => i));
  H.registerHelper("ve-mas", (a, b) => (Number(a) || 0) + (Number(b) || 0));
  H.registerHelper("ve-concat", (...a) => a.slice(0, -1).map(x => x ?? "").join(""));
  H.registerHelper("ve-minus", s => String(s ?? "").toLowerCase());
  H.registerHelper("ve-corto", s => String(s ?? "").split(/\s*\/\s*/)[0]);
  H.registerHelper("ve-json", o => new H.SafeString(JSON.stringify(o ?? {}).replace(/&/g, "&amp;").replace(/'/g, "&#39;")));
  H.registerHelper("ve-default", (a, b) => (a === undefined || a === null || a === "" ? b : a));
  H.registerHelper("ve-svg", (n) => new H.SafeString(`<span class="ve-svg" style="--ve-svg:url('${icono(n)}')"></span>`));
}

/** Identificador seguro a partir de un texto ("Nueva Ambientación" -> "nueva-ambientacion"). */
export function slug(s) {
  return normalizar(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "x";
}

/**
 * Los formularios envían arrays como objetos {0:…,1:…}. Los convierte en arrays reales,
 * fusionando con el valor actual del documento para no perder campos no editados.
 */
/**
 * Un mismo campo puede estar dos veces en la hoja (nivel y PE en la cabecera y en Progresión, el recurso
 * destacado en la cabecera y en Recursos). El formulario junta los valores en una lista, la validación la
 * rechaza y se pierde todo el envío. Se queda el valor del que se ha editado o, si no, el guardado.
 */
export function unificarRepetidos(datos, { nombre = null, indice = -1, actual = () => undefined, esLista = () => false } = {}) {
  for (const [k, v] of Object.entries(datos)) {
    if (!Array.isArray(v) || esLista(k)) continue;
    // si el cambio vino de otro campo, manda lo guardado: la copia sin refrescar traería un valor viejo
    datos[k] = (k === nombre && indice >= 0 && indice < v.length) ? v[indice] : (actual(k) ?? v[0]);
  }
  return datos;
}

/** Aplica unificarRepetidos al formulario de una hoja de documento. */
export function unificarFormulario(event, form, formData, doc) {
  const campo = (k) => k.startsWith("system.") ? doc.system?.schema?.getField?.(k.slice(7)) : doc.schema?.getField?.(k);
  const F = foundry.data.fields;
  const nombre = event?.target?.name ?? null;
  const indice = nombre ? [...form.elements].filter(e => e.name === nombre).indexOf(event.target) : -1;
  unificarRepetidos(formData.object, {
    nombre, indice,
    actual: (k) => foundry.utils.getProperty(doc, k),
    esLista: (k) => { const c = campo(k); return c instanceof F.ArrayField || c instanceof F.SetField; }
  });
  // un número fuera de los límites del campo haría fallar la validación y se perdería todo el envío
  for (const [k, v] of Object.entries(formData.object)) {
    if (typeof v !== "number") continue;
    const c = campo(k);
    if (c instanceof F.NumberField) formData.object[k] = Math.min(c.max ?? Infinity, Math.max(c.min ?? -Infinity, v));
  }
}

export function arreglarArrays(data, doc, rutas) {
  for (const ruta of rutas) {
    const v = foundry.utils.getProperty(data, ruta);
    if (!v || Array.isArray(v) || typeof v !== "object") continue;
    const actual = foundry.utils.deepClone(foundry.utils.getProperty(doc, ruta) ?? []);
    for (const [k, val] of Object.entries(v)) {
      const i = Number(k);
      if (!Number.isInteger(i)) continue;
      actual[i] = (val && typeof val === "object" && !Array.isArray(val)) ? { ...(actual[i] ?? {}), ...val } : val;
    }
    foundry.utils.setProperty(data, ruta, actual);
  }
  return data;
}

/** Aplica el modo de mensaje actual (v14: messageMode; v13: rollMode). */
export function aplicarModoMensaje(datos) {
  // El modo pisa los destinatarios: un susurro que ya sabe para quién es se queda como está.
  if (datos.whisper?.length) return datos;
  if (typeof ChatMessage.applyMode === "function") {
    let modo;
    try { modo = game.settings.get("core", "messageMode"); } catch (e) { modo = undefined; }
    return ChatMessage.applyMode(datos, modo);
  }
  return ChatMessage.applyRollMode(datos, game.settings.get("core", "rollMode")); // v13:
}

registraDatos({ NOMBRES_ATRIBUTO });
