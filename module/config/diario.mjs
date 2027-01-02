/**
 * Diario explicativo de una ambientación: páginas propias de la Forja más una guía de reglas generada
 * a partir de la definición. Sin dependencias de Foundry: lo usan la Forja, el exportador y tools/.
 */
import { ESTADOS } from "./ambientaciones.mjs";
import { CORDURA, REINICIOS, USOS, METODOS } from "./validar.mjs";
import { t as tr, registraDatos } from "../i18n.mjs";

const esc = (t) => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const firmar = (n) => (Number(n) > 0 ? `+${n}` : String(n));
const ABREV = { fue: "FUE", des: "DES", con: "CON", int: "INT", sab: "SAB", car: "CAR" };

/** Convierte una fórmula del sistema en texto para personas: «1+floor(@nivel/3)» → «1 + nivel/3 (hacia abajo)». */
export function formulaLegible(f) {
  if (f === null || f === undefined || f === "") return "—";
  let s = String(f);
  s = s.replace(/@mods\.(\w+)/g, (_, a) => `mod. ${ABREV[a] ?? a.toUpperCase()}`)
    .replace(/@atributos\.(\w+)(\.valor)?/g, (_, a) => ABREV[a] ?? a.toUpperCase())
    .replace(/@prog\.(\w+)/g, (_, k) => tr("vieja-escuela.UI.PDeLaTabla", { p: k.toUpperCase() }))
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
  p.push({ name: tr("vieja-escuela.UI.ComoSeJuega"), html: `
<p><strong>${esc(a.nombre)}</strong>${a.genero ? ` — ${esc(a.genero)}` : ""}. ${esc(a.descripcion ?? "")}</p>
<h2>${tr("vieja-escuela.UI.LaTirada")}</h2>
<p>${tr("vieja-escuela.UI.CuandoElResultadoDeUnaAccion", { dj: esc(t.dj) })} <strong>1d20</strong>${tr("vieja-escuela.UI.SeSumaElModificadorDelAtributo")} <strong>${tr("vieja-escuela.UI.IgualarOSuperarLaDificultad")}</strong>${tr("vieja-escuela.UI.SiNadieDiceOtraCosaLa")} <strong>${esc(dif.base)}</strong>.</p>
${dif.escala?.length ? tabla([tr("vieja-escuela.UI.Situacion"), tr("vieja-escuela.UI.Dificultad")], dif.escala.map(([n, v]) => [esc(n), esc(v)])) : ""}
<p><strong>${tr("vieja-escuela.UI.VentajaYDesventaja")}</strong> ${tr("vieja-escuela.UI.SeTiranDosD20YSe", { p: R.ventajaExtrema ? tr("vieja-escuela.UI.PuedenAcumularseConVentajaExtremaSe") : "" })} <strong>${esc(R.critico ?? 20)}</strong> ${tr("vieja-escuela.UI.NaturalPEsUnCriticoUn", { p: (R.critico ?? 20) < 20 ? tr("vieja-escuela.UI.OMas") : "" })}</p>` });
  // 2. Personajes
  const tablaMods = a.atributos?.tabla ?? [];
  const ejes = (a.ejes ?? []).map(e => `<strong>${esc(e.label)}</strong>${e.principal ? tr("vieja-escuela.UI.PrincipalMarcaElDadoDeGolpe") : ""}`);
  const campos = (a.progresion?.campos ?? []).map(c => `${esc(c.label)}${c.abbr ? ` (${esc(c.abbr)})` : ""}`);
  p.push({ name: tr("vieja-escuela.UI.CrearUnPj", { pj: t.pj }), html: `
<h2>${tr("vieja-escuela.UI.Atributos")}</h2>
<p>${tr("vieja-escuela.UI.FuerzaDestrezaConstitucionInteligenciaSa")} <strong>${esc(METODOS[a.atributos?.metodo] ?? a.atributos?.metodo ?? "3d6")}</strong>${tr("vieja-escuela.UI.CadaValorDaUnModificador")}</p>
${tablaMods.length ? tabla([tr("vieja-escuela.UI.Valor"), tr("vieja-escuela.UI.Modificador")], tablaMods.map(([mi, ma, m]) => [mi === ma ? esc(mi) : `${esc(mi)}–${esc(ma)}`, esc(firmar(m))])) : ""}
${ejes.length ? `<h2>${tr("vieja-escuela.UI.QuienEs")}</h2><p>${tr("vieja-escuela.UI.CadaPjSeDefinePorP", { pj: esc(t.pj), p: ejes.join(", ") })}</p>` : ""}
${campos.length ? `<p>${tr("vieja-escuela.UI.SuTablaDeProgresionMarcaNivel", { p: campos.join(", ") })}</p>` : ""}
<h2>${tr("vieja-escuela.UI.PuntosDeVida")}</h2>
<p>${tr("vieja-escuela.UI.AlEmpezarUnPjTieneP", { pj: esc(t.pj), p: esc(PV_INICIAL[R.pvInicial] ?? formulaLegible(R.pvInicial)), nivel: esc(t.nivel), p2: esc(PV_SUBIDA[R.pvSubida ?? ""] ?? formulaLegible(R.pvSubida)) })}</p>
<p>${tr("vieja-escuela.UI.ElNivelMaximoEs", { nivel: esc(t.nivel) })} <strong>${esc(R.nivelMax ?? 10)}</strong>${R.px ? tr("vieja-escuela.UI.ParaSubirHacenFaltaPPx", { p: esc(formulaLegible(R.px)), nivel: esc(t.nivel) }) : ""}.</p>` });
  // 3. Habilidades
  if (a.habilidades?.lista?.length) {
    const h = a.habilidades;
    p.push({ name: tr("vieja-escuela.UI.Habilidades"), html: `
<p>${tr("vieja-escuela.UI.LasHabilidadesSumanALaTirada", { pj: esc(t.pj) })} <strong>${esc(formulaLegible(h.puntos))}</strong> ${tr("vieja-escuela.UI.PuntosMaximoPPorHabilidadP2", { p: esc(h.maxCreacion ?? 1), p2: h.porNivel ? tr("vieja-escuela.UI.SeGananPornivelPorNivel", { porNivel: esc(h.porNivel), nivel: esc(t.nivel) }) : "", p3: esc(h.max ?? 10) })}</p>
${tabla([tr("vieja-escuela.UI.Habilidad"), tr("vieja-escuela.UI.Cubre")], h.lista.map(x => [`<strong>${esc(x.label)}</strong>`, esc(x.hint ?? "")]))}` });
  }
  // 4. Combate
  const def = R.defensa?.modo === "valor" ? tr("vieja-escuela.UI.LaDesDelObjetivo") : tr("vieja-escuela.UI.UnaDefensaDePModDes", { p: esc(R.defensa?.base ?? 10) });
  p.push({ name: tr("vieja-escuela.UI.Combate"), html: `
<p>${tr("vieja-escuela.UI.ElCombateSeCuentaEnP", { p: esc(t.asaltos ?? "asaltos") })} <strong>${tr("vieja-escuela.UI.Iniciativa2")}</strong> ${tr("vieja-escuela.UI.PEnSuP2CadaCual", { p: esc(INICIATIVA[R.iniciativa] ?? formulaLegible(R.iniciativa)), p2: esc(t.turno ?? "turno") })} <strong>${esc(R.mov ?? 10)}</strong> ${tr("vieja-escuela.UI.MetrosYHacerUnaAccion")}</p>
<p><strong>${tr("vieja-escuela.UI.Atacar2")}</strong> ${tr("vieja-escuela.UI.N1d20PModDeFueCuerpo", { p: R.atq !== false ? tr("vieja-escuela.UI.AtqDeLaTablaDeProgresion") : "", def: R.objetivoAtaque === "des" ? tr("vieja-escuela.UI.LaDestrezaDelObjetivo") : def })}</p>
${R.ins !== false ? `<p><strong>${tr("vieja-escuela.UI.InstintosIns2")}</strong> ${tr("vieja-escuela.UI.LaTablaDeProgresionTambienDa")}</p>` : ""}
<h2>${tr("vieja-escuela.UI.Heridas")}</h2>
<p>${tr("vieja-escuela.UI.A0PvSeCaeP", { p: R.muerteAsaltos ? tr("vieja-escuela.UI.QuienCaeAgonizaSiNoLo", { muerteAsaltos: esc(R.muerteAsaltos), p: esc(t.asaltos ?? "asaltos") }) : "", p2: R.vendas ? tr("vieja-escuela.UI.UnasVendasCuranPPv", { p: esc(formulaLegible(R.vendas)) }) : "", p3: R.descansoPV ? tr("vieja-escuela.UI.UnBuenDescansoDevuelveP", { p: R.descansoPV === "@nivel" ? tr("vieja-escuela.UI.N1PvPorNivel") : `${esc(formulaLegible(R.descansoPV))} PV` }) : "", p4: R.carga ? tr("vieja-escuela.UI.SePuedenLlevarPBultosSin", { p: esc(formulaLegible(R.carga)) }) : "" })}</p>` });
  // 5. Recursos
  if (a.recursos?.length) p.push({ name: tr("vieja-escuela.UI.Recursos"), html: tabla([tr("vieja-escuela.UI.Recurso"), tr("vieja-escuela.UI.Maximo"), tr("vieja-escuela.UI.SeRecupera"), tr("vieja-escuela.UI.Uso")], a.recursos.map(r => [
    `<strong>${esc(r.label)}</strong>${r.abbr ? ` (${esc(r.abbr)})` : ""}`, esc(formulaLegible(r.max)), esc(REINICIOS[r.reinicio] ?? r.reinicio ?? "—"), esc(USOS[r.uso] ?? r.uso ?? "—")])) });
  // 6. Mente y estados
  const estados = (a.estados ?? []).map(k => ESTADOS[k]?.label ?? k);
  p.push({ name: tr("vieja-escuela.UI.MenteYEstados"), html: `
<p><strong>${tr("vieja-escuela.UI.SaludMental2")}</strong> ${esc(CORDURA[a.cordura?.modo] ?? tr("vieja-escuela.UI.SegunElJuego"))}${a.cordura?.modo && a.cordura.modo !== "ninguno" ? `; cada golpe resta ${esc(a.cordura?.perdida ?? "1d6")}` : ""}.</p>
${estados.length ? `<p><strong>${tr("vieja-escuela.UI.Estados")}</strong> ${tr("vieja-escuela.UI.QueAparecenEnLasFichasP", { p: estados.map(esc).join(", ") })}</p>` : ""}` });
  // 7. Reglas de mesa: las que el sistema no automatiza (letalidad, sorpresa, dos armas…) se recogen para que nadie las olvide
  const mesa = Object.entries(REGLAS_MESA).filter(([k]) => R[k] !== undefined && R[k] !== null && R[k] !== false)
    .map(([k, l]) => [esc(l), esc(R[k] === true ? tr("vieja-escuela.UI.Si2") : typeof R[k] === "string" && /@|^\d*d\d+/.test(R[k]) ? formulaLegible(R[k]) : R[k])]);
  if (mesa.length) p.push({ name: tr("vieja-escuela.UI.ReglasDeMesa"), html: `<p>${tr("vieja-escuela.UI.EstasReglasNoLasAutomatizaEl")}</p>${tabla([tr("vieja-escuela.UI.Regla"), tr("vieja-escuela.UI.EnEsteJuego")], mesa)}` });
  // 8. Dinero y términos
  const dn = a.dinero ?? {};
  const glosario = Object.entries({ dj: tr("vieja-escuela.UI.QuienDirige"), pj: tr("vieja-escuela.UI.Personaje"), grupo: tr("vieja-escuela.UI.ElGrupo"), moneda: tr("vieja-escuela.UI.Moneda"), nivel: tr("vieja-escuela.UI.Nivel") }).filter(([k]) => a.terminos?.[k]).map(([k, l]) => [esc(l), `<strong>${esc(a.terminos[k])}</strong>`]);
  p.push({ name: tr("vieja-escuela.UI.EquipoYPalabrasDelJuego"), html: `
<p><strong>${tr("vieja-escuela.UI.Dinero2")}</strong> ${esc(DINERO[dn.modo] ?? tr("vieja-escuela.UI.SegunElJuego"))}${dn.moneda ? ` (${esc(dn.moneda)})` : ""}${dn.formula ? tr("vieja-escuela.UI.AlEmpezarP", { p: esc(formulaLegible(dn.formula)) }) : ""}.</p>
${glosario.length ? `<h2>${tr("vieja-escuela.UI.PalabrasDelJuego")}</h2>${tabla([tr("vieja-escuela.UI.EnElSistema"), tr("vieja-escuela.UI.AquiSeDice")], glosario)}` : ""}` });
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
    name: `${a.corto || a.nombre} · ${a.diario?.titulo || tr("vieja-escuela.UI.GuiaDelJuego")}`,
    pages: paginasDiario(a).map((pg, i) => ({ name: pg.name, type: "text", sort: (i + 1) * 100000, text: { format: 1, content: pg.html } })),
    flags: { "vieja-escuela-ve": { ambientacion: a.id, diario: true } }
  };
}

registraDatos({ PV_INICIAL, PV_SUBIDA, INICIATIVA, DINERO, REGLAS_MESA });
