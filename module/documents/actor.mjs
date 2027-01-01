import { RUTA, NOMBRES_ATRIBUTO, ABREV_ATRIBUTO, evaluar, escapar, normalizar } from "../helpers.mjs";
import { deActor, idActiva } from "../config/registry.mjs";
import { ajuste } from "../config/settings.mjs";
import { tirarPrueba, tirarSimple } from "../dice/motor.mjs";
import { t as tr } from "../i18n.mjs";

const renderTemplate = foundry.applications.handlebars.renderTemplate;

export class VEActor extends Actor {
  /** Las barras del token y el HUD escriben en «value»: lo redirigimos al campo real «valor». */
  async modifyTokenAttribute(attribute, value, isDelta = false, isBar = true) {
    const actual = foundry.utils.getProperty(this.system, attribute);
    if (!actual || typeof actual !== "object" || !("valor" in actual)) return super.modifyTokenAttribute(attribute, value, isDelta, isBar);
    let nuevo = isDelta ? Number(actual.valor) + Number(value) : Number(value);
    if (isBar && Number.isFinite(actual.max)) nuevo = Math.clamp(nuevo, attribute === "pv" ? -99 : 0, actual.max);
    if (attribute === "pv" && this.type === "personaje" && nuevo < actual.valor && isDelta) return this.recibirDano(actual.valor - nuevo, { ignorarReducciones: true });
    // Curar desde el HUD también levanta la agonía y los estados de caído
    if (attribute === "pv" && nuevo > actual.valor && actual.valor <= 0 && nuevo > 0) return this.curar(nuevo - actual.valor, { silencioso: true });
    const allowed = Hooks.call("modifyTokenAttribute", { attribute, value, isDelta, isBar }, { [`system.${attribute}.valor`]: nuevo }, this);
    return allowed !== false ? this.update({ [`system.${attribute}.valor`]: nuevo }) : this;
  }

  get amb() {
    return deActor(this);
  }

  /** Valores por defecto al crear: ambientación activa y token apropiado. */
  async _preCreate(data, options, user) {
    if ((await super._preCreate(data, options, user)) === false) return false;
    const upd = {};
    const amb = idActiva();
    if (!data.system?.ambientacion) upd["system.ambientacion"] = amb;
    if (this.type === "personaje") {
      upd["prototypeToken.actorLink"] = true;
      upd["prototypeToken.disposition"] = CONST.TOKEN_DISPOSITIONS.FRIENDLY;
      upd["prototypeToken.bar1"] = { attribute: "pv" };
    }
    if (this.type === "pnj") {
      upd["prototypeToken.bar1"] = { attribute: "pv" };
      // PNJ nuevos: hostiles y con la barra de PV visible al pasar el ratón (si no traen su propia configuración)
      if (!foundry.utils.hasProperty(data, "prototypeToken.disposition")) upd["prototypeToken.disposition"] = CONST.TOKEN_DISPOSITIONS.HOSTILE;
      if (!foundry.utils.hasProperty(data, "prototypeToken.displayBars")) upd["prototypeToken.displayBars"] = CONST.TOKEN_DISPLAY_MODES.OWNER_HOVER;
    }
    if (this.type === "personaje" && !foundry.utils.hasProperty(data, "prototypeToken.displayBars")) upd["prototypeToken.displayBars"] = CONST.TOKEN_DISPLAY_MODES.OWNER;
    if (this.type === "vehiculo") upd["prototypeToken.bar1"] = { attribute: "aguante" };
    this.updateSource(upd);
  }

  getRollData() {
    // super devuelve el propio system: se clona entero, o los valores para fórmulas (atributos.x.valor = actual)
    // acabarían escritos dentro del actor (v14 llama a getRollData al aplicar efectos, en cada preparación)
    const d = foundry.utils.deepClone({ ...super.getRollData() }); // deepClone deja igual una instancia de DataModel: primero, copia plana
    return foundry.utils.mergeObject(d, this.system.datosFormula ?? {});
  }

