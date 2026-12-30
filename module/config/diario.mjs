/**
 * Diario explicativo de una ambientación: páginas propias de la Forja más una guía de reglas generada
 * a partir de la definición. Sin dependencias de Foundry: lo usan la Forja, el exportador y tools/.
 */
import { ESTADOS } from "./ambientaciones.mjs";
import { CORDURA, REINICIOS, USOS, METODOS } from "./validar.mjs";

const esc = (t) => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const firmar = (n) => (Number(n) > 0 ? `+${n}` : String(n));
const ABREV = { fue: "FUE", des: "DES", con: "CON", int: "INT", sab: "SAB", car: "CAR" };

/** Convierte una fórmula del sistema en texto para personas: «1+floor(@nivel/3)» → «1 + nivel/3 (hacia abajo)». */
export function formulaLegible(f) {
  if (f === null || f === undefined || f === "") return "—";
  let s = String(f);
  s = s.replace(/@mods\.(\w+)/g, (_, a) => `mod. ${ABREV[a] ?? a.toUpperCase()}`)
    .replace(/@atributos\.(\w+)(\.valor)?/g, (_, a) => ABREV[a] ?? a.toUpperCase())
    .replace(/@prog\.(\w+)/g, (_, k) => `${k.toUpperCase()} de la tabla`)
    .replace(/@nivel/g, "nivel").replace(/@n\b/g, "nivel")
    .replace(/floor\(([^()]+)\)/g, "$1 (hacia abajo)").replace(/ceil\(([^()]+)\)/g, "$1 (hacia arriba)")
    .replace(/max\(([^,()]+),([^()]+)\)/g, "el mayor entre $1 y $2")
    .replace(/\s*([+\-*/])\s*/g, " $1 ").replace(/ \* /g, " × ").replace(/\s+/g, " ").trim();
  return s;
}

const PV_INICIAL = { "dgMax+con": "el máximo de su dado de golpe más su modificador de CON", "dgMax+4+con": "el máximo de su dado de golpe más 4 y su modificador de CON",
  "pvBase+con": "los PV de su clase más su modificador de CON", "1d6+4+con": "1d6 + 4 más su modificador de CON" };
const PV_SUBIDA = { dg: "tira su dado de golpe", "dg+con": "tira su dado de golpe y suma su modificador de CON", "mitad(dg+con)": "suma la mitad de su dado de golpe más CON",
  eje: "suma lo que indique su tabla de progresión", dgReparto: "reparte su dado de golpe con otro recurso", "": "no gana PV" };
const INICIATIVA = { des: "actúa primero quien tenga más DES", "1d20+des": "cada cual tira 1d20 + mod. DES", "des+nivel": "se ordena por DES + nivel", "1d20+des+nivel": "cada cual tira 1d20 + mod. DES + nivel" };
const DINERO = { monedas: "monedas contadas una a una", nivel: "un nivel de riqueza", ninguno: "no se lleva la cuenta del dinero" };

