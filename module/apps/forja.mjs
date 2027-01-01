import { criaturaEquilibrada, PAPELES } from "../config/equilibrio.mjs";
import { revisarFirma } from "../config/firma.mjs";
import { PERFILES, aplicarPerfil } from "../config/perfiles.mjs";
import { SYSTEM_ID, RUTA, escapar, slug } from "../helpers.mjs";
import { todas, obtener, invalidarCache, AMBIENTACION_BASE, idActiva } from "../config/registry.mjs";
import { ESTADOS, AMBIENTACIONES_INTEGRADAS, ORDEN_AMBIENTACIONES } from "../config/ambientaciones.mjs";
import { TEMAS } from "../config/temas.mjs";
import { validarAmbientacion, METODOS, REINICIOS, USOS, CORDURA } from "../config/validar.mjs";
import { SelectorAmbientacion, emblema } from "./selector.mjs";
import { pintarVistaPrevia } from "./forja-vista.mjs";
import { paginasReglas, documentoDiario } from "../config/diario.mjs";
import { TEXTURAS, MARCOS, NAVS, ORNAMENTOS, GRABADOS, TRAMAS, ALINEACIONES, FILTROS, PESTANAS_ICONO, cabeceraDe, iconoPestana } from "../config/aspecto.mjs";
export { contraste } from "./forja-vista.mjs";
import {
  guardarPersonalizada, idLibre, exportarDefinicion, exportarPaquete, exportarModulo, exportarPdf, importarArchivo,
  packsDeMundo, copiarContenidoBase, crearCompendios, definicionExportable
} from "./paquete.mjs";
import { t as tr, registraDatos } from "../i18n.mjs";

const { ApplicationV2, HandlebarsApplicationMixin, DialogV2 } = foundry.applications.api;

/** Fuentes incluidas en el sistema (styles/fonts.css). */
export const FUENTES = ["Abril Fatface", "Alegreya", "Alfa Slab One", "Archivo", "Audiowide", "Bangers", "Barlow Condensed", "Bebas Neue", "Black Ops One", "Bodoni Moda", "Bungee", "Caveat Brush", "Chakra Petch",
  "Cinzel", "Comic Neue", "Cormorant Garamond", "Cormorant SC", "Courier Prime", "Creepster", "Crimson Pro", "EB Garamond", "Fredericka the Great", "Grenze Gotisch", "IBM Plex Mono", "IM Fell DW Pica",
  "IM Fell English", "Jura", "Libre Caslon Text", "Libre Franklin", "Londrina Solid", "Lora", "MedievalSharp", "Old Standard TT", "Oswald", "Permanent Marker", "Pirata One", "Poiret One",
  "Rubik Dirt", "Rye", "Saira Condensed", "Saira Stencil One", "Shippori Mincho", "Space Grotesk", "Special Elite", "Uncial Antiqua", "VT323"];

/** Secciones del editor, en el orden de la barra lateral. */
const SECCIONES = [
  { id: "identidad", label: "Identidad", icono: "fa-id-card", grupo: "Mundo" },
  { id: "terminos", label: "Terminología", icono: "fa-language", grupo: "Mundo" },
  { id: "diario", label: "Diario", icono: "fa-book-open-reader", grupo: "Mundo" },
  { id: "compendios", label: "Compendios", icono: "fa-book", grupo: "Mundo" },
  { id: "aspecto", label: "Aspecto", icono: "fa-palette", grupo: "Aspecto" },
  { id: "atributos", label: "Atributos", icono: "fa-dice-d20", grupo: "Reglas" },
  { id: "habilidades", label: "Habilidades", icono: "fa-list-check", grupo: "Reglas" },
  { id: "ejes", label: "Ejes y avance", icono: "fa-stairs", grupo: "Reglas" },
  { id: "reglas", label: "Reglas", icono: "fa-scale-balanced", grupo: "Reglas" },
  { id: "recursos", label: "Recursos", icono: "fa-gem", grupo: "Reglas" },
  { id: "estados", label: "Estados y mente", icono: "fa-brain", grupo: "Reglas" },
  { id: "firma", label: "Firma", icono: "fa-fingerprint", grupo: "Reglas" },
  { id: "cambios", label: "Cambios", icono: "fa-code-compare", grupo: "Avanzado" },
  { id: "json", label: "JSON", icono: "fa-code", grupo: "Avanzado" }
];

const TERMINOS = [["dj", "Director (corto)", "DJ"], ["djLargo", "Director (largo)", "Director de Juego"], ["pj", "Personaje", "Personaje"], ["pjs", "Personajes", "Personajes"],
  ["grupo", "Grupo", "Grupo"], ["nivel", "Nivel", "nivel"], ["moneda", "Moneda", "mo"], ["asalto", "Asalto", "asalto"], ["asaltos", "Asaltos", "asaltos"], ["turno", "Turno", "turno"],
  ["rotulo", "Rótulo de la cabecera (temas Oeste y Cosmo)", "Se busca"], ["rotuloPx", "Rótulo de la experiencia (temas Oeste, Conflicto y Misterio)", "Recompensa"],
  ["poderes", "Bloque de poderes en la hoja", "Poderes y magia"],
  ["exito", "Veredicto: éxito", "Éxito"], ["critico", "Veredicto: crítico", "¡Crítico!"], ["fallo", "Veredicto: fallo", "Fallo"], ["pifia", "Veredicto: pifia", "Pifia"]];

/** Filas que se editan como tablas: ruta en la definición y columnas. */
const TABLAS = {
  "atributos.tabla": { columnas: ["min", "max", "mod"], comoArray: true, nueva: [9, 12, 0] },
  "dificultad.escala": { columnas: ["nombre", "valor"], comoArray: true, nueva: ["Nueva", 15] },
  "habilidades.lista": { columnas: ["key", "label", "hint"], nueva: { key: "", label: "", hint: "" } },
  "ejes": { columnas: ["key", "label", "principal"], nueva: { key: "", label: "" } },
  "progresion.campos": { columnas: ["key", "label", "abbr", "tipo"], nueva: { key: "", label: "", abbr: "" } },
  "recursos": { columnas: ["key", "label", "abbr", "max", "reinicio", "uso", "barra"], nueva: { key: "", label: "", abbr: "", max: "", reinicio: "sesion", uso: "gasto", barra: true } },
  "diario.paginas": { columnas: ["titulo", "html"], nueva: { titulo: "Nueva página", html: "<p></p>" } }
};

/** Qué partes de la definición edita cada sección (para marcar cambios y copiar de otro juego). */
export const RUTAS_SECCION = {
  identidad: ["nombre", "corto", "genero", "licencia", "descripcion", "version", "emblema"],
  aspecto: ["tema", "colores", "fuentes", "aspecto"], terminos: ["terminos"], atributos: ["atributos", "dificultad"],
  habilidades: ["habilidades"], ejes: ["ejes", "progresion"], reglas: ["reglas", "dinero", "pnj"], recursos: ["recursos"], estados: ["cordura", "estados"], firma: ["destacado", "subsistemas.grupo", "subsistemas.trasfondosNombrados", "subsistemas.debilidades"], diario: ["diario"]
};

/** Paletas listas para usar (papel, tinta, tinta suave, acento, acento 2, líneas). */
export const PALETAS = [
  { nombre: "Pergamino", c: ["#efe3c8", "#2a1d12", "#6f5a40", "#9b2c1d", "#4d5b3a", "#3d2e20"] },
  { nombre: "Tinta y sangre", c: ["#f3efe6", "#151313", "#5e5752", "#a3121b", "#3b3633", "#1f1c1a"] },
  { nombre: "Bosque", c: ["#e8ecdf", "#1c2419", "#55624c", "#2f6b3a", "#8a6d2f", "#2b3527"] },
  { nombre: "Mar del norte", c: ["#e6edf0", "#14212b", "#4e6170", "#1f5f8b", "#9c6b2e", "#22323f"] },
  { nombre: "Desierto", c: ["#f1dfbf", "#33200f", "#7d5c3a", "#b5541c", "#5c6b3d", "#4a3320"] },
  { nombre: "Neón", c: ["#0e0f1a", "#e8e6ff", "#8b88b5", "#ff2e88", "#27e1c1", "#3b3d63"] },
  { nombre: "Ámbar", c: ["#141008", "#ffcf7a", "#a5844a", "#ff9d00", "#6fd3a0", "#4a3a1c"] },
  { nombre: "Papel de periódico", c: ["#eeebe3", "#1b1b1b", "#62605b", "#2c2c2c", "#9a1c1c", "#3a3a3a"] }
];

/** Diferencias entre dos definiciones en las rutas de una sección: [{ruta, antes, ahora}]. */
export function diferencias(d, base, rutas) {
  const out = [];
  const igual = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  const visitar = (ruta, a, b) => {
    const objeto = (v) => v && typeof v === "object" && !Array.isArray(v);
    if (objeto(a) || objeto(b)) {
      const claves = new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})]);
      for (const k of claves) visitar(`${ruta}.${k}`, a?.[k], b?.[k]);
      return;
    }
    if (!igual(a, b) && !(a == null && (b === "" || b === null)) && !(b == null && (a === "" || a === null))) out.push({ ruta, antes: a, ahora: b });
  };
  for (const r of rutas) visitar(r, foundry.utils.getProperty(base, r), foundry.utils.getProperty(d, r));
  return out;
}