  /* ---------------- Tiradas ---------------- */

  async tirarAtributo(clave, event) {
    const S = this.system;
    const amb = this.amb;
    const fisico = ["fue", "des", "con"].includes(clave);
    return tirarPrueba({
      actor: this, tipo: "atributo", subtipo: clave, clave, event, icono: "dado",
      titulo: NOMBRES_ATRIBUTO[clave], subtitulo: tr("vieja-escuela.UI.PruebaDeAtributo2"),
      partes: [{ etiqueta: ABREV_ATRIBUTO[clave], valor: S.mods?.[clave] ?? 0, siempre: true }],
      ambitos: [`atributo:${clave}`, ...(fisico ? ["fisico"] : [])]
    });
  }

  async tirarHabilidad(clave, event) {
    const amb = this.amb;
    const h = amb.habilidades?.lista?.find(x => x.key === clave);
    const val = this.system.habilidades?.[clave] ?? 0;
    const mixta = amb.dificultad?.resolucionMixta || amb.habilidades?.atributoMasHabilidad;
    return tirarPrueba({
      actor: this, tipo: "habilidad", subtipo: clave, clave, event,
      titulo: h?.label ?? clave, subtitulo: h?.hint ?? tr("vieja-escuela.UI.PruebaDeHabilidad"),
      partes: [{ etiqueta: h?.label ?? clave, valor: val, siempre: true }],
      ambitos: [`habilidad:${clave}`], permitirAtributo: true, atributoExtra: mixta ? "" : ""
    });
  }

  async tirarInstintos(atributo = "des", event, extra = {}) {
    const S = this.system;
    const amb = this.amb;
    const sinIns = amb.reglas?.ins === false;
    const partes = [];
    if (!sinIns) partes.push({ etiqueta: "INS", valor: this.type === "pnj" ? S.ins : S.ins ?? 0, siempre: true });
    partes.push({ etiqueta: ABREV_ATRIBUTO[atributo], valor: S.mods?.[atributo] ?? 0, siempre: true });
    return tirarPrueba({
      actor: this, tipo: "instintos", subtipo: atributo, clave: atributo, event,
      titulo: sinIns ? tr("vieja-escuela.UI.PruebaDeAtributo3", { atributo: NOMBRES_ATRIBUTO[atributo] }) : tr("vieja-escuela.UI.InstintosAtributo", { atributo: ABREV_ATRIBUTO[atributo] }),
      subtitulo: extra.subtitulo ?? tr("vieja-escuela.UI.EvitarOResistirUnPeligro"),
      partes, ambitos: [`instintos:${atributo}`, "instintos:*"], dificultad: extra.dificultad, ...extra
    });
  }

  async tirarIniciativaDirecta() {
    const combate = game.combat;
    if (combate) {
      const c = combate.combatants.find(x => x.actor?.id === this.id);
      if (c) return combate.rollInitiative([c.id]);
    }
    const roll = await new Roll(this.system.iniciativaFormula || "1d20").evaluate();
    return roll.toMessage({ speaker: ChatMessage.getSpeaker({ actor: this }), flavor: tr("vieja-escuela.UI.Iniciativa") });
  }

  /* ---------------- Daño y curación ---------------- */