function tabla(cab, filas) {
  return `<table><thead><tr>${cab.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}

/** Páginas de reglas generadas: [{ name, html }]. */
/** Reglas de los juegos que resuelve la mesa a mano; la guía las lista con su valor. */
const REGLAS_MESA = {
  acciones: "Acciones por asalto", declaracionInversa: "Declaración inversa (se declara en orden inverso a la iniciativa)",
  iniciativaVariante: "Iniciativa alternativa", sorpresa: "Sorpresa", dosArmasDesventaja: "Luchar con dos armas da desventaja",
  esquivar: "Esquivar", indefensionLeve: "Bono contra objetivos medio indefensos", letalidad: "Heridas letales",
  localizacion: "Localización de impactos", efectosCriticoPifia: "Efectos narrativos de crítico y pifia", piedras: "Daño de una pedrada",
  curacionProfesor: "Curación del Profesor", cargaNota: "Carga", talentosEleccion: "Talentos a elegir", talentosComunesMax: "Talentos comunes como máximo"
};

export function paginasReglas(a) {
  const t = { dj: "DJ", pj: "personaje", pjs: "personajes", grupo: "grupo", nivel: "nivel", asalto: "asalto", ...(a.terminos ?? {}) };
  const R = a.reglas ?? {};
  const p = [];
  const dif = a.dificultad ?? { base: 11, escala: [] };
  // 1. Cómo se juega
  p.push({ name: "Cómo se juega", html: `
<p><strong>${esc(a.nombre)}</strong>${a.genero ? ` — ${esc(a.genero)}` : ""}. ${esc(a.descripcion ?? "")}</p>
<h2>La tirada</h2>
<p>Cuando el resultado de una acción es incierto y fallar tiene consecuencias, el ${esc(t.dj)} pide una prueba: se tira <strong>1d20</strong>, se suma el modificador del atributo que corresponda (y la habilidad, si la hay) y hay que <strong>igualar o superar la dificultad</strong>. Si nadie dice otra cosa, la dificultad es <strong>${esc(dif.base)}</strong>.</p>
${dif.escala?.length ? tabla(["Situación", "Dificultad"], dif.escala.map(([n, v]) => [esc(n), esc(v)])) : ""}
<p><strong>Ventaja y desventaja:</strong> se tiran dos d20 y se queda el mejor o el peor.${R.ventajaExtrema ? " Pueden acumularse: con ventaja extrema se tiran tres." : ""} Un <strong>${esc(R.critico ?? 20)}</strong> natural${(R.critico ?? 20) < 20 ? " o más" : ""} es un crítico; un 1 natural, una pifia.</p>` });
  // 2. Personajes
  const tablaMods = a.atributos?.tabla ?? [];
  const ejes = (a.ejes ?? []).map(e => `<strong>${esc(e.label)}</strong>${e.principal ? " (principal: marca el dado de golpe y la tabla de progresión)" : ""}`);
  const campos = (a.progresion?.campos ?? []).map(c => `${esc(c.label)}${c.abbr ? ` (${esc(c.abbr)})` : ""}`);
  p.push({ name: `Crear un ${t.pj}`, html: `
<h2>Atributos</h2>
<p>Fuerza, Destreza, Constitución, Inteligencia, Sabiduría y Carisma. Se generan con <strong>${esc(METODOS[a.atributos?.metodo] ?? a.atributos?.metodo ?? "3d6")}</strong>. Cada valor da un modificador:</p>
${tablaMods.length ? tabla(["Valor", "Modificador"], tablaMods.map(([mi, ma, m]) => [mi === ma ? esc(mi) : `${esc(mi)}–${esc(ma)}`, esc(firmar(m))])) : ""}
${ejes.length ? `<h2>Quién es</h2><p>Cada ${esc(t.pj)} se define por: ${ejes.join(", ")}.</p>` : ""}
${campos.length ? `<p>Su tabla de progresión marca, nivel a nivel: ${campos.join(", ")}.</p>` : ""}
<h2>Puntos de vida</h2>
<p>Al empezar, un ${esc(t.pj)} tiene ${esc(PV_INICIAL[R.pvInicial] ?? formulaLegible(R.pvInicial))}. Al subir de ${esc(t.nivel)}, ${esc(PV_SUBIDA[R.pvSubida ?? ""] ?? formulaLegible(R.pvSubida))}.</p>
<p>El ${esc(t.nivel)} máximo es <strong>${esc(R.nivelMax ?? 10)}</strong>${R.px ? `; para subir hacen falta ${esc(formulaLegible(R.px))} PX por ${esc(t.nivel)}` : ""}.</p>` });
  // 3. Habilidades
  if (a.habilidades?.lista?.length) {
    const h = a.habilidades;
    p.push({ name: "Habilidades", html: `
<p>Las habilidades suman a la tirada cuando la acción encaja en su ámbito. Al crear el ${esc(t.pj)} se reparten <strong>${esc(formulaLegible(h.puntos))}</strong> puntos (máximo ${esc(h.maxCreacion ?? 1)} por habilidad)${h.porNivel ? `; se ganan ${esc(h.porNivel)} por ${esc(t.nivel)}` : ""} y ninguna puede pasar de ${esc(h.max ?? 10)}.</p>
${tabla(["Habilidad", "Cubre"], h.lista.map(x => [`<strong>${esc(x.label)}</strong>`, esc(x.hint ?? "")]))}` });
  }
  // 4. Combate
  const def = R.defensa?.modo === "valor" ? "la DES del objetivo" : `una Defensa de ${esc(R.defensa?.base ?? 10)} + mod. DES + protección`;
  p.push({ name: "Combate", html: `
<p>El combate se cuenta en ${esc(t.asaltos ?? "asaltos")} de unos segundos. <strong>Iniciativa:</strong> ${esc(INICIATIVA[R.iniciativa] ?? formulaLegible(R.iniciativa))}. En su ${esc(t.turno ?? "turno")}, cada cual puede moverse hasta <strong>${esc(R.mov ?? 10)}</strong> metros y hacer una acción.</p>
<p><strong>Atacar:</strong> 1d20${R.atq !== false ? " + ATQ de la tabla de progresión" : ""} + mod. de FUE (cuerpo a cuerpo) o DES (a distancia) contra ${R.objetivoAtaque === "des" ? "la Destreza del objetivo" : def}. Si impacta, se tira el daño del arma; un crítico hace el daño máximo.</p>
${R.ins !== false ? "<p><strong>Instintos (INS):</strong> la tabla de progresión también da un bono para reaccionar ante peligros, emboscadas y efectos que se esquivan o se resisten.</p>" : ""}
<h2>Heridas</h2>
<p>A 0 PV se cae.${R.muerteAsaltos ? ` Quien cae agoniza: si no lo atienden en ${esc(R.muerteAsaltos)} ${esc(t.asaltos ?? "asaltos")}, muere.` : ""}${R.vendas ? ` Unas vendas curan ${esc(formulaLegible(R.vendas))} PV.` : ""}${R.descansoPV ? ` Un buen descanso devuelve ${R.descansoPV === "@nivel" ? "1 PV por nivel" : `${esc(formulaLegible(R.descansoPV))} PV`}.` : ""}${R.carga ? ` Se pueden llevar ${esc(formulaLegible(R.carga))} bultos sin ir sobrecargado.` : ""}</p>` });
  // 5. Recursos
  if (a.recursos?.length) p.push({ name: "Recursos", html: tabla(["Recurso", "Máximo", "Se recupera", "Uso"], a.recursos.map(r => [
    `<strong>${esc(r.label)}</strong>${r.abbr ? ` (${esc(r.abbr)})` : ""}`, esc(formulaLegible(r.max)), esc(REINICIOS[r.reinicio] ?? r.reinicio ?? "—"), esc(USOS[r.uso] ?? r.uso ?? "—")])) });
  // 6. Mente y estados
  const estados = (a.estados ?? []).map(k => ESTADOS[k]?.label ?? k);
  p.push({ name: "Mente y estados", html: `
<p><strong>Salud mental:</strong> ${esc(CORDURA[a.cordura?.modo] ?? "según el juego")}${a.cordura?.modo && a.cordura.modo !== "ninguno" ? `; cada golpe resta ${esc(a.cordura?.perdida ?? "1d6")}` : ""}.</p>
${estados.length ? `<p><strong>Estados</strong> que aparecen en las fichas: ${estados.map(esc).join(", ")}.</p>` : ""}` });
  // 7. Reglas de mesa: las que el sistema no automatiza (letalidad, sorpresa, dos armas…) se recogen para que nadie las olvide
  const mesa = Object.entries(REGLAS_MESA).filter(([k]) => R[k] !== undefined && R[k] !== null && R[k] !== false)
    .map(([k, l]) => [esc(l), esc(R[k] === true ? "sí" : typeof R[k] === "string" && /@|^\d*d\d+/.test(R[k]) ? formulaLegible(R[k]) : R[k])]);
  if (mesa.length) p.push({ name: "Reglas de mesa", html: `<p>Estas reglas no las automatiza el sistema: las aplica la mesa.</p>${tabla(["Regla", "En este juego"], mesa)}` });
  // 8. Dinero y términos
  const dn = a.dinero ?? {};
  const glosario = Object.entries({ dj: "Quien dirige", pj: "Personaje", grupo: "El grupo", moneda: "Moneda", nivel: "Nivel" }).filter(([k]) => a.terminos?.[k]).map(([k, l]) => [esc(l), `<strong>${esc(a.terminos[k])}</strong>`]);
  p.push({ name: "Equipo y palabras del juego", html: `
<p><strong>Dinero:</strong> ${esc(DINERO[dn.modo] ?? "según el juego")}${dn.moneda ? ` (${esc(dn.moneda)})` : ""}${dn.formula ? `; al empezar, ${esc(formulaLegible(dn.formula))}` : ""}.</p>
${glosario.length ? `<h2>Palabras del juego</h2>${tabla(["En el sistema", "Aquí se dice"], glosario)}` : ""}` });
  return p.map(x => ({ ...x, html: x.html.trim() }));
}

/** Todas las páginas del diario: las propias (Forja → Diario) y, si procede, la guía de reglas. */
export function paginasDiario(a) {
  const propias = (a.diario?.paginas ?? []).filter(x => String(x?.titulo ?? "").trim()).map(x => ({ name: String(x.titulo).trim(), html: String(x.html ?? "") }));
  const reglas = a.diario?.reglas === false ? [] : paginasReglas(a);
  return [...propias, ...reglas];
}

/** Datos de un JournalEntry listo para crear (también para meterlo en un compendio). */
export function documentoDiario(a, { id } = {}) {
  return {
    ...(id ? { _id: id } : {}),
    name: `${a.corto || a.nombre} · ${a.diario?.titulo || "Guía del juego"}`,
    pages: paginasDiario(a).map((pg, i) => ({ name: pg.name, type: "text", sort: (i + 1) * 100000, text: { format: 1, content: pg.html } })),
    flags: { "vieja-escuela": { ambientacion: a.id, diario: true } }
  };
}
