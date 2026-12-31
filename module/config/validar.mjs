/**
 * Validación de ambientaciones, compartida por la Forja (en Foundry) y por tools/validar-ambientacion.mjs (Node).
 * No depende de Foundry.
 */
import { TEMAS } from "./temas.mjs";
import { GRABADOS, TRAMAS } from "./aspecto.mjs";

export const ATRIBUTOS = ["fue", "des", "con", "int", "sab", "car"];
export const METODOS = { "3d6x7": "3d6 × 7, quedarse 6", "3d6x6": "3d6 × 6 en orden", "4d6dlx6": "4d6 (−menor) × 6", "4d6dlx7": "4d6 (−menor) × 7, quedarse 6" };
export const REINICIOS = { sesion: "Cada sesión", dia: "Cada día", descanso: "Al descansar", aventura: "Cada aventura", nunca: "Nunca" };
export const USOS = { gasto: "Se gasta", ventaja: "Da ventaja", moneda: "Moneda del destino", contador: "Contador", repetir: "Repetir tirada" };
export const CORDURA = { sab: "SAB (1d6, con 6 permanente)", zombi: "SAB + estados alterados", calma: "Puntos de Calma y pánico", mitos: "Estados por SAB y marcas", verano: "Instintos SAB, 1d3", ninguno: "Sin salud mental" };
export const FORMULA_SEGURA = /^[\d@a-zA-Z_.,+\-*/() ]*$/;

/**
 * @param {object} a  definición de ambientación
 * @param {{ids?: string[]}} [opciones]  ids ya ocupados (para avisar de duplicados)
 * @returns {{errores: string[], avisos: string[], detalles: {tipo: string, seccion: string, msg: string}[]}}
 */
