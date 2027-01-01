import { SYSTEM_ID, RUTA, escapar, degradarDado, esAtaqueDistancia } from "../helpers.mjs";
import { deActor } from "../config/registry.mjs";
import { ajuste } from "../config/settings.mjs";
import { tirarPrueba } from "./motor.mjs";
import { t as tr } from "../i18n.mjs";

const renderTemplate = foundry.applications.handlebars.renderTemplate;

/** Defensa (o valor a superar) de un objetivo frente a un ataque. */
export function defensaDe(objetivo, { arma = null, amb = null } = {}) {
  if (!objetivo) return null;
  const s = objetivo.system;
  let def;
  if (objetivo.type === "pnj") def = s.objetivo ?? s.def;
  else if (objetivo.type === "vehiculo") def = s.def;
  else if (amb?.reglas?.objetivoAtaque === "des") def = s.atributos?.des?.actual ?? 10;
  else def = s.def ?? 10;
  if (arma?.system?.dificultadFija && arma.system.tipo === "dis") def = arma.system.dificultadFija;
  for (const st of objetivo.statuses ?? []) {
    if (st === "cobertura-parcial") def += Math.min(amb?.reglas?.coberturaParcial ?? 4, amb?.reglas?.coberturaMax ?? Infinity);
    if (st === "en-carrera") def += amb?.reglas?.carreraDefensa ?? 2;
  }
  return def;
}

/** ¿Sabe usar esta arma de fuego? (Pulp!, Zombies) */
function competente(actor, arma, amb) {
  const fuego = arma?.system?.fuego;
  if (!fuego || actor.type !== "personaje") return true;
  const requiere = amb.subsistemas?.competenciaArmasFuego || amb.reglas?.armasFuegoDificultad || amb.reglas?.armasFuegoSinCompetencia;
  if (!requiere) return true;
  const talentos = actor.items.filter(i => i.type === "talento");
  if (talentos.some(t => t.system.armasFuego === "todas")) return true;
  const clase = actor.system.principal?.system?.armasFuego ?? "";
  if (clase === "todas") return true;
  if (!clase || clase === "ninguna") return false;
  return clase === fuego || (clase === "pistolas" && ["pistolas", "corta"].includes(fuego)) || (clase === "rifles" && ["rifles", "larga"].includes(fuego));
}

/**
 * Ataque con un arma (personaje) o con un ataque de la lista de un PNJ.
 * @param {Actor} actor
 * @param {Item|null} arma
 * @param {object} opts  {indice, event, sinDialogo}
 */