/** Nombre legible de una ruta de la definición («colores.papel» → «Color · papel»). */
const NOMBRES_RUTA = {
  destacado: "Recurso estrella", subsistemas: "Subsistema",
  nombre: "Nombre", corto: "Nombre corto", genero: "Género", licencia: "Licencia", descripcion: "Descripción", version: "Versión", emblema: "Emblema", tema: "Tema base",
  colores: "Color", fuentes: "Fuente", aspecto: "Aspecto", terminos: "Término", atributos: "Atributos", dificultad: "Dificultad", habilidades: "Habilidades",
  ejes: "Ejes", progresion: "Tabla de avance", reglas: "Regla", dinero: "Dinero", pnj: "PNJ", recursos: "Recursos", cordura: "Salud mental", estados: "Estados"
};
export function etiquetaRuta(ruta) {
  const [raiz, ...resto] = ruta.split(".");
  return [NOMBRES_RUTA[raiz] ?? raiz, ...resto].join(" · ");
}
const esColor = (v) => typeof v === "string" && /^#[0-9a-f]{3,8}$/i.test(v);

const resumir = (v) => {
  if (v === undefined || v === null || v === "") return "—";
  if (Array.isArray(v)) return v.length > 3 ? `${v.length} elementos` : v.map(x => (typeof x === "object" ? (x.label ?? x.key ?? JSON.stringify(x)) : x)).join(", ");
  if (typeof v === "object") return JSON.stringify(v).slice(0, 60);
  if (typeof v === "boolean") return v ? tr("vieja-escuela.UI.Si2") : "no";
  return String(v).slice(0, 80);
};

/**
 * La Forja de ambientaciones: clona un juego, ajusta su aspecto, terminología y reglas,
 * prueba el resultado en una vista previa en vivo y lo exporta (JSON, paquete o módulo).
 */
