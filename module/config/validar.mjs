/**
 * Validación de ambientaciones, compartida por la Forja (en Foundry) y por tools/validar-ambientacion.mjs (Node).
 * No depende de Foundry.
 */
import { TEMAS } from "./temas.mjs";
import { GRABADOS, TRAMAS } from "./aspecto.mjs";
import { t as tr, registraDatos } from "../i18n.mjs";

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
  if (!a || typeof a !== "object") return { errores: [tr("vieja-escuela.UI.LaDefinicionNoEsUnObjeto")], avisos, detalles: [{ tipo: "error", seccion: "json", msg: tr("vieja-escuela.UI.LaDefinicionNoEsUnObjeto") }] };
  req(typeof a.id === "string" && /^[a-z][a-z0-9-]*$/.test(a.id), tr("vieja-escuela.UI.IdentificadorSoloMinusculasNumerosYGuion"));
  req(String(a.nombre ?? "").trim(), tr("vieja-escuela.UI.FaltaElNombre"));
  if (!String(a.corto ?? "").trim()) av(tr("vieja-escuela.UI.SinNombreCortoSeUsaraEl"));
  sec = "aspecto";
  req(TEMAS[a.tema], tr("vieja-escuela.UI.TemaDesconocidoTema", { tema: a.tema }));
  for (const [k, v] of Object.entries(a.colores ?? {})) {
    if (v && typeof v === "string" && /^(papel|tinta|tintaSuave|acento|acento2|linea)$/.test(k)) req(/^#[0-9a-f]{3,8}$/i.test(v), tr("vieja-escuela.UI.ColorKNoValidoV", { k, v }));
  }
  const s = a.aspecto ?? {};
  if (s.cabecera) req(TEMAS[s.cabecera], tr("vieja-escuela.UI.DisenoDeCabeceraDesconocidoCabecera", { cabecera: s.cabecera }));
  for (const [k, v] of Object.entries(s.iconos ?? {})) req(typeof v === "string" && !/[<>"'()\\]/.test(v), tr("vieja-escuela.UI.IconoDeLaPestanaKNo", { k }));
  if (s.trama) req(TRAMAS[s.trama], tr("vieja-escuela.UI.TramaDesconocidaTrama", { trama: s.trama }));
  if (s.grabado) req(GRABADOS[s.grabado], tr("vieja-escuela.UI.GrabadoDesconocidoGrabado", { grabado: s.grabado }));
  if (s.ornamento && /["\\;{}<>]/.test(s.ornamento)) err(tr("vieja-escuela.UI.ElOrnamentoDeLosTitulosNo"));
  sec = "atributos";
  if (a.atributos) {
    req(METODOS[a.atributos.metodo], tr("vieja-escuela.UI.MetodoDeAtributosDesconocido"));
    const t = a.atributos.tabla ?? [];
    req(Array.isArray(t) && t.length && t.every(f => Array.isArray(f) && f.length === 3 && f.every(Number.isFinite)), tr("vieja-escuela.UI.TablaDeModificadoresCadaFilaNecesita"));
    const sinCubrir = [];
    for (let v = 3; v <= 18; v++) if (!t.some(([mi, ma]) => v >= mi && v <= ma)) sinCubrir.push(v);
    if (sinCubrir.length) av(tr("vieja-escuela.UI.LaTablaDeModificadoresNoCubre", { p: sinCubrir.join(", ") }));
    const solapes = [];
    for (let v = 3; v <= 18; v++) if (t.filter(([mi, ma]) => v >= mi && v <= ma).length > 1) solapes.push(v);
    if (solapes.length) av(tr("vieja-escuela.UI.ValoresEnDosFilasDeLa", { p: solapes.join(", ") }));
  }
  sec = "habilidades";
  if (a.habilidades) {
    const l = a.habilidades.lista ?? [];
    req(Array.isArray(l) && l.every(h => h.key && h.label), tr("vieja-escuela.UI.CadaHabilidadNecesitaClaveYNombre"));
    const dup = l.map(h => h.key).filter((k, i, arr) => arr.indexOf(k) !== i);
    if (dup.length) err(tr("vieja-escuela.UI.HabilidadesConLaClaveRepetidaP", { p: [...new Set(dup)].join(", ") }));
    if (!l.length) av(tr("vieja-escuela.UI.HabilidadesActivadasPeroSinNingunaEn"));
  }
  sec = "ejes";
  req(Array.isArray(a.ejes) && a.ejes.length, tr("vieja-escuela.UI.HaceFaltaAlMenosUnEje"));
  if (Array.isArray(a.ejes)) {
    req(a.ejes.filter(x => x.principal).length === 1, tr("vieja-escuela.UI.DebeHaberExactamenteUnEjePrincipal"));
    for (const x of a.ejes) req(x.key && x.label, tr("vieja-escuela.UI.CadaEjeNecesitaClaveYNombre"));
  }
  for (const c of a.progresion?.campos ?? []) req(c.key && c.label, tr("vieja-escuela.UI.CadaCampoDeLaTablaDe"));
  sec = "recursos";
  const claves = new Set();
  for (const r of a.recursos ?? []) {
    req(r.key && r.label, tr("vieja-escuela.UI.CadaRecursoNecesitaClaveYNombre"));
    if (claves.has(r.key)) err(tr("vieja-escuela.UI.RecursoRepetidoKey", { key: r.key }));
    claves.add(r.key);
    if (r.reinicio) req(REINICIOS[r.reinicio], tr("vieja-escuela.UI.RecursoKeyReinicioReinicioNoValido", { key: r.key, reinicio: r.reinicio }));
    if (r.uso) req(USOS[r.uso], tr("vieja-escuela.UI.RecursoKeyUsoUsoNoValido", { key: r.key, uso: r.uso }));
    if (typeof r.max === "string") req(FORMULA_SEGURA.test(r.max), tr("vieja-escuela.UI.RecursoKeyLaFormulaDelMaximo", { key: r.key }));
  }
  sec = "firma";
  if (a.destacado && !claves.has(a.destacado)) av(tr("vieja-escuela.UI.ElRecursoEstrellaDestacadoNoExiste", { destacado: a.destacado }));
  if (a.subsistemas?.grupo && !a.subsistemas.grupo.recurso) av(tr("vieja-escuela.UI.ElRecursoDelGrupoNecesitaUn"));
  sec = "estados";
  if (a.cordura) req(CORDURA[a.cordura.modo], tr("vieja-escuela.UI.ModoDeSaludMentalDesconocido"));
  sec = "atributos";
  if (a.dificultad) req(Number.isFinite(Number(a.dificultad.base)), tr("vieja-escuela.UI.LaDificultadBaseDebeSerUn"));
  sec = "reglas";
  const R = a.reglas ?? {};
  for (const k of ["px", "descansoPV", "vendas", "carga"]) if (typeof R[k] === "string") req(FORMULA_SEGURA.test(R[k]), tr("vieja-escuela.UI.ReglaKFormulaConCaracteresNo", { k }));
  for (const m of JSON.stringify(R).matchAll(/@mods\.([a-z]+)/g)) if (!ATRIBUTOS.includes(m[1])) err(tr("vieja-escuela.UI.ReglasModsPNoEsUn", { p: m[1] }));
  if (R.critico !== undefined) req(Number(R.critico) >= 2 && Number(R.critico) <= 20, tr("vieja-escuela.UI.ElCriticoDebeEstarEntre2"));
  if (R.nivelMax !== undefined) req(Number(R.nivelMax) >= 1, tr("vieja-escuela.UI.ElNivelMaximoDebeSerAl"));
  sec = "identidad";
  if (!a.licencia) av(tr("vieja-escuela.UI.LicenciaVaciaIndicaLaDelMaterial"));
  if (ids.includes(a.id)) av(tr("vieja-escuela.UI.YaExisteOtraAmbientacionConEl", { id: a.id }));
  return { errores, avisos, detalles };
}

registraDatos({ METODOS, REINICIOS, USOS, CORDURA });
