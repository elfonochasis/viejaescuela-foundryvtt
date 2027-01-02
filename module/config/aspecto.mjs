/** Sin dependencias de Foundry: lo usan ve.mjs, la Forja y el banco de capturas. */
import { TEMAS } from "./temas.mjs";
import { registraDatos } from "../i18n.mjs";

const svg = (cuerpo, w = 200, h = 200) => `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${cuerpo}</svg>")`;
const ruido = (freq, oct, rgb, alfa, extra = "") => svg(`<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='${oct}' stitchTiles='stitch'${extra}/><feColorMatrix values='0 0 0 0 ${rgb[0]} 0 0 0 0 ${rgb[1]} 0 0 0 0 ${rgb[2]} 0 0 0 ${alfa} 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/>`);

/** Fondos que la Forja puede poner a cualquier tema. Tonos oscuros translúcidos: sirven sobre cualquier color de papel. */
export const TEXTURAS = {
  "": { label: "La del tema" },
  ninguna: { label: "Lisa", css: "none" },
  papel: { label: "Papel con grano", css: ruido(".9", 3, [.35, .25, .1], .1) },
  piedra: { label: "Piedra arenisca", css: `${ruido(".035", 4, [.3, .18, .08], .22)}, ${ruido(".7", 2, [.2, .12, .05], .14)}` },
  cuero: { label: "Cuero", css: `radial-gradient(ellipse at center, transparent 50%, rgba(40,20,5,.28) 100%), ${ruido(".18", 3, [.25, .12, .03], .2)}` },
  pergamino: { label: "Pergamino quemado", css: `radial-gradient(ellipse at center, transparent 45%, rgba(80,40,0,.35) 100%), ${ruido(".55", 4, [.45, .28, .1], .16)}` },
  lino: { label: "Lino", css: "repeating-linear-gradient(0deg, rgba(0,0,0,.035) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(0,0,0,.035) 0 1px, transparent 1px 3px)" },
  cuadricula: { label: "Cuadrícula", css: "linear-gradient(rgba(40,80,140,.12) 1px, transparent 1px) 0 0 / 18px 18px, linear-gradient(90deg, rgba(40,80,140,.12) 1px, transparent 1px) 0 0 / 18px 18px" },
  puntos: { label: "Trama de puntos", css: "radial-gradient(rgba(0,0,0,.13) 1px, transparent 1.3px) 0 0 / 9px 9px" },
  rayas: { label: "Líneas de pantalla", css: "repeating-linear-gradient(0deg, rgba(0,0,0,.07) 0 1px, transparent 1px 3px)" }
};

/** Marcos interiores de la hoja y de las tarjetas de chat. */
export const MARCOS = {
  "": "El del tema", ninguno: "Ninguno", fino: "Filete fino", doble: "Filete doble", grueso: "Borde grueso", esquinas: "Esquinas", remaches: "Remaches"
};

/** Estilos de la barra de pestañas vertical. */
export const NAVS = { "": "La del tema", oscura: "Oscura", papel: "Del color del papel", acento: "Del color de acento", tinta: "Contorno de tinta" };

/** Ornamentos para los títulos de bloque (vacío = el del tema; «ninguno» lo quita). */
/**
 * Grabados (icons/grabados/, ver CREDITOS.md): ornamentos de imprenta del siglo XIX en dominio público (vintageart, CC0)
 * e iconos de mapa y mira dibujados a mano por Kenney (CC0). Ninguno generado por IA.
 * `fuente`, `origen` y `alto` sirven a tools/grabados.mjs para regenerarlos; `proporcion` (ancho/alto) dimensiona la máscara.
 */