export class ForjaAmbientaciones extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "ve-forja",
    classes: ["vieja-escuela", "ve-forja"],
    tag: "form",
    window: { title: "vieja-escuela.UI.ForjaDeAmbientaciones", icon: "fa-solid fa-hammer", resizable: true },
    position: { width: 1180, height: 780 },
    form: { handler: ForjaAmbientaciones.#guardar, submitOnChange: false, closeOnSubmit: false },
    actions: {
      elegir: ForjaAmbientaciones.#elegir, seccion: ForjaAmbientaciones.#seccion,
      nueva: ForjaAmbientaciones.#nueva, clonar: ForjaAmbientaciones.#clonar, importar: ForjaAmbientaciones.#importar,
      exportarJson: ForjaAmbientaciones.#exportarJson, exportarPaquete: ForjaAmbientaciones.#exportarPaquete, exportarModulo: ForjaAmbientaciones.#exportarModulo, exportarPdf: ForjaAmbientaciones.#exportarPdf,
      eliminar: ForjaAmbientaciones.#eliminar, activar: ForjaAmbientaciones.#activar, descartar: ForjaAmbientaciones.#descartar,
      fila: ForjaAmbientaciones.#fila, quitarFila: ForjaAmbientaciones.#quitarFila, subirFila: ForjaAmbientaciones.#subirFila,
      copiarRecurso: ForjaAmbientaciones.#copiarRecurso, restablecer: ForjaAmbientaciones.#restablecer,
      crearCompendios: ForjaAmbientaciones.#crearCompendios, copiarBase: ForjaAmbientaciones.#copiarBase, abrirPack: ForjaAmbientaciones.#abrirPack,
      formatearJson: ForjaAmbientaciones.#formatearJson, aplicarJson: ForjaAmbientaciones.#aplicarJson,
      elegirEmblema: ForjaAmbientaciones.#elegirEmblema, alternarHabilidades: ForjaAmbientaciones.#alternarHabilidades,
      plantillaTabla: ForjaAmbientaciones.#plantillaTabla,
      deshacer: ForjaAmbientaciones.#deshacer, rehacer: ForjaAmbientaciones.#rehacer, bajarFila: ForjaAmbientaciones.#bajarFila, duplicarFila: ForjaAmbientaciones.#duplicarFila,
      revertirRuta: ForjaAmbientaciones.#revertirRuta, copiarSeccion: ForjaAmbientaciones.#copiarSeccion, paleta: ForjaAmbientaciones.#paleta,
      copiarPortapapeles: ForjaAmbientaciones.#copiarPortapapeles, pegarPortapapeles: ForjaAmbientaciones.#pegarPortapapeles,
      vistaTab: ForjaAmbientaciones.#vistaTab, irSeccion: ForjaAmbientaciones.#irSeccion, elegirIconoPestana: ForjaAmbientaciones.#elegirIconoPestana, crearDiario: ForjaAmbientaciones.#crearDiario,
      crearCriatura: ForjaAmbientaciones.#crearCriatura, aplicarPerfil: ForjaAmbientaciones.#aplicarPerfil,
      plegarLista: ForjaAmbientaciones.#plegarLista
    }
  };

  static PARTS = { cuerpo: { template: `${RUTA}/templates/apps/forja.hbs`, scrollable: [".ve-forja-lista ul", ".ve-forja-campos"] } };

  seleccion = null;
  seccion = "identidad";
  filtro = "";
  /** Copia de trabajo de la ambientación seleccionada (personalizada). */
  borrador = null;
  sucio = false;
  /** Historial para deshacer y rehacer (instantáneas JSON del borrador). */
  _historial = [];
  _futuro = [];
  _ultimo = null;
  /** Pestaña de la vista previa: hoja, chat o selector. */
  vista = "hoja";
  /** Biblioteca plegada a una tira de emblemas: deja sitio al editor. Se recuerda en este navegador. */
  listaPlegada = (() => { try { return localStorage.getItem("ve-forja-lista-plegada") === "1"; } catch { return false; } })();

  static #plegarLista() {
    this.listaPlegada = !this.listaPlegada;
    try { localStorage.setItem("ve-forja-lista-plegada", this.listaPlegada ? "1" : "0"); } catch { /* sin almacenamiento: dura lo que la ventana */ }
    this.element.querySelector(".ve-forja-raiz")?.classList.toggle("lista-plegada", this.listaPlegada);
  }

  /* ------------------------------------------------------------------ */
  /*  Contexto                                                           */
  /* ------------------------------------------------------------------ */

  get seleccionada() { return obtener(this.seleccion); }

  _cargarBorrador() {
    const sel = this.seleccionada;
    this.borrador = definicionExportable(sel);
    this.sucio = false;
    this._historial = []; this._futuro = [];
    this._ultimo = JSON.stringify(this.borrador);
  }

  /** Guarda en el historial el estado anterior si el borrador ha cambiado. */
  _registrar() {
    const ahora = JSON.stringify(this.borrador);
    if (ahora === this._ultimo) return;
    if (this._ultimo) this._historial.push(this._ultimo);
    if (this._historial.length > 100) this._historial.shift();
    this._ultimo = ahora;
    this._futuro = [];
    this._pintarHistorial();
  }

  _pintarHistorial() {
    const el = this.element;
    if (!el) return;
    el.querySelector("[data-action=deshacer]")?.toggleAttribute("disabled", !this._historial.length);
    el.querySelector("[data-action=rehacer]")?.toggleAttribute("disabled", !this._futuro.length);
  }

  /** Definición con la que comparar: el juego base, o la plantilla en blanco. */
  get referencia() {
    const sel = this.seleccionada;
    if (sel.base && todas()[sel.base]) return obtener(sel.base);
    if (sel.integrada === false) return AMBIENTACION_BASE;
    return sel;
  }

  async _prepareContext() {
    const all = todas();
    if (!this.seleccion || !all[this.seleccion]) { this.seleccion = idActiva(); this.borrador = null; }
    const sel = all[this.seleccion];
    if (!this.borrador || this.borrador.id !== sel.id) this._cargarBorrador();
    const d = this.borrador;
    const editable = sel.integrada === false;
    const { errores, avisos, detalles } = validarAmbientacion(d, { ids: Object.keys(all).filter(x => x !== d.id) });
    const ref = this.referencia;
    const cambiosPorSeccion = Object.fromEntries(Object.entries(RUTAS_SECCION).map(([s, rutas]) => [s, editable ? diferencias(d, ref, rutas) : []]));
    const nCambios = Object.values(cambiosPorSeccion).reduce((n, l) => n + l.length, 0);
    const q = this.filtro.trim().toLowerCase();
    const item = (a) => ({
      id: a.id, nombre: a.corto || a.nombre, genero: a.genero, tema: a.tema, emblema: emblema(a), sel: a.id === this.seleccion,
      activa: a.id === idActiva(), externa: !!a.externa, base: a.base ? obtener(a.base).corto : "", sucia: a.id === this.seleccion && this.sucio,
      oculto: !!q && !`${a.nombre} ${a.corto} ${a.genero} ${a.id}`.toLowerCase().includes(q)
    });
    const valores = Object.values(all);
    const sel2 = (o, v) => Object.entries(o).map(([value, label]) => ({ value, label, sel: value === v }));
    const filas = (ruta) => {
      const t = TABLAS[ruta];
      const datos = foundry.utils.getProperty(d, ruta) ?? [];
      return datos.map((r, i) => ({ i, ruta, ...(t.comoArray ? Object.fromEntries(t.columnas.map((c, k) => [c, r[k]])) : r) }));
    };
    // Mapa de la tabla de modificadores: qué modificador da cada valor de 3 a 18
    const tabla = d.atributos?.tabla ?? [];
    const mapa = Array.from({ length: 16 }, (_, k) => {
      const v = k + 3;
      const f = tabla.filter(([mi, ma]) => v >= mi && v <= ma);
      const mod = f[0]?.[2];
      return { v, mod: mod === undefined ? "·" : (mod > 0 ? `+${mod}` : String(mod)), falta: !f.length, doble: f.length > 1, signo: mod > 0 ? "pos" : mod < 0 ? "neg" : "" };
    });
    const R = d.reglas ?? {};
    const packs = packsDeMundo(sel.id).map(p => ({ collection: p.collection, label: p.metadata.label, type: p.metadata.type, n: p.index.size }));
    const recursosDisponibles = [];
    for (const id of ORDEN_AMBIENTACIONES) for (const r of AMBIENTACIONES_INTEGRADAS[id].recursos ?? []) recursosDisponibles.push({ value: `${id}:${r.key}`, label: `${r.label} (${AMBIENTACIONES_INTEGRADAS[id].corto})` });
    return {
      listaPlegada: this.listaPlegada,
      secciones: SECCIONES.map((s, i) => ({
        ...s, activa: s.id === this.seccion, cabecera: s.grupo !== SECCIONES[i - 1]?.grupo ? s.grupo : null,
        errores: detalles.filter(x => x.seccion === s.id && x.tipo === "error").length,
        avisos: detalles.filter(x => x.seccion === s.id && x.tipo === "aviso").length,
        cambiada: (cambiosPorSeccion[s.id]?.length ?? 0) > 0, n: s.id === "cambios" ? nCambios : 0
      })),
      detalles: detalles.map(x => ({ ...x, etiqueta: SECCIONES.find(s => s.id === x.seccion)?.label ?? x.seccion })),
      refNombre: ref === AMBIENTACION_BASE ? tr("vieja-escuela.UI.LaPlantillaEnBlanco") : (ref.corto || ref.nombre),
      cambios: Object.entries(cambiosPorSeccion).filter(([, l]) => l.length).map(([s, l]) => ({
        seccion: s, label: SECCIONES.find(x => x.id === s)?.label, lista: l.map(c => ({ ruta: c.ruta, etiqueta: etiquetaRuta(c.ruta), antes: resumir(c.antes), ahora: resumir(c.ahora), colorAntes: esColor(c.antes) ? c.antes : "", colorAhora: esColor(c.ahora) ? c.ahora : "" }))
      })),
      nCambios, puedeDeshacer: this._historial.length > 0, puedeRehacer: this._futuro.length > 0,
      paletas: PALETAS.map((p, i) => ({ i, nombre: p.nombre, c: p.c })),
      otrosJuegos: Object.values(all).filter(a => a.id !== sel.id).map(a => ({ id: a.id, nombre: a.corto || a.nombre })),
      vista: this.vista, [`vista_${this.vista}`]: true,
      modificada: sel.modificada ? new Date(sel.modificada).toLocaleDateString() : "",
      seccion: this.seccion, [`s_${this.seccion}`]: true,
      integradas: valores.filter(a => a.integrada !== false && !a.externa).map(item),
      externas: valores.filter(a => a.externa).map(item),
      personalizadas: valores.filter(a => a.integrada === false).map(item),
      filtro: this.filtro,
      sel, d, editable, puedePdf: sel.integrada === false || !!sel.externa, sucio: this.sucio, esActiva: sel.id === idActiva(), errores, avisos, valido: !errores.length,
      origen: sel.externa ? tr("vieja-escuela.UI.DeUnModulo") : editable ? "personalizada" : "integrada",
      baseNombre: sel.base ? obtener(sel.base).nombre : "",
      ...this._contextoFirma(d, sel),
      emblema: emblema(d),
      temas: sel2(TEMAS, d.tema),
      ...this._contextoDiseno(d),
      diarioPaginas: (d.diario?.paginas ?? []).map((pg, i) => ({ i, ruta: "diario.paginas", titulo: pg.titulo, html: pg.html })),
      diarioReglas: d.diario?.reglas !== false, diarioTitulo: d.diario?.titulo ?? "",
      diarioGenerado: this.seccion === "diario" ? paginasReglas(d).map(p => p.name) : [],
      fuentes: ["titulo", "rotulos", "texto", "numeros"].map(k => ({ k, label: { titulo: tr("vieja-escuela.UI.Titulos"), rotulos: tr("vieja-escuela.UI.RotulosYBotones"), texto: tr("vieja-escuela.UI.Texto"), numeros: tr("vieja-escuela.UI.Numeros") }[k], opciones: FUENTES.map(f => ({ value: f, sel: d.fuentes?.[k] === f })) })),
      colores: [["papel", "Papel", "#efe6d2"], ["tinta", "Tinta", "#1d1a16"], ["tintaSuave", tr("vieja-escuela.UI.TintaSuave"), "#6b5f50"], ["acento", "Acento", "#a5281b"], ["acento2", tr("vieja-escuela.UI.Acento2"), "#6b5a3a"], ["linea", tr("vieja-escuela.UI.Lineas"), "#3a3329"]]
        .map(([k, label, def]) => ({ k, label, valor: d.colores?.[k] || "", muestra: d.colores?.[k] || def })),
      terminos: TERMINOS.map(([k, label, ph]) => ({ k, label, ph, valor: d.terminos?.[k] ?? "" })),
      metodos: sel2(METODOS, d.atributos?.metodo),
      tablaMods: filas("atributos.tabla"), mapa, escala: filas("dificultad.escala"),
      usaHabilidades: !!d.habilidades, habilidades: d.habilidades ? filas("habilidades.lista") : [],
      ejes: filas("ejes"), campos: filas("progresion.campos"),
      recursos: filas("recursos").map(r => ({ ...r, reinicios: sel2(REINICIOS, r.reinicio || "sesion"), usos: sel2(USOS, r.uso || "gasto") })),
      recursosDisponibles,
      R, defensaModo: R.defensa?.modo ?? "mod", defensaBase: R.defensa?.base ?? 10,
      opcIniciativa: sel2({ des: tr("vieja-escuela.UI.OrdenPorDes"), "1d20+des": "1d20 + mod. DES", "des+nivel": "DES + nivel", "1d20+des+nivel": "1d20 + DES + nivel" }, R.iniciativa ?? "des"),
      opcPvInicial: sel2({ "dgMax+con": tr("vieja-escuela.UI.MaxDelDaCon"), "dgMax+4+con": tr("vieja-escuela.UI.MaxDelDa4Con"), "pvBase+con": tr("vieja-escuela.UI.PvDeLaClaseCon"), "1d6+4+con": "1d6 + 4 + CON" }, R.pvInicial ?? "dgMax+con"),
      perfiles: Object.entries(PERFILES).map(([value, p]) => ({ value, label: `${p.label} (${p.inspirado})`, efecto: p.efecto })),
      opcCriticoDano: sel2({ "": tr("vieja-escuela.UI.DanoMaximo1SiElArma"), maxx2: tr("vieja-escuela.UI.DanoMaximo2") }, R.criticoDano ?? ""),
      opcDinero: sel2({ monedas: tr("vieja-escuela.UI.MonedasDineroInicialTirado"), nivel: tr("vieja-escuela.UI.NivelDeVidaSinContarMonedas"), ninguno: tr("vieja-escuela.UI.SinDineroTruequeORecursos") }, d.dinero?.modo ?? "monedas"),
      opcPvSubida: sel2({ dg: "DA", "dg+con": "DA + CON", "mitad(dg+con)": "(DA + CON) / 2", eje: tr("vieja-escuela.UI.SegunLaTablaPv"), dgReparto: tr("vieja-escuela.UI.DaRepartidoConOtroRecurso"), "": tr("vieja-escuela.UI.NoSuben") }, R.pvSubida ?? ""),
      opcCordura: sel2(CORDURA, d.cordura?.modo ?? "sab"),
      estados: Object.entries(ESTADOS).map(([id, e]) => ({ id, label: e.label ?? id, img: `systems/${SYSTEM_ID}/icons/estados/${id}.svg`, sel: (d.estados ?? []).includes(id), hint: e.efecto ?? "" }))
        .sort((a, b) => a.label.localeCompare(b.label)),
      packs, puedeCopiarBase: editable && !!sel.base,
      calc: this._calcular(), papeles: Object.entries(PAPELES).map(([value, p]) => ({ value, label: p.label, sel: value === (this.calcPapel ?? "normal") })),
      calcNivel: this.calcNivel ?? 1, bestiario: packs.find(p => p.type === "Actor")?.collection ?? "",
      json: JSON.stringify(d, null, 2)
    };
  }

  /* ------------------------------------------------------------------ */
  /*  Renderizado y eventos                                              */
  /* ------------------------------------------------------------------ */

  _onRender(context, options) {
    super._onRender?.(context, options);
    const el = this.element;
    this._pintarVista();
    if (this._escuchando) return;
    this._escuchando = true;
    // Edición en vivo: cada cambio actualiza el borrador, la vista previa y la validación
    el.addEventListener("input", (ev) => {
      if (ev.target.matches(".ve-forja-buscar")) return this._filtrar(ev.target.value);
      if (ev.target.matches("[name=perfilGenero]")) return this._pintarPerfil(ev.target);
      if (ev.target.matches("[data-calc]")) return this._pintarCalculo();
      // Mover un selector de color activa ese color
      if (ev.target.matches("input[type=color]")) { const chk = ev.target.closest(".ve-forja-color")?.querySelector("input[type=checkbox]"); if (chk) chk.checked = true; }
      if (ev.target.closest(".ve-forja-campos") && !ev.target.matches("[name=json]")) this._sincronizar({ vista: true });
    });
    el.addEventListener("change", (ev) => {
      if (ev.target.matches("[name=perfilGenero]")) return this._pintarPerfil(ev.target);
      if (ev.target.matches("[data-calc]")) return this._pintarCalculo();
      if (ev.target.matches(".ve-forja-buscar") || ev.target.matches("[name=json]") || ev.target.matches("[name=copiarRecursoDe], [name=copiarDe]")) return;
      if (ev.target.closest(".ve-forja-campos")) {
        this._sincronizar({ vista: true, validar: true }); this._registrar();
        // La muestra de cabecera es la plantilla real: cambiar de tema o de diseño exige volver a pintarla
        if (["tema", "aspecto.cabecera"].includes(ev.target.name) || ev.target.name?.startsWith("aspecto.iconos.") || ev.target.name?.startsWith("terminos.rotulo")) this.render();
      }
    });
    el.addEventListener("keydown", (ev) => {
      if (!(ev.ctrlKey || ev.metaKey)) return;
      const k = ev.key.toLowerCase();
      if (k === "s") { ev.preventDefault(); ev.stopPropagation(); this.submit(); }
      // Deshacer/rehacer de la Forja salvo dentro del editor JSON (que tiene el suyo)
      if (ev.target.matches("[name=json]")) return;
      if (k === "z" && !ev.shiftKey) { ev.preventDefault(); ForjaAmbientaciones.#deshacer.call(this); }
      if ((k === "z" && ev.shiftKey) || k === "y") { ev.preventDefault(); ForjaAmbientaciones.#rehacer.call(this); }
    });
  }

  /** Sección «Firma»: lo que hace única a la ambientación (module/config/firma.mjs). */
  _contextoFirma(d, sel) {
    const firma = revisarFirma(d, sel.base ? obtener(sel.base) : null);
    const grupo = d.subsistemas?.grupo ?? {};
    return {
      firma, firmaOk: firma.filter(f => f.ok).length, firmaTotal: firma.length,
      opcDestacado: (d.recursos ?? []).map(r => ({ value: r.key, label: r.label, sel: r.key === d.destacado })),
      grupoF: { recurso: grupo.recurso ?? "", abbr: grupo.abbr ?? "", baseNombre: grupo.baseNombre ?? "", manual: grupo.relleno === "manual" },
      bioF: (d.subsistemas?.trasfondosNombrados ?? []).join(", "), debilidadesF: !!d.subsistemas?.debilidades
    };
  }

  /** Calculadora de criaturas (sección Compendios): valores con el nivel y el papel elegidos. */
  _calcular() {
    return criaturaEquilibrada(this.calcNivel ?? 1, this.calcPapel ?? "normal");
  }

  _pintarPerfil(sel) {
    const p = PERFILES[sel.value];
    const caja = this.element.querySelector(".ve-forja-perfil-efecto");
    if (caja) caja.textContent = p ? tr("vieja-escuela.UI.EfectoInspiradoEnInspirado", { efecto: p.efecto, inspirado: p.inspirado }) : "";
  }

  _pintarCalculo() {
    const caja = this.element.querySelector(".ve-forja-calc");
    if (!caja) return;
    this.calcNivel = Number(caja.querySelector("[data-calc=nivel]").value) || 0;
    this.calcPapel = caja.querySelector("[data-calc=papel]").value;
    const c = this._calcular();
    const pon = (k, v) => { const e = caja.querySelector(`[data-salida=${k}]`); if (e) e.textContent = v; };
    pon("atq", c.atq); pon("pv", c.pv); pon("def", c.def); pon("dano", c.ataques > 1 ? `${c.dano} ×${c.ataques}` : c.dano);
    pon("horror", `${c.cordura.dificultad} · ${c.cordura.perdida}`); pon("nota", c.nota);
  }

  _onClose(options) {
    super._onClose?.(options);
    this._escuchando = false;
  }

  _filtrar(valor) {
    this.filtro = valor;
    const q = valor.trim().toLowerCase();
    for (const li of this.element.querySelectorAll(".ve-forja-lista li[data-id]")) {
      li.hidden = !!q && !li.dataset.busqueda.includes(q);
    }
  }

  /** Lee el formulario de la sección visible y lo vuelca en el borrador. */
  _sincronizar({ vista = false, validar = false } = {}) {
    if (!this.borrador || this.seleccionada.integrada !== false) return;
    const form = this.element;
    const FDE = foundry.applications?.ux?.FormDataExtended ?? globalThis.FormDataExtended;
    const datos = foundry.utils.expandObject(new FDE(form).object);
    delete datos.json; delete datos.filtro; delete datos.name; delete datos.system;  // name y system: campos de la muestra de cabecera
    const d = this.borrador;
    const s = this.seccion;
    const fijar = (ruta, v) => foundry.utils.setProperty(d, ruta, v);
    // Las claves se respetan tal cual (las usan los actores); solo se generan si están vacías
    const clave = (k, label) => String(k ?? "").trim().replace(/[^\w]/g, "") || camel(label || "campo");
    const num = (v, def = null) => (v === "" || v === null || v === undefined || Number.isNaN(Number(v))) ? def : Number(v);
    const tabla = (ruta) => {
      const t = TABLAS[ruta];
      const filas = Object.entries(foundry.utils.getProperty(datos.filas ?? {}, ruta) ?? {}).sort((a, b) => Number(a[0]) - Number(b[0])).map(([, f]) => f);
      return filas.map(f => t.comoArray ? t.columnas.map(c => (c === "nombre" ? String(f[c] ?? "") : num(f[c], 0))) : f);
    };
    if (s === "identidad") {
      for (const k of ["nombre", "corto", "genero", "licencia", "descripcion", "version", "emblema"]) if (k in datos) fijar(k, String(datos[k] ?? "").trim());
    }
    if (s === "aspecto") {
      fijar("tema", datos.tema);
      const col = {};
      for (const [k, v] of Object.entries(datos.colores ?? {})) if (datos.usarColor?.[k] && v) col[k] = v;
      d.colores = Object.keys(col).length ? col : null;
      const fu = {};
      for (const [k, v] of Object.entries(datos.fuentes ?? {})) if (v) fu[k] = v;
      d.fuentes = Object.keys(fu).length ? fu : null;
      const as = datos.aspecto ?? {};
      const iconos = Object.fromEntries(Object.entries(as.iconos ?? {}).map(([k, v]) => [k, String(v ?? "").trim()]).filter(([, v]) => v));
      d.aspecto = {
        radio: num(as.radio), mayusculas: as.mayusculas === "si" ? true : as.mayusculas === "no" ? false : null,
        cabecera: as.cabecera || null, textura: as.textura || null, marco: as.marco || null, nav: as.nav || null,
        titulos: as.titulos || null, ornamento: as.ornamento || null, grabado: as.grabado || null, trama: as.trama || null, filtro: as.filtro || null,
        iconos: Object.keys(iconos).length ? iconos : null
      };
    }
    if (s === "terminos") d.terminos = { ...(d.terminos ?? {}), ...datos.terminos };
    if (s === "atributos") {
      fijar("atributos.metodo", datos.atributos?.metodo);
      fijar("atributos.tabla", tabla("atributos.tabla"));
      fijar("dificultad.base", num(datos.dificultad?.base, 11));
      fijar("dificultad.escala", tabla("dificultad.escala").map(([n, v]) => [String(n), v]));
    }
    if (s === "habilidades" && d.habilidades) {
      Object.assign(d.habilidades, { puntos: String(datos.habilidades?.puntos ?? ""), maxCreacion: num(datos.habilidades?.maxCreacion, 1), max: num(datos.habilidades?.max, 10), porNivel: num(datos.habilidades?.porNivel, 2) });
      d.habilidades.lista = tabla("habilidades.lista").map(h => ({ key: clave(h.key, h.label), label: String(h.label ?? ""), hint: String(h.hint ?? "") }));
    }
    if (s === "ejes") {
      const principal = String(datos.ejePrincipal ?? "0");
      const prevE = d.ejes ?? [], prevC = d.progresion?.campos ?? [];
      d.ejes = tabla("ejes").map((e, i) => {
        const o = { ...(prevE[i] ?? {}), key: clave(e.key, e.label), label: String(e.label ?? "") };
        delete o.principal;
        return String(i) === principal ? { ...o, principal: true } : o;
      });
      d.progresion = { ...(d.progresion ?? {}), campos: tabla("progresion.campos").map((c, i) => {
        const o = { ...(prevC[i] ?? {}), key: clave(c.key, c.label), label: String(c.label ?? ""), abbr: String(c.abbr ?? "") };
        if (c.tipo) o.tipo = c.tipo; else delete o.tipo;
        return o;
      }) };
    }
    if (s === "reglas") {
      const r = datos.reglas ?? {};
      d.reglas = foundry.utils.mergeObject(d.reglas ?? {}, {
        defensa: { ...(d.reglas?.defensa ?? {}), modo: r.defensaModo, base: num(r.defensaBase, 10) },
        objetivoAtaque: r.objetivoAtaque, atq: !!r.atq, ins: !!r.ins, ventajaExtrema: !!r.ventajaExtrema,
        mov: num(r.mov, r.mov || 10), px: r.px || null, iniciativa: r.iniciativa, critico: num(r.critico, 20), nivelMax: num(r.nivelMax, 10),
        pvInicial: r.pvInicial, pvSubida: r.pvSubida || null, descansoPV: r.descansoPV || "", vendas: r.vendas || null,
        muerteAsaltos: num(r.muerteAsaltos, null), carga: r.carga || null,
        criticoDano: r.criticoDano || null, coberturaParcial: num(r.coberturaParcial, null), carreraDefensa: num(r.carreraDefensa, null),
        armasFuegoDificultad: num(r.armasFuegoDificultad, null), danoMinimo: num(r.danoMinimo, null), dadoMunicion: !!r.dadoMunicion,
        encasquillar: r.encasquillar ? 1 : null, pxSesion: String(r.pxSesion ?? "").trim() || null, sinNiveles: !!r.sinNiveles
      }, { inplace: false });
      // Las palancas apagadas no se guardan: el JSON exportado queda limpio
      for (const k of ["criticoDano", "coberturaParcial", "carreraDefensa", "armasFuegoDificultad", "danoMinimo", "encasquillar", "pxSesion"]) if (d.reglas[k] === null) delete d.reglas[k];
      for (const k of ["dadoMunicion", "sinNiveles"]) if (!d.reglas[k]) delete d.reglas[k];
      d.dinero = { ...(d.dinero ?? {}), ...(datos.dinero ?? {}) };
      d.pnj = { ...(d.pnj ?? {}), generador: { ...(d.pnj?.generador ?? {}), ...(datos.pnj?.generador ?? {}) } };
    }
    if (s === "recursos") {
      const prev = d.recursos ?? [];
      d.recursos = tabla("recursos").map((r, i) => ({
        ...(prev[i] ?? {}), key: clave(r.key, r.label), label: String(r.label ?? ""), abbr: String(r.abbr ?? ""), max: num(r.max, r.max ?? ""),
        reinicio: r.reinicio || "sesion", uso: r.uso || "gasto", barra: !!r.barra
      }));
    }
    if (s === "firma") {
      d.destacado = datos.destacado || null;
      const sub = { ...(d.subsistemas ?? {}) };
      const g = datos.grupoF ?? {};
      if (String(g.recurso ?? "").trim()) sub.grupo = { ...(sub.grupo ?? {}), recurso: g.recurso.trim(), abbr: String(g.abbr ?? "").trim(), baseNombre: String(g.baseNombre ?? "").trim(), relleno: g.relleno === "manual" ? "manual" : "sesion" };
      else delete sub.grupo;
      const bio = String(datos.bioF ?? "").split(",").map(x => x.trim()).filter(Boolean);
      if (bio.length) sub.trasfondosNombrados = bio; else delete sub.trasfondosNombrados;
      if (datos.debilidadesF) sub.debilidades = true; else delete sub.debilidades;
      d.subsistemas = sub;
    }
    if (s === "diario") {
      d.diario = { titulo: String(datos.diario?.titulo ?? "").trim() || null, reglas: !!datos.diario?.reglas,
        paginas: tabla("diario.paginas").map(pg => ({ titulo: String(pg.titulo ?? ""), html: String(pg.html ?? "") })) };
    }
    if (s === "estados") {
      d.cordura = { ...(d.cordura ?? {}), modo: datos.cordura?.modo, perdida: datos.cordura?.perdida || "1d6", permanente: num(datos.cordura?.permanente, 6) };
      d.estados = Object.entries(datos.estado ?? {}).filter(([, v]) => v).map(([k]) => k);
    }
    this._marcarSucio();
    if (vista) this._pintarVista();
    if (validar) this._pintarValidacion();
  }

  _marcarSucio() {
    this.sucio = true;
    this.element.querySelector(".ve-forja-estado")?.classList.add("sucio");
    const btn = this.element.querySelector(".ve-forja-pie [type=submit]");
    if (btn) btn.disabled = false;
  }

  /** Aplica colores, fuentes y términos del borrador a la vista previa. */
  /** Aplica colores, fuentes y términos del borrador a la vista previa (lógica en forja-vista.mjs). */
  _pintarVista() {
    if (!this.element || !this.borrador) return;
    pintarVistaPrevia(this.element, this.borrador, { emblema: emblema(this.borrador) });
  }

  _pintarValidacion() {
    const caja = this.element.querySelector(".ve-forja-validacion");
    if (!caja) return;
    const { errores, avisos } = validarAmbientacion(this.borrador, { ids: Object.keys(todas()).filter(x => x !== this.borrador.id) });
    caja.innerHTML = errores.length || avisos.length
      ? `${errores.map(e => `<li class="error"><i class="fa-solid fa-circle-xmark"></i> ${escapar(e)}</li>`).join("")}${avisos.map(a => `<li class="aviso"><i class="fa-solid fa-triangle-exclamation"></i> ${escapar(a)}</li>`).join("")}`
      : `<li class="ok"><i class="fa-solid fa-circle-check"></i> ${tr("vieja-escuela.UI.TodoEnOrden")}</li>`;
    const btn = this.element.querySelector(".ve-forja-pie [type=submit]");
    if (btn) btn.disabled = !!errores.length || !this.sucio;
  }

  /** Antes de cambiar de ambientación con cambios sin guardar, pregunta. */
  async _confirmarSalida() {
    if (!this.sucio) return true;
    const r = await DialogV2.wait({
      window: { title: tr("vieja-escuela.UI.CambiosSinGuardar") },
      content: `<p>${tr("vieja-escuela.UI.NombreTieneCambiosSinGuardar", { nombre: escapar(this.borrador?.corto || this.borrador?.nombre) })}</p>`,
      buttons: [
        { action: "guardar", label: tr("vieja-escuela.UI.Guardar"), icon: "fa-solid fa-floppy-disk", default: true },
        { action: "descartar", label: tr("vieja-escuela.UI.Descartar"), icon: "fa-solid fa-trash-can" },
        { action: "cancelar", label: tr("vieja-escuela.UI.Cancelar") }
      ],
      rejectClose: false
    });
    if (r === "guardar") { await this._guardarBorrador(); return !this.sucio; }
    if (r === "descartar") { this.sucio = false; return true; }
    return false;
  }

  async close(options = {}) {
    if (!options.forzar && this.sucio && !(await this._confirmarSalida())) return this;
    return super.close(options);
  }

  /* ------------------------------------------------------------------ */
  /*  Acciones                                                           */
  /* ------------------------------------------------------------------ */

  static async #elegir(event, target) {
    if (target.dataset.id === this.seleccion) return;
    this._sincronizar();
    if (!(await this._confirmarSalida())) return;
    this.seleccion = target.dataset.id;
    this.borrador = null;
    this.render();
  }

  static #seccion(event, target) {
    this._sincronizar();
    this.seccion = target.dataset.seccion;
    this.render();
  }

  static async #nueva() {
    if (!(await this._confirmarSalida())) return;
    const datos = await pedirDatos({ titulo: tr("vieja-escuela.UI.NuevaAmbientacion"), nombre: tr("vieja-escuela.UI.NuevaAmbientacion"), desde: true });
    if (!datos) return;
    let def;
    if (datos.desde) {
      const base = obtener(datos.desde);
      def = { ...definicionExportable(base), base: base.id };
    } else def = foundry.utils.deepClone(AMBIENTACION_BASE);
    Object.assign(def, { id: datos.id, nombre: datos.nombre, corto: datos.corto || datos.nombre, version: "1.0.0" });
    await guardarPersonalizada(datos.id, def);
    this.seleccion = datos.id; this.borrador = null; this.seccion = "identidad";
    this.render();
  }

  static async #clonar() {
    this._sincronizar();
    if (!(await this._confirmarSalida())) return;
    const base = this.seleccionada;
    const datos = await pedirDatos({ titulo: tr("vieja-escuela.UI.ClonarCorto", { corto: base.corto }), nombre: `${base.nombre} (variante)`, corto: `${base.corto} (var.)`, id: idLibre(`${base.id}-variante`) });
    if (!datos) return;
    const copia = { ...definicionExportable(base), id: datos.id, nombre: datos.nombre, corto: datos.corto, version: "1.0.0" };
    // Una variante de una personalizada hereda su base; de una integrada, apunta a ella
    copia.base = base.integrada === false ? (base.base ?? null) : base.id;
    await guardarPersonalizada(datos.id, copia);
    this.seleccion = datos.id; this.borrador = null;
    this.render();
    ui.notifications.info(tr("vieja-escuela.UI.CortoCreadaAPartirDeCorto2", { corto: copia.corto, corto2: base.corto }));
  }

  static async #guardar() {
    await this._guardarBorrador();
  }

  async _guardarBorrador() {
    this._sincronizar();
    const sel = this.seleccionada;
    if (sel.integrada !== false) return ui.notifications.warn(tr("vieja-escuela.UI.LasAmbientacionesIntegradasNoSeEditan"));
    const { errores } = validarAmbientacion(this.borrador);
    if (errores.length) {
      this.seccion = this.seccion === "json" ? "json" : this.seccion;
      this._pintarValidacion();
      return ui.notifications.error(tr("vieja-escuela.UI.NoSePuedeGuardarP", { p: errores[0] }));
    }
    this.borrador.modificada = Date.now();
    await guardarPersonalizada(sel.id, this.borrador);
    this.sucio = false;
    this._historial = []; this._futuro = []; this._ultimo = JSON.stringify(this.borrador);
    if (sel.id === idActiva()) game.viejaEscuela?.aplicarTema?.();
    ui.notifications.info(`«${this.borrador.corto || this.borrador.nombre}» guardada.${sel.id === idActiva() ? tr("vieja-escuela.UI.RecargaParaAplicarLasReglasA") : ""}`);
    this.render();
  }

  static async #descartar() {
    if (!this.sucio) return;
    const ok = await DialogV2.confirm({ window: { title: tr("vieja-escuela.UI.DescartarCambios") }, content: `<p>${tr("vieja-escuela.UI.VolverALaUltimaVersionGuardada")}</p>`, rejectClose: false });
    if (!ok) return;
    this.borrador = null; this.sucio = false;
    this.render();
  }

  static async #restablecer(event, target) {
    const sel = this.seleccionada;
    if (!sel.base) return;
    const base = obtener(sel.base);
    const ruta = target.dataset.ruta;
    this._sincronizar();
    for (const r of ruta.split(",")) foundry.utils.setProperty(this.borrador, r, foundry.utils.deepClone(foundry.utils.getProperty(base, r) ?? null));
    this.sucio = true;
    this._registrar();
    this.render();
    ui.notifications.info(tr("vieja-escuela.UI.SeccionRestablecidaALosValoresDe", { corto: base.corto }));
  }

  static #deshacer() {
    if (!this._historial.length || this.seleccionada.integrada !== false) return;
    this._sincronizar();
    this._futuro.push(JSON.stringify(this.borrador));
    const previo = this._historial.pop();
    this.borrador = JSON.parse(previo);
    this._ultimo = previo;
    this.sucio = true;
    this.render();
  }

  static #rehacer() {
    if (!this._futuro.length || this.seleccionada.integrada !== false) return;
    this._historial.push(JSON.stringify(this.borrador));
    const sig = this._futuro.pop();
    this.borrador = JSON.parse(sig);
    this._ultimo = sig;
    this.sucio = true;
    this.render();
  }

  static #bajarFila(event, target) {
    this._sincronizar();
    const { ruta, i } = target.dataset;
    const n = Number(i);
    const lista = foundry.utils.getProperty(this.borrador, ruta) ?? [];
    if (n < 0 || n >= lista.length - 1) return;
    [lista[n + 1], lista[n]] = [lista[n], lista[n + 1]];
    this.sucio = true;
    this._registrar();
    this.render();
  }

  static #duplicarFila(event, target) {
    this._sincronizar();
    const { ruta, i } = target.dataset;
    const lista = foundry.utils.getProperty(this.borrador, ruta) ?? [];
    const copia = foundry.utils.deepClone(lista[Number(i)]);
    if (copia && typeof copia === "object" && !Array.isArray(copia) && "key" in copia) { copia.key = ""; delete copia.principal; }
    lista.splice(Number(i) + 1, 0, copia);
    this.sucio = true;
    this._registrar();
    this.render();
  }

  /** Devuelve una ruta concreta al valor de la referencia (sección «Cambios»). */
  static #revertirRuta(event, target) {
    this._sincronizar();
    const ruta = target.dataset.ruta;
    const valor = foundry.utils.getProperty(this.referencia, ruta);
    if (valor === undefined) {
      const partes = ruta.split(".");
      const ultima = partes.pop();
      const padre = partes.length ? foundry.utils.getProperty(this.borrador, partes.join(".")) : this.borrador;
      if (padre && typeof padre === "object") delete padre[ultima];
    } else foundry.utils.setProperty(this.borrador, ruta, foundry.utils.deepClone(valor));
    this.sucio = true;
    this._registrar();
    this.render();
  }

  /** Sustituye la sección visible por la de otro juego. */
  static #copiarSeccion() {
    const origen = this.element.querySelector("[name=copiarDe]")?.value;
    if (!origen) return ui.notifications.warn(tr("vieja-escuela.UI.EligePrimeroDeQueJuegoCopiar"));
    this._sincronizar();
    const fuente = obtener(origen);
    for (const r of RUTAS_SECCION[this.seccion] ?? []) {
      if (this.seccion === "identidad" && ["nombre", "corto", "version"].includes(r)) continue;
      foundry.utils.setProperty(this.borrador, r, foundry.utils.deepClone(foundry.utils.getProperty(fuente, r) ?? null));
    }
    this.sucio = true;
    this._registrar();
    this.render();
    ui.notifications.info(tr("vieja-escuela.UI.SeccionCopiadaDeNombrePuedesDeshacerlo", { nombre: fuente.corto || fuente.nombre }));
  }

  static #paleta(event, target) {
    this._sincronizar();
    const p = PALETAS[Number(target.dataset.i)];
    if (!p) return;
    const [papel, tinta, tintaSuave, acento, acento2, linea] = p.c;
    this.borrador.colores = { papel, tinta, tintaSuave, acento, acento2, linea };
    this.sucio = true;
    this._registrar();
    this.render();
  }

  static async #copiarPortapapeles() {
    this._sincronizar();
    try {
      await navigator.clipboard.writeText(JSON.stringify(definicionExportable(this.borrador), null, 2));
      ui.notifications.info(tr("vieja-escuela.UI.DefinicionCopiadaAlPortapapeles"));
    } catch (e) { ui.notifications.warn(tr("vieja-escuela.UI.ElNavegadorNoDejaEscribirEn")); }
  }

  static async #pegarPortapapeles() {
    let texto;
    try { texto = await navigator.clipboard.readText(); } catch (e) { return ui.notifications.warn(tr("vieja-escuela.UI.ElNavegadorNoDejaLeerEl")); }
    if (!texto?.trim()) return ui.notifications.warn(tr("vieja-escuela.UI.ElPortapapelesEstaVacio"));
    if (!(await this._confirmarSalida())) return;
    try {
      const id = await importarArchivo(texto);
      this.seleccion = id; this.borrador = null;
      this.render();
    } catch (err) { ui.notifications.error(tr("vieja-escuela.UI.NoSePudoImportarMessage", { message: err.message })); }
  }

  static #vistaTab(event, target) {
    this.vista = target.dataset.vista;
    for (const b of this.element.querySelectorAll("[data-action=vistaTab]")) b.classList.toggle("activa", b.dataset.vista === this.vista);
    for (const p of this.element.querySelectorAll("[data-panel-vista]")) p.hidden = p.dataset.panelVista !== this.vista;
    this._pintarVista();
  }

  static #irSeccion(event, target) {
    this._sincronizar();
    this.seccion = target.dataset.seccion;
    this.render();
  }

  static #fila(event, target) {
    this._sincronizar();
    const ruta = target.dataset.ruta;
    const lista = foundry.utils.getProperty(this.borrador, ruta) ?? [];
    lista.push(foundry.utils.deepClone(TABLAS[ruta].nueva));
    foundry.utils.setProperty(this.borrador, ruta, lista);
    this.sucio = true;
    this._registrar();
    this.render().then(() => {
      const filas = this.element.querySelectorAll(`[data-tabla="${ruta}"] tbody tr, [data-tabla="${ruta}"] [data-fila]`);
      filas[filas.length - 1]?.querySelector("input")?.focus();
    });
  }

  static #quitarFila(event, target) {
    this._sincronizar();
    const { ruta, i } = target.dataset;
    const lista = foundry.utils.getProperty(this.borrador, ruta) ?? [];
    lista.splice(Number(i), 1);
    if (ruta === "ejes" && lista.length && !lista.some(e => e.principal)) lista[0].principal = true;
    this.sucio = true;
    this._registrar();
    this.render();
  }

  static #subirFila(event, target) {
    this._sincronizar();
    const { ruta, i } = target.dataset;
    const n = Number(i);
    const lista = foundry.utils.getProperty(this.borrador, ruta) ?? [];
    if (n <= 0 || n >= lista.length) return;
    [lista[n - 1], lista[n]] = [lista[n], lista[n - 1]];
    this.sucio = true;
    this._registrar();
    this.render();
  }

  static #plantillaTabla(event, target) {
    this._sincronizar();
    const plantillas = {
      clasica: [[3, 3, -3], [4, 5, -2], [6, 8, -1], [9, 12, 0], [13, 15, 1], [16, 17, 2], [18, 18, 3]],
      suave: [[3, 3, -2], [4, 8, -1], [9, 12, 0], [13, 17, 1], [18, 18, 2]],
      plana: [[3, 6, -1], [7, 14, 0], [15, 18, 1]]
    };
    foundry.utils.setProperty(this.borrador, "atributos.tabla", foundry.utils.deepClone(plantillas[target.dataset.plantilla]));
    this.sucio = true;
    this._registrar();
    this.render();
  }

  static #alternarHabilidades() {
    this._sincronizar();
    const d = this.borrador;
    d.habilidades = d.habilidades ? null : { puntos: "4", maxCreacion: 1, max: 10, porNivel: 2, lista: [{ key: "alerta", label: tr("vieja-escuela.UI.Alerta"), hint: "" }] };
    this.sucio = true;
    this._registrar();
    this.render();
  }

  static #copiarRecurso(event, target) {
    const sel = this.element.querySelector("[name=copiarRecursoDe]")?.value;
    if (!sel) return;
    this._sincronizar();
    const [amb, key] = sel.split(":");
    const r = (AMBIENTACIONES_INTEGRADAS[amb]?.recursos ?? []).find(x => x.key === key);
    if (!r) return;
    this.borrador.recursos ??= [];
    if (this.borrador.recursos.some(x => x.key === r.key)) return ui.notifications.warn(tr("vieja-escuela.UI.YaHayUnRecursoKey", { key: r.key }));
    this.borrador.recursos.push(foundry.utils.deepClone(r));
    this.sucio = true;
    this._registrar();
    this.render();
  }

  static async #elegirEmblema() {
    const FP = foundry.applications.apps?.FilePicker?.implementation ?? globalThis.FilePicker;
    const fp = new FP({
      type: "image", current: this.borrador.emblema || `systems/${SYSTEM_ID}/icons/emblemas/`,
      callback: (ruta) => {
        const inp = this.element.querySelector("[name=emblema]");
        if (inp) { inp.value = ruta; this._sincronizar({ vista: true }); }
      }
    });
    fp.render({ force: true });
  }

  /** Crea (o actualiza) en el mundo el diario con las páginas propias y la guía de reglas, y lo abre. */
  static async #crearDiario() {
    this._sincronizar();
    const a = this.borrador;
    const datos = documentoDiario(a);
    if (!datos.pages.length) return ui.notifications.warn(tr("vieja-escuela.UI.ElDiarioNoTienePaginasAnade"));
    const JE = CONFIG.JournalEntry.documentClass;
    const previo = game.journal.find(j => j.getFlag(SYSTEM_ID, "ambientacion") === a.id && j.getFlag(SYSTEM_ID, "diario"));
    let diario;
    if (previo) {
      await previo.deleteEmbeddedDocuments("JournalEntryPage", previo.pages.map(p => p.id));
      await previo.update({ name: datos.name });
      await previo.createEmbeddedDocuments("JournalEntryPage", datos.pages);
      diario = previo;
    } else diario = await JE.create(datos);
    ui.notifications.info(tr("vieja-escuela.UI.DiarioNamePConLengthPaginas", { name: datos.name, p: previo ? tr("vieja-escuela.UI.Actualizado") : tr("vieja-escuela.UI.Creado"), length: datos.pages.length }));
    diario.sheet.render({ force: true });
  }

  static async #elegirIconoPestana(event, target) {
    const id = target.dataset.id;
    const FP = foundry.applications.apps?.FilePicker?.implementation ?? globalThis.FilePicker;
    new FP({
      type: "image", current: this.borrador.aspecto?.iconos?.[id] || `systems/${SYSTEM_ID}/icons/ui/`,
      callback: (ruta) => {
        const inp = this.element.querySelector(`[name="aspecto.iconos.${id}"]`);
        if (!inp) return;
        inp.value = ruta;
        this._sincronizar({ vista: true, validar: true }); this._registrar(); this.render();
      }
    }).render({ force: true });
  }

  /** Opciones de la parte «Diseño» del aspecto y la muestra de cabecera con la plantilla real. */
  _contextoDiseno(d) {
    const s = d.aspecto ?? {};
    const opc = (o, v) => Object.entries(o).map(([value, label]) => ({ value, label: typeof label === "string" ? label : label.label, sel: value === (v ?? "") }));
    const principal = (d.ejes ?? []).find(e => e.principal) ?? d.ejes?.[0];
    return {
      cabeceras: [{ value: "", label: tr("vieja-escuela.UI.LaDelTemaTema", { tema: TEMAS[d.tema] ?? d.tema }), sel: !s.cabecera }, ...Object.entries(TEMAS).map(([value, label]) => ({ value, label, sel: value === s.cabecera }))],
      texturas: opc(TEXTURAS, s.sinTextura ? "ninguna" : s.textura),
      marcos: opc(MARCOS, s.marco), navs: opc(NAVS, s.nav), alineaciones: opc(ALINEACIONES, s.titulos), filtros: opc(FILTROS, s.filtro),
      tramas: [{ value: "", label: tr("vieja-escuela.UI.SinTrama"), sel: !s.trama }, ...Object.entries(TRAMAS).map(([value, t]) => ({ value, label: t.label, sel: value === s.trama }))],
      grabados: [{ value: "", label: tr("vieja-escuela.UI.SinGrabado"), sel: !s.grabado }, ...Object.entries(GRABADOS).map(([value, g]) => ({ value, label: g.label, sel: value === s.grabado }))],
      ornamentos: ORNAMENTOS.map(o => ({ value: o, label: o === "" ? tr("vieja-escuela.UI.ElDelTema") : o === "ninguno" ? tr("vieja-escuela.UI.SinOrnamento") : o, sel: o === (s.ornamento ?? "") })),
      iconosPestana: PESTANAS_ICONO.map(([id, label, def]) => {
        const porDefecto = `${RUTA}/icons/ui/${def}.svg`;
        return { id, label, porDefecto, valor: s.iconos?.[id] ?? "", actual: iconoPestana(d, id, porDefecto) };
      }),
      parcialMuestra: `ve-cab-${cabeceraDe(d)}`,
      muestraCabecera: {
        actor: { img: "icons/svg/mystery-man.svg", name: tr("vieja-escuela.UI.UggaPasoLargo") },
        system: { pv: { valor: 9, max: 14 }, nivel: 3, def: 13, px: 120, bio: { apodo: tr("vieja-escuela.UI.LaSombra") }, cordura: { valor: 11, max: 14 }, pod: { valor: 2, max: 3 } },
        t: d.terminos ?? {}, amb: d, emblema: emblema(d), principal: { name: principal?.label ?? tr("vieja-escuela.UI.Clase") }, ejes: []
      }
    };
  }

  static async #importar() {
    if (!(await this._confirmarSalida())) return;
    const input = Object.assign(document.createElement("input"), { type: "file", accept: ".json,application/json" });
    input.addEventListener("change", async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const id = await importarArchivo(await file.text());
        this.seleccion = id; this.borrador = null;
        this.render();
      } catch (err) {
        ui.notifications.error(tr("vieja-escuela.UI.NoSePudoImportarMessage", { message: err.message }));
      }
    });
    input.click();
  }

  async _antesDeExportar() {
    if (!this.sucio) return true;
    const ok = await DialogV2.confirm({ window: { title: tr("vieja-escuela.UI.Exportar") }, content: `<p>${tr("vieja-escuela.UI.HayCambiosSinGuardarGuardarlosAntes")}</p>`, rejectClose: false });
    if (ok) await this._guardarBorrador();
    return true;
  }

  static async #exportarJson() { await this._antesDeExportar(); await exportarDefinicion(this.seleccion); }
  static async #exportarPaquete() { await this._antesDeExportar(); await exportarPaquete(this.seleccion); }
  static async #exportarPdf() {
    await this._antesDeExportar();
    try { await exportarPdf(this.seleccion); } catch (err) { console.error(err); ui.notifications.error(tr("vieja-escuela.UI.NoSePudoCrearElPdf", { message: err.message })); }
  }
  static async #exportarModulo() {
    await this._antesDeExportar();
    const { errores } = validarAmbientacion(this.seleccionada);
    if (errores.length) return ui.notifications.error(tr("vieja-escuela.UI.CorrigeAntesLosErroresP", { p: errores[0] }));
    await exportarModulo(this.seleccion);
  }

  static async #eliminar() {
    const sel = this.seleccionada;
    if (sel.integrada !== false) return ui.notifications.warn(tr("vieja-escuela.UI.LasAmbientacionesIntegradasNoSePueden"));
    if (sel.id === idActiva()) return ui.notifications.warn(tr("vieja-escuela.UI.EsElJuegoDeEsteMundo"));
    const packs = packsDeMundo(sel.id);
    const ok = await DialogV2.confirm({
      window: { title: tr("vieja-escuela.UI.EliminarAmbientacion") },
      content: `<p>${tr("vieja-escuela.UI.EliminarCortoNoSePuedeDeshacer", { corto: escapar(sel.corto) })}</p>${packs.length ? `<label class="ve-check"><input type="checkbox" name="packs"> ${tr("vieja-escuela.UI.BorrarTambienSusLengthCompendiosDe", { length: packs.length })}</label>` : ""}`,
      ok: { callback: (e, b) => ({ packs: !!b.form?.elements?.packs?.checked }) },
      rejectClose: false
    });
    if (!ok) return;
    if (ok.packs) for (const p of packs) await p.deleteCompendium();
    const todasP = foundry.utils.deepClone(game.settings.get(SYSTEM_ID, "ambientacionesPersonalizadas"));
    delete todasP[sel.id];
    await game.settings.set(SYSTEM_ID, "ambientacionesPersonalizadas", todasP);
    invalidarCache();
    this.seleccion = null; this.borrador = null; this.sucio = false;
    this.render();
  }

  /** Usar la ambientación seleccionada en este mundo: pasa por el selector, que avisa si ya hay datos. */
  static async #activar() {
    if (!(await this._confirmarSalida())) return;
    const sel = new SelectorAmbientacion();
    sel.seleccion = this.seleccion;
    sel.render({ force: true });
  }

  static async #crearCompendios() {
    const sel = this.seleccionada;
    const tipos = [["clases", "Item", tr("vieja-escuela.UI.ClasesYOrigenes")], ["talentos", "Item", "Talentos"], ["poderes", "Item", "Poderes"], ["equipo", "Item", "Equipo"],
      ["rasgos", "Item", tr("vieja-escuela.UI.RasgosYSecuelas")], ["bestiario", "Actor", "Bestiario"], ["tablas", "RollTable", "Tablas"], ["reglas", "JournalEntry", "Reglas"]];
    const { packsN } = await crearCompendios(sel.id, tipos.map(([sufijo, type, label]) => ({ sufijo, type, label, documentos: [] })));
    ui.notifications.info(packsN ? tr("vieja-escuela.UI.PacksnCompendiosCreadosParaCortoArrastra", { packsN, corto: sel.corto }) : tr("vieja-escuela.UI.LosCompendiosYaExistian"));
    this.render();
  }

  static async #copiarBase() {
    const sel = this.seleccionada;
    const base = obtener(sel.base);
    const ok = await DialogV2.confirm({
      window: { title: tr("vieja-escuela.UI.CopiarElContenidoDelJuegoBase") },
      content: `<p>${tr("vieja-escuela.UI.SeCopiaranLasClasesTalentosEquipo")} <strong>${escapar(base.corto)}</strong> ${tr("vieja-escuela.UI.IncluidosLosExpandidosACompendiosDe", { corto: escapar(sel.corto) })}</p><p>${tr("vieja-escuela.UI.PuedeTardarUnPoco")}</p>`,
      rejectClose: false
    });
    if (!ok) return;
    try {
      // Barra de progreso de las notificaciones de v13 (en versiones sin ella, un aviso simple)
      const aviso = ui.notifications.info(tr("vieja-escuela.UI.CopiandoCompendios"), { progress: true });
      const { packsN, docsN } = await copiarContenidoBase(sel.id, {
        progreso: (i, n, label) => { try { aviso?.update?.({ pct: i / n, message: tr("vieja-escuela.UI.CopiandoINLabel", { i, n, label }) }); } catch (e) { /* sin barra */ } }
      });
      try { aviso?.update?.({ pct: 1 }); } catch (e) { /* sin barra */ }
      ui.notifications.info(tr("vieja-escuela.UI.PacksnCompendiosNuevosConDocsnDocumentos", { packsN, docsN }));
    } catch (err) {
      ui.notifications.error(tr("vieja-escuela.UI.NoSePudoCopiarMessage", { message: err.message }));
    }
    this.render();
  }

  /** Crea en el bestiario de la ambientación un PNJ con los valores de la calculadora. */
  static async #crearCriatura(event, target) {
    const pack = game.packs.get(target.dataset.pack);
    if (!pack) return ui.notifications.warn(tr("vieja-escuela.UI.EstaAmbientacionNoTieneBestiarioCrea"));
    const caja = this.element.querySelector(".ve-forja-calc");
    const c = this._calcular();
    const nombre = caja.querySelector("[data-calc=nombre]").value.trim() || tr("vieja-escuela.UI.CriaturaPDeNivelNivel", { p: PAPELES[c.papel].label.toLowerCase(), nivel: c.nivel });
    const ataques = Array.from({ length: c.ataques }, (_, i) => ({ nombre: c.ataques > 1 ? tr("vieja-escuela.UI.AtaqueP", { p: i + 1 }) : tr("vieja-escuela.UI.Ataque"), dano: c.dano, notas: "" }));
    const usaCordura = this.seleccionada?.cordura?.modo !== "ninguno";
    try {
      const doc = await Actor.create({
        name: nombre, type: "pnj",
        system: { nivel: c.nivel, atq: c.atq, ins: c.ins, def: c.def, pv: { valor: c.pv, max: c.pv }, ataques, ...(usaCordura ? { cordura: c.cordura } : {}),
          notas: `<p>${tr("vieja-escuela.UI.LabelDeNivelNivelCreadaCon", { label: escapar(PAPELES[c.papel].label), nivel: c.nivel, nota: escapar(c.nota) })}</p>` }
      }, { pack: pack.collection });
      ui.notifications.info(tr("vieja-escuela.UI.NameAnadidaALabel", { name: doc.name, label: pack.metadata.label }));
      doc.sheet?.render({ force: true });
    } catch (err) {
      ui.notifications.error(tr("vieja-escuela.UI.NoSePudoCrearLaCriatura", { message: err.message }));
    }
  }

  /** Aplica un perfil de género (module/config/perfiles.mjs) sobre el borrador: se puede deshacer como cualquier edición. */
  static #aplicarPerfil(event, target) {
    if (this.seleccionada?.integrada !== false) return;
    const id = this.element.querySelector("[name=perfilGenero]")?.value;
    if (!id) return ui.notifications.warn(tr("vieja-escuela.UI.EligePrimeroUnPerfil"));
    this._sincronizar();
    const { def, cambios } = aplicarPerfil(this.borrador, id);
    if (!cambios.length) return ui.notifications.info(tr("vieja-escuela.UI.LaAmbientacionYaUsaTodoEl", { label: PERFILES[id].label }));
    this.borrador = def;
    this.sucio = true;
    this._registrar();
    ui.notifications.info(tr("vieja-escuela.UI.PerfilLabelLengthPP2Ctrl", { label: PERFILES[id].label, length: cambios.length, p: cambios.length === 1 ? tr("vieja-escuela.UI.Cambio2") : tr("vieja-escuela.UI.Cambios"), p2: cambios.map(c => etiquetaRuta(c.ruta)).join(", ") }));
    this.render();
  }

  static #abrirPack(event, target) {
    game.packs.get(target.dataset.pack)?.render({ force: true });
  }

  static #formatearJson() {
    const ta = this.element.querySelector("[name=json]");
    try { ta.value = JSON.stringify(JSON.parse(ta.value), null, 2); } catch (err) { ui.notifications.error(tr("vieja-escuela.UI.JsonNoValidoMessage", { message: err.message })); }
  }

  static #aplicarJson() {
    const ta = this.element.querySelector("[name=json]");
    let def;
    try { def = JSON.parse(ta.value); } catch (err) { return ui.notifications.error(tr("vieja-escuela.UI.JsonNoValidoMessage", { message: err.message })); }
    def.id = this.borrador.id;
    this.borrador = def;
    this.sucio = true;
    this._registrar();
    this.render();
    ui.notifications.info(tr("vieja-escuela.UI.JsonAplicadoAlBorradorRevisaLa"));
  }
}

