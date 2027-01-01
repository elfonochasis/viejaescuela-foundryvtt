import { SYSTEM_ID, RUTA, firmar, ATRIBUTOS, NOMBRES_ATRIBUTO, ABREV_ATRIBUTO, normalizar, aplicarModoMensaje } from "../helpers.mjs";
import { deActor } from "../config/registry.mjs";
import { ESTADOS } from "../config/ambientaciones.mjs";
import { ajuste } from "../config/settings.mjs";
import { t as tr } from "../i18n.mjs";

const { DialogV2 } = foundry.applications.api;
const renderTemplate = foundry.applications.handlebars.renderTemplate;

/**
 * Lee el modo rápido a partir del evento del clic:
 *  - Mayús invierte la preferencia de diálogo.
 *  - Ctrl/Cmd = ventaja, Alt = desventaja.
 */
export function leerEvento(event) {
  const pref = ajuste("dialogoTiradas") !== false;
  const shift = !!event?.shiftKey;
  return {
    dialogo: shift ? !pref : pref,
    ventaja: event?.ctrlKey || event?.metaKey ? 1 : event?.altKey ? -1 : 0
  };
}

/** Sugerencias de talentos/rasgos aplicables a un ámbito ("habilidad:alerta", "ataque:cac"…). */
export function sugerencias(actor, ambitos = []) {
  if (!actor) return [];
  const out = [];
  const coincide = (a) => ambitos.some(x => {
    if (a === x) return true;
    const [t1, k1] = a.split(":");
    const [t2, k2] = x.split(":");
    return t1 === t2 && (k1 === "*" || k2 === "*" || k1 === k2);
  });
  for (const it of actor.items) {
    if (!["talento", "rasgo", "poder"].includes(it.type)) continue;
    for (const [i, v] of (it.system.ventajas ?? []).entries()) {
      if (!v?.ambito || !coincide(v.ambito)) continue;
      out.push({ id: `${it.id}-${i}`, item: it.name, efecto: v.efecto, condicion: v.condicion, siempre: !v.condicion || v.condicion === "siempre" });
    }
  }
  return out;
}

/** Modificadores que imponen los estados del actor (y del objetivo, si lo hay). */
export function efectosEstados(actor, { tipo = "", subtipo = "", objetivo = null } = {}) {
  const out = [];
  const leer = (doc, propio) => {
    for (const s of doc?.statuses ?? []) {
      const m = ESTADOS[s]?.mecanica;
      if (!m) continue;
      const etiqueta = ESTADOS[s].label;
      if (propio) {
        if (m.todo !== undefined) out.push({ etiqueta, efecto: m.todo });
        if (tipo === "ataque" && m.ataque !== undefined) out.push({ etiqueta, efecto: m.ataque });
        if (m.fisico !== undefined && (tipo === "ataque" || ["fue", "des"].includes(subtipo))) out.push({ etiqueta, efecto: m.fisico });
      } else {
        if (m.contra !== undefined) out.push({ etiqueta: `${doc.name}: ${etiqueta}`, efecto: m.contra });
        if (m.contraCac !== undefined && subtipo === "cac") out.push({ etiqueta: `${doc.name}: ${etiqueta}`, efecto: m.contraCac });
      }
    }
  };
  leer(actor, true);
  if (objetivo) leer(objetivo, false);
  return out;
}

/** Une ventajas y desventajas: devuelve {neto, dados, extra}. */
export function resolverVentaja(neto, amb) {
  let dados = "1d20", extra = 0;
  if (neto > 0) dados = "2d20kh";
  if (neto < 0) dados = "2d20kl";
  if (amb?.reglas?.ventajaExtrema && Math.abs(neto) >= 2) extra = neto > 0 ? 2 : -2;
  return { neto, dados, extra };
}

function efectoNumerico(efecto) {
  if (typeof efecto === "number") return efecto;
  const m = String(efecto ?? "").match(/^([+-]\d+)$/);
  return m ? Number(m[1]) : null;
}

/**
 * Tirada de prueba d20 genérica.
 * @param {object} cfg
 */
