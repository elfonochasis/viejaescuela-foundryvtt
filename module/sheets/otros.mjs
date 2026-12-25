import { RUTA, ATRIBUTOS, ABREV_ATRIBUTO, firmar, evaluar, escapar, arreglarArrays } from "../helpers.mjs";
import { HojaActorVE, prepararObjetos, efectosDe } from "./actor-base.mjs";
import { lanzarMoneda } from "../dice/motor.mjs";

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
    cuerpo: { template: `${RUTA}/templates/actor/pnj.hbs`, scrollable: [".ve-contenido"] }
  };
  _processFormData(event, form, formData) {
    const data = super._processFormData(event, form, formData);
    return arreglarArrays(data, this.document, ["system.ataques"]);
  }
  _pestanas() {
    return [{ id: "perfil", label: "Perfil", icono: "espadas" }, { id: "objetos", label: "Objetos", icono: "mochila" }, { id: "notas", label: "Notas", icono: "pluma" }, { id: "efectos", label: "Efectos", icono: "efecto" }];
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
    await this.document.update({ "system.ataques": [...this.document.system.ataques, { nombre: "Ataque", dano: "1d6", bono: null, notas: "" }] });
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
    ui.notifications.info(`Rasgos de nivel ${n} generados con la guía de ${amb.corto}.`);
  }
  /** Publica una tarjeta para que cada jugador tire su prueba de cordura/estrés contra esta criatura. */
  static async #provocarCordura() {
    const S = this.document.system;
    const amb = this.amb;
    const dif = S.cordura?.dificultad ?? amb.dificultad?.base ?? 11;
    const perdida = S.cordura?.perdida || "";
    const content = await renderTemplate(`${RUTA}/templates/chat/llamada.hbs`, {
      tema: amb.tema, titulo: amb.cordura?.modo === "calma" ? "Situación estresante" : "¡Horror!", img: this.document.img,
      texto: `Quien presencie a <strong>${escapar(this.document.name)}</strong> debe superar una prueba ${amb.cordura?.modo === "calma" ? "de Instintos de SAB" : "de salud mental"} (${dif}+${perdida ? `, pierde ${escapar(perdida)}` : ""}).`,
      boton: { accion: "cordura", etiqueta: "Tirar mi prueba", datos: { dificultad: dif, perdida, origen: this.document.name } }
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
    cuerpo: { template: `${RUTA}/templates/actor/vehiculo.hbs`, scrollable: [".ve-contenido"] }
  };
  _pestanas() {
    const t = [{ id: "datos", label: "Datos", icono: "barco" }];
    if (this.amb.subsistemas?.naval) t.push({ id: "batalla", label: "Batalla naval", icono: "espadas" });
    t.push({ id: "notas", label: "Notas", icono: "pluma" });
    return t;
  }
  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    ctx.notasEnriquecidas = await this._enriquecer(this.document.system.notas);
    ctx.tamanos = ["Pequeño", "Mediano", "Grande"];
    ctx.posiciones = ["Capitán (Comunicación)", "Timonel (Manipulación)", "Velas (Manipulación)", "Cañones (Alerta)", "Cubierta (variable)", "Los aventureros eligen"];
    const B = this.document.system.batalla;
    ctx.pipsExitos = Array.from({ length: B.objetivoExitos }, (_, i) => i < B.exitos);
    ctx.pipsFallos = Array.from({ length: B.objetivoFallos }, (_, i) => i < B.fallos);
    return ctx;
  }
  static async #canones() {
    const S = this.document.system;
    const { tirarSimple } = await import("../dice/motor.mjs");
    return tirarSimple({ actor: this.document, formula: S.potencia || "1d6", titulo: "¡Fuego a discreción!", subtitulo: `${this.document.name} · potencia de fuego`,
      botones: [{ accion: "aplicarDanoTotal", etiqueta: "Aplicar al barco objetivo", datos: {}, icono: "fuego" }] });
  }
  static async #maniobra(event) {
    const { tirarPrueba } = await import("../dice/motor.mjs");
    const S = this.document.system;
    const piloto = canvas.tokens?.controlled?.find(t => t.actor?.type === "personaje")?.actor ?? game.user.character;
    const partes = [{ etiqueta: "Maniobrabilidad", valor: S.maniobrabilidad, siempre: true }];
    if (piloto) partes.unshift({ etiqueta: `${piloto.name}: Manipulación`, valor: piloto.system.habilidades?.manipulacion ?? piloto.system.mods?.des ?? 0, siempre: true });
    if (S.penalizacionTripulacion === -2) partes.push({ etiqueta: "Falta tripulación", valor: -2 });
    return tirarPrueba({ actor: piloto ?? this.document, tipo: "conducir", titulo: "Maniobra", subtitulo: this.document.name, partes, ambitos: ["conducir"], event,
      ventajasExtra: S.penalizacionTripulacion === "desventaja" ? [{ valor: -1, etiqueta: "Menos de la mitad de la tripulación" }] : [] });
  }
  /** Prepara una batalla naval narrativa según la diferencia de tamaño. */
  static async #batalla() {
    const S = this.document.system;
    const orden = ["Pequeño", "Mediano", "Grande"];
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
      await ChatMessage.create({ content: `<div class="ve-tarjeta ve-tema-${this.amb.tema}"><header class="ve-tarjeta-cabecera"><h3>${gana ? "¡Objetivo cumplido!" : "El enemigo se impone"}</h3><p class="ve-sub">${escapar(this.document.name)}</p></header><p>${gana ? escapar(B.objetivo || "Los aventureros logran su objetivo.") : "El enemigo consigue su objetivo."}</p></div>` });
    }
  }
  static async #escena() {
    const r = await new Roll("1d6").evaluate();
    const pos = ["Capitán", "Timonel", "Velas", "Cañones", "Cubierta", "Los aventureros eligen"][r.total - 1];
    return r.toMessage({ speaker: ChatMessage.getSpeaker({ actor: this.document }), flavor: `Escena de batalla: <strong>${pos}</strong>` });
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
    cuerpo: { template: `${RUTA}/templates/actor/grupo.hbs`, scrollable: [".ve-contenido"] }
  };
  _pestanas() {
    return [{ id: "miembros", label: "Miembros", icono: "grupo" }, { id: "base", label: this.amb?.subsistemas?.grupo?.baseNombre || "Base", icono: "escudo" }, { id: "notas", label: "Notas", icono: "pluma" }];
  }
  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const S = this.document.system;
    ctx.miembros = (await Promise.all(S.miembros.map(u => fromUuid(u)))).filter(Boolean).map(a => ({
      uuid: a.uuid, name: a.name, img: a.img, pv: a.system.pv, nivel: a.system.nivel, apodo: a.system.bio?.apodo, clase: a.system.principal?.name ?? "",
      pct: a.system.pv?.max ? Math.max(0, Math.min(100, Math.round(100 * a.system.pv.valor / a.system.pv.max))) : 0, caido: (a.system.pv?.valor ?? 1) <= 0
    }));
    ctx.pvGrupo = ctx.miembros.reduce((t, m) => ({ valor: t.valor + Math.max(0, m.pv?.valor ?? 0), max: t.max + (m.pv?.max ?? 0) }), { valor: 0, max: 0 });
    ctx.pips = Array.from({ length: Math.max(S.reserva.max, S.reserva.valor) }, (_, i) => i < S.reserva.valor);
    ctx.notasEnriquecidas = await this._enriquecer(S.notas);
    ctx.sub = ctx.amb.subsistemas?.grupo ?? {};
    return ctx;
  }
  async _onDropActor(event, actor) {
    if (actor.type !== "personaje") return ui.notifications.warn("Solo se pueden añadir personajes.");
    const l = new Set(this.document.system.miembros);
    l.add(actor.uuid);
    await this.document.update({ "system.miembros": [...l], "system.reserva.max": Math.max(this.document.system.reserva.max, l.size) });
  }
  static async #abrir(event, target) { (await fromUuid(target.dataset.uuid))?.sheet.render(true); }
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
    if (hechos.length) ui.notifications.info(`${tipo === "corto" ? "Descanso breve" : "Descanso"}: ${hechos.join(", ")}.`);
    if (sinPermiso.length) ui.notifications.warn(`No controlas a ${sinPermiso.join(", ")}.`);
  }

  /** Reunión en la base: cada miembro recupera 1 PV por hora (Nuestro Último Verano). */
  static async #base() {
    const { DialogV2 } = foundry.applications.api;
    const horas = await DialogV2.prompt({ window: { title: "Reunión en la base" }, content: `<p>¿Cuántas horas pasáis juntos en la base secreta?</p><input type="number" name="h" value="1" min="1">`,
      ok: { callback: (e, b) => Number(b.form.elements.h.value) || 1 } }).catch(() => null);
    if (!horas) return;
    const sinPermiso = [];
    for (const u of this.document.system.miembros) {
      const a = await fromUuid(u);
      if (!a?.system?.pv || a.system.pv.valor >= a.system.pv.max) continue;
      if (!a.isOwner) { sinPermiso.push(a.name); continue; }
      await a.curar(Math.min(horas, a.system.pv.max - a.system.pv.valor), { motivo: "la base secreta" });
    }
    if (sinPermiso.length) ui.notifications.warn(`No controlas a ${sinPermiso.join(", ")}: que lo haga el DJ o su jugador.`);
  }
}