  /**
   * Aplica daño con las reducciones de talentos y poderes (Firmeza, Invulnerable, Indómito, Armadura…).
   * @returns {Promise<{final:number, notas:string[]}>}
   */
  async recibirDano(cantidad, { ignorarReducciones = false, silencioso = false, debilidad = false } = {}) {
    const S = this.system;
    let dano = Math.max(0, Math.floor(Number(cantidad) || 0));
    const notas = [];
    if (this.type === "vehiculo") {
      const previo = { "system.aguante.valor": S.aguante.valor };
      const nuevo = Math.max(0, S.aguante.valor - dano);
      await this.update({ "system.aguante.valor": nuevo });
      if (!silencioso) await this._notaDano(dano, notas, nuevo, S.aguante.max, "Aguante", previo);
      return { final: dano, notas };
    }
    if (this.type === "pnj" && S.resistente && !debilidad && dano > 0 && deActor(this).subsistemas?.debilidades) {
      dano = Math.floor(dano / 2);
      notas.push(tr("vieja-escuela.UI.ResistenciaMitadDelDanoP", { p: S.debilidad ? tr("vieja-escuela.UI.SuDebilidadDebilidad", { debilidad: escapar(S.debilidad) }) : "" }));
    }
    if (!ignorarReducciones && this.type === "personaje") {
      for (const it of this.items) {
        const s = it.system;
        if (it.type === "talento" && s.mitadDano && dano > 0) { dano = Math.ceil(dano / 2); notas.push(tr("vieja-escuela.UI.NameDanoALaMitad", { name: it.name })); }
        const red = s.reduccionDano;
        if (red && dano > 0 && ["talento", "poder"].includes(it.type)) {
          const r = /d\d/.test(red) ? (await new Roll(red).evaluate()).total : evaluar(red, S.datosFormula, 0);
          const antes = dano;
          dano = Math.max(normalizar(it.name).includes("indomit") ? 1 : 0, dano - r);
          notas.push(`${it.name}: −${antes - dano}`);
        }
      }
    }
    const actual = S.pv.valor;
    // Estado previo para poder deshacer desde el chat
    const previo = { "system.pv.valor": actual, "system.estado.agonia": S.estado?.agonia ?? null };
    let nuevo = actual - dano;
    // Talentos salvavidas (Fervor fanático, La tumba puede esperar)
    if (nuevo <= 0 && actual > 0 && this.type === "personaje" && ajuste("salvavidasAuto")) {
      const sv = this.items.find(i => i.type === "talento" && i.system.salvavidas && i.system.usos.valor > 0);
      if (sv) {
        nuevo = 1;
        previo.salvavidas = { id: sv.id, usos: sv.system.usos.valor };
        await sv.update({ "system.usos.valor": sv.system.usos.valor - 1 });
        notas.push(tr("vieja-escuela.UI.NameSeQuedaCon1Pv", { name: sv.name }));
      }
    }
    const upd = { "system.pv.valor": nuevo };
    const amb = this.amb;
    if (nuevo <= 0 && actual > 0) {
      upd["system.estado.agonia"] = amb.reglas?.muerteAsaltos ?? 10;
      if (this.type === "personaje" && amb.reglas?.muerteAsaltos) notas.push(tr("vieja-escuela.UI.IncapacitadoTieneMuerteasaltosPAntesDe", { muerteAsaltos: amb.reglas.muerteAsaltos, p: amb.terminos?.asaltos ?? "asaltos" }));
      else if (amb.reglas?.muerteNota) notas.push(amb.reglas.muerteNota);
    }
    if (this.type === "pnj") { delete upd["system.estado.agonia"]; delete previo["system.estado.agonia"]; }
    await this.update(upd);
    if (nuevo <= 0 && actual > 0) {
      await this.toggleStatusEffect?.(amb.estados?.includes("inconsciente") ? "inconsciente" : "incapacitado", { active: true, overlay: true }).catch(() => null);
      if (this.type === "pnj" && ajuste("derrotaAuto") !== false) await this._marcarDerrota(true);
    }
    // Cosmophobia: cada herida cuesta 1 Punto de Calma
    if (this.type === "personaje" && dano > 0) {
      const calma = (S.recursosCalc ?? []).find(r => r.perderAlDano);
      if (calma) {
        previo[`system.recursos.${calma.key}.valor`] = calma.valor;
        const v = Math.max(0, calma.valor - calma.perderAlDano);
        await this.update({ [`system.recursos.${calma.key}.valor`]: v });
        notas.push(tr("vieja-escuela.UI.PierdePerderaldanoAbbr", { perderAlDano: calma.perderAlDano, abbr: calma.abbr }));
        if (v === 0 && calma.panicoACero) notas.push(tr("vieja-escuela.UI.CalmaA0TiradaDePanico"));
      }
    }
    if (!silencioso) await this._notaDano(dano, notas, nuevo, S.pv.max, "PV", previo);
    if (notas.some(n => n.startsWith("¡Calma a 0"))) {
      const { tirarTablaAmb } = await import("../dice/cordura.mjs");
      await tirarTablaAmb(amb, tr("vieja-escuela.UI.Panico"), { actor: this });
    }
    return { final: dano, notas };
  }