export async function tirarPrueba(cfg) {
  const actor = cfg.actor ?? null;
  const amb = actor ? deActor(actor) : cfg.amb;
  const base = cfg.dificultad === undefined ? (amb?.dificultad?.base ?? 11) : cfg.dificultad;
  const ambitos = cfg.ambitos ?? [];
  const sug = cfg.sinSugerencias ? [] : sugerencias(actor, ambitos);
  const estados = efectosEstados(actor, { tipo: cfg.tipo, subtipo: cfg.subtipo, objetivo: cfg.objetivoActor });
  const trasfondos = (actor?.system?.trasfondos ?? []).filter(Boolean);
  const mano = (actor?.system?.estado?.manoDelMuerto ?? []).filter(n => Number.isFinite(n));
  const evento = leerEvento(cfg.event);
  let opciones = {
    modo: cfg.ventaja ?? evento.ventaja ?? 0, trasfondo: "0", sugeridas: sug.filter(s => s.siempre).map(s => s.id), ignorarEstados: false,
    mod: 0, dificultad: base, atributo: cfg.atributoExtra ?? "", mano: "", extra: {}
  };

  if (evento.dialogo && !cfg.sinDialogo) {
    const r = await dialogoPrueba({ cfg, amb, sug, estados, trasfondos, mano, opciones });
    if (!r) return null;
    opciones = { ...opciones, ...r };
  }

  // ---- Ventaja/desventaja y modificadores ----
  const partes = [...(cfg.partes ?? [])].filter(p => p && (p.valor || p.siempre));
  let neto = Number(opciones.modo) || 0;
  const notas = [];
  const tf = opciones.trasfondo;
  if (tf === "+2") partes.push({ etiqueta: tr("vieja-escuela.UI.Trasfondo"), valor: 2 });
  if (tf === "-2") partes.push({ etiqueta: tr("vieja-escuela.UI.Trasfondo"), valor: -2 });
  if (tf === "ventaja") { neto += 1; notas.push(tr("vieja-escuela.UI.TrasfondoVentaja")); }
  if (tf === "desventaja") { neto -= 1; notas.push(tr("vieja-escuela.UI.TrasfondoDesventaja")); }
  const elegidas = new Set([].concat(opciones.sugeridas ?? []));
  for (const s of sug) {
    if (!elegidas.has(s.id)) continue;
    if (s.efecto === "ventaja") { neto += 1; notas.push(`${s.item}: ventaja`); continue; }
    if (s.efecto === "desventaja") { neto -= 1; notas.push(`${s.item}: desventaja`); continue; }
    const n = efectoNumerico(s.efecto);
    if (n !== null) partes.push({ etiqueta: s.item, valor: n });
    else if (/d\d/.test(s.efecto)) (opciones.extra.dano ??= []).push(s.efecto.replace(/^\+/, ""));
  }
  if (!opciones.ignorarEstados) {
    for (const e of estados) {
      if (e.efecto === "ventaja") { neto += 1; notas.push(e.etiqueta); }
      else if (e.efecto === "desventaja") { neto -= 1; notas.push(e.etiqueta); }
      else if (typeof e.efecto === "number") partes.push({ etiqueta: e.etiqueta, valor: e.efecto });
    }
  }
  for (const v of cfg.ventajasExtra ?? []) { neto += v.valor; notas.push(v.etiqueta); }
  if (Number(opciones.mod)) partes.push({ etiqueta: tr("vieja-escuela.UI.Situacion"), valor: Number(opciones.mod) });
  if (opciones.atributo && actor?.system?.mods) {
    partes.push({ etiqueta: ABREV_ATRIBUTO[opciones.atributo], valor: actor.system.mods[opciones.atributo] ?? 0, siempre: true });
  }
  if (cfg.preTirada) await cfg.preTirada(opciones, partes, notas, (d) => { neto += d; });

  const { dados, extra } = resolverVentaja(neto, amb);
  if (extra) partes.push({ etiqueta: extra > 0 ? tr("vieja-escuela.UI.VentajaExtrema") : tr("vieja-escuela.UI.DesventajaExtrema"), valor: extra });
  const suma = partes.reduce((s, p) => s + (Number(p.valor) || 0), 0);

  // ---- La tirada ----
  let formulaDado = dados;
  let usoMano = null;
  if (opciones.mano !== "" && opciones.mano !== undefined && mano.length) {
    usoMano = Number(opciones.mano);
    formulaDado = `${usoMano}`;
    const resto = [...mano];
    resto.splice(resto.indexOf(usoMano), 1);
    await actor.update({ "system.estado.manoDelMuerto": resto });
    notas.push(tr("vieja-escuela.UI.ManoDelMuertoUsomano", { usoMano }));
  }
  const roll = await new Roll(`${formulaDado} ${suma >= 0 ? "+" : "-"} ${Math.abs(suma)}`).evaluate();
  const natural = usoMano ?? (roll.dice[0]?.total ?? roll.total);
  const dificultad = opciones.dificultad === "" || opciones.dificultad === null ? null : Number(opciones.dificultad);
  const pifiaMax = actor?.items?.some(i => i.type === "rasgo" && normalizar(i.name).includes("indecision")) ? 2 : 1;
  const critico = natural >= (cfg.critico ?? 20);
  const pifia = natural <= pifiaMax;
  let exito = null;
  if (dificultad !== null && !Number.isNaN(dificultad)) exito = critico ? true : pifia ? false : roll.total >= dificultad;
  const grado = gradoResultado({ amb, exito, total: roll.total, dificultad });

  const resultado = { roll, total: roll.total, natural, exito, critico, pifia, dificultad, partes, notas, opciones, dados, amb, grado };
  if (cfg.postTirada) await cfg.postTirada(resultado);
  if (cfg.sinMensaje) return resultado;
  resultado.mensaje = await publicarPrueba(cfg, resultado);
  return resultado;
}

