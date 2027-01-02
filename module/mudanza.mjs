/**
 * Mudanza de un mundo desde el identificador antiguo del sistema.
 * El sistema cambió de id porque en el catálogo de Foundry había otro con el mismo. Quien tenía un mundo cambia el id
 * en world.json y, al abrirlo, esto pasa al nuevo las rutas, los enlaces, los datos propios (flags) y los ajustes.
 */
import { t } from "./i18n.mjs";

let V, N, CLAVE;
const borrado = (o, k) => { if (globalThis._del) o[k] = _del; else { delete o[k]; o[`-=${k}`] = null; } }; // v13: «-=»
const huele = s => s.includes(`systems/${V}/`) || s.includes(`Compendium.${V}.`) || s.includes(`"${V}":`) || s.includes(`"sheetClass":"${V}.`);

/** Copia con las rutas, los enlaces y los flags del id nuevo. Dentro de una lista no hay fusión: la clave vieja se quita sin más. */
export function convertir(dato) {
  const s = JSON.stringify(dato);
  if (s === undefined || !huele(s)) return dato;
  const nuevo = JSON.parse(s.replaceAll(`systems/${V}/`, `systems/${N}/`).replaceAll(`Compendium.${V}.`, `Compendium.${N}.`).replaceAll(`"sheetClass":"${V}.`, `"sheetClass":"${N}.`));
  const pasa = (o, enLista) => {
    if (!o || typeof o !== "object") return;
    if (!Array.isArray(o) && o[V] && typeof o[V] === "object") {
      o[N] = { ...o[V], ...(o[N] ?? {}) };
      const viejo = o[V]; delete o[V]; pasa(o[N], enLista);
      if (!enLista && viejo) borrado(o, V);
    }
    for (const [k, v] of Object.entries(o)) if (k !== V && k !== N) pasa(v, enLista || Array.isArray(o));
  };
  pasa(nuevo, false);
  return nuevo;
}

/** Cambios de los campos propios de un documento (sin los documentos que lleva dentro). */
function propios(src, incrustados) {
  const c = {};
  for (const [k, v] of Object.entries(src)) {
    if (k === "_id" || k === "_stats" || incrustados.has(k) || v == null || typeof v === "number") continue;
    if (k === "command") { const x = String(v).replace(new RegExp(`(["'\`])${V}(?=[."'\`])`, "g"), `$1${N}`).replaceAll(`systems/${V}/`, `systems/${N}/`); if (x !== v) c[k] = x; continue; }
    const s = JSON.stringify(v);
    if (huele(s)) c[k] = convertir(v);
  }
  return c;
}

const incrustadosDe = doc => Object.entries(doc.constructor.metadata.embedded ?? {});
const sucio = doc => Object.keys(propios({ ...doc._source }, new Set())).length > 0;

const cuenta = { hechos: 0, fallos: 0 };
async function guarda(n, tarea) {
  try { await tarea(); cuenta.hechos += n; } catch (e) { cuenta.fallos += n; console.error(`${N} | mudanza`, e); }
}

async function mudarDentro(doc) {
  for (const [tipo, campo] of incrustadosDe(doc)) {
    if (tipo === "ActorDelta") { await mudarDelta(doc); continue; }
    const hijos = [...(doc[campo] ?? [])].filter(sucio);
    const cambios = hijos.map(h => ({ _id: h.id, ...propios(h._source, new Set(incrustadosDe(h).map(x => x[1]))) })).filter(c => Object.keys(c).length > 1);
    if (cambios.length) await guarda(cambios.length, () => doc.updateEmbeddedDocuments(tipo, cambios, { render: false }));
    for (const h of hijos) await mudarDentro(h);
  }
}

/** Fichas sin enlazar: lo suyo vive en la diferencia con el actor de origen. */
async function mudarDelta(ficha) {
  const delta = ficha.delta?._source, actor = ficha.actor;
  if (ficha.actorLink || !delta || !actor || !huele(JSON.stringify(delta))) return;
  const c = propios(delta, new Set(["items", "effects"]));
  if (Object.keys(c).length) await guarda(1, () => actor.update(c, { render: false }));
  for (const [tipo, campo] of [["Item", "items"], ["ActiveEffect", "effects"]]) {
    const cambios = (delta[campo] ?? []).filter(x => !x._tombstone).map(x => ({ _id: x._id, ...propios(x, new Set(["effects"])) })).filter(x => Object.keys(x).length > 1 && actor[campo].has(x._id));
    if (cambios.length) await guarda(cambios.length, () => actor.updateEmbeddedDocuments(tipo, cambios, { render: false }));
  }
}