export function validarAmbientacion(a, { ids = [] } = {}) {
  const errores = [], avisos = [], detalles = [];
  let sec = "identidad";
  const err = (msg) => { errores.push(msg); detalles.push({ tipo: "error", seccion: sec, msg }); };
  const av = (msg) => { avisos.push(msg); detalles.push({ tipo: "aviso", seccion: sec, msg }); };
  const req = (c, msg) => { if (!c) err(msg); };
  if (!a || typeof a !== "object") return { errores: ["la definición no es un objeto"], avisos, detalles: [{ tipo: "error", seccion: "json", msg: "la definición no es un objeto" }] };
  req(typeof a.id === "string" && /^[a-z][a-z0-9-]*$/.test(a.id), "Identificador: solo minúsculas, números y guiones, empezando por letra.");
  req(String(a.nombre ?? "").trim(), "Falta el nombre.");
  if (!String(a.corto ?? "").trim()) av("Sin nombre corto: se usará el nombre completo en las listas.");
  sec = "aspecto";
  req(TEMAS[a.tema], `Tema desconocido «${a.tema}».`);
  for (const [k, v] of Object.entries(a.colores ?? {})) {
    if (v && typeof v === "string" && /^(papel|tinta|tintaSuave|acento|acento2|linea)$/.test(k)) req(/^#[0-9a-f]{3,8}$/i.test(v), `Color ${k} no válido (${v}).`);
  }
  const s = a.aspecto ?? {};
  if (s.cabecera) req(TEMAS[s.cabecera], `Diseño de cabecera desconocido «${s.cabecera}».`);
  for (const [k, v] of Object.entries(s.iconos ?? {})) req(typeof v === "string" && !/[<>"'()\\]/.test(v), `Icono de la pestaña ${k} no válido.`);
  if (s.trama) req(TRAMAS[s.trama], `Trama desconocida «${s.trama}».`);
  if (s.grabado) req(GRABADOS[s.grabado], `Grabado desconocido «${s.grabado}».`);
  if (s.ornamento && /["\\;{}<>]/.test(s.ornamento)) err("El ornamento de los títulos no puede llevar comillas, llaves ni barras invertidas.");
  sec = "atributos";
  if (a.atributos) {
    req(METODOS[a.atributos.metodo], "Método de atributos desconocido.");
    const t = a.atributos.tabla ?? [];
    req(Array.isArray(t) && t.length && t.every(f => Array.isArray(f) && f.length === 3 && f.every(Number.isFinite)), "Tabla de modificadores: cada fila necesita mínimo, máximo y modificador numéricos.");
    const sinCubrir = [];
    for (let v = 3; v <= 18; v++) if (!t.some(([mi, ma]) => v >= mi && v <= ma)) sinCubrir.push(v);
    if (sinCubrir.length) av(`La tabla de modificadores no cubre ${sinCubrir.join(", ")} (valdrán +0).`);
    const solapes = [];
    for (let v = 3; v <= 18; v++) if (t.filter(([mi, ma]) => v >= mi && v <= ma).length > 1) solapes.push(v);
    if (solapes.length) av(`Valores en dos filas de la tabla: ${solapes.join(", ")} (se usa la primera).`);
  }
  sec = "habilidades";
  if (a.habilidades) {
    const l = a.habilidades.lista ?? [];
    req(Array.isArray(l) && l.every(h => h.key && h.label), "Cada habilidad necesita clave y nombre.");
    const dup = l.map(h => h.key).filter((k, i, arr) => arr.indexOf(k) !== i);
    if (dup.length) err(`Habilidades con la clave repetida: ${[...new Set(dup)].join(", ")}.`);
    if (!l.length) av("Habilidades activadas pero sin ninguna en la lista.");
  }
  sec = "ejes";
  req(Array.isArray(a.ejes) && a.ejes.length, "Hace falta al menos un eje de personaje (clase, origen…).");
  if (Array.isArray(a.ejes)) {
    req(a.ejes.filter(x => x.principal).length === 1, "Debe haber exactamente un eje principal.");
    for (const x of a.ejes) req(x.key && x.label, "Cada eje necesita clave y nombre.");
  }
  for (const c of a.progresion?.campos ?? []) req(c.key && c.label, "Cada campo de la tabla de avance necesita clave y nombre.");
  sec = "recursos";
  const claves = new Set();
  for (const r of a.recursos ?? []) {
    req(r.key && r.label, "Cada recurso necesita clave y nombre.");
    if (claves.has(r.key)) err(`Recurso repetido: ${r.key}.`);
    claves.add(r.key);
    if (r.reinicio) req(REINICIOS[r.reinicio], `Recurso ${r.key}: reinicio «${r.reinicio}» no válido.`);
    if (r.uso) req(USOS[r.uso], `Recurso ${r.key}: uso «${r.uso}» no válido.`);
    if (typeof r.max === "string") req(FORMULA_SEGURA.test(r.max), `Recurso ${r.key}: la fórmula del máximo tiene caracteres no permitidos.`);
  }
  sec = "firma";
  if (a.destacado && !claves.has(a.destacado)) av(`El recurso estrella «${a.destacado}» no existe: la cabecera no lo mostrará.`);
  if (a.subsistemas?.grupo && !a.subsistemas.grupo.recurso) av("El recurso del grupo necesita un nombre.");
  sec = "estados";
  if (a.cordura) req(CORDURA[a.cordura.modo], "Modo de salud mental desconocido.");
  sec = "atributos";
  if (a.dificultad) req(Number.isFinite(Number(a.dificultad.base)), "La dificultad base debe ser un número.");
  sec = "reglas";
  const R = a.reglas ?? {};
  for (const k of ["px", "descansoPV", "vendas", "carga"]) if (typeof R[k] === "string") req(FORMULA_SEGURA.test(R[k]), `Regla ${k}: fórmula con caracteres no permitidos.`);
  for (const m of JSON.stringify(R).matchAll(/@mods\.([a-z]+)/g)) if (!ATRIBUTOS.includes(m[1])) err(`Reglas: @mods.${m[1]} no es un atributo.`);
  if (R.critico !== undefined) req(Number(R.critico) >= 2 && Number(R.critico) <= 20, "El crítico debe estar entre 2 y 20.");
  if (R.nivelMax !== undefined) req(Number(R.nivelMax) >= 1, "El nivel máximo debe ser al menos 1.");
  sec = "identidad";
  if (!a.licencia) av("Licencia vacía: indica la del material original (OGL, CC BY-SA…) y sus autores.");
  if (ids.includes(a.id)) av(`Ya existe otra ambientación con el identificador «${a.id}».`);
  return { errores, avisos, detalles };
}