function gradoResultado({ amb, exito, total, dificultad }) {
  if (exito === null) return "";
  const d = amb?.dificultad ?? {};
  if (exito && d.exitoParcial) return total >= dificultad + 3 ? tr("vieja-escuela.UI.ExitoCompleto") : tr("vieja-escuela.UI.ExitoParcialConUnCoste");
  if (exito && d.categoriaExtra && total >= dificultad + 3) return tr("vieja-escuela.UI.ResultadoSuperiorBeneficioAdicional");
  if (!exito && d.exitoConCoste) return tr("vieja-escuela.UI.FalloOExitoACambioDe");
  return "";
}

async function dialogoPrueba({ cfg, amb, sug, estados, trasfondos, mano, opciones }) {
  const actor = cfg.actor;
  const escala = amb?.dificultad?.escala ?? [];
  const contexto = {
    cfg, amb, sug, estados, trasfondos, mano, opciones,
    tema: amb?.tema ?? "revisada",
    escala,
    atributos: (cfg.permitirAtributo ? ATRIBUTOS : []).map(a => ({ key: a, label: NOMBRES_ATRIBUTO[a], mod: firmar(actor?.system?.mods?.[a] ?? 0), sel: opciones.atributo === a })),
    partes: (cfg.partes ?? []).filter(p => p && (p.valor || p.siempre)).map(p => ({ ...p, txt: firmar(p.valor) })),
    extraHtml: cfg.dialogoExtra ? await cfg.dialogoExtra(opciones) : ""
  };
  const content = await renderTemplate(`${RUTA}/templates/dialogos/tirada.hbs`, contexto);
  return DialogV2.wait({
    window: { title: cfg.titulo ?? tr("vieja-escuela.UI.Tirada"), icon: "fa-solid fa-dice-d20" },
    classes: ["ve-dialogo", `ve-tema-${contexto.tema}`],
    position: { width: 460 },
    content,
    rejectClose: false,
    render: (event, dialog) => {
      const raiz = dialog?.element ?? event?.target?.element;
      const sel = raiz?.querySelector?.(".ve-escala");
      sel?.addEventListener("change", () => { if (sel.value) raiz.querySelector("[name=dificultad]").value = sel.value; });
    },
    buttons: [
      { action: "desventaja", label: tr("vieja-escuela.UI.Desventaja"), icon: "fa-solid fa-angles-down", callback: (e, b) => leerFormulario(b.form, -1) },
      { action: "normal", label: tr("vieja-escuela.UI.Tirar"), icon: "fa-solid fa-dice-d20", default: true, callback: (e, b) => leerFormulario(b.form, null) },
      { action: "ventaja", label: tr("vieja-escuela.UI.Ventaja2"), icon: "fa-solid fa-angles-up", callback: (e, b) => leerFormulario(b.form, 1) }
    ]
  });
}

