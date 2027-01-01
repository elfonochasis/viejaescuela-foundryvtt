/**
 * Vista previa de la Forja (hoja, chat y selector) y comprobación de contraste.
 * Sin dependencias de Foundry: también la usa el banco de capturas (tools/capturas/forja.mjs).
 */
import { variablesAspecto, reglasAspecto } from "../config/aspecto.mjs";
import { t as tr } from "../i18n.mjs";

const escapar = (t) => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/** Valores de muestra para la vista previa de la hoja. */
const MUESTRA_ATRIBUTOS = { fue: 15, des: 12, con: 9, int: 14, sab: 11, car: 7 };

/** Contraste WCAG entre dos colores CSS (#rgb, #rrggbb o rgb()). */
export function contraste(a, b) {
  const rgb = (c) => {
    c = String(c).trim();
    let m = c.match(/^#([0-9a-f]{3})$/i);
    if (m) return m[1].split("").map(x => parseInt(x + x, 16));
    m = c.match(/^#([0-9a-f]{6})/i);
    if (m) return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16));
    m = c.match(/rgba?\(([^)]+)\)/);
    if (m) return m[1].split(/[ ,/]+/).slice(0, 3).map(Number);
    return null;
  };
  const lum = (v) => { const [r, g, bb] = v.map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * bb; };
  const x = rgb(a), y = rgb(b);
  if (!x || !y) return null;
  const [l1, l2] = [lum(x), lum(y)].sort((p, q) => q - p);
  return (l1 + 0.05) / (l2 + 0.05);
}

