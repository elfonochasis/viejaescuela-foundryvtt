import { RUTA, ATRIBUTOS, ABREV_ATRIBUTO, firmar, evaluar, escapar, arreglarArrays } from "../helpers.mjs";
import { HojaActorVE, prepararObjetos, efectosDe } from "./actor-base.mjs";
import { lanzarMoneda } from "../dice/motor.mjs";
import { t as tr } from "../i18n.mjs";

const renderTemplate = foundry.applications.handlebars.renderTemplate;

/* ============================================================ */
/*  PNJ / monstruo                                              */
/* ============================================================ */
export class HojaPnj extends HojaActorVE {
  static DEFAULT_OPTIONS = {
    classes: ["ve-pnj"],
    position: { width: 640, height: 640 },
    actions: {
      atacarPnj: HojaPnj.#atacar, addAtaque: HojaPnj.#addAtaque, delAtaque: HojaPnj.#delAtaque, instintosPnj: HojaPnj.#instintos,
      provocarCordura: HojaPnj.#provocarCordura, generar: HojaPnj.#generar, tirarPv: HojaPnj.#tirarPv, atacarItem: HojaPnj.#atacarItem
    }
  };
  static PARTS = {
    cabecera: { template: `${RUTA}/templates/actor/cabecera-pnj.hbs` },
    nav: { template: `${RUTA}/templates/actor/nav.hbs` },
    cuerpo: { template: `${RUTA}/templates/actor/pnj.hbs`, scrollable: [""] }
  };
  _processFormData(event, form, formData) {
    const data = super._processFormData(event, form, formData);
    return arreglarArrays(data, this.document, ["system.ataques"]);
  }
  _pestanas() {
    return [{ id: "perfil", label: tr("vieja-escuela.UI.Perfil"), icono: "espadas" }, { id: "objetos", label: tr("vieja-escuela.UI.Objetos"), icono: "mochila" }, { id: "notas", label: tr("vieja-escuela.UI.Notas"), icono: "pluma" }, { id: "efectos", label: tr("vieja-escuela.UI.Efectos"), icono: "efecto" }];
  }
  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const S = this.document.system;
    const amb = ctx.amb;
    ctx.ataques = S.ataques.map((a, i) => ({ ...a, i, bonoTxt: firmar(a.bono ?? S.atq) }));
    ctx.objetos = await prepararObjetos(this.document, (h) => this._enriquecer(h), this._abiertos);
    ctx.notasEnriquecidas = await this._enriquecer(S.notas);
    ctx.efectos = efectosDe(this.document);
    ctx.defDes = amb.reglas?.objetivoAtaque === "des";
    ctx.sinNivel = !!amb.pnj?.sinNivel;
    ctx.usaIns = amb.reglas?.ins !== false;
    ctx.iniciativaFija = !!amb.pnj?.iniciativaFija;
    ctx.usaCordura = !["ninguno"].includes(amb.cordura?.modo);
    ctx.estresCordura = ["calma", "zombi"].includes(amb.cordura?.modo);
    ctx.debilidades = !!amb.subsistemas?.debilidades;
    ctx.atributosPnj = ATRIBUTOS.map(k => ({ key: k, abbr: ABREV_ATRIBUTO[k], valor: S.atributos?.[k] ?? null }));
    ctx.rangos = amb.pnj?.rangos ?? null;
    return ctx;
  }
  static async #atacar(event, target) {
    const { atacar } = await import("../dice/ataque.mjs");
    return atacar(this.document, null, { indice: Number(target.dataset.indice), event });
  }
  static async #atacarItem(event, target) { return this._itemDe(target)?.usar(event); }
  static async #addAtaque() {
    await this.document.update({ "system.ataques": [...this.document.system.ataques, { nombre: tr("vieja-escuela.UI.Ataque"), dano: "1d6", bono: null, notas: "" }] });
  }
  static async #delAtaque(event, target) {
    const l = [...this.document.system.ataques];
    l.splice(Number(target.dataset.indice), 1);
    await this.document.update({ "system.ataques": l });
  }
  static async #instintos(event, target) { return this.document.tirarInstintos(target.dataset.clave ?? "des", event); }
  static async #tirarPv() {
    const S = this.document.system;
    const formula = S.pv.formula || `${Math.max(1, S.nivel)}d8`;
    const r = await new Roll(formula).evaluate();
    await this.document.update({ "system.pv.max": r.total, "system.pv.valor": r.total });
    ui.notifications.info(`${this.document.name}: ${r.total} PV (${formula}).`);
  }
  /** Crea los rasgos del PNJ a partir de su nivel según la guía de la ambientación. */
  static async #generar() {
    const amb = this.amb;
    const g = amb.pnj?.generador ?? {};
    const n = this.document.system.nivel ?? 1;
    const datos = { n, nivel: n };
    const upd = {};
    if (g.atq) upd["system.atq"] = evaluar(g.atq, datos, n);
    if (g.ins) upd["system.ins"] = evaluar(g.ins, datos, n);
    if (g.def) upd["system.def"] = evaluar(g.def, datos, 10);
    if (g.iniciativa) upd["system.iniciativa"] = evaluar(g.iniciativa, datos, 10);
    if (g.pv) {
      const f = String(g.pv).replace(/@nd8/g, `${Math.max(1, n)}d8`).replace(/@n/g, n);
      const pv = /d\d/.test(f) ? (await new Roll(f).evaluate()).total : evaluar(f, datos, 4);
      upd["system.pv.max"] = Math.max(1, pv); upd["system.pv.valor"] = Math.max(1, pv); upd["system.pv.formula"] = /d\d/.test(f) ? f : "";
    }
    await this.document.update(upd);
    ui.notifications.info(tr("vieja-escuela.UI.RasgosDeNivelNGeneradosCon", { n, corto: amb.corto }));
  }
  /** Publica una tarjeta para que cada jugador tire su prueba de cordura/estrés contra esta criatura. */
  static async #provocarCordura() {
    const S = this.document.system;
    const amb = this.amb;
    const dif = S.cordura?.dificultad ?? amb.dificultad?.base ?? 11;
    const perdida = S.cordura?.perdida || "";
    const content = await renderTemplate(`${RUTA}/templates/chat/llamada.hbs`, {
      tema: amb.tema, titulo: amb.cordura?.modo === "calma" ? tr("vieja-escuela.UI.SituacionEstresante") : tr("vieja-escuela.UI.Horror2"), img: this.document.img,
      texto: `${tr("vieja-escuela.UI.QuienPresencieA")} <strong>${escapar(this.document.name)}</strong> ${tr("vieja-escuela.UI.DebeSuperarUnaPruebaPDif", { p: amb.cordura?.modo === "calma" ? tr("vieja-escuela.UI.DeInstintosDeSab") : tr("vieja-escuela.UI.DeSaludMental"), dif, p2: perdida ? `, pierde ${escapar(perdida)}` : "" })}`,
      boton: { accion: "cordura", etiqueta: tr("vieja-escuela.UI.TirarMiPrueba"), datos: { dificultad: dif, perdida, origen: this.document.name } }
    });
    return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: this.document }), content });
  }
}