function leerFormulario(form, forzarModo) {
  const fd = foundry.utils.flattenObject(new foundry.applications.ux.FormDataExtended(form).object);
  const sugeridas = Object.entries(fd).filter(([k, v]) => k.startsWith("sug.") && v).map(([k]) => k.slice(4));
  const extra = {};
  for (const [k, v] of Object.entries(fd)) if (k.startsWith("extra.")) extra[k.slice(6)] = v;
  return {
    modo: forzarModo ?? 0,
    trasfondo: fd.trasfondo ?? "0",
    sugeridas,
    ignorarEstados: !!fd.ignorarEstados,
    mod: Number(fd.mod) || 0,
    dificultad: fd.dificultad === "" || fd.dificultad === null || fd.dificultad === undefined ? "" : Number(fd.dificultad),
    atributo: fd.atributo ?? "",
    mano: fd.mano ?? "",
    extra
  };
}

/** Crea el mensaje de chat de una prueba. */
export async function publicarPrueba(cfg, r) {
  const actor = cfg.actor;
  const amb = r.amb;
  const botones = [...(cfg.botones ?? [])];
  if (r.exito === false && actor && !cfg.sinRepeticion) botones.push(...opcionesRepeticion(actor, amb));
  // La ambientación puede dar voz propia a los cuatro veredictos (Forja → Términos)
  const t = amb?.terminos ?? {};
  const veredicto = r.exito === null ? "" : r.exito ? (r.critico ? t.critico || tr("vieja-escuela.UI.Critico") : t.exito || tr("vieja-escuela.UI.Exito")) : (r.pifia ? t.pifia || "Pifia" : t.fallo || "Fallo");
  const contexto = {
    tema: amb?.tema ?? "revisada",
    titulo: cfg.titulo, subtitulo: cfg.subtitulo ?? "", icono: cfg.icono ?? null,
    tirada: await r.roll.render(),
    total: r.total, natural: r.natural, dificultad: Number.isFinite(r.dificultad) ? r.dificultad : null,
    exito: r.exito, critico: r.critico, pifia: r.pifia, veredicto, grado: r.grado,
    partes: r.partes.map(p => ({ etiqueta: p.etiqueta, valor: firmar(p.valor) })),
    notas: [...r.notas, ...(cfg.notas ?? [])],
    cuerpo: cfg.cuerpo ?? "",
    botones,
    objetivos: cfg.objetivosResultado ?? []
  };
  const content = await renderTemplate(`${RUTA}/templates/chat/prueba.hbs`, contexto);
  const flags = {
    [SYSTEM_ID]: {
      tipo: cfg.tipoMensaje ?? cfg.tipo ?? "prueba", actorUuid: actor?.uuid ?? null, natural: r.natural, total: r.total, exito: r.exito,
      critico: r.critico, pifia: r.pifia, repetible: serializarCfg(cfg), datos: cfg.datosMensaje ?? {}
    }
  };
  const datos = { speaker: ChatMessage.getSpeaker({ actor }), content, rolls: [r.roll], sound: CONFIG.sounds.dice, flags };
  aplicarModoMensaje(datos);
  return ChatMessage.create(datos);
}

/** Guarda lo imprescindible para repetir una tirada desde el chat. */
function serializarCfg(cfg) {
  return {
    tipo: cfg.tipo, subtipo: cfg.subtipo ?? "", clave: cfg.clave ?? "", titulo: cfg.titulo, subtitulo: cfg.subtitulo ?? "",
    partes: (cfg.partes ?? []).map(p => ({ etiqueta: p.etiqueta, valor: p.valor, siempre: !!p.siempre })), dificultad: cfg.dificultad ?? null,
    ambitos: cfg.ambitos ?? [], critico: cfg.critico ?? 20, itemId: cfg.itemId ?? null, ataque: cfg.ataqueIndex ?? null
  };
}

/** Botones para reintentar una prueba fallada: doblones, Continues, talentos de repetición, recursos de repetición. */
export function opcionesRepeticion(actor, amb) {
  const out = [];
  for (const r of actor.system.recursosCalc ?? []) {
    if (r.uso === "moneda" && (r.valor ?? 0) > 0) out.push({ accion: "moneda", etiqueta: tr("vieja-escuela.UI.LanzarPValor", { p: r.label.replace(/es$/, "").replace(/s$/, ""), valor: r.valor }), datos: { recurso: r.key }, icono: "moneda" });
  }
  const grupo = grupoDe(actor);
  if (grupo?.system.moneda && grupo.system.reserva.valor > 0) {
    out.push({ accion: "moneda", etiqueta: `${grupo.system.abrevReserva ?? grupo.system.etiquetaReserva} (${grupo.system.reserva.valor})`, datos: { grupo: grupo.uuid }, icono: "moneda" });
  }
  for (const t of actor.items) {
    if (t.type === "talento" && t.system.repetir && t.system.usos.valor > 0) out.push({ accion: "repetir", etiqueta: `${t.name}`, datos: { item: t.id }, icono: "dado" });
  }
  return out;
}