export async function atacar(actor, arma, opts = {}) {
  const amb = deActor(actor);
  const S = actor.system;
  const esPnj = actor.type === "pnj";
  let nombre, dano, tipo, bono = 0, critico = S.critico ?? 20, modos = {};
  if (esPnj && !arma) {
    const at = S.ataques?.[opts.indice ?? 0] ?? { nombre: tr("vieja-escuela.UI.Ataque"), dano: "1d6" };
    nombre = at.nombre; dano = at.dano; tipo = esAtaqueDistancia(at.nombre) ? "dis" : "cac";
    bono = at.bono ?? S.atq;
  } else {
    nombre = arma.name; dano = arma.system.dano; tipo = arma.system.tipo || "cac";
    modos = arma.system.modos ?? {};
    if (esPnj) bono = S.atq + (arma.system.bonoAtq ?? 0);
    else bono = (tipo === "dis" ? S.atqDis : S.atqCac) + (arma.system.bonoAtq ?? 0);
    if (arma.system.critico) critico = Math.min(critico, arma.system.critico);
  }
  // Sin ATQ propio (p. ej. Viejos Mitos): atqCac/atqDis ya valen FUE/DES + bonos, así que la hoja y la tirada coinciden.

  // Arma sin munición (el dado se agotó): avisar antes de tirar; Mayús dispara igualmente
  if (arma?.getFlag?.(SYSTEM_ID, "municionAgotada") && !arma.system.dadoMunicion && !opts.event?.shiftKey) {
    return ui.notifications.warn(tr("vieja-escuela.UI.NameSinMunicionRecargaEscribiendoDe", { name: arma.name }));
  }
  const objetivos = [...game.user.targets].map(t => t.actor).filter(Boolean);
  const objetivoUnico = objetivos.length === 1 ? objetivos[0] : null;
  const ambitos = [`ataque:${tipo}`, "ataque:*", `dano:${tipo}`, "dano:*"];
  const ventajasExtra = [];
  if (arma && !competente(actor, arma, amb)) ventajasExtra.push({ valor: -1, etiqueta: tr("vieja-escuela.UI.SinEntrenamientoConArmasDeFuego") });
  const partes = [{ etiqueta: amb.reglas?.atq === false ? (tipo === "dis" ? "DES" : "FUE") : "ATQ", valor: bono, siempre: true }];

  const sutileza = !esPnj && tipo === "cac" && actor.items.some(i => i.type === "talento" && i.system.sutileza);
  let modoFuego = "TT";
  const dialogoExtra = async () => {
    let h = "";
    const claves = Object.keys(modos).filter(k => modos[k]);
    if (claves.length > 1) {
      h += `<div class="form-group"><label>${tr("vieja-escuela.UI.SelectorDeFuego")}</label><select name="extra.modo">${claves.map(k => `<option value="${k}">${k} · ${escapar(modos[k])}${k === "RF" ? " (−2)" : k === "FA" ? " (desventaja)" : ""}</option>`).join("")}</select></div>`;
    }
    if (sutileza) h += `<div class="form-group"><label>${tr("vieja-escuela.UI.Sutileza")}</label><input type="checkbox" name="extra.sutileza"> <span class="hint">${tr("vieja-escuela.UI.UsarDesParaImpactar")}</span></div>`;
    if (tipo === "dis") h += `<div class="form-group"><label>${tr("vieja-escuela.UI.Apuntar")}</label><input type="checkbox" name="extra.apuntar"> <span class="hint">${tr("vieja-escuela.UI.RenunciasAlMovimientoVentaja")}</span></div>`;
    if (objetivos.length) {
      h += `<div class="form-group"><label>${tr("vieja-escuela.UI.CoberturaDelObjetivo")}</label><select name="extra.cobertura"><option value="0">${tr("vieja-escuela.UI.SinCobertura")}</option><option value="${amb.reglas?.coberturaParcial ?? 4}">${tr("vieja-escuela.UI.ParcialP", { p: amb.reglas?.coberturaParcial ?? 4 })}</option><option value="2">${tr("vieja-escuela.UI.EnCarrera2")}</option></select></div>`;
    }
    return h;
  };

  const preTirada = async (opciones, ps, notas, sumarVentaja) => {
    const ex = opciones.extra ?? {};
    modoFuego = ex.modo || "TT";
    if (modoFuego === "RF") { ps.push({ etiqueta: tr("vieja-escuela.UI.Rafaga"), valor: -2 }); notas.push(tr("vieja-escuela.UI.Rafaga3Balas")); }
    if (modoFuego === "FA") {
      const fa = actor.items.find(i => i.type === "talento" && i.system.fuegoAutomatico !== null && i.system.fuegoAutomatico !== undefined)
        || actor.items.find(i => i.type === "implante" && /brazos reforzados/i.test(i.name));
      if (fa) { ps.push({ etiqueta: tr("vieja-escuela.UI.FuegoAutomatico"), valor: fa.system.fuegoAutomatico ?? 0 }); }
      else { sumarVentaja(-1); notas.push(tr("vieja-escuela.UI.FuegoAutomaticoDesventaja")); }
    }
    if (ex.sutileza) { ps[0].valor += S.mods.des - S.mods.fue; notas.push(tr("vieja-escuela.UI.SutilezaDes")); }
    if (ex.apuntar) { sumarVentaja(1); notas.push("Apuntando"); }
    opciones.cobertura = Number(ex.cobertura) || 0;
  };

  const postTirada = async (r) => {
    r.objetivos = [];
    for (const obj of objetivos) {
      // la cobertura elegida en el diálogo se suma a la del estado sin pasar del tope del juego
      const coberturaEstado = obj.statuses?.has?.("cobertura-parcial") ? Math.min(amb.reglas?.coberturaParcial ?? 4, amb.reglas?.coberturaMax ?? Infinity) : 0;
      let def = defensaDe(obj, { arma, amb }) + Math.min(r.opciones.cobertura || 0, Math.max(0, (amb.reglas?.coberturaMax ?? Infinity) - coberturaEstado));
      const impacta = r.critico || (!r.pifia && r.total >= def);
      r.objetivos.push({ uuid: obj.uuid, nombre: obj.name, def, impacta, img: obj.img });
    }
  };

  // Ventaja automática por estados del objetivo (guardia abierta, derribado…)
  const r = await tirarPrueba({
    actor, tipo: "ataque", subtipo: tipo, titulo: tr("vieja-escuela.UI.AtaqueNombre", { nombre }), subtitulo: tipo === "dis" ? "A distancia" : tr("vieja-escuela.UI.CuerpoACuerpo"),
    partes, ambitos, critico, dificultad: objetivoUnico ? defensaDe(objetivoUnico, { arma, amb }) : null, objetivoActor: objetivoUnico,
    ventajasExtra, dialogoExtra, preTirada, postTirada, event: opts.event, sinDialogo: opts.sinDialogo, sinMensaje: true,
    itemId: arma?.id ?? null, ataqueIndex: opts.indice ?? null
  });
  if (!r) return null;

  // Consecuencias automáticas
  const notas = [...r.notas];
  if (r.pifia && ajuste("guardiaAbierta") && actor.toggleStatusEffect) {
    await actor.toggleStatusEffect("guardia-abierta", { active: true }).catch(() => null);
    notas.push(tr("vieja-escuela.UI.GuardiaAbiertaTodosLosAtaquesContra"));
  }
  if (arma?.system?.trabado && r.natural <= arma.system.trabado) {
    await actor.toggleStatusEffect?.("arma-trabada", { active: true }).catch(() => null);
    notas.push(tr("vieja-escuela.UI.NameSeHaTrabadoDedicaTu", { name: arma.name }));
  } else if (arma && tipo === "dis" && amb.reglas?.encasquillar && r.natural === 1) {
    await actor.toggleStatusEffect?.("encasquillado", { active: true }).catch(() => null);
    notas.push(tr("vieja-escuela.UI.EncasquilladoDesCd15ParaSolucionarlo"));
  }
  if (arma?.system?.dadoMunicion && ajuste("municionAuto")) {
    const veces = modoFuego === "RF" ? 2 : 1;
    const nota = await tirarDadoMunicion(arma, { veces, degradarYa: modoFuego === "FA" });
    if (nota) notas.push(nota);
  }
  const danoBase = modos[modoFuego] || dano;
  const extraDano = (r.opciones.extra?.dano ?? []).join(" + ");
  const botones = [];
  const datosDano = { actorUuid: actor.uuid, itemId: arma?.id ?? null, formula: danoBase, extra: extraDano, tipo, critico: r.critico, nombre };
  if (r.exito !== false || !objetivos.length) {
    botones.push({ accion: "dano", etiqueta: tr("vieja-escuela.UI.Dano"), datos: datosDano, icono: "espadas" });
    if (r.critico) {
      const oeste = amb.reglas?.criticoDano === "maxx2";
      botones.push({ accion: "dano", etiqueta: oeste ? tr("vieja-escuela.UI.CriticoMaximo2") : tr("vieja-escuela.UI.CriticoDanoMaximo1"), datos: { ...datosDano, maximo: true, x2: oeste }, icono: "chispa" });
    }
  }
  if (r.critico) notas.push(tr("vieja-escuela.UI.CriticoProponUnaConsecuenciaPerderEquipo"));
  if (actor.items.some(i => i.type === "talento" && i.system.encadenar)) notas.push(tr("vieja-escuela.UI.SiAbatesAlObjetivoPuedesEncadenar"));

  await (await import("./motor.mjs")).publicarPrueba({
    actor, tipo: "ataque", titulo: `${nombre}`, subtitulo: tipo === "dis" ? tr("vieja-escuela.UI.AtaqueADistancia") : tr("vieja-escuela.UI.AtaqueCuerpoACuerpo"),
    partes, ambitos, critico, itemId: arma?.id ?? null, ataqueIndex: opts.indice ?? null, botones,
    objetivosResultado: r.objetivos, notas: notas.filter(n => !r.notas.includes(n)), tipoMensaje: "ataque", datosMensaje: { dano: datosDano }
  }, r);
  return r;
}