async function mudarColeccion(docs, opciones = {}) {
  const Clase = docs[0]?.constructor, cola = docs.filter(sucio);
  if (!cola.length) return;
  const cambios = cola.map(d => ({ _id: d.id, ...propios(d._source, new Set(incrustadosDe(d).map(x => x[1]))) })).filter(c => Object.keys(c).length > 1);
  for (let i = 0; i < cambios.length; i += 50) { const lote = cambios.slice(i, i + 50); await guarda(lote.length, () => Clase.updateDocuments(lote, { render: false, ...opciones })); }
  for (const d of cola) await mudarDentro(d);
}

const coleccionesDelMundo = () => [...game.collections].filter(c => c.documentName !== "Setting");
const ajustesViejos = () => [...(game.settings.storage.get("world") ?? [])].filter(s => s.key?.startsWith(`${V}.`) && !s.user);
const sinMudar = () => ajustesViejos().length > 0 || coleccionesDelMundo().some(c => [...c].some(sucio));

/** Muda el mundo entero. Se puede repetir sin peligro. Devuelve { hechos, fallos }. */
export async function mudar() {
  if (!game.user.isGM) return null;
  Object.assign(cuenta, { hechos: 0, fallos: 0 });
  for (const c of coleccionesDelMundo()) await mudarColeccion([...c]);
  for (const p of game.packs.filter(p => p.metadata.packageType === "world")) {
    const docs = await p.getDocuments();
    if (!docs.some(sucio)) continue;
    const candado = p.locked;
    if (candado) await p.configure({ locked: false });
    await mudarColeccion(docs, { pack: p.collection });
    if (candado) await p.configure({ locked: true });
  }
  // Ajustes: los del núcleo que nombran hojas o compendios del sistema, y después los propios.
  for (const k of ["sheetClasses", "compendiumConfiguration"]) {
    if (!game.settings.settings.has(`core.${k}`)) continue;
    const v = JSON.stringify(game.settings.get("core", k) ?? {});
    if (v.includes(`"${V}.`)) await guarda(1, () => game.settings.set("core", k, JSON.parse(v.replaceAll(`"${V}.`, `"${N}.`))));
  }
  // Los que hacen algo al cambiar (uno recarga la página) van los últimos, con la mudanza ya dada por hecha.
  const alCambiar = s => Number(!!game.settings.settings.get(s.key.replace(V, N))?.onChange);
  const viejos = ajustesViejos().sort((a, b) => alCambiar(a) - alCambiar(b));
  let hecha = false;
  for (const s of viejos) {
    const k = s.key.slice(V.length + 1);
    if (!game.settings.settings.has(`${N}.${k}`)) continue;
    if (!hecha && alCambiar(s)) { await game.settings.set(N, CLAVE, true); hecha = true; }
    let v = s.value;
    if (typeof v === "string") try { v = JSON.parse(v); } catch { /* ya es texto */ }
    await guarda(1, () => game.settings.set(N, k, convertir(v)));
  }
  if (!hecha) await game.settings.set(N, CLAVE, true);
  return { ...cuenta };
}

/** En init: prepara la mudanza y su marca. */
export function registrarMudanza({ viejo, nuevo }) {
  V = viejo; N = nuevo; CLAVE = "mudanzaHecha";
  game.settings.register(N, CLAVE, { scope: "world", config: false, type: Boolean, default: false });
}

/** En ready: si el mundo viene del id antiguo, la ofrece al director y recarga. Devuelve true si hay mudanza en marcha. */
export async function ofrecerMudanza() {
  if (game.user !== game.users.activeGM || game.settings.get(N, CLAVE)) return false;
  if (!sinMudar()) { await game.settings.set(N, CLAVE, true); return false; }
  const si = await foundry.applications.api.DialogV2.confirm({
    window: { title: t("vieja-escuela.UI.MudanzaTitulo") }, content: `<p>${t("vieja-escuela.UI.MudanzaTexto", { viejo: V, nuevo: N })}</p>`, rejectClose: false
  });
  if (!si) return true;
  const r = await mudar();
  if (r.fallos) ui.notifications.error(t("vieja-escuela.UI.MudanzaFallos", r), { permanent: true });
  else { ui.notifications.info(t("vieja-escuela.UI.MudanzaHecha", r)); setTimeout(() => window.location.reload(), 1500); }
  return true;
}