export function grupoDe(actor) {
  if (!actor) return null;
  return game.actors?.find(a => a.type === "grupo" && a.system.miembros.includes(actor.uuid)) ?? null;
}

/** Lanza una moneda (Doblón de ¡Arrr!, Continue de Nuestro Último Verano). */
export async function lanzarMoneda({ actor, recurso, grupoUuid, mensajeOrigen }) {
  const amb = deActor(actor);
  let nombre = "Moneda";
  if (recurso) {
    const r = actor.system.recursosCalc.find(x => x.key === recurso);
    if (!r || r.valor <= 0) return ui.notifications.warn(tr("vieja-escuela.UI.NoTeQuedan"));
    nombre = r.label;
    await actor.update({ [`system.recursos.${recurso}.valor`]: r.valor - 1 });
  } else if (grupoUuid) {
    const g = await fromUuid(grupoUuid);
    if (!g || g.system.reserva.valor <= 0) return ui.notifications.warn(tr("vieja-escuela.UI.LaReservaEstaVacia"));
    nombre = g.system.etiquetaReserva;
    await g.update({ "system.reserva.valor": g.system.reserva.valor - 1 });
  }
  const roll = await new Roll("1dc").evaluate();
  const cara = roll.total === 1;
  const textoCara = amb.id === "arrr" ? tr("vieja-escuela.UI.CalaveraExitoAutomaticoConUnaComplicacio") : tr("vieja-escuela.UI.CaraExitoAutomatico");
  const textoCruz = amb.id === "arrr" ? tr("vieja-escuela.UI.TibiasCruzadasVuelveATirar") : tr("vieja-escuela.UI.CruzVuelveATirar");
  const content = await renderTemplate(`${RUTA}/templates/chat/moneda.hbs`, {
    tema: amb.tema, nombre, cara, texto: cara ? textoCara : textoCruz, grito: grupoUuid ? (await fromUuid(grupoUuid))?.system?.grito : ""
  });
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content, rolls: [roll], flags: { [SYSTEM_ID]: { tipo: "moneda" } } });
  if (!cara && mensajeOrigen) await repetirDesdeMensaje(mensajeOrigen, { sinDialogo: true });
  return cara;
}

/** Repite una prueba guardada en un mensaje (desde botones de repetición). */
export async function repetirDesdeMensaje(message, extra = {}) {
  const fl = message.getFlag(SYSTEM_ID, "repetible");
  const actorUuid = message.getFlag(SYSTEM_ID, "actorUuid");
  if (!fl || !actorUuid) return;
  const actor = await fromUuid(actorUuid);
  if (!actor) return;
  if (fl.tipo === "ataque" && fl.itemId !== undefined) {
    const { atacar } = await import("./ataque.mjs");
    const arma = fl.itemId ? actor.items.get(fl.itemId) : null;
    return atacar(actor, arma, { indice: fl.ataque, sinDialogo: true, ...extra });
  }
  return tirarPrueba({ ...fl, actor, sinDialogo: true, subtitulo: tr("vieja-escuela.UI.PRepeticion", { p: fl.subtitulo ? fl.subtitulo + " · " : "" }), ...extra });
}

/** Tirada de dados simple (daño, curación, pérdida de cordura) con tarjeta temática. */
export async function tirarSimple({ actor, formula, titulo, subtitulo = "", tema, botones = [], notas = [], flags = {}, datos = {} }) {
  const roll = await new Roll(formula, datos).evaluate();
  const amb = actor ? deActor(actor) : null;
  const content = await renderTemplate(`${RUTA}/templates/chat/simple.hbs`, {
    tema: tema ?? amb?.tema ?? "revisada", titulo, subtitulo, total: roll.total, tirada: await roll.render(), botones, notas
  });
  const msg = await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content, rolls: [roll], sound: CONFIG.sounds.dice,
    flags: { [SYSTEM_ID]: { tipo: "simple", actorUuid: actor?.uuid ?? null, total: roll.total, ...flags } } });
  return { roll, total: roll.total, mensaje: msg };
}