export const GRABADOS = {
  cartela: { label: "Cartela ovalada", uso: "marco del retrato en Viejo Misterio", origen: "frames/frame33.svg", alto: 420, proporcion: .96 },
  voluta: { label: "Cresta de volutas", uso: "bajo el «Se busca» del Oeste", origen: "ornaments/ornament60.svg", alto: 200, proporcion: 1.69 },
  colgante: { label: "Florón colgante", uso: "tarjetas de chat de Viejo Misterio", origen: "ornaments/ornament61.svg", alto: 160, proporcion: 1.64 },
  pinjante: { label: "Pinjante", uso: "tarjetas de chat del Oeste", origen: "ornaments/ornament7.svg", alto: 140, proporcion: 2.15 },
  roseton: { label: "Rosetón", uso: "opción de la Forja", origen: "ornaments/ornament22.svg", alto: 140, proporcion: 1 },
  palmetas: { label: "Friso de palmetas", uso: "opción de la Forja", origen: "ornaments/ornament26.svg", alto: 140, proporcion: 1.92 },
  modernista: { label: "Cresta modernista", uso: "tarjetas de chat de Mitos", origen: "ornaments/ornament40.svg", alto: 160, proporcion: 2.16 },
  remate: { label: "Remate de filete", uso: "filete bajo el nombre en Vieja Escuela", origen: "dividers/divider37.svg", alto: 110, proporcion: 3.17 },
  galeon: { label: "Galeón de carta náutica", uso: "cabecera de ¡Arrr!", fuente: "kenney", origen: "cartographypack/PNG/Retina/ship.png", alto: 384, proporcion: 1 },
  mira: { label: "Mira telescópica", uso: "cabecera de Viejo Comando", fuente: "kenney", origen: "crosshairpack_kenney/PNG/Black Retina/crosshair078.png", alto: 384, proporcion: 1 }
};

/**
 * Tramas de fondo para la cabecera (icons/tramas/): Hero Patterns de Steve Schoger (CC BY 4.0), dibujadas a mano en vectores.
 * `origen` es el nombre del patrón en hero-patterns; la tesela se usa a su tamaño natural.
 */
export const TRAMAS = {
  seigaiha: { label: "Olas (seigaiha)", uso: "Japón Feudal", origen: "endless-clouds" },
  circuito: { label: "Circuito impreso", uso: "Cyberpunk", origen: "circuit-board" },
  ladrillo: { label: "Muro de ladrillo", uso: "Vieja Ciudad", origen: "brick-wall" },
  curvas: { label: "Curvas de nivel", uso: "Zombies", origen: "topography" },
  hexagonos: { label: "Panal hexagonal", uso: "Cosmophobia", origen: "hexagons" }
};
const urlGrabado = (id) => `url("systems/vieja-escuela-ve/icons/grabados/${id}.svg")`;
const urlTrama = (id) => `url("systems/vieja-escuela-ve/icons/tramas/${id}.svg")`;

export const ORNAMENTOS = ["", "ninguno", "✦", "◆", "❖", "✶", "✠", "☙", "●", "▲", "☽", "⁂", "§", "—", "//", "▶"];

export const ALINEACIONES = { "": "Como el tema", izquierda: "A la izquierda", centro: "Centrados" };

/** Filtros para retratos e iconos de objetos. */
export const FILTROS = { "": "Los del tema", ninguno: "Ninguno (color original)", sepia: "Sepia", gris: "Blanco y negro", contraste: "Más contraste", calido: "Cálido", frio: "Frío" };
const CSS_FILTROS = { ninguno: "none", sepia: "sepia(.85) contrast(1.1)", gris: "grayscale(1) contrast(1.15)", contraste: "contrast(1.35) saturate(1.2)", calido: "sepia(.35) saturate(1.4) hue-rotate(-12deg)", frio: "saturate(.7) hue-rotate(170deg) sepia(.15)" };

/** Pestañas cuyo icono se puede cambiar desde la Forja: [id, etiqueta, icono por defecto en icons/ui]. */
export const PESTANAS_ICONO = [
  ["ficha", "Ficha", "dado"], ["talentos", "Talentos", "chispa"], ["equipo", "Equipo", "mochila"], ["implantes", "Implantes", "chip"],
  ["secuelas", "Secuelas", "cicatriz"], ["progresion", "Progresión", "nivel"], ["bio", "Historia", "pluma"], ["efectos", "Efectos", "efecto"],
  ["perfil", "Perfil (PNJ)", "espadas"], ["objetos", "Objetos (PNJ)", "mochila"], ["notas", "Notas", "pluma"]
];

