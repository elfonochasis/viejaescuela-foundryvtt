/**
 * Libro en PDF de una ambientación, sin dependencias: maquetación propia sobre las fuentes estándar de PDF
 * (Helvetica y Times, codificación WinAnsi). Sin Foundry: lo usan la Forja y tools/ (para generar y comprobar).
 *
 *   const bytes = await pdfAmbientacion(paquete, { colores, emblemaSvg });
 *
 * `paquete` tiene la forma de crearPaquete() / los .json de ambientaciones-forja: { ambientacion, compendios }.
 */
import { ANCHOS } from "./pdf-metricas.mjs";
import { paginasDiario } from "./diario.mjs";
import { t as trI18n } from "../i18n.mjs";

// ------------------------------------------------------------------ Texto y codificación
const CP1252 = { 0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85, 0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A,
  0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92, 0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97, 0x02DC: 0x98,
  0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C, 0x017E: 0x9E, 0x0178: 0x9F };
const SUSTITUTOS = { "−": "-", "→": "->", "←": "<-", "≥": ">=", "≤": "<=", "✦": "•", "◆": "•", "❖": "•", "✶": "*", "✠": "+", "☙": "•", "●": "•", "▲": "^", "☽": ")", "⁂": "*",
  "▶": ">", "✓": "v", "✗": "x", "\u00A0": " ", "\u202F": " ", "\u2009": " ", "\u200B": "" };
const codigo = (ch) => {
  const c = ch.codePointAt(0);
  if (c >= 32 && c < 127) return c;
  if (c >= 0xA0 && c <= 0xFF) return c;
  return CP1252[c] ?? null;
};
function normalizar(t) {
  let s = "";
  for (const ch of String(t ?? "").normalize("NFC")) {
    if (codigo(ch) !== null) s += ch;
    else if (ch in SUSTITUTOS) s += SUSTITUTOS[ch];
    else if (ch === "\n" || ch === "\t") s += " ";
    else { const base = ch.normalize("NFD")[0]; s += codigo(base) !== null ? base : "?"; }
  }
  return s;
}
const hex = (t) => "<" + [...t].map(ch => codigo(ch).toString(16).padStart(2, "0")).join("") + ">";
const hexUtf16 = (t) => "<FEFF" + [...String(t)].map(ch => { const c = ch.codePointAt(0); return c > 0xFFFF ? "003F" : c.toString(16).padStart(4, "0"); }).join("") + ">";
const FUENTES = { R: "Times-Roman", B: "Times-Bold", I: "Times-Italic", H: "Helvetica", HB: "Helvetica-Bold", HI: "Helvetica-Oblique" };
const anchoTexto = (t, f, tam) => { let w = 0; const tabla = ANCHOS[FUENTES[f]]; for (const ch of t) w += tabla[codigo(ch) - 32] ?? 500; return w * tam / 1000; };
const rgb = (h, def = [0, 0, 0]) => {
  const t = String(h ?? "").trim();
  let m = /^#?([0-9a-f]{6})$/i.exec(t); if (m) return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16) / 255);
  m = /^#([0-9a-f]{3})$/i.exec(t); if (m) return [...m[1]].map(c => parseInt(c + c, 16) / 255);
  m = /^rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/i.exec(t); if (m) return [m[1], m[2], m[3]].map(x => Number(x) / 255);
  return def;
};
const mezcla = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const n = (x) => (Math.round(x * 100) / 100).toString();

// ------------------------------------------------------------------ HTML sencillo → bloques
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", laquo: "«", raquo: "»", hellip: "…", mdash: "—", ndash: "–", middot: "·", times: "×", minus: "−" };
const entidades = (t) => t.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => e[0] === "#" ? String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : (ENT[e.toLowerCase()] ?? m));

/** Convierte el HTML de descripciones y diarios en bloques: párrafos, títulos, listas y tablas con tramos de estilo. */
export function htmlABloques(html) {
  const bloques = [];
  let runs = [], estilo = { b: 0, i: 0 }, lista = null, tabla = null, fila = null, celda = null, cabecera = false;
  const flujo = () => celda ?? runs;
  const cerrarParrafo = (tipo = "p", nivel = 0) => {
    const r = runs.filter(x => x.t.trim() || x.t === " ");
    if (r.some(x => x.t.trim())) {
      if (tipo === "h") bloques.push({ tipo, nivel, runs: r });
      else if (lista) lista.items.push(r);
      else bloques.push({ tipo: "p", runs: r });
    }
    runs = [];
  };
  const fuente = () => (estilo.b && estilo.i ? "B" : estilo.b ? "B" : estilo.i ? "I" : "R");
  const re = /<\/?([a-z0-9]+)[^>]*>|([^<]+)/gi;
  let m;
  while ((m = re.exec(String(html ?? "")))) {
    if (m[2] !== undefined) { const t = entidades(m[2]).replace(/\s+/g, " "); if (t) flujo().push({ t, f: fuente() }); continue; }
    const tag = m[1].toLowerCase(), cierre = m[0][1] === "/";
    if (["strong", "b"].includes(tag)) estilo.b += cierre ? -1 : 1;
    else if (["em", "i"].includes(tag)) estilo.i += cierre ? -1 : 1;
    else if (tag === "br") flujo().push({ t: "\n", f: "R" });
    else if (/^h[1-6]$/.test(tag)) { if (cierre) cerrarParrafo("h", Number(tag[1])); else cerrarParrafo(); }
    else if (tag === "p" || tag === "div") cerrarParrafo();
    else if (tag === "ul" || tag === "ol") { cerrarParrafo(); if (!cierre) lista = { tipo: "lista", ordenada: tag === "ol", items: [] }; else { if (lista?.items.length) bloques.push(lista); lista = null; } }
    else if (tag === "li") cerrarParrafo();
    else if (tag === "table") { cerrarParrafo(); if (!cierre) tabla = { tipo: "tabla", filas: [], cabecera: false }; else { if (tabla?.filas.length) bloques.push(tabla); tabla = null; } }
    else if (tag === "tr" && tabla) { if (!cierre) fila = []; else { if (fila?.length) tabla.filas.push(fila); fila = null; } }
    else if ((tag === "td" || tag === "th") && fila) { if (!cierre) { celda = []; if (tag === "th" && !tabla.filas.length) tabla.cabecera = true; } else { fila.push(celda); celda = null; } }
    else if (tag === "hr") { cerrarParrafo(); bloques.push({ tipo: "hr" }); }
  }
  cerrarParrafo();
  if (lista?.items.length) bloques.push(lista);
  return bloques.filter(Boolean);
}

