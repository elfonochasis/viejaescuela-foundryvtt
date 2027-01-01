import { SYSTEM_ID, escapar, normalizar } from "../helpers.mjs";
import { deActor, compendio } from "../config/registry.mjs";
import { tirarPrueba } from "./motor.mjs";
import { t as tr } from "../i18n.mjs";

const renderTemplate = foundry.applications.handlebars.renderTemplate;

/** Busca una tabla de compendio de la ambientación por nombre y tira en ella. */
export async function tirarTablaAmb(amb, nombre, { actor = null, aplicarEstado = true } = {}) {
  const pack = compendio(amb, "tablas");
  let tabla = null;
  if (pack) {
    const idx = await pack.getIndex();
    const e = idx.find(x => normalizar(x.name) === normalizar(nombre));
    if (e) tabla = await pack.getDocument(e._id);
  }
  tabla ??= game.tables.find(t => normalizar(t.name) === normalizar(nombre));
  if (!tabla) {
    ui.notifications.warn(tr("vieja-escuela.UI.NoEncuentroLaTablaNombre", { nombre }));
    return null;
  }
  const res = await tabla.draw({ displayChat: true });
  const r = res.results?.[0];
  const estado = r?.getFlag?.(SYSTEM_ID, "estado") ?? r?.flags?.[SYSTEM_ID]?.estado;
  if (actor && aplicarEstado && estado && CONFIG.statusEffects.some(s => s.id === estado)) {
    await actor.toggleStatusEffect(estado, { active: true }).catch(() => null);
  }
  return { tabla, resultado: r, estado, total: res.roll?.total };
}

/**
 * Prueba de salud mental según el modelo de la ambientación:
 *  - sab:    SAB vs dificultad; si falla pierde 1d6 SAB temporal (con 6, 1 permanente).
 *  - zombi:  como sab, pero el fallo tira en «Estados alterados»; con pifia, «Secuelas mentales».
 *  - calma:  INS + SAB; el fallo cuesta Puntos de Calma; a 0 o con pifia, tirada de Pánico.
 *  - mitos:  SAB vs dificultad con pérdidas temporales/permanentes; >4 = marca; reacción 1d6.
 *  - verano: Instintos por SAB; los horrores cuestan 1d3 SAB.
 */
export async function pruebaCordura(actor, { dificultad = null, perdida = null, origen = "", event = null } = {}) {
  const amb = deActor(actor);
  const C = amb.cordura ?? { modo: "sab" };
  if (C.modo === "ninguno") return ui.notifications.info(tr("vieja-escuela.UI.EstaAmbientacionNoUsaSaludMental"));
  if (actor.system.principal?.system?.sintetico) return ui.notifications.info(tr("vieja-escuela.UI.LosSinteticosNoSufrenEstres"));
  const S = actor.system;
  const usaIns = C.modo === "calma" || C.modo === "verano";
  const partes = [];
  if (usaIns && S.ins !== null && S.ins !== undefined) partes.push({ etiqueta: "INS", valor: S.ins, siempre: true });
  partes.push({ etiqueta: "SAB", valor: S.mods?.sab ?? 0, siempre: true });
  let dc = dificultad;
  let perd = perdida;
  if (C.modo === "calma" && (dc === null || dc === undefined)) {
    const nivelCalma = await elegirNivelCalma(C);
    if (!nivelCalma) return null;
    dc = nivelCalma[1]; perd = nivelCalma[2];
  }
  const r = await tirarPrueba({
    actor, tipo: "cordura", titulo: C.modo === "calma" ? tr("vieja-escuela.UI.Estres") : tr("vieja-escuela.UI.SaludMental"), subtitulo: origen || (C.modo === "calma" ? tr("vieja-escuela.UI.InstintosDeSab") : tr("vieja-escuela.UI.PruebaDeSabiduria")),
    partes, ambitos: ["cordura", ...(usaIns ? ["instintos:sab"] : ["atributo:sab"])], dificultad: dc ?? amb.dificultad?.base ?? 11, event, sinMensaje: true, sinRepeticion: true
  });
  if (!r) return null;
  const notas = [];
  const botones = [];
  const datosMensaje = { dificultad: r.dificultad, perdida: perd, origen, revertir: null };
  if (r.exito === false) {
    if (C.modo === "calma") {
      const recurso = (S.recursosCalc ?? []).find(x => x.key === (C.recurso ?? "calma"));
      const tir = await new Roll(perd || "1d6").evaluate();
      if (recurso) {
        const v = Math.max(0, (recurso.valor ?? 0) - tir.total);
        await actor.update({ [`system.recursos.${recurso.key}.valor`]: v });
        notas.push(tr("vieja-escuela.UI.PierdeTotalLabelPQuedanV", { total: tir.total, label: recurso.label, p: perd || "1d6", v }));
        if (v === 0 || r.pifia) botones.push({ accion: "tabla", etiqueta: tr("vieja-escuela.UI.TiradaDePanico"), datos: { tabla: tr("vieja-escuela.UI.Panico") }, icono: "cerebro" });
      } else {
        notas.push(tr("vieja-escuela.UI.PerderiaTotalPuntosDeCalmaPero", { total: tir.total }));
      }
    } else if (C.modo === "mitos") {
      const res = await aplicarPerdidaMitos(actor, perd || "1d4");
      notas.push(...res.notas);
      if (C.reaccion) botones.push({ accion: "tabla", etiqueta: tr("vieja-escuela.UI.ReaccionAnteLosMitos"), datos: { tabla: tr("vieja-escuela.UI.ReaccionAnteLosMitos") }, icono: "tentaculo" });
      if (res.total > (C.marcaSi ?? 4)) botones.push({ accion: "tabla", etiqueta: tr("vieja-escuela.UI.AdquiereUnaMarca"), datos: { tabla: "Marcas" }, icono: "cicatriz" });
    } else {
      const formula = perd || (C.modo === "verano" ? "1d3" : C.perdida ?? "1d6");
      const tir = await new Roll(formula).evaluate();
      const permanente = C.permanente && tir.dice[0]?.total >= C.permanente && C.modo !== "verano" ? 1 : 0;
      const temp = tir.total - permanente;
      const sab = S.atributos.sab;
      await actor.update({ "system.atributos.sab.temp": sab.temp + temp, "system.atributos.sab.valor": sab.valor - permanente });
      datosMensaje.revertir = { temp, perm: permanente };
      notas.push(tr("vieja-escuela.UI.PierdeTotalSabFormulaP", { total: tir.total, formula, p: permanente ? tr("vieja-escuela.UI.N1DeEllosPermanente") : "" }));
      const actual = sab.valor - permanente - (sab.temp + temp);
      if (actual < 3) notas.push(tr("vieja-escuela.UI.HaEnloquecidoPorCompletoPasaA"));
      if (C.modo === "zombi") {
        botones.push({ accion: "tabla", etiqueta: tr("vieja-escuela.UI.EstadoAlterado"), datos: { tabla: tr("vieja-escuela.UI.EstadosAlterados") }, icono: "cerebro" });
        if (r.pifia) botones.push({ accion: "tabla", etiqueta: tr("vieja-escuela.UI.SecuelaMental"), datos: { tabla: tr("vieja-escuela.UI.SecuelasMentales") }, icono: "cicatriz" });
      }
    }
    if (C.repetirCon) {
      const rr = (S.recursosCalc ?? []).find(x => x.key === C.repetirCon);
      if (rr?.valor > 0) botones.push({ accion: "repetirConRecurso", etiqueta: tr("vieja-escuela.UI.Repetir1Abbr", { abbr: rr.abbr }), datos: { recurso: rr.key }, icono: "dado" });
    }
  } else if (r.exito && C.modo === "mitos" && r.critico === false && r.total >= (r.dificultad ?? 13) + 3) {
    notas.push(tr("vieja-escuela.UI.MantieneLaCorduraConAplomo"));
  }
  const { publicarPrueba } = await import("./motor.mjs");
  await publicarPrueba({ actor, tipo: "cordura", titulo: C.modo === "calma" ? tr("vieja-escuela.UI.Estres") : tr("vieja-escuela.UI.SaludMental"), subtitulo: origen, partes, botones, notas, sinRepeticion: true, datosMensaje }, r);
  return r;
}