const color = (x) => /^#[0-9a-f]{3,8}$/i.test(x ?? "");
const limpio = (x) => String(x ?? "").replace(/["\\;{}<>]/g, "");

/** Variables CSS con las que una ambientación personalizada ajusta su tema base (colores, fuentes, bordes, textura, ornamento). */
export function variablesAspecto(a) {
  const c = a.colores ?? {}, f = a.fuentes ?? {}, s = a.aspecto ?? {}, v = [];
  const col = { papel: "--ve-papel", tinta: "--ve-tinta", tintaSuave: "--ve-tinta-suave", acento: "--ve-acento", acento2: "--ve-acento-2", linea: "--ve-linea" };
  for (const [k, varName] of Object.entries(col)) if (color(c[k])) v.push(`${varName}:${c[k]}`);
  if (color(c.papel)) v.push(`--ve-papel-2:color-mix(in srgb, ${c.papel} 88%, black)`);
  if (color(c.tinta) && !c.linea) v.push(`--ve-linea-suave:color-mix(in srgb, ${c.tinta} 22%, transparent)`);
  const fam = (x) => `'${String(x).replace(/['";{}<>]/g, "")}', serif`;
  if (f.titulo) v.push(`--ve-fuente-titulo:${fam(f.titulo)}`);
  if (f.texto) v.push(`--ve-fuente-texto:${fam(f.texto)}`);
  if (f.numeros) v.push(`--ve-fuente-num:${fam(f.numeros)}`);
  if (f.rotulos) v.push(`--ve-fuente-rotulo:${fam(f.rotulos)}`);
  if (s.mayusculas === true) v.push("--ve-mayus-titulo:uppercase");
  if (s.mayusculas === false) v.push("--ve-mayus-titulo:none");
  if (Number.isFinite(Number(s.radio)) && s.radio !== "" && s.radio !== null && s.radio !== undefined) v.push(`--ve-radio:${Number(s.radio)}px`);
  const textura = s.sinTextura ? "ninguna" : s.textura;
  if (TEXTURAS[textura]?.css) v.push(`--ve-textura:${TEXTURAS[textura].css}`);
  return v;
}

/**
 * Reglas CSS de aspecto que no caben en variables (marco, barra lateral, ornamentos, filtros).
 * `hoja`: selector de la raíz de la hoja; `contenido`: la superficie que lleva marco y fondo; `chat`: las tarjetas.
 */
export function reglasAspecto(a, { hoja, contenido = `${hoja} .window-content`, chat: selChat = "" }) {
  const s = a.aspecto ?? {}, r = [];
  // Marco
  const marcos = {
    ninguno: "none",
    fino: "inset 0 0 0 1px var(--ve-tinta)",
    doble: "inset 0 0 0 2px var(--ve-tinta), inset 0 0 0 5px var(--ve-papel), inset 0 0 0 6px var(--ve-tinta)",
    grueso: "inset 0 0 0 4px var(--ve-tinta)"
  };
  const esquina = (pos, rot) => `linear-gradient(${rot}, var(--ve-acento) 0 3px, transparent 3px) ${pos} / 22px 22px no-repeat`;
  const esquinas = [esquina("left top", "90deg"), esquina("left top", "180deg"), esquina("right top", "270deg"), esquina("right top", "180deg"),
    esquina("left bottom", "90deg"), esquina("left bottom", "0deg"), esquina("right bottom", "270deg"), esquina("right bottom", "0deg")].join(",");
  const remache = (pos) => `radial-gradient(circle at center, #9a9a9a 0 2px, #3a3a3a 3px, transparent 4px) ${pos} / 14px 14px no-repeat`;
  const remaches = ["6px 6px", "calc(100% - 6px) 6px", "6px calc(100% - 6px)", "calc(100% - 6px) calc(100% - 6px)"].map(remache).join(",");
  if (marcos[s.marco]) {
    r.push(`${contenido}{box-shadow:${marcos[s.marco]}}`);
    if (selChat) r.push(`${selChat}{box-shadow:${marcos[s.marco]};${s.marco === "ninguno" ? "outline:none;" : ""}}`);
  }
  if (s.marco === "esquinas" || s.marco === "remaches") {
    const capa = s.marco === "esquinas" ? esquinas : remaches;
    r.push(`${contenido}{background:${capa}, var(--ve-textura, none), var(--ve-papel)}`);
    if (selChat) r.push(`${selChat}{background:${capa}, var(--ve-textura, none), var(--ve-papel)}`);
  }
  // Barra lateral de pestañas
  const navs = {
    oscura: ["color-mix(in srgb, var(--ve-tinta) 88%, black)", "color-mix(in srgb, var(--ve-papel) 78%, transparent)", "var(--ve-papel)", "var(--ve-acento)", "none"],
    papel: ["var(--ve-papel-2, var(--ve-papel))", "var(--ve-tinta-suave)", "var(--ve-papel)", "var(--ve-acento)", "1px solid var(--ve-linea)"],
    acento: ["var(--ve-acento)", "color-mix(in srgb, var(--ve-papel) 85%, transparent)", "var(--ve-papel)", "var(--ve-acento)", "none"],
    tinta: ["transparent", "var(--ve-tinta-suave)", "var(--ve-tinta)", "var(--ve-papel)", "2px solid var(--ve-tinta)"]
  };
  if (navs[s.nav]) {
    const [fondo, texto, fondoActivo, textoActivo, borde] = navs[s.nav];
    r.push(`${hoja} .ve-nav{background:${fondo};border-right:${borde};box-shadow:none}`,
      `${hoja} .ve-nav-item{color:${texto}}`, `${hoja} .ve-nav-item:hover{color:${textoActivo === "var(--ve-papel)" ? "var(--ve-tinta)" : textoActivo}}`,
      `${hoja} .ve-nav-item.active{background:${fondoActivo};color:${textoActivo}}`, `${hoja} .ve-nav-item.active::after{display:none}`);
  }
  // Títulos de bloque: alineación y ornamento
  const centrado = s.titulos === "centro";
  if (s.titulos === "izquierda") r.push(`${hoja} .ve-titulo-bloque{justify-content:flex-start;text-align:left}`);
  if (centrado) r.push(`${hoja} .ve-titulo-bloque{justify-content:center;text-align:center;position:relative}`, `${hoja} .ve-titulo-bloque .ve-acciones-titulo{position:absolute;right:0}`);
  if (s.ornamento === "ninguno") r.push(`${hoja} .ve-titulo-bloque::before, ${hoja} .ve-titulo-bloque::after{content:none}`);
  else if (s.ornamento) {
    const o = limpio(s.ornamento).slice(0, 3);
    r.push(`${hoja} .ve-titulo-bloque::before{content:"${o}";color:var(--ve-acento);font-size:.62em;margin-right:.45em}`,
      `${hoja} .ve-titulo-bloque::after{content:${centrado ? `"${o}"` : "none"};color:var(--ve-acento);font-size:.62em;margin-left:.45em}`);
  }
  // Grabado: sustituye al ornamento de texto en los títulos y cuelga bajo la cabecera de las tarjetas de chat
  const g = GRABADOS[s.grabado];
  if (g) {
    const mascara = (alto) => `content:"";display:inline-block;flex:none;align-self:center;width:${(alto * g.proporcion).toFixed(2)}em;height:${alto}em;background:var(--ve-acento);-webkit-mask:${urlGrabado(s.grabado)} center/contain no-repeat;mask:${urlGrabado(s.grabado)} center/contain no-repeat`;
    r.push(`${hoja} .ve-titulo-bloque::before{${mascara(.7)};margin-right:.45em}`,
      `${hoja} .ve-titulo-bloque::after{${centrado ? mascara(.7) : "content:none"};margin-left:.45em}`);
    if (selChat) r.push(`${selChat} .ve-tarjeta-cabecera::after{${mascara(1.1)};display:block;position:static;translate:none;margin:4px auto 0;font-size:16px}`);
  }
  // Trama: patrón muy tenue tras la cabecera, desvanecido hacia la izquierda para no ensuciar el retrato
  if (TRAMAS[s.trama]) {
    const m = `${urlTrama(s.trama)} repeat, linear-gradient(90deg, transparent 20%, #000 75%)`;
    r.push(`${hoja} .ve-cabecera .cab{isolation:isolate}`,
      `${hoja} .ve-cabecera .cab::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:var(--ve-acento);opacity:.1;-webkit-mask:${m};-webkit-mask-composite:source-in;mask:${m};mask-composite:intersect}`);
  }
  // Filtro de retratos e iconos
  if (CSS_FILTROS[s.filtro]) r.push(`${hoja} .cab-retrato, ${hoja} .cab-retrato img, ${hoja} .ve-item-img img, ${hoja} .ve-eje-item img{filter:${CSS_FILTROS[s.filtro]}}`);
  return r.join("\n");
}

/** Cabecera de la hoja: la elegida en la Forja o la del tema. */
export const cabeceraDe = (a) => (a?.aspecto?.cabecera in TEMAS ? a.aspecto.cabecera : a?.tema in TEMAS ? a.tema : "revisada");

/** Icono de una pestaña: el de la Forja o el del sistema. */
export const iconoPestana = (a, id, porDefecto) => {
  const x = a?.aspecto?.iconos?.[id];
  return typeof x === "string" && x.trim() ? x.trim() : porDefecto;
};

registraDatos({ TEXTURAS, MARCOS, NAVS, GRABADOS, TRAMAS, ALINEACIONES, FILTROS, PESTANAS_ICONO });