/* ============================================================ */
/*  Vehículo / barco / nave                                     */
/* ============================================================ */
export class HojaVehiculo extends HojaActorVE {
  static DEFAULT_OPTIONS = {
    classes: ["ve-vehiculo"],
    position: { width: 620, height: 620 },
    actions: { canones: HojaVehiculo.#canones, maniobra: HojaVehiculo.#maniobra, batalla: HojaVehiculo.#batalla, contador: HojaVehiculo.#contador, escena: HojaVehiculo.#escena }
  };
  static PARTS = {
    cabecera: { template: `${RUTA}/templates/actor/cabecera-vehiculo.hbs` },
    nav: { template: `${RUTA}/templates/actor/nav.hbs` },
    cuerpo: { template: `${RUTA}/templates/actor/vehiculo.hbs`, scrollable: [""] }
  };
  _pestanas() {
    const t = [{ id: "datos", label: tr("vieja-escuela.UI.Datos"), icono: "barco" }];
    if (this.amb.subsistemas?.naval) t.push({ id: "batalla", label: tr("vieja-escuela.UI.BatallaNaval"), icono: "espadas" });
    t.push({ id: "notas", label: tr("vieja-escuela.UI.Notas"), icono: "pluma" });
    return t;
  }
  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    ctx.notasEnriquecidas = await this._enriquecer(this.document.system.notas);
    ctx.tamanos = [tr("vieja-escuela.UI.Pequeno"), tr("vieja-escuela.UI.Mediano"), tr("vieja-escuela.UI.Grande")];
    ctx.posiciones = [tr("vieja-escuela.UI.CapitanComunicacion"), tr("vieja-escuela.UI.TimonelManipulacion"), tr("vieja-escuela.UI.VelasManipulacion"), tr("vieja-escuela.UI.CanonesAlerta"), tr("vieja-escuela.UI.CubiertaVariable"), tr("vieja-escuela.UI.LosAventurerosEligen")];
    const B = this.document.system.batalla;
    ctx.pipsExitos = Array.from({ length: Math.min(200, B.objetivoExitos) }, (_, i) => i < B.exitos);
    ctx.pipsFallos = Array.from({ length: Math.min(200, B.objetivoFallos) }, (_, i) => i < B.fallos);
    return ctx;
  }
  static async #canones() {
    const S = this.document.system;
    const { tirarSimple } = await import("../dice/motor.mjs");
    return tirarSimple({ actor: this.document, formula: S.potencia || "1d6", titulo: tr("vieja-escuela.UI.FuegoADiscrecion"), subtitulo: tr("vieja-escuela.UI.NamePotenciaDeFuego", { name: this.document.name }),
      botones: [{ accion: "aplicarDanoTotal", etiqueta: tr("vieja-escuela.UI.AplicarAlBarcoObjetivo"), datos: {}, icono: "fuego" }] });
  }
  static async #maniobra(event) {
    const { tirarPrueba } = await import("../dice/motor.mjs");
    const S = this.document.system;
    const piloto = canvas.tokens?.controlled?.find(t => t.actor?.type === "personaje")?.actor ?? game.user.character;
    const partes = [{ etiqueta: tr("vieja-escuela.UI.Maniobrabilidad"), valor: S.maniobrabilidad, siempre: true }];
    if (piloto) partes.unshift({ etiqueta: tr("vieja-escuela.UI.NameManipulacion", { name: piloto.name }), valor: piloto.system.habilidades?.manipulacion ?? piloto.system.mods?.des ?? 0, siempre: true });
    if (S.penalizacionTripulacion === -2) partes.push({ etiqueta: tr("vieja-escuela.UI.FaltaTripulacion"), valor: -2 });
    return tirarPrueba({ actor: piloto ?? this.document, tipo: "conducir", titulo: tr("vieja-escuela.UI.Maniobra"), subtitulo: this.document.name, partes, ambitos: ["conducir"], event,
      ventajasExtra: S.penalizacionTripulacion === "desventaja" ? [{ valor: -1, etiqueta: tr("vieja-escuela.UI.MenosDeLaMitadDeLa2") }] : [] });
  }
  /** Prepara una batalla naval narrativa según la diferencia de tamaño. */
  static async #batalla() {
    const S = this.document.system;
    const orden = [tr("vieja-escuela.UI.Pequeno"), tr("vieja-escuela.UI.Mediano"), tr("vieja-escuela.UI.Grande")];
    const pos = (t) => { const i = orden.indexOf(t); return i < 0 ? 1 : i; };  // tamaño sin indicar = mediano
    const dif = pos(S.tamano) - pos(S.batalla.enemigoTamano);
    const exitos = { 2: 2, 1: 3, 0: 4, [-1]: 5, [-2]: 6 }[Math.max(-2, Math.min(2, dif))];
    await this.document.update({ "system.batalla.activa": true, "system.batalla.exitos": 0, "system.batalla.fallos": 0, "system.batalla.objetivoExitos": exitos, "system.batalla.objetivoFallos": 3 });
  }
  static async #contador(event, target) {
    const campo = target.dataset.campo;
    const S = this.document.system.batalla;
    const delta = event.type === "contextmenu" || event.shiftKey ? -1 : 1;
    const v = Math.max(0, (S[campo] ?? 0) + delta);
    await this.document.update({ [`system.batalla.${campo}`]: v });
    const B = { ...S, [campo]: v };
    if (B.exitos >= B.objetivoExitos || B.fallos >= B.objetivoFallos) {
      const gana = B.exitos >= B.objetivoExitos;
      await ChatMessage.create({ content: `<div class="ve-tarjeta ve-tema-${this.amb.tema}"><header class="ve-tarjeta-cabecera"><h3>${gana ? tr("vieja-escuela.UI.ObjetivoCumplido") : tr("vieja-escuela.UI.ElEnemigoSeImpone")}</h3><p class="ve-sub">${escapar(this.document.name)}</p></header><p>${gana ? escapar(B.objetivo || tr("vieja-escuela.UI.LosAventurerosLogranSuObjetivo")) : tr("vieja-escuela.UI.ElEnemigoConsigueSuObjetivo")}</p></div>` });
    }
  }
  static async #escena() {
    const r = await new Roll("1d6").evaluate();
    const pos = [tr("vieja-escuela.UI.Capitan"), tr("vieja-escuela.UI.Timonel"), tr("vieja-escuela.UI.Velas"), tr("vieja-escuela.UI.Canones"), tr("vieja-escuela.UI.Cubierta"), tr("vieja-escuela.UI.LosAventurerosEligen")][r.total - 1];
    return r.toMessage({ speaker: ChatMessage.getSpeaker({ actor: this.document }), flavor: `${tr("vieja-escuela.UI.EscenaDeBatalla")} <strong>${pos}</strong>` });
  }
}