// ------------------------------------------------------------------ Trazados SVG (emblema)
/** Traduce los <path> de un SVG (viewBox 0 0 512 512) a operadores de PDF dentro de una caja (x, y, lado). */
function svgAPdf(svg, x, y, lado) {
  const vb = /viewBox="([\d.\s-]+)"/.exec(svg)?.[1]?.split(/\s+/).map(Number) ?? [0, 0, 512, 512];
  let tx = 0, ty = 0, sc = 1;
  const g = /transform="translate\(([-\d.]+)[ ,]+([-\d.]+)\)\s*scale\(([-\d.]+)\)"/.exec(svg);
  if (g) { tx = +g[1]; ty = +g[2]; sc = +g[3]; }
  const k = lado / vb[2];
  const P = (px, py) => `${n(x + (tx + px * sc - vb[0]) * k)} ${n(y + lado - (ty + py * sc - vb[1]) * k)}`;
  let ops = "";
  for (const [, d] of svg.matchAll(/<path[^>]*\sd="([^"]+)"/g)) {
    if (/^M0 0h512v512H0z$/i.test(d.trim())) continue;
    const t = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+)(?:e-?\d+)?/g) ?? [];
    let i = 0, cx = 0, cy = 0, sx = 0, sy = 0, cmd = "", lcx = 0, lcy = 0, prev = "";
    const num = () => parseFloat(t[i++]);
    const curva = (x1, y1, x2, y2, x3, y3) => { ops += `${P(x1, y1)} ${P(x2, y2)} ${P(x3, y3)} c\n`; lcx = x2; lcy = y2; cx = x3; cy = y3; };
    while (i < t.length) {
      if (/[a-zA-Z]/.test(t[i])) cmd = t[i++];
      const rel = cmd === cmd.toLowerCase() && cmd !== "z" ? 1 : 0, C = cmd.toUpperCase();
      const ox = rel ? cx : 0, oy = rel ? cy : 0;
      if (C === "M") { cx = ox + num(); cy = oy + num(); sx = cx; sy = cy; ops += `${P(cx, cy)} m\n`; cmd = rel ? "l" : "L"; }
      else if (C === "L") { cx = ox + num(); cy = oy + num(); ops += `${P(cx, cy)} l\n`; }
      else if (C === "H") { cx = (rel ? cx : 0) + num(); ops += `${P(cx, cy)} l\n`; }
      else if (C === "V") { cy = (rel ? cy : 0) + num(); ops += `${P(cx, cy)} l\n`; }
      else if (C === "C") { const a = [num(), num(), num(), num(), num(), num()]; curva(ox + a[0], oy + a[1], ox + a[2], oy + a[3], ox + a[4], oy + a[5]); }
      else if (C === "S") { const a = [num(), num(), num(), num()]; const [x1, y1] = /[CS]/i.test(prev) ? [2 * cx - lcx, 2 * cy - lcy] : [cx, cy]; curva(x1, y1, ox + a[0], oy + a[1], ox + a[2], oy + a[3]); }
      else if (C === "Q" || C === "T") {
        let qx, qy; const a = C === "Q" ? [num(), num(), num(), num()] : [null, null, num(), num()];
        if (C === "Q") { qx = ox + a[0]; qy = oy + a[1]; } else { [qx, qy] = /[QT]/i.test(prev) ? [2 * cx - lcx, 2 * cy - lcy] : [cx, cy]; }
        const ex = ox + a[2], ey = oy + a[3];
        ops += `${P(cx + 2 / 3 * (qx - cx), cy + 2 / 3 * (qy - cy))} ${P(ex + 2 / 3 * (qx - ex), ey + 2 / 3 * (qy - ey))} ${P(ex, ey)} c\n`;
        lcx = qx; lcy = qy; cx = ex; cy = ey;
      } else if (C === "A") {
        let rx = Math.abs(num()), ry = Math.abs(num()); const rot = num() * Math.PI / 180, fa = num(), fs = num(); const ex = ox + num(), ey = oy + num();
        if (!rx || !ry) { cx = ex; cy = ey; ops += `${P(cx, cy)} l\n`; }
        else {
          // Conversión estándar de arco elíptico a curvas de Bézier (SVG 1.1, F.6)
          const cs = Math.cos(rot), sn = Math.sin(rot), dx = (cx - ex) / 2, dy = (cy - ey) / 2;
          const x1 = cs * dx + sn * dy, y1 = -sn * dx + cs * dy;
          const lam = x1 * x1 / (rx * rx) + y1 * y1 / (ry * ry); if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
          const s2 = (fa === fs ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1) / (rx * rx * y1 * y1 + ry * ry * x1 * x1)));
          const cxp = s2 * rx * y1 / ry, cyp = -s2 * ry * x1 / rx;
          const ccx = cs * cxp - sn * cyp + (cx + ex) / 2, ccy = sn * cxp + cs * cyp + (cy + ey) / 2;
          const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
          let t1 = ang(1, 0, (x1 - cxp) / rx, (y1 - cyp) / ry), dt = ang((x1 - cxp) / rx, (y1 - cyp) / ry, (-x1 - cxp) / rx, (-y1 - cyp) / ry);
          if (!fs && dt > 0) dt -= 2 * Math.PI; if (fs && dt < 0) dt += 2 * Math.PI;
          const seg = Math.ceil(Math.abs(dt) / (Math.PI / 2)), d = dt / seg, kk = 4 / 3 * Math.tan(d / 4);
          for (let s = 0; s < seg; s++) {
            const a1 = t1 + s * d, a2 = a1 + d;
            const pt = (a) => [ccx + rx * Math.cos(a) * cs - ry * Math.sin(a) * sn, ccy + rx * Math.cos(a) * sn + ry * Math.sin(a) * cs];
            const dv = (a) => [-rx * Math.sin(a) * cs - ry * Math.cos(a) * sn, -rx * Math.sin(a) * sn + ry * Math.cos(a) * cs];
            const [p1x, p1y] = pt(a1), [p2x, p2y] = pt(a2), [d1x, d1y] = dv(a1), [d2x, d2y] = dv(a2);
            curva(p1x + kk * d1x, p1y + kk * d1y, p2x - kk * d2x, p2y - kk * d2y, p2x, p2y);
          }
          cx = ex; cy = ey;
        }
      } else if (C === "Z") { ops += "h\n"; cx = sx; cy = sy; }
      else { i++; }
      prev = C;
    }
  }
  return ops ? ops + "f\n" : "";
}