  async curar(cantidad, { motivo = "", silencioso = false } = {}) {
    const S = this.system;
    cantidad = Math.max(0, Math.floor(Number(cantidad) || 0));
    if (this.type === "vehiculo") return this.update({ "system.aguante.valor": Math.min(S.aguante.max, S.aguante.valor + cantidad) });
    const antes = S.pv.valor;
    const nuevo = Math.min(S.pv.max, antes + cantidad);
    const ganado = Math.max(0, nuevo - antes);
    const upd = { "system.pv.valor": nuevo };
    if (nuevo > 0 && this.type === "personaje") { upd["system.estado.agonia"] = null; upd["system.estado.estabilizado"] = false; }
    await this.update(upd);
    if (nuevo > 0) {
      for (const s of ["incapacitado", "inconsciente", "muerto", "estabilizado"]) if (this.statuses.has(s)) await this.toggleStatusEffect(s, { active: false }).catch(() => null);
      if (antes <= 0) await this._marcarDerrota(false);
    }
    if (silencioso) return;
    const texto = ganado ? `recupera <strong>${ganado}</strong> PV` : tr("vieja-escuela.UI.NoRecuperaPvYaEstabaAl");
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor: this }),
      content: `<div class="ve-tarjeta ve-tema-${this.amb.tema} ve-mini"><p><strong>${escapar(this.name)}</strong> ${texto}${motivo ? ` (${escapar(motivo)})` : ""}: ${nuevo}/${S.pv.max}.</p></div>`
    });
  }

  /** Marca o desmarca como derrotado al combatiente de este actor en el combate activo. */
  async _marcarDerrota(derrotado) {
    const combate = game.combat;
    if (!combate) return;
    const tokenId = this.token?.id ?? null;
    const cs = combate.combatants.filter(c => tokenId ? c.tokenId === tokenId : c.actorId === this.id);
    for (const c of cs) if (c.defeated !== derrotado && c.isOwner) await c.update({ defeated: derrotado }).catch(() => null);
  }

  async _notaDano(dano, notas, nuevo, max, etiqueta, previo = null) {
    const amb = this.amb;
    const content = await renderTemplate(`${RUTA}/templates/chat/dano-aplicado.hbs`, {
      tema: amb.tema, nombre: this.name, img: this.img, dano, nuevo, max, etiqueta, notas, caido: nuevo <= 0,
      deshacer: previo ? { uuid: this.uuid, previo } : null
    });
    const susurro = this.type === "pnj" && !this.hasPlayerOwner ? ChatMessage.getWhisperRecipients("GM") : [];
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: this }), content, whisper: susurro });
  }

  /** Devuelve el actor al estado anterior a un daño (botón «Deshacer» de la tarjeta). */
  async deshacerDano(previo = {}) {
    const upd = Object.fromEntries(Object.entries(previo).filter(([k]) => k.startsWith("system.")));
    if (previo.salvavidas) {
      const sv = this.items.get(previo.salvavidas.id);
      if (sv) await sv.update({ "system.usos.valor": previo.salvavidas.usos });
    }
    await this.update(upd);
    const pv = upd["system.pv.valor"] ?? upd["system.aguante.valor"];
    if (pv > 0) {
      for (const s of ["incapacitado", "inconsciente"]) if (this.statuses.has(s)) await this.toggleStatusEffect(s, { active: false }).catch(() => null);
      await this._marcarDerrota(false);
    }
  }

  async aplicarVendas() {
    const amb = this.amb;
    if (this.system.estado?.vendasUsadas) return ui.notifications.warn(tr("vieja-escuela.UI.YaSeAplicaronVendasEnEste"));
    const R = amb.reglas ?? {};
    // Mitos pide INT contra 13; Verano y ¡Arrr!, una prueba contra su dificultad (SAB) antes de curar
    const prueba = R.primerosAuxilios ?? (R.vendasDificultad ? { dificultad: R.vendasDificultad, atributo: "sab" } : null);
    const f = prueba?.cura ?? R.vendas ?? "1d4";
    if (prueba) {
      const atr = prueba.atributo ?? "sab", mod = this.system.mods?.[atr] ?? 0;
      const { total: t } = await tirarSimple({ actor: this, formula: "1d20 + @mod", datos: { mod }, titulo: tr("vieja-escuela.UI.PrimerosAuxilios"),
        subtitulo: `${ABREV_ATRIBUTO[atr] ?? atr.toUpperCase()} contra ${prueba.dificultad}` });
      await this.update({ "system.estado.vendasUsadas": !!game.combat?.started });
      if (t < prueba.dificultad) return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: this }), content: `<p>${tr("vieja-escuela.UI.LosPrimerosAuxiliosNoSurtenEfecto", { t, dificultad: prueba.dificultad })}</p>` });
    }
    const { total } = await tirarSimple({ actor: this, formula: f, titulo: prueba ? tr("vieja-escuela.UI.PrimerosAuxilios") : tr("vieja-escuela.UI.Vendas"), subtitulo: tr("vieja-escuela.UI.RecuperaFPv", { f }) });
    if (!prueba) await this.update({ "system.estado.vendasUsadas": !!game.combat?.started });
    await this.curar(total, { motivo: "vendas" });
  }

  /* ---------------- Descanso ---------------- */

  /** @param {"dia"|"corto"} tipo */
  async descansar(tipo = "dia") {
    if (this.type !== "personaje") return;
    const S = this.system;
    const amb = this.amb;
    const upd = {};
    const notas = [];
    if (tipo === "dia") {
      if (amb.reglas?.descansoHoras) notas.push(tr("vieja-escuela.UI.TrasDescansohorasHorasDeDescanso", { descansoHoras: amb.reglas.descansoHoras }));
      const formula = this.items.find(i => i.type === "talento" && i.system.descansoPV)?.system.descansoPV ?? amb.reglas?.descansoPV ?? "@nivel";
      const cura = /d\d/.test(formula) ? (await new Roll(formula, S.datosFormula).evaluate()).total : Math.max(0, Math.floor(evaluar(formula, S.datosFormula, S.nivel)));
      const androide = Object.values(S.ejes ?? {}).some(e => e.system.androide) && !this.items.some(i => normalizar(i.name).includes("nano-reparadores"));
      if (!androide) {
        upd["system.pv.valor"] = Math.min(S.pv.max, S.pv.valor + cura);
        notas.push(tr("vieja-escuela.UI.RecuperaCuraPv", { cura }));
      } else notas.push(tr("vieja-escuela.UI.AndroideLosPvDebenRepararse"));
      const temp = S.atributos.sab.temp;
      if (temp > 0) {
        const tasa = this.items.some(i => normalizar(i.name) === "meditacion") ? 6 : 1;
        upd["system.atributos.sab.temp"] = Math.max(0, temp - tasa);
        notas.push(tr("vieja-escuela.UI.RecuperaTasaSabTemporal", { tasa: Math.min(temp, tasa) }));
      }
      upd["system.estado.agonia"] = null;
    }
    for (const r of S.recursosCalc ?? []) {
      const reinicia = (tipo === "dia" && ["dia", "descanso"].includes(r.reinicio)) || (tipo === "corto" && r.reinicio === "descanso") || (r.key === "powerups" && tipo !== "");
      if (r.recuperaDia && tipo === "dia") {
        const n = typeof r.recuperaDia === "number" ? r.recuperaDia : evaluar(r.recuperaDia, S.datosFormula, 1);
        upd[`system.recursos.${r.key}.valor`] = Math.min(r.max ?? Infinity, (r.valor ?? 0) + n);
        notas.push(`${r.abbr} +${n}.`);
      } else if (reinicia && r.max !== null) {
        upd[`system.recursos.${r.key}.valor`] = r.max;
        notas.push(tr("vieja-escuela.UI.AbbrAlMaximo", { abbr: r.abbr }));
      }
    }
    await this.update(upd);
    for (const it of this.items) {
      if (it.type === "talento" && it.system.usos.max > 0 && ((tipo === "dia" && ["dia", "descanso"].includes(it.system.usos.reinicio)) || (tipo === "corto" && it.system.usos.reinicio === "descanso"))) {
        await it.update({ "system.usos.valor": it.system.usos.max });
      }
    }
    // La mano del muerto / Afortunado: nuevos valores tras cada noche
    if (tipo === "dia" && this.items.some(i => i.type === "talento" && i.system.manoDelMuerto && normalizar(i.name).includes("mano"))) {
      const r = await new Roll("2d20").evaluate();
      const valores = r.dice[0].results.map(x => x.result);
      await this.update({ "system.estado.manoDelMuerto": valores });
      notas.push(tr("vieja-escuela.UI.LaManoDelMuertoP", { p: valores.join(" y ") }));
    }
    const content = `<div class="ve-tarjeta ve-tema-${amb.tema}"><header class="ve-tarjeta-cabecera"><h3>${tipo === "dia" ? tr("vieja-escuela.UI.DescansoDeUnDia") : tr("vieja-escuela.UI.DescansoBreve")}</h3></header><ul class="ve-notas">${notas.map(n => `<li>${escapar(n)}</li>`).join("") || `<li>${tr("vieja-escuela.UI.SinCambios")}</li>`}</ul></div>`;
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: this }), content });
  }

  /* ---------------- Recursos ---------------- */

  async gastarRecurso(clave, cantidad = 1) {
    const r = (this.system.recursosCalc ?? []).find(x => x.key === clave);
    if (!r) return false;
    if ((r.valor ?? 0) < cantidad) {
      ui.notifications.warn(tr("vieja-escuela.UI.NoTeQuedanSuficientesLabel", { label: r.label }));
      return false;
    }
    await this.update({ [`system.recursos.${clave}.valor`]: r.valor - cantidad });
    return true;
  }

  async transferirEsencia() {
    const S = this.system;
    const pod = (S.recursosCalc ?? []).find(r => r.key === "pod");
    if (!pod) return ui.notifications.warn(tr("vieja-escuela.UI.EstePersonajeNoUsaPoder"));
    if (S.pv.valor <= 3) return ui.notifications.warn(tr("vieja-escuela.UI.NoTienesPvSuficientes"));
    await this.update({ "system.pv.valor": S.pv.valor - 3, "system.recursos.pod.valor": Math.min((pod.max ?? 99), pod.valor + 1) });
    await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: this }), content: `<div class="ve-tarjeta ve-tema-${this.amb.tema} ve-mini"><p>${tr("vieja-escuela.UI.TransfiereEsencia3Pv1Pod")}</p></div>` });
  }

  /* ---------------- Cordura ---------------- */

  async pruebaCordura({ dificultad = null, perdida = null, origen = "", event = null } = {}) {
    const { pruebaCordura } = await import("../dice/cordura.mjs");
    return pruebaCordura(this, { dificultad, perdida, origen, event });
  }

  /* ---------------- Progresión ---------------- */

  async subirNivel({ forzar = false } = {}) {
    const { subirNivel } = await import("../apps/progresion.mjs");
    return subirNivel(this, { forzar });
  }
}