/** Dado de munición (Vieja Ciudad, Cosmophobia): con 1-2 baja un paso; en d4, se agota. */
export async function tirarDadoMunicion(item, { veces = 1, degradarYa = false } = {}) {
  const campo = item.type === "arma" ? "dadoMunicion" : "dadoUso";
  const dado = item.system[campo];
  if (!dado) return null;
  if (degradarYa) {
    const nuevo = degradarDado(dado);
    await item.update({ [`system.${campo}`]: nuevo, ...(nuevo ? {} : { [`flags.${SYSTEM_ID}.municionAgotada`]: true }) });
    return nuevo ? tr("vieja-escuela.UI.NameElDadoDeMunicionBaja", { name: item.name, nuevo }) : tr("vieja-escuela.UI.NameMunicionAgotada", { name: item.name });
  }
  let peor = Infinity;
  for (let i = 0; i < veces; i++) peor = Math.min(peor, (await new Roll(`1${dado}`).evaluate()).total);
  if (peor <= 2) {
    const nuevo = degradarDado(dado);
    await item.update({ [`system.${campo}`]: nuevo, ...(nuevo ? {} : { [`flags.${SYSTEM_ID}.municionAgotada`]: true }) });
    return nuevo ? `${item.name}: ${dado} → ${nuevo} (sacaste ${peor}).` : tr("vieja-escuela.UI.NameSeHaAgotadoSacastePeor", { name: item.name, peor, dado });
  }
  return null;
}