async function elegirNivelCalma(C) {
  const niveles = C.niveles ?? [];
  const { DialogV2 } = foundry.applications.api;
  return DialogV2.wait({
    window: { title: tr("vieja-escuela.UI.QueHaPresenciado") },
    classes: ["ve-dialogo"],
    content: `<div class="ve-lista-botones">${niveles.map((n, i) => `<label class="ve-radio"><input type="radio" name="n" value="${i}" ${i === 0 ? "checked" : ""}> ${escapar(n[0])} <span class="hint">${tr("vieja-escuela.UI.PP2Pc", { p: n[1], p2: n[2] })}</span></label>`).join("")}</div>`,
    rejectClose: false,
    buttons: [{ action: "ok", label: tr("vieja-escuela.UI.Tirar"), default: true, callback: (e, b) => niveles[Number(b.form.elements.n.value)] }]
  });
}

/** Pérdida de Sabiduría de Viejos Mitos: «1d6 temporales y 1 permanente», «2 permanentes»… */
export async function aplicarPerdidaMitos(actor, texto) {
  const t = normalizar(texto);
  let temp = 0, perm = 0;
  const mTemp = t.match(/(\d*d\d+|\d+)\s*(temporal|temporales)?/);
  const mPerm = t.match(/(\d+)\s*permanente/);
  if (mPerm) perm = Number(mPerm[1]);
  if (mTemp && !/^\d+\s*permanente/.test(t)) temp = (await new Roll(mTemp[1]).evaluate()).total;
  if (/^\d+\s*permanente/.test(t)) temp = 0;
  const sab = actor.system.atributos.sab;
  await actor.update({ "system.atributos.sab.temp": sab.temp + temp, "system.atributos.sab.valor": sab.valor - perm });
  const notas = [temp || perm ? tr("vieja-escuela.UI.PierdePP2P3", { p: temp ? temp + " SAB temporal" : "", p2: temp && perm ? " y " : "", p3: perm ? perm + " SAB permanente" : "" }) : tr("vieja-escuela.UI.NoPierdeSabiduria")];
  return { total: temp + perm, notas };
}

/** Prueba de moral (Péplum): Ins (SAB) contra 11; fallo = miedo, pifia = pánico. */
export async function pruebaMoral(actor, { dificultad = 11, event } = {}) {
  const r = await actor.tirarInstintos("sab", event, { dificultad, subtitulo: tr("vieja-escuela.UI.MoralMiedoOPanico"), ambitos: ["moral", "instintos:sab"], sinMensaje: false });
  if (!r) return;
  if (r.exito === false) await actor.toggleStatusEffect(r.pifia ? "panico" : "miedo", { active: true }).catch(() => null);
  return r;
}