/* ============================================================ */
/*  Grupo: pandilla, alianza, tripulación                       */
/* ============================================================ */
export class HojaGrupo extends HojaActorVE {
  static DEFAULT_OPTIONS = {
    classes: ["ve-grupo"],
    position: { width: 640, height: 620 },
    actions: { abrirMiembro: HojaGrupo.#abrir, quitarMiembro: HojaGrupo.#quitar, reserva: HojaGrupo.#reserva, lanzar: HojaGrupo.#lanzar, base: HojaGrupo.#base, descansoGrupo: HojaGrupo.#descanso }
  };
  static PARTS = {
    cabecera: { template: `${RUTA}/templates/actor/cabecera-grupo.hbs` },
    nav: { template: `${RUTA}/templates/actor/nav.hbs` },
    cuerpo: { template: `${RUTA}/templates/actor/grupo.hbs`, scrollable: [""] }
  };
  _pestanas() {
    return [{ id: "miembros", label: tr("vieja-escuela.UI.Miembros"), icono: "grupo" }, { id: "base", label: this.amb?.subsistemas?.grupo?.baseNombre || tr("vieja-escuela.UI.Base"), icono: "escudo" }, { id: "notas", label: tr("vieja-escuela.UI.Notas"), icono: "pluma" }];
  }
  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const S = this.document.system;
    ctx.miembros = (await Promise.all(S.miembros.map(u => fromUuid(u)))).filter(Boolean).map(a => ({
      uuid: a.uuid, name: a.name, img: a.img, pv: a.system.pv, nivel: a.system.nivel, apodo: a.system.bio?.apodo, clase: a.system.principal?.name ?? "",
      pct: a.system.pv?.max ? Math.max(0, Math.min(100, Math.round(100 * a.system.pv.valor / a.system.pv.max))) : 0, caido: (a.system.pv?.valor ?? 1) <= 0
    }));
    ctx.pvGrupo = ctx.miembros.reduce((t, m) => ({ valor: t.valor + Math.max(0, m.pv?.valor ?? 0), max: t.max + (m.pv?.max ?? 0) }), { valor: 0, max: 0 });
    ctx.pips = Array.from({ length: Math.min(200, Math.max(S.reserva.max, S.reserva.valor)) }, (_, i) => i < S.reserva.valor);
    ctx.notasEnriquecidas = await this._enriquecer(S.notas);
    ctx.sub = ctx.amb.subsistemas?.grupo ?? {};
    return ctx;
  }
  async _onDropActor(event, actor) {
    if (actor.type !== "personaje") return ui.notifications.warn(tr("vieja-escuela.UI.SoloSePuedenAnadirPersonajes"));
    const l = new Set(this.document.system.miembros);
    l.add(actor.uuid);
    await this.document.update({ "system.miembros": [...l], "system.reserva.max": Math.max(this.document.system.reserva.max, l.size) });
  }
  static async #abrir(event, target) { (await fromUuid(target.dataset.uuid))?.sheet.render({ force: true }); }
  static async #quitar(event, target) {
    await this.document.update({ "system.miembros": this.document.system.miembros.filter(u => u !== target.dataset.uuid) });
  }
  static async #reserva(event) {
    const R = this.document.system.reserva;
    const delta = event.type === "contextmenu" || event.shiftKey ? -1 : 1;
    await this.document.update({ "system.reserva.valor": Math.max(0, R.valor + delta) });
  }
  static async #lanzar() {
    const actor = canvas.tokens?.controlled?.[0]?.actor ?? game.user.character ?? null;
    return lanzarMoneda({ actor: actor ?? this.document, grupoUuid: this.document.uuid });
  }
  /** Descanso o nueva sesión para todos los miembros que controla el usuario. */
  static async #descanso(event, target) {
    const tipo = target.dataset.tipo;
    const hechos = [], sinPermiso = [];
    for (const u of this.document.system.miembros) {
      const a = await fromUuid(u);
      if (!a || a.type !== "personaje") continue;
      if (!a.isOwner) { sinPermiso.push(a.name); continue; }
      await a.descansar(tipo);
      hechos.push(a.name);
    }
    if (hechos.length) ui.notifications.info(`${tipo === "corto" ? tr("vieja-escuela.UI.DescansoBreve") : "Descanso"}: ${hechos.join(", ")}.`);
    if (sinPermiso.length) ui.notifications.warn(tr("vieja-escuela.UI.NoControlasAP", { p: sinPermiso.join(", ") }));
  }

  /** Reunión en la base: cada miembro recupera 1 PV por hora (Nuestro Último Verano). */
  static async #base() {
    const { DialogV2 } = foundry.applications.api;
    const horas = await DialogV2.prompt({ window: { title: tr("vieja-escuela.UI.ReunionEnLaBase") }, content: `<p>${tr("vieja-escuela.UI.CuantasHorasPasaisJuntosEnLa")}</p><input type="number" name="h" value="1" min="1">`,
      ok: { callback: (e, b) => Number(b.form.elements.h.value) || 1 } }).catch(() => null);
    if (!horas) return;
    const sinPermiso = [];
    for (const u of this.document.system.miembros) {
      const a = await fromUuid(u);
      if (!a?.system?.pv || a.system.pv.valor >= a.system.pv.max) continue;
      if (!a.isOwner) { sinPermiso.push(a.name); continue; }
      await a.curar(Math.min(horas, a.system.pv.max - a.system.pv.valor), { motivo: tr("vieja-escuela.UI.LaBaseSecreta") });
    }
    if (sinPermiso.length) ui.notifications.warn(tr("vieja-escuela.UI.NoControlasAPQueLo", { p: sinPermiso.join(", ") }));
  }
}