/** Tira el daño de un ataque y publica la tarjeta con botones de aplicación. */
export async function tirarDano(datos) {
  const actor = await fromUuid(datos.actorUuid);
  if (!actor) return;
  const amb = deActor(actor);
  const S = actor.system;
  const partes = [datos.formula || "1d6"];
  if (datos.extra) partes.push(datos.extra);
  if (actor.type === "personaje") {
    if (datos.tipo === "cac" && (amb.reglas?.danoCac ?? "fue") === "fue") partes.push(`${S.mods.fue}`);
    if (datos.tipo === "dis" && amb.id === "peplum") partes.push(`${S.mods.fue}`);
    const b = S.bonos.dano + (datos.tipo === "cac" ? S.bonos.danoCac : S.bonos.danoDis);
    if (b) partes.push(`${b}`);
    const arma = datos.itemId ? actor.items.get(datos.itemId) : null;
    if (arma?.system?.bonoDano) partes.push(arma.system.bonoDano);
  }
  let formula = partes.filter(p => p && p !== "0").join(" + ").replace(/\+ -/g, "- ");
  let roll = new Roll(formula);
  if (datos.maximo) {
    await roll.evaluate({ maximize: true });
    const total = datos.x2 ? roll.total * 2 : roll.total + 1;
    roll = await new Roll(`${total}`).evaluate();
    formula = datos.x2 ? tr("vieja-escuela.UI.FormulaMaximo2", { formula }) : tr("vieja-escuela.UI.FormulaMaximo1", { formula });
  } else {
    await roll.evaluate();
  }
  let total = roll.total;
  if (amb.reglas?.danoMinimo) total = Math.max(amb.reglas.danoMinimo, total);
  const objetivos = [...game.user.targets].map(t => ({ uuid: t.actor?.uuid, nombre: t.name })).filter(o => o.uuid);
  const content = await renderTemplate(`${RUTA}/templates/chat/dano.hbs`, {
    tema: amb.tema, titulo: tr("vieja-escuela.UI.DanoP", { p: datos.nombre ?? "" }), formula, total, tirada: await roll.render(), objetivos, debilidades: !!amb.subsistemas?.debilidades
  });
  return ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }), content, rolls: [roll], sound: CONFIG.sounds.dice,
    flags: { [SYSTEM_ID]: { tipo: "dano", actorUuid: actor.uuid, total, objetivos } }
  });
}
