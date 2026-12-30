import { SYSTEM_ID, RUTA, escapar, degradarDado } from "../helpers.mjs";
import { deActor } from "../config/registry.mjs";
import { ajuste } from "../config/settings.mjs";
import { tirarPrueba } from "./motor.mjs";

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
    const at = S.ataques?.[opts.indice ?? 0] ?? { nombre: "Ataque", dano: "1d6" };
    nombre = at.nombre; dano = at.dano; tipo = /arco|pistol|rifle|fusil|rev[oó]lver|escopeta|ballesta|honda|dispar|rayo|l[aá]ser|ca[nñ][oó]n/i.test(at.nombre) ? "dis" : "cac";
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
    return ui.notifications.warn(`${arma.name}: sin munición. Recarga escribiendo de nuevo su dado de munición en la hoja del arma (Mayús+clic para disparar igualmente).`);
  }
  const objetivos = [...game.user.targets].map(t => t.actor).filter(Boolean);
  const objetivoUnico = objetivos.length === 1 ? objetivos[0] : null;
  const ambitos = [`ataque:${tipo}`, "ataque:*", `dano:${tipo}`, "dano:*"];
  const ventajasExtra = [];
  if (arma && !competente(actor, arma, amb)) ventajasExtra.push({ valor: -1, etiqueta: "Sin entrenamiento con armas de fuego" });
  const partes = [{ etiqueta: amb.reglas?.atq === false ? (tipo === "dis" ? "DES" : "FUE") : "ATQ", valor: bono, siempre: true }];

  const sutileza = !esPnj && tipo === "cac" && actor.items.some(i => i.type === "talento" && i.system.sutileza);
  let modoFuego = "TT";
  const dialogoExtra = async () => {
    let h = "";
    const claves = Object.keys(modos).filter(k => modos[k]);
    if (claves.length > 1) {
      h += `<div class="form-group"><label>Selector de fuego</label><select name="extra.modo">${claves.map(k => `<option value="${k}">${k} · ${escapar(modos[k])}${k === "RF" ? " (−2)" : k === "FA" ? " (desventaja)" : ""}</option>`).join("")}</select></div>`;
    }
    if (sutileza) h += `<div class="form-group"><label>Sutileza</label><input type="checkbox" name="extra.sutileza"> <span class="hint">Usar DES para impactar</span></div>`;
    if (tipo === "dis") h += `<div class="form-group"><label>Apuntar</label><input type="checkbox" name="extra.apuntar"> <span class="hint">Renuncias al movimiento: ventaja</span></div>`;
    if (objetivos.length) {
      h += `<div class="form-group"><label>Cobertura del objetivo</label><select name="extra.cobertura"><option value="0">Sin cobertura</option><option value="${amb.reglas?.coberturaParcial ?? 4}">Parcial (+${amb.reglas?.coberturaParcial ?? 4})</option><option value="2">En carrera (+2)</option></select></div>`;
    }
    return h;
  };

  const preTirada = async (opciones, ps, notas, sumarVentaja) => {
    const ex = opciones.extra ?? {};
    modoFuego = ex.modo || "TT";
    if (modoFuego === "RF") { ps.push({ etiqueta: "Ráfaga", valor: -2 }); notas.push("Ráfaga: 3 balas"); }
    if (modoFuego === "FA") {
      const fa = actor.items.find(i => i.type === "talento" && i.system.fuegoAutomatico !== null && i.system.fuegoAutomatico !== undefined)
        || actor.items.find(i => i.type === "implante" && /brazos reforzados/i.test(i.name));
      if (fa) { ps.push({ etiqueta: "Fuego automático", valor: fa.system.fuegoAutomatico ?? 0 }); }
      else { sumarVentaja(-1); notas.push("Fuego automático: desventaja"); }
    }
    if (ex.sutileza) { ps[0].valor += S.mods.des - S.mods.fue; notas.push("Sutileza: DES"); }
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
    actor, tipo: "ataque", subtipo: tipo, titulo: `Ataque · ${nombre}`, subtitulo: tipo === "dis" ? "A distancia" : "Cuerpo a cuerpo",
    partes, ambitos, critico, dificultad: objetivoUnico ? defensaDe(objetivoUnico, { arma, amb }) : null, objetivoActor: objetivoUnico,
    ventajasExtra, dialogoExtra, preTirada, postTirada, event: opts.event, sinDialogo: opts.sinDialogo, sinMensaje: true,
    itemId: arma?.id ?? null, ataqueIndex: opts.indice ?? null
  });
  if (!r) return null;

  // Consecuencias automáticas
  const notas = [...r.notas];
  if (r.pifia && ajuste("guardiaAbierta") && actor.toggleStatusEffect) {
    await actor.toggleStatusEffect("guardia-abierta", { active: true }).catch(() => null);
    notas.push("Guardia abierta: todos los ataques contra él tienen ventaja hasta su próximo asalto.");
  }
  if (arma?.system?.trabado && r.natural <= arma.system.trabado) {
    await actor.toggleStatusEffect?.("arma-trabada", { active: true }).catch(() => null);
    notas.push(`${arma.name} se ha trabado: dedica tu próximo asalto a arreglarla.`);
  } else if (arma && tipo === "dis" && amb.reglas?.encasquillar && r.natural === 1) {
    await actor.toggleStatusEffect?.("encasquillado", { active: true }).catch(() => null);
    notas.push("Encasquillado: DES CD 15 para solucionarlo; con pifia, inservible.");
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
    botones.push({ accion: "dano", etiqueta: "Daño", datos: datosDano, icono: "espadas" });
    if (r.critico) {
      const oeste = amb.reglas?.criticoDano === "maxx2";
      botones.push({ accion: "dano", etiqueta: oeste ? "Crítico: máximo ×2" : "Crítico: daño máximo +1", datos: { ...datosDano, maximo: true, x2: oeste }, icono: "chispa" });
    }
  }
  if (r.critico) notas.push("Crítico: propón una consecuencia (perder equipo, dañar armadura, desplazar, ventaja al siguiente ataque…) o elige el daño máximo.");
  if (actor.items.some(i => i.type === "talento" && i.system.encadenar)) notas.push("Si abates al objetivo, puedes encadenar otro ataque.");

  await (await import("./motor.mjs")).publicarPrueba({
    actor, tipo: "ataque", titulo: `${nombre}`, subtitulo: tipo === "dis" ? "Ataque a distancia" : "Ataque cuerpo a cuerpo",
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
    return nuevo ? `${item.name}: el dado de munición baja a ${nuevo}.` : `${item.name}: ¡munición agotada!`;
  }
  let peor = Infinity;
  for (let i = 0; i < veces; i++) peor = Math.min(peor, (await new Roll(`1${dado}`).evaluate()).total);
  if (peor <= 2) {
    const nuevo = degradarDado(dado);
    await item.update({ [`system.${campo}`]: nuevo, ...(nuevo ? {} : { [`flags.${SYSTEM_ID}.municionAgotada`]: true }) });
    return nuevo ? `${item.name}: ${dado} → ${nuevo} (sacaste ${peor}).` : `${item.name}: ¡se ha agotado! (sacaste ${peor} en ${dado}).`;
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
    formula = datos.x2 ? `(${formula}) máximo ×2` : `(${formula}) máximo +1`;
  } else {
    await roll.evaluate();
  }
  let total = roll.total;
  if (amb.reglas?.danoMinimo) total = Math.max(amb.reglas.danoMinimo, total);
  const objetivos = [...game.user.targets].map(t => ({ uuid: t.actor?.uuid, nombre: t.name })).filter(o => o.uuid);
  const content = await renderTemplate(`${RUTA}/templates/chat/dano.hbs`, {
    tema: amb.tema, titulo: `Daño · ${datos.nombre ?? ""}`, formula, total, tirada: await roll.render(), objetivos, debilidades: !!amb.subsistemas?.debilidades
  });
  return ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }), content, rolls: [roll], sound: CONFIG.sounds.dice,
    flags: { [SYSTEM_ID]: { tipo: "dano", actorUuid: actor.uuid, total, objetivos } }
  });
}