export function pintarVistaPrevia(raiz, d, { emblema = "" } = {}) {
const vista = raiz.querySelector(".ve-forja-vista");
if (!vista || !d) return;
  // Variables de aspecto en la vista previa y en la muestra de cabecera; reglas de diseño en una hoja de estilo propia
  for (const nodo of [vista, ...raiz.querySelectorAll(".ve-forja-muestra-cabecera")]) {
    for (const c of [...nodo.classList]) if (c.startsWith("ve-tema-")) nodo.classList.remove(c);
    nodo.classList.add(`ve-tema-${d.tema}`, "ve-forja-aspecto-vivo");
    nodo.style.cssText = "";
    for (const decl of variablesAspecto(d)) {
      const i = decl.indexOf(":");
      nodo.style.setProperty(decl.slice(0, i), decl.slice(i + 1));
    }
  }
  let estilo = raiz.querySelector("style.ve-forja-reglas");
  if (!estilo) { const doc = raiz.ownerDocument ?? raiz; estilo = doc.createElement("style"); estilo.className = "ve-forja-reglas"; (raiz.body ?? raiz).append(estilo); }
  estilo.textContent = reglasAspecto(d, { hoja: ".ve-forja-aspecto-vivo", contenido: ".ve-forja-vista.ve-forja-aspecto-vivo, .ve-forja-muestra-cabecera.ve-forja-aspecto-vivo", chat: ".ve-forja-vista .ve-tarjeta" });
  const t = (k, def) => d.terminos?.[k] || def;
  const set = (sel, txt) => { const n = vista.querySelector(sel); if (n) n.textContent = txt; };
  set("[data-vista=nombre]", d.corto || d.nombre || "Sin nombre");
  set("[data-vista=genero]", d.genero || "—");
  set("[data-vista=pj]", `${t("pj", "Personaje")} de ${t("nivel", "nivel")} 3`);
  set("[data-vista=dif]", `contra ${d.dificultad?.base ?? 11}`);
  set("[data-vista=dj]", t("dj", "DJ"));
  set("[data-vista=moneda]", `120 ${t("moneda", d.dinero?.moneda || "mo")}`);
  set("[data-vista=asalto]", `${t("asalto", "asalto")} 2`);
  set("[data-vista=critico]", `Crítico con ${d.reglas?.critico ?? 20}`);
  const recursos = vista.querySelector("[data-vista=recursos]");
  if (recursos) recursos.innerHTML = (d.recursos ?? []).slice(0, 4).map(r => `<span class="ve-etiqueta">${escapar(r.abbr || r.label || r.key)}</span>`).join("") || `<span class="hint">${tr("vieja-escuela.UI.SinRecursos2")}</span>`;
  for (const em of vista.querySelectorAll(".ve-forja-vista-emblema")) em.style.setProperty("--ve-svg", `url('${emblema}')`);
  // Hoja de muestra: modificadores según la tabla del borrador
  const tabla = d.atributos?.tabla ?? [];
  const mod = (v) => { const f = tabla.find(([mi, ma]) => v >= mi && v <= ma); const m = f ? f[2] : 0; return m >= 0 ? `+${m}` : String(m); };
  const atr = vista.querySelector("[data-vista=atributos]");
  // mismo marcado que la hoja: la forma de su género (escudos, naipes, chapas…) se ve ya en la vista previa
  if (atr) atr.innerHTML = Object.entries(MUESTRA_ATRIBUTOS).map(([k, v]) => { const m = mod(v), K = k.toUpperCase();
    return `<li class="ve-atributo" data-abbr="${K}"><span class="ve-atributo-nombre"><abbr>${K}</abbr></span><input class="ve-num" type="text" value="${v}" readonly tabindex="-1"><span class="ve-mod" data-signo="${Math.sign(parseInt(m, 10) || 0)}">${m}</span></li>`; }).join("");
  const pips = vista.querySelector("[data-vista=recursos-hoja]");
  if (pips) pips.innerHTML = (d.recursos ?? []).slice(0, 3).map(r => {
    const max = Math.max(1, Math.min(6, Number(r.max) || 3));
    return `<div class="ve-forja-vista-recurso"><span>${escapar(r.abbr || r.label || r.key)}</span>${r.barra ? `<span class="ve-barra"><i style="width:66%"></i></span>` : `<span class="ve-pips">${Array.from({ length: Math.min(200, max) }, (_, i) => `<i class="${i < max - 1 ? "lleno" : ""}"></i>`).join("")}</span>`}</div>`;
  }).join("") || `<p class="hint">${tr("vieja-escuela.UI.SinRecursos")}</p>`;
  set("[data-vista=ejes]", (d.ejes ?? []).map(e => e.label).filter(Boolean).join(" · ") || "Sin ejes");
  set("[data-vista=habilidades]", d.habilidades?.lista?.length ? `${d.habilidades.lista.length} habilidades: ${d.habilidades.lista.slice(0, 4).map(h => h.label).join(", ")}${d.habilidades.lista.length > 4 ? "…" : ""}` : "Sin habilidades");
  set("[data-vista=descripcion]", d.descripcion || d.genero || "");
  set("[data-vista=nombre-largo]", d.nombre || "");
  // Contraste real (colores del tema y los propios ya aplicados en la vista previa)
  const cs = getComputedStyle(vista);
  const v = (n) => cs.getPropertyValue(n).trim();
  const pares = [[tr("vieja-escuela.UI.TextoSobrePapel"), v("--ve-tinta"), v("--ve-papel"), 4.5], [tr("vieja-escuela.UI.TextoSuave"), v("--ve-tinta-suave"), v("--ve-papel"), 3], [tr("vieja-escuela.UI.AcentoSobrePapel"), v("--ve-acento"), v("--ve-papel"), 3]];
  const caja = raiz.querySelector(".ve-forja-contraste");
  if (caja) caja.innerHTML = pares.map(([label, a, b, min]) => {
    const r = contraste(a, b);
    const ok = r === null || r >= min;
    return `<li class="${ok ? "ok" : "bajo"}" data-tooltip="${tr("vieja-escuela.UI.MinimoRecomendadoMin1", { min })}"><span class="ve-forja-muestra-texto" style="color:${a};background:${b}">Aa</span>${label}<b>${r ? r.toFixed(1) + ":1" : "—"}</b>${ok ? "" : '<i class="fa-solid fa-triangle-exclamation"></i>'}</li>`;
  }).join("");
  // Muestras de fuente con la elegida o la del tema
  const fuenteVar = { titulo: "--ve-fuente-titulo", rotulos: "--ve-fuente-rotulo", texto: "--ve-fuente-texto", numeros: "--ve-fuente-num" };
  for (const [k, nombre] of Object.entries(fuenteVar)) {
    const m = raiz.querySelector(`.ve-forja-mf-${k}`);
    if (m) m.style.fontFamily = d.fuentes?.[k] ? `'${d.fuentes[k]}'` : (v(nombre) || v("--ve-fuente-titulo"));
  }
  // Los selectores de color sin activar arrancan en el color del tema
  const varDe = { papel: "--ve-papel", tinta: "--ve-tinta", tintaSuave: "--ve-tinta-suave", acento: "--ve-acento", acento2: "--ve-acento-2", linea: "--ve-linea" };
  for (const inp of raiz.querySelectorAll("input[type=color][name^='colores.']")) {
    const fila = inp.closest(".ve-forja-color");
    const activo = !!fila?.querySelector("input[type=checkbox]")?.checked;
    fila?.classList.toggle("inactivo", !activo);
    if (!activo) {
      const c = v(varDe[inp.name.slice(8)]);
      if (/^#[0-9a-f]{6}$/i.test(c)) inp.value = c;
      else if (/^#[0-9a-f]{3}$/i.test(c)) inp.value = "#" + c.slice(1).split("").map(x => x + x).join("");
    }
  }
}
