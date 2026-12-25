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
import { CORDURA } from "./validar.mjs";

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

// ------------------------------------------------------------------ Maquetador
const A4 = [595.28, 841.89];
class Libro {
  constructor({ titulo, colores }) {
    this.titulo = normalizar(titulo);
    // El libro se imprime sobre papel blanco: del tema solo se toman los acentos. Temas oscuros (tinta clara) → tinta casi negra.
    const lum = (c) => { const [r, g, b] = c.map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const contraste = (x, y) => { const [a1, b1] = [lum(x), lum(y)].sort((p, q) => q - p); return (a1 + 0.05) / (b1 + 0.05); };
    const tinta = rgb(colores?.tinta, [0.1, 0.1, 0.1]), papel = rgb(colores?.papel, [0.96, 0.93, 0.86]);
    this.c = { acento: rgb(colores?.acento, [0.6, 0.15, 0.1]), acento2: rgb(colores?.acento2, [0.2, 0.25, 0.35]),
      tinta: lum(tinta) < 0.05 ? tinta : [0.1, 0.1, 0.12], papel: lum(papel) > 0.55 ? papel : [0.97, 0.95, 0.9] };
    // Las bandas (capítulos, cabeceras de tabla, fichas) llevan texto color papel: se oscurecen hasta un contraste de 4,5:1
    for (let k = 0; k < 10 && contraste(this.c.acento2, this.c.papel) < 4.5; k++) this.c.acento2 = mezcla(this.c.acento2, [0, 0, 0], 0.15);
    for (let k = 0; k < 10 && contraste(this.c.acento, [1, 1, 1]) < 4.5; k++) this.c.acento = mezcla(this.c.acento, [0, 0, 0], 0.15);
    this.c.claro = mezcla(this.c.acento2, [1, 1, 1], 0.9);
    this.c.suave = mezcla(this.c.tinta, [1, 1, 1], 0.4);
    this.paginas = []; this.capitulos = []; this.enlaces = [];
    this.mx = 58; this.ancho = A4[0] - 2 * this.mx; this.arriba = A4[1] - 62; this.abajo = 64;
  }
  pagina() { this.paginas.push({ ops: [], enlaces: [] }); this.y = this.arriba; return this.paginas.length - 1; }
  get ops() { return this.paginas.at(-1).ops; }
  color(c, trazo = false) { return `${n(c[0])} ${n(c[1])} ${n(c[2])} ${trazo ? "RG" : "rg"}`; }
  texto(t, x, y, f = "R", tam = 10.5, c = this.c.tinta) { if (t) this.ops.push(`BT /${f} ${n(tam)} Tf ${this.color(c)} ${n(x)} ${n(y)} Td ${hex(t)} Tj ET`); }
  rect(x, y, w, h, c) { this.ops.push(`${this.color(c)} ${n(x)} ${n(y)} ${n(w)} ${n(h)} re f`); }
  linea(x1, y1, x2, y2, c = this.c.suave, g = 0.6) { this.ops.push(`${this.color(c, true)} ${n(g)} w ${n(x1)} ${n(y1)} m ${n(x2)} ${n(y2)} l S`); }
  sitio(alto) { if (this.y - alto < this.abajo) this.pagina(); }
  espacio(h) { this.y -= h; }

  /** Parte tramos con estilo en líneas que caben en `ancho`. Cada línea: [{t, f, w}]. */
  partir(runs, ancho, tam, fuenteBase = "") {
    const lineas = []; let linea = [], usado = 0;
    const meter = (t, f) => {
      const w = anchoTexto(t, f, tam);
      if (usado + w > ancho && linea.length && t.trim()) { lineas.push(linea); linea = []; usado = 0; if (!t.trim()) return; t = t.replace(/^\s+/, ""); }
      linea.push({ t, f, w: anchoTexto(t, f, tam) }); usado += anchoTexto(t, f, tam);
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
  pintarLinea(l, x, y, tam, c) { let cx = x; for (const s of l) { this.texto(s.t, cx, y, s.f, tam, c); cx += anchoTexto(s.t, s.f, tam); } }

  parrafo(runs, { tam = 10.5, inter = 14.2, sangria = 0, color, despues = 6, fuente = "" } = {}) {
    for (const l of this.partir(runs, this.ancho - sangria, tam, fuente)) { this.sitio(inter); this.y -= inter; this.pintarLinea(l, this.mx + sangria, this.y + 3.5, tam, color ?? this.c.tinta); }
    this.y -= despues;
  }
  capitulo(titulo, subtitulo = "") {
    const p = this.pagina();
    this.capitulos.push({ titulo, pagina: p });
    this.rect(0, A4[1] - 118, A4[0], 118, this.c.acento2);
    this.rect(0, A4[1] - 124, A4[0], 6, this.c.acento);
    this.texto(normalizar(titulo).toUpperCase(), this.mx, A4[1] - 82, "HB", 26, this.c.papel);
    if (subtitulo) this.texto(normalizar(subtitulo), this.mx, A4[1] - 102, "I", 11, mezcla(this.c.papel, this.c.acento2, 0.2));
    this.y = A4[1] - 160;
  }
  titulo2(t) {
    this.sitio(60); this.y -= 10;
    this.y -= 16; this.texto(normalizar(t), this.mx, this.y, "HB", 14.5, this.c.acento);
    this.y -= 5; this.linea(this.mx, this.y, this.mx + this.ancho, this.y, this.c.acento, 1.2); this.y -= 8;
  }
  titulo3(t, extra = "") {
    this.sitio(42); this.y -= 6;
    this.y -= 13; this.texto(normalizar(t), this.mx, this.y, "HB", 11.5, this.c.acento2);
    if (extra) this.texto(normalizar(extra), this.mx + anchoTexto(normalizar(t), "HB", 11.5) + 8, this.y, "HI", 9, this.c.suave);
    this.y -= 5;
  }
  lista(items, ordenada = false) {
    items.forEach((runs, i) => {
      const marca = ordenada ? `${i + 1}.` : "•";
      const lineas = this.partir(runs, this.ancho - 16, 10.5);
      lineas.forEach((l, k) => { this.sitio(14); this.y -= 14; if (!k) this.texto(marca, this.mx + 2, this.y + 3.5, ordenada ? "B" : "R", 10.5, this.c.acento); this.pintarLinea(l, this.mx + 16, this.y + 3.5, 10.5, this.c.tinta); });
      this.y -= 2;
    });
    this.y -= 4;
  }
  /** Tabla con anchos por contenido, celdas que parten líneas, cebra y cabecera repetida al saltar de página. */
  tabla(filas, { cabecera = true, tam = 9, anchos } = {}) {
    if (!filas.length) return;
    const ncol = Math.max(...filas.map(f => f.length));
    const pad = 4, inter = tam * 1.3;
    const plano = (c) => (Array.isArray(c) ? c : [{ t: String(c ?? ""), f: "R" }]);
    filas = filas.map(f => Array.from({ length: ncol }, (_, i) => plano(f[i])));
    let w = anchos?.map(x => x * this.ancho);
    if (!w) {
      const natural = Array.from({ length: ncol }, (_, i) => Math.max(...filas.map(f => f[i].reduce((s, r) => s + anchoTexto(normalizar(r.t), r.f, tam), 0))) + 2 * pad);
      const minimo = Array.from({ length: ncol }, (_, i) => Math.min(natural[i], Math.max(42, ...filas.map(f => Math.max(...normalizar(f[i].map(r => r.t).join("")).split(/\s+/).map(p => anchoTexto(p, "B", tam) + 2 * pad))))));
      const total = natural.reduce((a, b) => a + b, 0);
      if (total <= this.ancho) w = natural.map(x => x * this.ancho / total);
      else { const resto = this.ancho - minimo.reduce((a, b) => a + b, 0); const extra = natural.map((x, i) => x - minimo[i]); const se = extra.reduce((a, b) => a + b, 0) || 1; w = minimo.map((m, i) => m + Math.max(0, resto) * extra[i] / se); }
    }
    const pintarFila = (f, esCab, cebra) => {
      const celdas = f.map((c, i) => this.partir(esCab ? c.map(r => ({ ...r, f: "B" })) : c, w[i] - 2 * pad, tam, esCab ? "H" : ""));
      const alto = Math.max(1, ...celdas.map(l => l.length)) * inter + 2 * pad - 2;
      if (this.y - alto < this.abajo) { this.pagina(); if (cabecera && !esCab) pintarFila(filas[0], true, false); }
      if (esCab) this.rect(this.mx, this.y - alto, this.ancho, alto, this.c.acento2);
      else if (cebra) this.rect(this.mx, this.y - alto, this.ancho, alto, this.c.claro);
      let x = this.mx;
      celdas.forEach((ls, i) => { ls.forEach((l, k) => this.pintarLinea(l, x + pad, this.y - pad - (k + 1) * inter + tam * 0.32, tam, esCab ? this.c.papel : this.c.tinta)); x += w[i]; });
      this.y -= alto;
      if (!esCab) this.linea(this.mx, this.y, this.mx + this.ancho, this.y, mezcla(this.c.suave, [1, 1, 1], 0.5), 0.4);
    };
    // Tablas cortas: enteras en la misma página (evita partir tablas de progresión o de diez filas)
    const estimado = filas.length * (inter + 2 * pad) + 10;
    this.sitio(estimado < (this.arriba - this.abajo) * 0.45 ? estimado : inter * 3);
    filas.forEach((f, i) => pintarFila(f, cabecera && i === 0, i % 2 === 0));
    this.y -= 10;
  }
  /** Bloque de PNJ: banda con nombre y nivel, cifras en fila y el resto en párrafos. */
  ficha(nombre, nivel, cifras, cuerpo) {
    const alto = 22 + 18;
    this.sitio(alto + 40); this.y -= 6;
    this.rect(this.mx, this.y - 20, this.ancho, 20, this.c.acento2);
    this.texto(normalizar(nombre), this.mx + 8, this.y - 14, "HB", 11.5, this.c.papel);
    if (nivel !== "") { const t = normalizar(`Nivel ${nivel}`); this.texto(t, this.mx + this.ancho - 8 - anchoTexto(t, "HB", 10), this.y - 14, "HB", 10, this.c.papel); }
    this.y -= 20;
    this.rect(this.mx, this.y - 18, this.ancho, 18, this.c.claro);
    let x = this.mx + 8;
    for (const [k, v] of cifras) { const kt = normalizar(k), vt = normalizar(String(v)); this.texto(kt, x, this.y - 12.5, "HB", 8.5, this.c.acento); x += anchoTexto(kt, "HB", 8.5) + 4; this.texto(vt, x, this.y - 12.5, "R", 10, this.c.tinta); x += anchoTexto(vt, "R", 10) + 14; }
    this.y -= 22;
    for (const b of cuerpo) this.bloque(b, { tam: 9.8, inter: 13 });
    this.y -= 4;
  }
  bloque(b, op = {}) {
    if (b.tipo === "p") this.parrafo(b.runs, op);
    else if (b.tipo === "h") (b.nivel <= 2 ? this.titulo2(b.runs.map(r => r.t).join("")) : this.titulo3(b.runs.map(r => r.t).join("")));
    else if (b.tipo === "lista") this.lista(b.items, b.ordenada);
    else if (b.tipo === "tabla") this.tabla(b.filas, { cabecera: b.cabecera });
    else if (b.tipo === "hr") { this.sitio(10); this.y -= 5; this.linea(this.mx, this.y, this.mx + this.ancho, this.y); this.y -= 5; }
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
      const flujo = z ? [enc.encode(`<< /Length ${z.length} /Filter /FlateDecode >>\nstream\n`), z, enc.encode("\nendstream")] : [enc.encode(`<< /Length ${enc.encode(txt).length} >>\nstream\n${txt}\nendstream`)];
      const cont = nuevo(flujo);
      const annots = pg.enlaces.map(e => nuevo(`<< /Type /Annot /Subtype /Link /Rect [${e.rect.map(n).join(" ")}] /Border [0 0 0] /Dest [${idsPag[e.pagina]} 0 R /XYZ 0 ${n(A4[1])} null] >>`));
      objs[idsPag[i] - 1] = `<< /Type /Page /Parent ${paginasId} 0 R /MediaBox [0 0 ${n(A4[0])} ${n(A4[1])}] /Resources ${recursos} /Contents ${cont} 0 R${annots.length ? ` /Annots [${annots.map(a => `${a} 0 R`).join(" ")}]` : ""} >>`;
    }
    objs[paginasId - 1] = `<< /Type /Pages /Kids [${idsPag.map(i => `${i} 0 R`).join(" ")}] /Count ${idsPag.length} >>`;
    // Marcadores (índice lateral del lector)
    const ids = this.capitulos.map(() => nuevo(null));
    this.capitulos.forEach((c, i) => {
      objs[ids[i] - 1] = `<< /Title ${hexUtf16(c.titulo)} /Parent ${contornos} 0 R${i ? ` /Prev ${ids[i - 1]} 0 R` : ""}${i < ids.length - 1 ? ` /Next ${ids[i + 1]} 0 R` : ""} /Dest [${idsPag[c.pagina]} 0 R /XYZ 0 ${n(A4[1])} null] >>`;
    });
    objs[contornos - 1] = ids.length ? `<< /Type /Outlines /First ${ids[0]} 0 R /Last ${ids.at(-1)} 0 R /Count ${ids.length} >>` : "<< /Type /Outlines /Count 0 >>";
    objs[catalogo - 1] = `<< /Type /Catalog /Pages ${paginasId} 0 R /Outlines ${contornos} 0 R /PageMode /UseOutlines /Lang (es-ES) >>`;
    const info = nuevo(`<< /Title ${hexUtf16(this.titulo)} /Producer (Vieja Escuela para Foundry VTT - Forja) /Creator (Forja de ambientaciones) >>`);
    // Serializar con tabla de referencias cruzadas
    const partes = [enc.encode("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n")]; let pos = partes[0].length; const offsets = [];
    objs.forEach((o, i) => {
      offsets.push(pos);
      const trozos = [enc.encode(`${i + 1} 0 obj\n`), ...(Array.isArray(o) ? o : [enc.encode(o)]), enc.encode("\nendobj\n")];
      for (const t of trozos) { partes.push(t); pos += t.length; }
    });
    const xref = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map(o => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objs.length + 1} /Root ${catalogo} 0 R /Info ${info} 0 R >>\nstartxref\n${pos}\n%%EOF\n`;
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

  // Portada
  L.pagina();
  L.rect(0, A4[1] * 0.42, A4[0], A4[1] * 0.58, L.c.acento2);
  L.rect(0, A4[1] * 0.42 - 10, A4[0], 10, L.c.acento);
  if (emblemaSvg) { const op = svgAPdf(emblemaSvg, A4[0] / 2 - 70, A4[1] - 300, 140); if (op) L.ops.push(`q ${L.color(L.c.papel)} ${op} Q`); }
  const lineasTit = L.partir([R(a.nombre.toUpperCase(), "HB")], L.ancho, 34);
  let yt = A4[1] * 0.42 + 40 + (lineasTit.length - 1) * 38;
  for (const l of lineasTit) { const w = l.reduce((s, x) => s + x.w, 0); L.pintarLinea(l, (A4[0] - w) / 2, yt, 34, L.c.papel); yt -= 38; }
  if (a.genero) { const g = normalizar(a.genero); L.texto(g, (A4[0] - anchoTexto(g, "I", 14)) / 2, A4[1] * 0.42 + 16, "I", 14, mezcla(L.c.papel, L.c.acento2, 0.15)); }
  L.y = A4[1] * 0.42 - 50;
  if (a.descripcion) L.parrafo([R(a.descripcion, "I")], { tam: 12.5, inter: 18 });
  L.y = 120;
  const pie = [a.version ? `Versión ${a.version}` : "", a.licencia ?? "", `Ambientación para Vieja Escuela · Foundry VTT${fecha ? ` · ${fecha}` : ""}`].filter(Boolean);
  for (const p of pie) L.parrafo([R(p)], { tam: 9, inter: 12, color: L.c.suave, despues: 0 });

  // Índice (se rellena al final)
  const pagIndice = L.pagina();

  // 1. Guía del juego: páginas propias del diario y guía de reglas generada
  const guia = paginasDiario(a);
  if (guia.length) {
    L.capitulo(a.diario?.titulo || "Guía del juego", "Lo que hay que saber para jugar");
    guia.forEach((pg, i) => { if (i) L.y -= 6; L.titulo2(pg.name); L.html(pg.html); });
  }

  // 2. Personajes: ejes, clases y progresión
  const clases = porTipo("clase");
  if (clases.length) {
    L.capitulo("Personajes", (a.ejes ?? []).map(e => e.label).join(" · "));
    for (const eje of a.ejes ?? [{ key: "clase", label: "Clase" }]) {
      const deEje = clases.filter(c => (c.system?.eje || "clase") === eje.key);
      if (!deEje.length) continue;
      L.titulo2(eje.label);
      for (const c of deEje) {
        const s = c.system ?? {};
        L.titulo3(c.name, s.dg ? `Dado de golpe ${s.dg}` : "");
        L.html(s.descripcion);
        const datos = [["Armas y protecciones", s.armas], ["Talentos iniciales", (s.talentosIniciales ?? []).join(", ")],
          ["Talentos a elegir", (s.talentosLista ?? []).length ? `${s.eleccion || 1} de: ${(s.talentosLista ?? []).join(", ")}` : ""], ["Equipo inicial", s.equipoInicial], ["Dinero inicial", s.dinero]].filter(([, v]) => v);
        for (const [k, v] of datos) L.parrafo([R(`${k}: `, "B"), R(v)], { despues: 2, tam: 10 });
        const campos = (a.progresion?.campos ?? []).filter(cp => (s.progresion ?? []).some(f => f[cp.key] !== undefined && f[cp.key] !== null && f[cp.key] !== 0 && f[cp.key] !== ""));
        if (s.progresion?.length) {
          L.y -= 4;
          L.tabla([["Nivel", ...campos.map(cp => cp.abbr || cp.label), "Avance"],
            ...s.progresion.map(f => [String(f.nivel), ...campos.map(cp => String(f[cp.key] ?? "")), [f.talento && "talento", f.atributo && "+1 atributo", f.trasfondo && "trasfondo"].filter(Boolean).join(", ")])], { tam: 8.5 });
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
        const usos = tl.system?.usos?.max ? ` (${tl.system.usos.max} uso${tl.system.usos.max > 1 ? "s" : ""}${tl.system.usos.reinicio ? ` por ${({ sesion: "sesión", dia: "día", descanso: "descanso", aventura: "aventura" })[tl.system.usos.reinicio] ?? tl.system.usos.reinicio}` : ""})` : "";
        L.parrafo([R(tl.name + usos + ". ", "B"), R(sinHtml(tl.system?.descripcion))], { despues: 4 });
      }
    }
  }

  // 4. Poderes (ritos, órdenes, conjuros…)
  const poderes = porTipo("poder");
  if (poderes.length) {
    const rec = Object.fromEntries((a.recursos ?? []).map(r => [r.key, r.label]));
    L.capitulo("Poderes", `${poderes.length} ${poderes.length === 1 ? "poder" : "poderes"}`);
    L.tabla([["Nombre", "Coste", "Efecto"], ...poderes.map(p => [[R(p.name, "B")], p.system?.coste?.cantidad ? `${p.system.coste.cantidad} ${rec[p.system.coste.recurso] ?? p.system.coste.recurso ?? ""}`.trim() : "—",
      sinHtml(p.system?.descripcion) + (p.system?.dano ? ` (${p.system.curacion ? "cura" : "daño"} ${p.system.dano})` : "")])], { anchos: [0.22, 0.14, 0.64] });
  }

  // 5. Equipo
  const armas = porTipo("arma"), prot = porTipo("armadura"), objetos = porTipo("equipo");
  if (armas.length || prot.length || objetos.length) {
    L.capitulo("Equipo", a.dinero?.moneda ? `Precios en ${a.dinero.moneda}` : "");
    if (a.dinero?.divisas) L.parrafo([R(a.dinero.divisas, "I")]);
    if (armas.length) {
      L.titulo2("Armas");
      L.tabla([["Arma", "Daño", "Alcance", "Munición", "Precio", "Notas"], ...armas.map(x => {
        const s = x.system ?? {}; const modos = Object.entries(s.modos ?? {}).filter(([, v]) => v);
        return [[R(x.name, "B")], modos.length > 1 ? modos.map(([k, v]) => `${k} ${v}`).join(" · ") : s.dano, s.alcance ? `${s.alcance} m` : (s.tipo === "dis" ? "—" : "cuerpo a cuerpo"),
          [s.cargador?.max ? `${s.cargador.max}` : "", s.dadoMunicion].filter(Boolean).join(" · ") || "—", s.precio || "—", sinHtml(s.descripcion)];
      })], { tam: 8.5, anchos: [0.18, 0.16, 0.1, 0.1, 0.085, 0.375] });
    }
    if (prot.length) {
      L.titulo2("Protecciones");
      L.tabla([["Protección", "DEF", "Tipo", "Precio", "Notas"], ...prot.map(x => { const s = x.system ?? {}; return [[R(x.name, "B")], `+${s.def}`, s.tipo ?? "", s.precio || "—",
        [s.movMax ? `movimiento máximo ${s.movMax}` : "", s.sobrecarga ? "sobrecarga" : "", sinHtml(s.descripcion)].filter(Boolean).join("; ")]; })], { tam: 8.5 });
    }
    if (objetos.length) {
      L.titulo2("Objetos");
      L.tabla([["Objeto", "Precio", "Uso", "Notas"], ...objetos.map(x => { const s = x.system ?? {}; return [[R(x.name, "B")], s.precio || "—",
        [s.dadoUso ? `dado ${s.dadoUso}` : "", s.usos?.max ? `${s.usos.max} usos` : "", s.cura ? `cura ${s.cura}` : ""].filter(Boolean).join(" · ") || "—", sinHtml(s.descripcion)]; })],
      { tam: 8.5, anchos: [0.24, 0.09, 0.17, 0.5] });
    }
  }

  // 6. Bestiario
  const actores = comp("bestiario").concat(paquete.compendios.filter(c => c.type === "Actor" && c.sufijo !== "bestiario").flatMap(c => c.documentos));
  if (actores.length) {
    L.capitulo("Bestiario", `${actores.length} fichas, por nivel`);
    const aliado = (x) => /^(aliad|compañer)/i.test(x.name);
    const orden = [...actores].sort((p, q) => (aliado(p) - aliado(q)) || ((p.system?.nivel ?? 0) - (q.system?.nivel ?? 0)));
    let enAliados = false;
    for (const x of orden) {
      if (aliado(x) && !enAliados) { enAliados = true; L.titulo2("Aliados y compañeros"); }
      const s = x.system ?? {};
      const cuerpo = [];
      if (s.ataques?.length) cuerpo.push({ tipo: "p", runs: [R("Ataques: ", "B"), R(s.ataques.map(at => `${at.nombre} ${at.dano}${at.bono !== null && at.bono !== undefined && at.bono !== "" ? ` (+${at.bono})` : ""}${at.notas ? ` — ${at.notas}` : ""}`).join("; "))] });
      if (s.cordura?.dificultad) cuerpo.push({ tipo: "p", runs: [R(`${a.cordura?.modo === "zombi" ? "Estrés" : "Horror"}: `, "B"), R(`SAB contra ${s.cordura.dificultad}, pierde ${s.cordura.perdida || "1d6"}`)] });
      cuerpo.push(...htmlABloques(s.notas));
      L.ficha(x.name, s.nivel ?? "", [["PV", s.pv?.max ?? "—"], ["DEF", s.def ?? "—"], ["ATQ", s.atq !== undefined ? `+${s.atq}` : "—"], ["INS", s.ins ?? "—"], ["MOV", s.mov ?? "—"]], cuerpo);
    }
  }

  // 7. Tablas
  const tablas = paquete.compendios.filter(c => c.type === "RollTable").flatMap(c => c.documentos);
  if (tablas.length) {
    L.capitulo("Tablas", `${tablas.length} tablas aleatorias`);
    for (const tb of tablas) {
      const alto = 40 + (tb.results?.length ?? 0) * 19.7;
      if (alto < (L.arriba - L.abajo) * 0.6) L.sitio(alto);
      L.titulo3(tb.name, tb.formula ? `Tira ${tb.formula}` : "");
      if (tb.description) L.html(tb.description);
      L.tabla([["Tirada", "Resultado"], ...(tb.results ?? []).map(r => [r.range?.[0] === r.range?.[1] ? String(r.range?.[0]) : `${r.range?.[0]}–${r.range?.[1]}`, sinHtml(r.description || r.text || r.name)])], { anchos: [0.12, 0.88] });
    }
  }

  // 8. Referencia de reglas (diarios de los compendios, salvo el diario explicativo, que ya va al principio)
  // La referencia automática («Referencia: …») repite lo que ya cuenta la guía de reglas: se omite si la guía va incluida
  const diarios = paquete.compendios.filter(c => c.type === "JournalEntry").flatMap(c => c.documentos)
    .filter(j => !j.flags?.["vieja-escuela"]?.diario && !(a.diario?.reglas !== false && /^Referencia:/.test(j.name)));
  if (diarios.length) {
    L.capitulo("Referencia de reglas", diarios.map(j => j.name.replace(/^.*·\s*/, "")).join(" · "));
    for (const j of diarios) {
      L.titulo2(j.name.replace(/^[^·]*·\s*/, ""));
      for (const pg of [...(j.pages ?? [])].sort((p, q) => (p.sort ?? 0) - (q.sort ?? 0))) { L.titulo3(pg.name); L.html(pg.text?.content ?? ""); }
    }
  }

  // 9. Créditos
  L.capitulo("Créditos y licencia");
  L.parrafo([R(a.nombre, "B"), R(a.version ? `, versión ${a.version}.` : ".")]);
  if (a.licencia) L.parrafo([R(a.licencia)]);
  L.parrafo([R("Creada con la Forja de ambientaciones del sistema Vieja Escuela para Foundry VTT. Iconos de game-icons.net (CC BY 3.0). Reglas base de Vieja Escuela bajo OGL 1.0a.")]);
  if (a.cordura?.modo) L.parrafo([R("Salud mental: ", "B"), R(CORDURA[a.cordura.modo] ?? a.cordura.modo)], { color: L.c.suave });

  // Índice con enlaces
  L.paginas.splice(pagIndice, 1, { ops: [], enlaces: [] });
  const pg = L.paginas[pagIndice];
  const op = pg.ops; const push = (s) => op.push(s);
  const tx = (s, x, y, f, tam, c) => push(`BT /${f} ${n(tam)} Tf ${L.color(c)} ${n(x)} ${n(y)} Td ${hex(normalizar(s))} Tj ET`);
  push(`${L.color(L.c.acento2)} 0 ${n(A4[1] - 118)} ${n(A4[0])} 118 re f ${L.color(L.c.acento)} 0 ${n(A4[1] - 124)} ${n(A4[0])} 6 re f`);
  tx("ÍNDICE", L.mx, A4[1] - 82, "HB", 26, L.c.papel);
  let y = A4[1] - 170;
  for (const c of L.capitulos) {
    const num = String(c.pagina + 1);
    tx(c.titulo, L.mx, y, "HB", 13, L.c.tinta);
    tx(num, L.mx + L.ancho - anchoTexto(num, "HB", 13), y, "HB", 13, L.c.acento);
    push(`${L.color(mezcla(L.c.suave, [1, 1, 1], 0.4), true)} 0.5 w [1 3] 0 d ${n(L.mx + anchoTexto(normalizar(c.titulo), "HB", 13) + 6)} ${n(y + 2)} m ${n(L.mx + L.ancho - anchoTexto(num, "HB", 13) - 6)} ${n(y + 2)} l S [] 0 d`);
    pg.enlaces.push({ rect: [L.mx, y - 4, L.mx + L.ancho, y + 14], pagina: c.pagina });
    y -= 26;
  }
  // Pie de página en todas salvo la portada
  L.paginas.forEach((p, i) => {
    if (!i) return;
    const num = String(i + 1);
    p.ops.push(`${L.color(L.c.acento, true)} 0.8 w ${n(L.mx)} 44 m ${n(L.mx + L.ancho)} 44 l S`);
    p.ops.push(`BT /HB 8 Tf ${L.color(L.c.suave)} ${n(L.mx)} 32 Td ${hex(normalizar(a.corto || a.nombre).toUpperCase())} Tj ET`);
    p.ops.push(`BT /HB 9 Tf ${L.color(L.c.acento)} ${n(L.mx + L.ancho - anchoTexto(num, "HB", 9))} 32 Td ${hex(num)} Tj ET`);
  });
  return L.bytes({ comprimir });
}