/** «Suerte negra» → «suerteNegra»: claves seguras para fórmulas (@recursos.suerteNegra). */
export function camel(texto) {
  const p = String(texto).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const r = p.map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w)).join("");
  return /^[a-z]/.test(r) ? r : `c${r}`;
}

/** Diálogo de nombre e identificador para nuevas ambientaciones y clones. */
async function pedirDatos({ titulo, nombre = "", corto = "", id = "", desde = false }) {
  const opcionesDesde = desde
    ? `<label>${tr("vieja-escuela.UI.PartirDe")} <select name="desde"><option value="">${tr("vieja-escuela.UI.PlantillaEnBlanco")}</option>${Object.values(todas()).map(a => `<option value="${a.id}">${escapar(a.corto || a.nombre)}</option>`).join("")}</select></label>`
    : "";
  const r = await DialogV2.prompt({
    window: { title: titulo },
    content: `<div class="ve-dialogo-forja">
      <label>${tr("vieja-escuela.UI.Nombre")} <input type="text" name="nombre" value="${escapar(nombre)}" required autofocus></label>
      <label>${tr("vieja-escuela.UI.NombreCorto")} <input type="text" name="corto" value="${escapar(corto)}" placeholder="${tr("vieja-escuela.UI.ParaListasYCompendios")}"></label>
      <label>${tr("vieja-escuela.UI.Identificador")} <input type="text" name="id" value="${escapar(id)}" placeholder="${tr("vieja-escuela.UI.SeGeneraAPartirDelNombre")}" pattern="[a-z][a-z0-9\\-]*"></label>
      ${opcionesDesde}
      <p class="hint">${tr("vieja-escuela.UI.ElIdentificadorSeUsaEnLos")}</p></div>`,
    ok: {
      label: tr("vieja-escuela.UI.Crear"),
      callback: (e, b) => {
        const f = b.form.elements;
        return { nombre: f.nombre.value.trim(), corto: f.corto.value.trim(), id: f.id.value.trim(), desde: f.desde?.value || "" };
      }
    },
    rejectClose: false
  }).catch(() => null);
  if (!r?.nombre) return null;
  const idFinal = r.id ? slug(r.id) : idLibre(r.corto || r.nombre);
  if (todas()[idFinal]) { ui.notifications.error(tr("vieja-escuela.UI.YaExisteUnaAmbientacionIdfinal", { idFinal })); return null; }
  return { ...r, id: idFinal, corto: r.corto || r.nombre };
}

registraDatos({ FUENTES, SECCIONES, TERMINOS, TABLAS, PALETAS, NOMBRES_RUTA });