// ------------------------------------------------------------------ Maquetador (A5, como los libros de Vieja Escuela)
const PAG = [419.53, 595.28];
const anchoTr = (t, f, tam, tr = 0) => anchoTexto(t, f, tam) + tr * [...t].length;
class Libro {
  constructor({ titulo, colores }) {
    this.titulo = normalizar(titulo);
    // El libro se imprime sobre papel blanco: del tema solo se toman los acentos. Temas oscuros (tinta clara) → tinta casi negra.
    const lum = (c) => { const [r, g, b] = c.map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const contraste = (x, y) => { const [a1, b1] = [lum(x), lum(y)].sort((p, q) => q - p); return (a1 + 0.05) / (b1 + 0.05); };
    const tinta = rgb(colores?.tinta, [0.1, 0.1, 0.1]), papel = rgb(colores?.papel, [0.96, 0.93, 0.86]);
    this.c = { acento: rgb(colores?.acento, [0.6, 0.15, 0.1]), acento2: rgb(colores?.acento2, [0.2, 0.25, 0.35]),
      tinta: lum(tinta) < 0.05 ? tinta : [0.1, 0.1, 0.12], papel: lum(papel) > 0.55 ? papel : [0.97, 0.95, 0.9] };
    // Acentos legibles sobre blanco (4,5:1) y fondo de portada legible con el papel encima
    for (let k = 0; k < 10 && contraste(this.c.acento, [1, 1, 1]) < 4.5; k++) this.c.acento = mezcla(this.c.acento, [0, 0, 0], 0.15);
    for (let k = 0; k < 10 && contraste(this.c.acento2, this.c.papel) < 7; k++) this.c.acento2 = mezcla(this.c.acento2, [0, 0, 0], 0.15);
    this.c.suave = mezcla(this.c.tinta, [1, 1, 1], 0.42);
    this.c.filete = mezcla(this.c.tinta, [1, 1, 1], 0.78);
    this.c.claro = mezcla(this.c.acento2, [1, 1, 1], 0.93);
    this.paginas = []; this.capitulos = []; this.capActual = "";
    this.mx = 40; this.ancho = PAG[0] - 2 * this.mx; this.arriba = PAG[1] - 54; this.abajo = 48;
    this.cuerpo = 9.4; this.inter = 12.3;
  }
  pagina(tipo = "") { this.paginas.push({ ops: [], enlaces: [], tipo, capitulo: this.capActual }); this.y = this.arriba; return this.paginas.length - 1; }
  get ops() { return this.paginas.at(-1).ops; }
  color(c, trazo = false) { return `${n(c[0])} ${n(c[1])} ${n(c[2])} ${trazo ? "RG" : "rg"}`; }
  /** Texto con espaciado entre letras (tr) y entre palabras (tw) opcionales. */
  texto(t, x, y, f = "R", tam = this.cuerpo, c = this.c.tinta, { tr = 0, tw = 0 } = {}) {
    // Tc y Tw persisten en el estado gráfico tras ET: se fijan siempre
    if (t) this.ops.push(trI18n("vieja-escuela.UI.BtFTamTfCTr", { f, tam: n(tam), c: this.color(c), tr: n(tr), tw: n(tw), x: n(x), y: n(y), t: hex(t) }));
  }
  versal(t, x, y, tam, c, { f = "HB", tr = tam * 0.12, alinear = "izq" } = {}) {
    const s = normalizar(t).toUpperCase(), w = anchoTr(s, f, tam, tr);
    this.texto(s, alinear === "centro" ? x - w / 2 : alinear === "der" ? x - w : x, y, f, tam, c, { tr });
    return w;
  }
  rect(x, y, w, h, c) { this.ops.push(`${this.color(c)} ${n(x)} ${n(y)} ${n(w)} ${n(h)} re f`); }
  linea(x1, y1, x2, y2, c = this.c.filete, g = 0.5) { this.ops.push(`${this.color(c, true)} ${n(g)} w ${n(x1)} ${n(y1)} m ${n(x2)} ${n(y2)} l S`); }
  rombo(x, y, r, c) { this.ops.push(`${this.color(c)} ${n(x)} ${n(y + r)} m ${n(x + r)} ${n(y)} l ${n(x)} ${n(y - r)} l ${n(x - r)} ${n(y)} l h f`); }
  sitio(alto) { if (this.y - alto < this.abajo) this.pagina(); }

  /** Parte tramos con estilo en líneas que caben en `ancho`. Cada línea: [{t, f}]. */
  partir(runs, ancho, tam, fuenteBase = "") {
    const lineas = []; let linea = [], usado = 0;
    const meter = (t, f) => {
      if (usado + anchoTexto(t, f, tam) > ancho && linea.length && t.trim()) { lineas.push(linea); linea = []; usado = 0; t = t.replace(/^\s+/, ""); }
      linea.push({ t, f }); usado += anchoTexto(t, f, tam);
    };
    for (const r of runs) {
      const f = fuenteBase === "H" ? ({ R: "H", B: "HB", I: "HI" }[r.f] ?? r.f) : r.f;
      const fu = FUENTES[f] ? f : "R";
      for (const trozo of normalizar(r.t).split(/(\n)/)) {
        if (trozo === "\n") { lineas.push(linea); linea = []; usado = 0; continue; }
        for (const pal of trozo.split(/(?<=\s)/)) {
          if (anchoTexto(pal, fu, tam) > ancho) { for (const ch of pal) meter(ch, fu); } else meter(pal, fu);
        }
      }
    }
    if (linea.length) lineas.push(linea);
    return lineas.map(l => { while (l.length && !l.at(-1).t.trim()) l.pop(); if (l.length) l.at(-1).t = l.at(-1).t.replace(/\s+$/, ""); return l; }).filter(l => l.length);
  }
  /** Pinta una línea; con `justo` reparte el hueco entre los espacios (si el reparto no abre ríos). */
  pintarLinea(l, x, y, tam, c, { justo = 0, alinear = "izq" } = {}) {
    const natural = l.reduce((s, x2) => s + anchoTexto(x2.t, x2.f, tam), 0);
    const espacios = l.reduce((s, x2) => s + (x2.t.match(/ /g)?.length ?? 0), 0);
    let tw = justo && espacios ? (justo - natural) / espacios : 0;
    if (tw > tam * 0.55 || tw < 0) tw = 0;
    let cx = alinear === "centro" ? x - natural / 2 : x;
    for (const s of l) { this.texto(s.t, cx, y, s.f, tam, c, { tw }); cx += anchoTexto(s.t, s.f, tam) + tw * (s.t.match(/ /g)?.length ?? 0); }
  }
  parrafo(runs, { tam = this.cuerpo, inter = this.inter, sangria = 0, color, despues = 5, fuente = "", alinear = "justo" } = {}) {
    const lineas = this.partir(runs, this.ancho - sangria, tam, fuente);
    // Sin líneas huérfanas: si solo cabría una de un párrafo largo, el párrafo empieza en la página siguiente
    if (lineas.length > 1 && this.y - 2 * inter < this.abajo) this.pagina();
    lineas.forEach((l, i) => {
      this.sitio(inter); this.y -= inter;
      const ultima = i === lineas.length - 1;
      this.pintarLinea(l, alinear === "centro" ? PAG[0] / 2 : this.mx + sangria, this.y + 3, tam, color ?? this.c.tinta,
        { justo: alinear === "justo" && !ultima ? this.ancho - sangria : 0, alinear });
    });
    this.y -= despues;
  }
  /** Apertura de capítulo: número de capítulo en versalitas, título grande, doble filete y numeral claro al margen. */
  capitulo(titulo, subtitulo = "") {
    this.capActual = titulo;
    const p = this.pagina("apertura");
    this.capitulos.push({ titulo, pagina: p });
    const num = String(this.capitulos.length);
    this.texto(num, PAG[0] - this.mx - anchoTexto(num, "B", 92) + 4, PAG[1] - 122, "B", 92, mezcla(this.c.acento, [1, 1, 1], 0.86));
    let y = PAG[1] - 78;
    this.versal(trI18n("vieja-escuela.UI.CapituloNum", { num }), this.mx, y, 7, this.c.acento, { tr: 1.6 });
    y -= 30;
    for (const l of this.partir([{ t: titulo, f: "B" }], this.ancho - 40, 24)) { this.pintarLinea(l, this.mx, y, 24, this.c.tinta); y -= 27; }
    y += 15;
    this.linea(this.mx, y, this.mx + this.ancho, y, this.c.acento2, 1.4);
    this.linea(this.mx, y - 3, this.mx + this.ancho, y - 3, this.c.acento2, 0.4);
    y -= 17;
    if (subtitulo) { this.texto(normalizar(subtitulo), this.mx, y, "I", 9.5, this.c.suave); y -= 8; }
    this.y = y - 18;
  }
  titulo2(t) {
    this.sitio(96); this.y -= 11;
    const lineas = this.partir([{ t, f: "B" }], this.ancho, 12.5);
    for (const l of lineas) { this.y -= 14; this.pintarLinea(l, this.mx, this.y, 12.5, this.c.tinta); }
    this.y -= 5; this.linea(this.mx, this.y, this.mx + 26, this.y, this.c.acento, 1.6); this.y -= 8;
  }
  titulo3(t, extra = "") {
    this.sitio(44); this.y -= 7;
    this.y -= 9; const w = this.versal(t, this.mx, this.y, 7.4, this.c.acento, { tr: 0.7 });
    if (extra) this.texto(normalizar(extra), this.mx + w + 6, this.y, "I", 8.4, this.c.suave);
    this.y -= 5;
  }
  lista(items, ordenada = false) {
    items.forEach((runs, i) => {
      const lineas = this.partir(runs, this.ancho - 12, this.cuerpo);
      lineas.forEach((l, k) => {
        this.sitio(this.inter); this.y -= this.inter;
        if (!k) { if (ordenada) this.texto(`${i + 1}`, this.mx, this.y + 3, "HB", 7.6, this.c.acento); else this.rombo(this.mx + 3, this.y + 5.6, 1.9, this.c.acento); }
        this.pintarLinea(l, this.mx + 12, this.y + 3, this.cuerpo, this.c.tinta, { justo: k < lineas.length - 1 ? this.ancho - 12 : 0 });
      });
      this.y -= 1.5;
    });
    this.y -= 4;
  }
  /**
   * Tabla de filetes finos: cabecera en versalitas, columnas cortas centradas, cebra suave y cabecera repetida al saltar.
   * Cada fila es un array de celdas o { c: [celdas], nota: tramos } (la nota ocupa todo el ancho bajo la fila).
   */
  tabla(filas, { cabecera = true, tam = 7.9, anchos, centrar = false } = {}) {
    if (!filas.length) return;
    const plano = (c) => (Array.isArray(c) ? c : [{ t: String(c ?? ""), f: "R" }]);
    const regs = filas.map(f => (Array.isArray(f) ? { c: f } : f));
    const ncol = Math.max(...regs.map(r => r.c.length));
    regs.forEach(r => { r.c = Array.from({ length: ncol }, (_, i) => plano(r.c[i])); });
    const pad = 3.2, inter = tam * 1.28, texto = (c) => normalizar(c.map(r => r.t).join(""));
    let w = anchos?.map(x => x * this.ancho);
    if (!w) {
      const medir = (r, i, k) => (cabecera && k === 0 ? anchoTr(texto(r.c[i]).toUpperCase(), "HB", 6.4, 0.45) : anchoTexto(texto(r.c[i]), "B", tam));
      const natural = Array.from({ length: ncol }, (_, i) => Math.max(...regs.map((r, k) => medir(r, i, k))) + 2 * pad);
      const minimo = natural.map((x, i) => Math.min(x, Math.max(36, (cabecera ? medir(regs[0], i, 0) + 2 * pad : 0), ...regs.map(r => Math.max(...texto(r.c[i]).split(/\s+/).map(p => anchoTexto(p, "B", tam) + 2 * pad))))));
      const total = natural.reduce((a, b) => a + b, 0);
      if (total <= this.ancho) w = natural.map(x => x * this.ancho / total);
      else { const resto = this.ancho - minimo.reduce((a, b) => a + b, 0); const extra = natural.map((x, i) => x - minimo[i]); const se = extra.reduce((a, b) => a + b, 0) || 1; w = minimo.map((m, i) => m + Math.max(0, resto) * extra[i] / se); }
    }
    // Columnas de cifras y dados (sin texto largo): centradas
    const centrada = Array.from({ length: ncol }, (_, i) => i > 0 && (centrar || regs.slice(cabecera ? 1 : 0).every(r => /^[\s\d+\-–—·×/dDTRFAm.,%]*$/.test(texto(r.c[i])) && texto(r.c[i]).length <= 16)));
    const pintarCab = () => {
      const r = regs[0]; const altoCab = inter + 2 * pad;
      let x = this.mx;
      r.c.forEach((c, i) => { const t = texto(c).toUpperCase(); const tw = anchoTr(t, "HB", 6.4, 0.45); this.texto(t, centrada[i] ? x + (w[i] - tw) / 2 : x + pad, this.y - pad - 7, "HB", 6.4, this.c.acento2, { tr: 0.45 }); x += w[i]; });
      this.y -= altoCab;
      this.linea(this.mx, this.y + 1, this.mx + this.ancho, this.y + 1, this.c.tinta, 0.8);
    };
    const pintarFila = (r, cebra) => {
      const celdas = r.c.map((c, i) => this.partir(c, w[i] - 2 * pad, tam));
      const nota = r.nota ? this.partir(r.nota.map(x => ({ ...x, f: x.f === "B" ? "B" : "I" })), this.ancho - 2 * pad, tam - 0.4) : [];
      const altoC = Math.max(1, ...celdas.map(l => l.length)) * inter + 2 * pad - 1;
      const alto = altoC + (nota.length ? nota.length * (inter - 0.6) + 1 : 0);
      if (this.y - alto < this.abajo) { this.pagina(); if (cabecera) pintarCab(); }
      if (cebra) this.rect(this.mx, this.y - alto, this.ancho, alto, this.c.claro);
      let x = this.mx;
      celdas.forEach((ls, i) => {
        ls.forEach((l, k) => {
          const yy = this.y - pad - (k + 1) * inter + tam * 0.3;
          if (centrada[i]) { const lw = l.reduce((s, q) => s + anchoTexto(q.t, q.f, tam), 0); this.pintarLinea(l, x + (w[i] - lw) / 2, yy, tam, this.c.tinta); }
          else this.pintarLinea(l, x + pad, yy, tam, this.c.tinta);
        });
        x += w[i];
      });
      nota.forEach((l, k) => this.pintarLinea(l, this.mx + pad, this.y - altoC - (k + 1) * (inter - 0.6) + tam * 0.3, tam - 0.4, this.c.suave));
      this.y -= alto;
      this.linea(this.mx, this.y, this.mx + this.ancho, this.y, this.c.filete, 0.35);
    };
    // Tablas cortas, enteras en la misma página
    const estimado = regs.length * (inter + 2 * pad) + regs.filter(r => r.nota).length * inter + 12;
    this.sitio(estimado < (this.arriba - this.abajo) * 0.5 ? estimado : inter * 4);
    this.y -= 2;
    if (cabecera) pintarCab();
    regs.slice(cabecera ? 1 : 0).forEach((r, i) => pintarFila(r, i % 2 === 1));
    this.y -= 9;
  }
  /** Ficha de PNJ: filete, nombre y nivel, franja de cifras y el resto en párrafos compactos. */
  ficha(nombre, nivel, cifras, cuerpo) {
    const lineas = cuerpo.reduce((t, b) => t + (b.runs ? this.partir(b.runs, this.ancho, 8.8).length : 3), 0);
    this.sitio(Math.min(46 + lineas * 11.4 + cuerpo.length * 3, (this.arriba - this.abajo) * 0.6)); this.y -= 8;
    this.linea(this.mx, this.y, this.mx + this.ancho, this.y, this.c.acento2, 0.9);
    this.y -= 13;
    this.texto(normalizar(nombre), this.mx, this.y, "B", 11, this.c.tinta);
    if (nivel !== "") this.versal(trI18n("vieja-escuela.UI.NivelNivel2", { nivel }), this.mx + this.ancho, this.y + 0.5, 6.8, this.c.acento, { tr: 0.8, alinear: "der" });
    this.y -= 6;
    this.rect(this.mx, this.y - 13, this.ancho, 13, this.c.claro);
    let x = this.mx + 5;
    for (const [k, v] of cifras) {
      x += this.versal(k, x, this.y - 9.2, 6.3, this.c.acento, { tr: 0.5 }) + 3;
      const vt = normalizar(String(v)); this.texto(vt, x, this.y - 9.4, "R", 8.6, this.c.tinta); x += anchoTexto(vt, "R", 8.6) + 11;
    }
    this.y -= 15;
    for (const b of cuerpo) this.bloque(b, { tam: 8.8, inter: 11.4, despues: 3 });
  }
  bloque(b, op = {}) {
    if (b.tipo === "p") this.parrafo(b.runs, op);
    else if (b.tipo === "h") (b.nivel <= 2 ? this.titulo2(b.runs.map(r => r.t).join("")) : this.titulo3(b.runs.map(r => r.t).join("")));
    else if (b.tipo === "lista") this.lista(b.items, b.ordenada);
    else if (b.tipo === "tabla") this.tabla(b.filas, { cabecera: b.cabecera });
    else if (b.tipo === "hr") { this.sitio(14); this.y -= 7; this.rombo(PAG[0] / 2, this.y, 2.4, this.c.acento); this.y -= 7; }
  }
  html(h, op) { for (const b of htmlABloques(h)) this.bloque(b, op); }


  /** Ensambla el archivo PDF. */
  async bytes({ comprimir = true } = {}) {
    const enc = new TextEncoder();
    const objs = [];   // cada uno: Uint8Array o string
    const nuevo = (x) => { objs.push(x); return objs.length; };
    const catalogo = nuevo(null), paginasId = nuevo(null), contornos = nuevo(null);
    const fuentes = Object.entries(FUENTES).map(([k, f]) => [k, nuevo(`<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>`)]);
    const recursos = `<< /Font << ${fuentes.map(([k, id]) => `/${k} ${id} 0 R`).join(" ")} >> >>`;
    const deflate = async (txt) => {
      if (!comprimir || typeof CompressionStream === "undefined") return null;
      const cs = new CompressionStream("deflate"); const w = cs.writable.getWriter(); w.write(enc.encode(txt)); w.close();
      return new Uint8Array(await new Response(cs.readable).arrayBuffer());
    };
    const idsPag = this.paginas.map(() => nuevo(null));
    for (let i = 0; i < this.paginas.length; i++) {
      const pg = this.paginas[i];
      const txt = pg.ops.join("\n");
      const z = await deflate(txt);
      const flujo = z ? [enc.encode(trI18n("vieja-escuela.UI.LengthLengthFilterFlatedecodeStream", { length: z.length })), z, enc.encode("\nendstream")] : [enc.encode(trI18n("vieja-escuela.UI.LengthLengthStreamTxtEndstream", { length: enc.encode(txt).length, txt }))];
      const cont = nuevo(flujo);
      const annots = pg.enlaces.map(e => nuevo(`<< /Type /Annot /Subtype /Link /Rect [${e.rect.map(n).join(" ")}] /Border [0 0 0] /Dest [${idsPag[e.pagina]} 0 R /XYZ 0 ${n(PAG[1])} null] >>`));
      objs[idsPag[i] - 1] = trI18n("vieja-escuela.UI.TypePageParentPaginasid0R", { paginasId, p: n(PAG[0]), p2: n(PAG[1]), recursos, cont, p3: annots.length ? ` /Annots [${annots.map(a => `${a} 0 R`).join(" ")}]` : "" });
    }
    objs[paginasId - 1] = trI18n("vieja-escuela.UI.TypePagesKidsPCountLength", { p: idsPag.map(i => `${i} 0 R`).join(" "), length: idsPag.length });
    // Marcadores (índice lateral del lector)
    const ids = this.capitulos.map(() => nuevo(null));
    this.capitulos.forEach((c, i) => {
      objs[ids[i] - 1] = trI18n("vieja-escuela.UI.TitleTituloParentContornos0R", { titulo: hexUtf16(c.titulo), contornos, p: i ? ` /Prev ${ids[i - 1]} 0 R` : "", p2: i < ids.length - 1 ? ` /Next ${ids[i + 1]} 0 R` : "", pagina: idsPag[c.pagina], p3: n(PAG[1]) });
    });
    objs[contornos - 1] = ids.length ? trI18n("vieja-escuela.UI.TypeOutlinesFirstP0R", { p: ids[0], p2: ids.at(-1), length: ids.length }) : "<< /Type /Outlines /Count 0 >>";
    objs[catalogo - 1] = trI18n("vieja-escuela.UI.TypeCatalogPagesPaginasid0R", { paginasId, contornos });
    const info = nuevo(trI18n("vieja-escuela.UI.TitleTituloProducerViejaEscuelaPara", { titulo: hexUtf16(this.titulo) }));
    // Serializar con tabla de referencias cruzadas
    const partes = [enc.encode(trI18n("vieja-escuela.UI.Pdf14Aaio"))]; let pos = partes[0].length; const offsets = [];
    objs.forEach((o, i) => {
      offsets.push(pos);
      const trozos = [enc.encode(`${i + 1} 0 obj\n`), ...(Array.isArray(o) ? o : [enc.encode(o)]), enc.encode("\nendobj\n")];
      for (const t of trozos) { partes.push(t); pos += t.length; }
    });
    const xref = trI18n("vieja-escuela.UI.Xref0P000000000065535F", { p: objs.length + 1, p2: offsets.map(o => `${String(o).padStart(10, "0")} 00000 n \n`).join(""), p3: objs.length + 1, catalogo, info, pos });
    partes.push(enc.encode(xref));
    const total = partes.reduce((s, p) => s + p.length, 0), out = new Uint8Array(total);
    let k = 0; for (const p of partes) { out.set(p, k); k += p.length; }
    return out;
  }
}

// ------------------------------------------------------------------ Contenido de la ambientación
const sinHtml = (h) => entidades(String(h ?? "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const R = (t, f = "R") => ({ t: String(t ?? ""), f });

/**
 * Genera el libro PDF de una ambientación.
 * @param {{ambientacion: object, compendios: object[]}} paquete
 * @param {{colores?: object, emblemaSvg?: string, fecha?: string, comprimir?: boolean}} op
 * @returns {Promise<Uint8Array>}
 */
export async function pdfAmbientacion(paquete, { colores = {}, emblemaSvg = "", fecha = "", comprimir = true } = {}) {
  const a = paquete.ambientacion;
  const comp = (suf) => paquete.compendios.find(c => c.sufijo === suf)?.documentos ?? [];
  const items = paquete.compendios.filter(c => c.type === "Item").flatMap(c => c.documentos);
  const porTipo = (t) => items.filter(i => i.type === t);
  const L = new Libro({ titulo: a.nombre, colores: { ...colores, ...(a.colores ?? {}) } });
  const t = a.terminos ?? {};

  // Portada: a sangre en el color del tema, con marco fino, emblema y título en versalitas
  L.pagina("portada");
  const W = PAG[0], H = PAG[1], claroP = mezcla(L.c.papel, L.c.acento2, 0.25);
  L.rect(0, 0, W, H, L.c.acento2);
  L.ops.push(`${L.color(mezcla(L.c.papel, L.c.acento2, 0.55), true)} 0.6 w 16 16 ${n(W - 32)} ${n(H - 32)} re S`);
  L.versal(trI18n("vieja-escuela.UI.UnaAmbientacionParaViejaEscuela"), W / 2, H - 58, 6.6, claroP, { alinear: "centro", tr: 1.6 });
  if (emblemaSvg) { const op = svgAPdf(emblemaSvg, W / 2 - 52, H - 210, 104); if (op) L.ops.push(`q ${L.color(L.c.papel)} ${op} Q`); }
  let yt = H - 262;
  for (const l of L.partir([R(a.nombre.toUpperCase(), "B")], W - 100, 28)) {
    const lw = l.reduce((s2, x) => s2 + anchoTr(x.t, x.f, 28, 1), 0);
    L.texto(l.map(x => x.t).join(""), (W - lw) / 2, yt, "B", 28, L.c.papel, { tr: 1 }); yt -= 32;
  }
  yt += 12;
  L.linea(W / 2 - 60, yt, W / 2 - 8, yt, claroP, 0.6); L.rombo(W / 2, yt, 2.6, L.c.acento); L.linea(W / 2 + 8, yt, W / 2 + 60, yt, claroP, 0.6);
  if (a.genero) { const g = normalizar(a.genero); L.texto(g, (W - anchoTexto(g, "I", 12)) / 2, yt - 22, "I", 12, claroP); }
  if (a.descripcion) {
    const ls = L.partir([R(a.descripcion, "I")], W - 110, 9.4);
    let yd = 70 + ls.length * 12.5;
    for (const l of ls) { L.pintarLinea(l, W / 2, yd, 9.4, claroP, { alinear: "centro" }); yd -= 12.5; }
  }
  const pie = a.version ? trI18n("vieja-escuela.UI.VersionVersion", { version: a.version }) : "";
  if (pie) L.versal(pie, W / 2, 34, 5.6, mezcla(L.c.papel, L.c.acento2, 0.45), { alinear: "centro", tr: 0.6, f: "H" });

  // Índice (se rellena al final)
  const pagIndice = L.pagina("indice");

  // 1. Guía del juego: páginas propias del diario y guía de reglas generada
  const guia = paginasDiario(a);
  if (guia.length) {
    L.capitulo(a.diario?.titulo || trI18n("vieja-escuela.UI.GuiaDelJuego"), trI18n("vieja-escuela.UI.LoQueHayQueSaberPara"));
    guia.forEach((pg, i) => { if (i) L.y -= 6; L.titulo2(pg.name); L.html(pg.html); });
  }

  // 2. Personajes: ejes, clases y progresión
  const clases = porTipo("clase");
  if (clases.length) {
    let leyenda = false;
    L.capitulo("Personajes", (a.ejes ?? []).map(e => e.label).join(" · "));
    for (const eje of a.ejes ?? [{ key: "clase", label: trI18n("vieja-escuela.UI.Clase") }]) {
      const deEje = clases.filter(c => (c.system?.eje || "clase") === eje.key);
      if (!deEje.length) continue;
      L.titulo2(eje.label);
      for (const c of deEje) {
        const s = c.system ?? {};
        const estimado = 110 + L.partir([R(sinHtml(s.descripcion))], L.ancho, L.cuerpo).length * L.inter + 5 * L.inter;
        if (estimado < (L.arriba - L.abajo) * 0.7) L.sitio(estimado);
        L.titulo3(c.name, s.dg ? trI18n("vieja-escuela.UI.DadoDeGolpeDg", { dg: s.dg }) : "");
        L.html(s.descripcion);
        const datos = [[trI18n("vieja-escuela.UI.ArmasYProtecciones2"), s.armas], [trI18n("vieja-escuela.UI.TalentosIniciales"), (s.talentosIniciales ?? []).join(", ")],
          [trI18n("vieja-escuela.UI.TalentosAElegir"), (s.talentosLista ?? []).length ? trI18n("vieja-escuela.UI.PDeP2", { p: s.eleccion || 1, p2: (s.talentosLista ?? []).join(", ") }) : ""], [trI18n("vieja-escuela.UI.EquipoInicial"), s.equipoInicial], [trI18n("vieja-escuela.UI.DineroInicial"), s.dinero]].filter(([, v]) => v);
        for (const [k, v] of datos) L.parrafo([R(`${k}: `, "B"), R(v)], { despues: 1.5 });
        const campos = (a.progresion?.campos ?? []).filter(cp => (s.progresion ?? []).some(f => f[cp.key] !== undefined && f[cp.key] !== null && f[cp.key] !== 0 && f[cp.key] !== ""));
        if (s.progresion?.length) {
          // Progresión en horizontal (niveles en columnas): cabe en cuatro líneas en lugar de diez
          const niv = s.progresion, cols = 0.87 / niv.length;
          const fila = (et, fn) => [[R(et, "B")], ...niv.map(fn)];
          L.tabla([["Nivel", ...niv.map(f => String(f.nivel))], ...campos.map(cp => fila(cp.abbr || cp.label, f => String(f[cp.key] ?? ""))),
            fila("Avance", f => [f.talento && "Tal", f.atributo && "Atr", f.trasfondo && "Tras"].filter(Boolean).join("\n"))], { tam: 7.4, anchos: [0.13, ...niv.map(() => cols)], centrar: true });
          if (!leyenda) { leyenda = true; L.parrafo([R("Avance: ", "B"), R(trI18n("vieja-escuela.UI.TalTalentoNuevoAtr1A"), "I")], { tam: 7.4, inter: 9.4, color: L.c.suave, alinear: "izq", despues: 8 }); }
        } else L.y -= 6;
      }
    }
  }

  // 3. Talentos, agrupados por quién puede elegirlos
  const talentos = porTipo("talento");
  if (talentos.length) {
    L.capitulo("Talentos", `${talentos.length} talentos`);
    const grupos = new Map();
    for (const tl of talentos) { const g = tl.system?.comun ? "Comunes" : (tl.system?.restriccion || "Otros"); if (!grupos.has(g)) grupos.set(g, []); grupos.get(g).push(tl); }
    for (const [g, lista] of grupos) {
      L.titulo2(g);
      for (const tl of lista) {
        const usos = tl.system?.usos?.max ? ` (${tl.system.usos.max} uso${tl.system.usos.max > 1 ? "s" : ""}${tl.system.usos.reinicio ? trI18n("vieja-escuela.UI.PorReinicio", { reinicio: ({ sesion: trI18n("vieja-escuela.UI.Sesion"), dia: trI18n("vieja-escuela.UI.Dia"), descanso: "descanso", aventura: "aventura" })[tl.system.usos.reinicio] ?? tl.system.usos.reinicio }) : ""})` : "";
        L.parrafo([R(tl.name + usos + ". ", "B"), R(sinHtml(tl.system?.descripcion))], { despues: 4 });
      }
    }
  }

  // 4. Poderes (ritos, órdenes, conjuros…)
  const poderes = porTipo("poder");
  if (poderes.length) {
    const rec = Object.fromEntries((a.recursos ?? []).map(r => [r.key, r.label]));
    L.capitulo("Poderes", `${poderes.length} ${poderes.length === 1 ? "poder" : "poderes"}`);
    for (const p of poderes) {
      const coste = p.system?.coste?.cantidad ? `${p.system.coste.cantidad} ${rec[p.system.coste.recurso] ?? p.system.coste.recurso ?? ""}`.trim() : "";
      const efecto = p.system?.dano ? ` (${p.system.curacion ? "cura" : trI18n("vieja-escuela.UI.Dano2")} ${p.system.dano})` : "";
      L.parrafo([R(p.name, "B"), R(coste ? ` · ${coste}` : "", "I"), R(". " + sinHtml(p.system?.descripcion) + efecto)], { despues: 4 });
    }
  }

  // 5. Equipo
  const armas = porTipo("arma"), prot = porTipo("armadura"), objetos = porTipo("equipo");
  if (armas.length || prot.length || objetos.length) {
    L.capitulo("Equipo", a.dinero?.moneda ? trI18n("vieja-escuela.UI.PreciosEnMoneda", { moneda: a.dinero.moneda }) : "");
    if (a.dinero?.divisas) L.parrafo([R(a.dinero.divisas, "I")]);
    if (armas.length) {
      L.titulo2("Armas");
      L.tabla([[trI18n("vieja-escuela.UI.Arma"), trI18n("vieja-escuela.UI.Dano"), trI18n("vieja-escuela.UI.Alcance"), trI18n("vieja-escuela.UI.Municion"), trI18n("vieja-escuela.UI.Precio")], ...armas.map(x => {
        const s2 = x.system ?? {}; const modos = Object.entries(s2.modos ?? {}).filter(([, v]) => v);
        return { c: [[R(x.name, "B")], modos.length > 1 ? modos.map(([k, v]) => `${k} ${v}`).join("\n") : s2.dano, s2.alcance ? `${s2.alcance} m` : (s2.tipo === "dis" ? "—" : "CaC"),
          [s2.cargador?.max ? `${s2.cargador.max}` : "", s2.dadoMunicion].filter(Boolean).join(" · ") || "—", s2.precio || "—"], nota: sinHtml(s2.descripcion) ? [R(sinHtml(s2.descripcion), "I")] : null };
      })], { anchos: [0.34, 0.22, 0.14, 0.16, 0.14] });
      L.parrafo([R("CaC", "B"), R(trI18n("vieja-escuela.UI.CuerpoACuerpoTtRfY"), "I")], { tam: 7.6, inter: 9.6, color: L.c.suave, alinear: "izq" });
    }
    if (prot.length) {
      L.titulo2("Protecciones");
      L.tabla([[trI18n("vieja-escuela.UI.Proteccion"), "DEF", "Tipo", "Precio"], ...prot.map(x => { const s2 = x.system ?? {}; const nota = [s2.movMax ? trI18n("vieja-escuela.UI.MovimientoMaximoMovmax", { movMax: s2.movMax }) : "", s2.sobrecarga ? "sobrecarga" : "", sinHtml(s2.descripcion)].filter(Boolean).join("; ");
        return { c: [[R(x.name, "B")], `+${s2.def}`, s2.tipo ?? "", s2.precio || "—"], nota: nota ? [R(nota, "I")] : null }; })], { anchos: [0.52, 0.14, 0.2, 0.14] });
    }
    if (objetos.length) {
      L.titulo2("Objetos");
      L.tabla([[trI18n("vieja-escuela.UI.Objeto"), trI18n("vieja-escuela.UI.Precio"), trI18n("vieja-escuela.UI.Uso")], ...objetos.map(x => { const s2 = x.system ?? {};
        return { c: [[R(x.name, "B")], s2.precio || "—", [s2.dadoUso ? `dado ${s2.dadoUso}` : "", s2.usos?.max ? `${s2.usos.max} uso${s2.usos.max === 1 ? "" : "s"}` : "", s2.cura ? `cura ${s2.cura}` : ""].filter(Boolean).join(" · ") || "—"],
          nota: sinHtml(s2.descripcion) ? [R(sinHtml(s2.descripcion), "I")] : null }; })], { anchos: [0.5, 0.14, 0.36] });
    }
  }

  // 6. Bestiario
  const actores = comp("bestiario").concat(paquete.compendios.filter(c => c.type === "Actor" && c.sufijo !== "bestiario").flatMap(c => c.documentos));
  if (actores.length) {
    L.capitulo("Bestiario", trI18n("vieja-escuela.UI.LengthFichasPorNivel", { length: actores.length }));
    const aliado = (x) => /^(aliad|compañer)/i.test(x.name);
    const orden = [...actores].sort((p, q) => (aliado(p) - aliado(q)) || ((p.system?.nivel ?? 0) - (q.system?.nivel ?? 0)));
    let enAliados = false;
    for (const x of orden) {
      if (aliado(x) && !enAliados) { enAliados = true; L.sitio(150); L.titulo2(trI18n("vieja-escuela.UI.AliadosYCompaneros")); }
      const s = x.system ?? {};
      const cuerpo = [];
      if (s.ataques?.length) cuerpo.push({ tipo: "p", runs: [R("Ataques: ", "B"), R(s.ataques.map(at => `${at.nombre} ${at.dano}${at.bono !== null && at.bono !== undefined && at.bono !== "" ? ` (+${at.bono})` : ""}${at.notas ? ` — ${at.notas}` : ""}`).join("; "))] });
      if (s.cordura?.dificultad) cuerpo.push({ tipo: "p", runs: [R(`${a.cordura?.modo === "zombi" ? trI18n("vieja-escuela.UI.Estres") : "Horror"}: `, "B"), R(`SAB contra ${s.cordura.dificultad}, pierde ${s.cordura.perdida || "1d6"}`)] });
      cuerpo.push(...htmlABloques(s.notas));
      L.ficha(enAliados ? x.name.replace(/^(aliad[oa]|compañer[oa]):\s*/i, "").replace(/^./, (c) => c.toUpperCase()) : x.name, s.nivel ?? "", [["PV", s.pv?.max ?? "—"], ["DEF", s.def ?? "—"], ["ATQ", s.atq !== undefined ? `+${s.atq}` : "—"], ["INS", s.ins ?? "—"], ["MOV", s.mov ?? "—"]], cuerpo);
    }
  }

  // 7. Tablas
  const tablas = paquete.compendios.filter(c => c.type === "RollTable").flatMap(c => c.documentos);
  if (tablas.length) {
    L.capitulo("Tablas", `${tablas.length} tablas aleatorias`);
    for (const tb of tablas) {
      const alto = 40 + (tb.results?.length ?? 0) * 17;
      if (alto < (L.arriba - L.abajo) * 0.6) L.sitio(alto);
      L.titulo3(tb.name, tb.formula ? trI18n("vieja-escuela.UI.TiraFormula", { formula: tb.formula }) : "");
      if (tb.description) L.html(tb.description);
      L.tabla([[trI18n("vieja-escuela.UI.Tirada"), trI18n("vieja-escuela.UI.Resultado")], ...(tb.results ?? []).map(r => [r.range?.[0] === r.range?.[1] ? String(r.range?.[0]) : `${r.range?.[0]}–${r.range?.[1]}`, sinHtml(r.description || r.text || r.name)])], { anchos: [0.13, 0.87] });
    }
  }

  // 8. Referencia de reglas (diarios de los compendios, salvo el diario explicativo, que ya va al principio)
  // La referencia automática («Referencia: …») repite lo que ya cuenta la guía de reglas: se omite si la guía va incluida
  const diarios = paquete.compendios.filter(c => c.type === "JournalEntry").flatMap(c => c.documentos)
    .filter(j => !j.flags?.["vieja-escuela-ve"]?.diario && !(a.diario?.reglas !== false && /^Referencia:/.test(j.name)));
  if (diarios.length) {
    L.capitulo(trI18n("vieja-escuela.UI.ReferenciaDeReglas"), diarios.map(j => j.name.replace(/^.*·\s*/, "")).join(" · "));
    for (const j of diarios) {
      L.titulo2(j.name.replace(/^[^·]*·\s*/, ""));
      for (const pg of [...(j.pages ?? [])].sort((p, q) => (p.sort ?? 0) - (q.sort ?? 0))) { L.titulo3(pg.name); L.html(String(pg.text?.content ?? "").replace(/<p class="ve-fuente">[\s\S]*?<\/p>/g, "")); }
    }
  }

  // 9. Créditos
  L.capitulo(trI18n("vieja-escuela.UI.CreditosYLicencia"));
  L.parrafo([R(a.nombre, "B"), R(a.version ? trI18n("vieja-escuela.UI.VersionVersion2", { version: a.version }) : ".")]);
  if (a.licencia) L.parrafo([R(a.licencia)]);
  L.parrafo([R(trI18n("vieja-escuela.UI.CreadaConLaForjaDeAmbientaciones"))]);

  // Índice con enlaces: número de capítulo, título, puntos guía y página
  const pg = L.paginas[pagIndice];
  const push = (x) => pg.ops.push(x);
  const tx = (t2, x, y, f, tam, c, tr = 0) => push(trI18n("vieja-escuela.UI.BtFTamTfCTr2", { f, tam: n(tam), c: L.color(c), tr: n(tr), x: n(x), y: n(y), p: hex(normalizar(t2)) }));
  tx(trI18n("vieja-escuela.UI.Indice"), L.mx, PAG[1] - 108, "B", 24, L.c.tinta, 1);
  push(`${L.color(L.c.acento2, true)} 1.4 w ${n(L.mx)} ${n(PAG[1] - 121)} m ${n(L.mx + L.ancho)} ${n(PAG[1] - 121)} l S 0.4 w ${n(L.mx)} ${n(PAG[1] - 124)} m ${n(L.mx + L.ancho)} ${n(PAG[1] - 124)} l S`);
  let y = PAG[1] - 160;
  L.capitulos.forEach((c, i) => {
    const num = String(c.pagina + 1), tit = normalizar(c.titulo);
    tx(String(i + 1), L.mx, y, "HB", 8, L.c.acento);
    tx(tit, L.mx + 18, y, "R", 11.5, L.c.tinta);
    const xa = L.mx + 18 + anchoTexto(tit, "R", 11.5) + 6, xb = L.mx + L.ancho - anchoTexto(num, "B", 11.5) - 6;
    if (xb > xa) push(`${L.color(L.c.filete, true)} 0.6 w 1 J [0 3] 0 d ${n(xa)} ${n(y + 1)} m ${n(xb)} ${n(y + 1)} l S [] 0 d 0 J`);
    tx(num, L.mx + L.ancho - anchoTexto(num, "B", 11.5), y, "B", 11.5, L.c.tinta);
    pg.enlaces.push({ rect: [L.mx, y - 5, L.mx + L.ancho, y + 13], pagina: c.pagina });
    y -= 23;
  });
  // Folios y titulillos: página en el margen exterior; a la izquierda el libro, a la derecha el capítulo
  L.paginas.forEach((p, i) => {
    if (p.tipo === "portada") return;
    const num = String(i + 1), par = (i + 1) % 2 === 0;
    const xNum = par ? L.mx : L.mx + L.ancho - anchoTexto(num, "B", 8.5);
    p.ops.push(trI18n("vieja-escuela.UI.BtB85TfAcento", { acento: L.color(L.c.acento), xNum: n(xNum), num: hex(num) }));
    if (p.tipo) return;
    const tit = normalizar(par ? (a.corto || a.nombre) : (p.capitulo || a.corto || a.nombre)).toUpperCase();
    const tw = anchoTr(tit, "H", 6, 0.9);
    p.ops.push(trI18n("vieja-escuela.UI.BtH6TfSuave0", { suave: L.color(L.c.suave), tw: n(par ? L.mx : L.mx + L.ancho - tw), p: n(PAG[1] - 32), tit: hex(tit) }));
    p.ops.push(`${L.color(L.c.filete, true)} 0.4 w ${n(L.mx)} ${n(PAG[1] - 38)} m ${n(L.mx + L.ancho)} ${n(PAG[1] - 38)} l S`);
  });
  return L.bytes({ comprimir });
}
