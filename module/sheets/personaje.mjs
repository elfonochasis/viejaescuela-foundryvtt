import { RUTA, ATRIBUTOS, NOMBRES_ATRIBUTO, ABREV_ATRIBUTO, firmar, aRomano, icono, arreglarArrays } from "../helpers.mjs";
import { HojaActorVE, prepararObjetos, efectosDe } from "./actor-base.mjs";
import { filaProgresion } from "../data/actor.mjs";
import { alSoltarEje, prepararEje, tirarAtributos } from "../apps/progresion.mjs";
import { pruebaMoral } from "../dice/cordura.mjs";
import { grupoDe } from "../dice/motor.mjs";
import { compendio } from "../config/registry.mjs";
import { t as tr } from "../i18n.mjs";

export class HojaPersonaje extends HojaActorVE {
  static DEFAULT_OPTIONS = {
    classes: ["ve-personaje"],
    position: { width: 880, height: 780 },
    actions: {
      tirarAtributo: HojaPersonaje.#tirarAtributo,
      tirarHabilidad: HojaPersonaje.#tirarHabilidad,
      tirarInstintos: HojaPersonaje.#tirarInstintos,
      tirarIniciativa: HojaPersonaje.#tirarIniciativa,
      cordura: HojaPersonaje.#cordura,
      moral: HojaPersonaje.#moral,
      atacar: HojaPersonaje.#atacar,
      ataqueDesarmado: HojaPersonaje.#ataqueDesarmado,
      recurso: HojaPersonaje.#recurso,
      descansar: HojaPersonaje.#descansar,
      vendas: HojaPersonaje.#vendas,
      subirNivel: HojaPersonaje.#subirNivel,
      tirarAtributos: HojaPersonaje.#tirarAtributos,
      trasfondoMas: HojaPersonaje.#trasfondoMas,
      trasfondoMenos: HojaPersonaje.#trasfondoMenos,
      duelo: HojaPersonaje.#duelo,
      conducir: HojaPersonaje.#conducir,
      dinero: HojaPersonaje.#dinero,
      estabilizar: HojaPersonaje.#estabilizar
    }
  };

  static PARTS = {
    cabecera: { template: `${RUTA}/templates/actor/cabecera.hbs` },
    nav: { template: `${RUTA}/templates/actor/nav.hbs` },
    cuerpo: { template: `${RUTA}/templates/actor/personaje.hbs`, scrollable: [""] }
  };

  _pestanas() {
    const amb = this.amb;
    const a = this.document;
    const t = [{ id: "ficha", label: amb.terminos?.pj ? tr("vieja-escuela.UI.Ficha") : tr("vieja-escuela.UI.Ficha"), icono: "dado" }];
    const conPoderes = a.items.some(i => i.type === "poder") || compendio(amb, "poderes");
    t.push({ id: "talentos", label: conPoderes ? tr("vieja-escuela.UI.TalentosYPoderes") : tr("vieja-escuela.UI.Talentos"), icono: "chispa" });
    t.push({ id: "equipo", label: tr("vieja-escuela.UI.Equipo"), icono: "mochila" });
    if (amb.subsistemas?.implantes || a.items.some(i => i.type === "implante")) t.push({ id: "implantes", label: tr("vieja-escuela.UI.Implantes"), icono: "chip" });
    t.push({ id: "secuelas", label: amb.id === "mitos" ? tr("vieja-escuela.UI.Marcas") : amb.id === "arrr" ? tr("vieja-escuela.UI.Cicatrices") : tr("vieja-escuela.UI.Secuelas"), icono: "cicatriz" });
    t.push({ id: "progresion", label: tr("vieja-escuela.UI.Progresion"), icono: "nivel" });
    t.push({ id: "bio", label: tr("vieja-escuela.UI.Historia"), icono: "pluma" });
    t.push({ id: "efectos", label: tr("vieja-escuela.UI.Efectos"), icono: "efecto" });
    return t;
  }

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const a = this.document;
    const S = a.system;
    const amb = ctx.amb;
    const R = amb.reglas ?? {};
    ctx.atributos = ATRIBUTOS.map(k => ({ key: k, label: NOMBRES_ATRIBUTO[k], abbr: ABREV_ATRIBUTO[k], ...S.atributos[k], mod: firmar(S.mods[k]), danado: S.atributos[k].temp > 0 }));
    ctx.habilidades = (amb.habilidades?.lista ?? []).map(h => ({ ...h, valor: S.habilidades?.[h.key] ?? 0 }));
    ctx.usaHabilidades = !!amb.habilidades;
    ctx.puntosHabilidad = amb.habilidades ? { gastados: ctx.habilidades.reduce((s, h) => s + h.valor, 0), max: amb.habilidades.max } : null;
    ctx.combate = {
      def: S.def, atq: firmar(S.atq), atqCac: firmar(S.atqCac), atqDis: firmar(S.atqDis), ins: S.ins === null ? null : firmar(S.ins), mov: S.mov,
      critico: S.critico < 20 ? `${S.critico}-20` : "20", usaAtq: R.atq !== false, usaIns: R.ins !== false,
      defLabel: R.defensa?.modo === "valor" ? "DES (a superar)" : "Defensa"
    };
    ctx.recursos = (S.recursosCalc ?? []).map(r => ({ ...r, pct: r.max ? Math.round((r.valor / r.max) * 100) : 0, puntos: r.max && r.max <= 12 ? Array.from({ length: Math.min(200, r.max) }, (_, i) => i < r.valor) : null,
      moneda: r.uso === "moneda", contador: r.uso === "contador" || r.max === null }));
    ctx.destacado = ctx.recursos.find(r => r.key === amb.destacado) ?? null;
    ctx.carga = S.carga !== null ? { bultos: S.bultos, max: S.carga, pct: Math.min(100, Math.round((S.bultos / Math.max(1, S.carga)) * 100)), sobre: S.sobrecargado } : null;
    ctx.ejes = amb.ejes.map(e => ({ ...e, item: S.ejes?.[e.key] ?? null }));
    ctx.principal = S.principal;
    ctx.nivelRomano = aRomano(S.nivel);
    ctx.objetos = await prepararObjetos(a, (h) => this._enriquecer(h), this._abiertos);
    ctx.rasgosPorTipo = agrupar(ctx.objetos.rasgos, r => r.system.tipo || "secuela");
    ctx.efectos = efectosDe(a);
    ctx.notasEnriquecidas = await this._enriquecer(S.bio.notas);
    ctx.estadoMental = S.estadoMental;
    ctx.agonia = S.pv.valor <= 0 ? S.estado.agonia : null;
    ctx.manoDelMuerto = S.estado.manoDelMuerto?.length ? S.estado.manoDelMuerto : null;
    ctx.trasfondos = S.trasfondos.map((t, i) => ({ i, t }));
    ctx.trasfondosNombrados = (amb.subsistemas?.trasfondosNombrados ?? []).map(n => ({ n, valor: S.trasfondosNombrados?.[n] ?? "" }));
    ctx.dinero = amb.dinero ?? { modo: "ninguno" };
    ctx.procedencia = amb.procedencia ?? null;
    ctx.sub = amb.subsistemas ?? {};
    ctx.grupo = grupoDe(a);
    ctx.instintosAtributos = ATRIBUTOS.map(k => ({ key: k, abbr: ABREV_ATRIBUTO[k] }));
    // Progresión: tabla de la clase principal (y del resto de ejes)
    const campos = amb.progresion?.campos ?? [];
    ctx.tablas = Object.values(S.ejes ?? {}).map(it => {
      const filas = it.system.progresion ?? [];
      const filaActual = filaProgresion(filas, Math.max(1, S.nivel || 1));
      const usados = campos.filter(c => filas.some(f => f[c.key] !== undefined && f[c.key] !== null && f[c.key] !== ""));
      return { nombre: it.name, eje: it.system.eje, id: it.id, campos: usados, filas: filas.map(f => ({
        nivel: f.nivel, actual: f === filaActual, valores: usados.map(c => c.tipo === "dado" ? f[c.key] : firmar(f[c.key] ?? 0)),
        marcas: [f.talento && "talento", f.trasfondo && "trasfondo", f.atributo && "atributo", f.poder && "poder", f.pvExtra && `+${f.pvExtra} PV`].filter(Boolean).join(" · ")
      })) };
    }).filter(t => t.filas.length && t.campos.length);
    ctx.px = { valor: S.px, umbral: S.pxUmbral, pct: S.pxUmbral ? Math.min(100, Math.round((S.px / S.pxUmbral) * 100)) : 0, puede: S.puedeSubir, sinNiveles: !!R.sinNiveles };
    ctx.notaNiveles = R.notaNiveles ?? R.progresionNota ?? "";
    ctx.sinPV = S.pv.max === 0;
    ctx.mostrarPoderes = a.items.some(i => i.type === "poder") || !!compendio(amb, "poderes");
    return ctx;
  }

  _processFormData(event, form, formData) {
    const data = super._processFormData(event, form, formData);
    return arreglarArrays(data, this.document, ["system.trasfondos"]);
  }

  /** Soltar una clase: confirma la sustitución y prepara el nivel 1. */
  async _onDropItem(event, item) {
    if (!this.isEditable) return null;
    if (item.type === "clase" && item.parent !== this.document) {
      const ok = await alSoltarEje(this.document, item);
      if (!ok) return null;
      const res = await super._onDropItem(event, item);
      const creado = (Array.isArray(res) ? res[0] : res) ?? this.document.items.find(i => i.type === "clase" && i.name === item.name);
      if (creado) await prepararEje(this.document, creado);
      return res;
    }
    if (item.type === "implante" && item.parent !== this.document) {
      const max = (this.amb.reglas?.implantesMax ?? 4) + this.document.items.filter(i => i.type === "talento").reduce((s, t) => s + (t.system.implanteGratis || 0), 0);
      if (this.document.system.implantesCuenta >= max) { ui.notifications.warn(tr("vieja-escuela.UI.UnCuerpoHumanoNoSoportaMas", { max })); return null; }
      const res = await super._onDropItem(event, item);
      if (item.system.alma > 0) {
        const taras = this.amb.subsistemas?.taras ?? [];
        ui.notifications.info(tr("vieja-escuela.UI.ImplanteInstaladoPierdesAlmaEligeUna", { p: taras.join(", ") }));
      }
      return res;
    }
    if (["talento", "poder", "rasgo"].includes(item.type) && item.parent !== this.document
      && this.document.items.some(i => i.type === item.type && i.name === item.name)) {
      ui.notifications.info(`${this.document.name} ya tiene «${item.name}».`);
      return null;
    }
    return super._onDropItem(event, item);
  }

  static async #tirarAtributo(event, target) { return this.document.tirarAtributo(target.dataset.clave, event); }
  static async #tirarHabilidad(event, target) { return this.document.tirarHabilidad(target.dataset.clave, event); }
  static async #tirarInstintos(event, target) { return this.document.tirarInstintos(target.dataset.clave ?? "des", event); }
  static async #tirarIniciativa() { return this.document.tirarIniciativaDirecta(); }
  static async #cordura(event) { return this.document.pruebaCordura({ event }); }
  static async #moral(event) { return pruebaMoral(this.document, { event }); }
  static async #atacar(event, target) { return this._itemDe(target)?.usar(event); }
  static async #ataqueDesarmado(event) {
    const { atacar } = await import("../dice/ataque.mjs");
    const amb = this.amb;
    const fake = { id: null, name: tr("vieja-escuela.UI.Desarmado"), system: { tipo: "cac", dano: amb.reglas?.desarmado ?? "1d3", modos: {}, bonoAtq: 0 } };
    return atacar(this.document, fake, { event });
  }
  static async #recurso(event, target) {
    const clave = target.dataset.clave;
    const r = this.document.system.recursosCalc.find(x => x.key === clave);
    if (!r) return;
    let v = r.valor ?? 0;
    if (target.dataset.valor !== undefined) v = Number(target.dataset.valor) + (Number(target.dataset.valor) + 1 === r.valor ? 0 : 1);
    else v += event.type === "contextmenu" || event.shiftKey ? 1 : -1;
    if (r.max !== null && r.uso !== "contador") v = Math.max(0, Math.min(r.max, v));
    await this.document.update({ [`system.recursos.${clave}.valor`]: v });
  }
  static async #descansar(event, target) { return this.document.descansar(target.dataset.tipo ?? "dia"); }
  static async #vendas() { return this.document.aplicarVendas(); }
  static async #subirNivel() { return this.document.subirNivel(); }
  static async #tirarAtributos() { return tirarAtributos(this.document); }
  static async #trasfondoMas() {
    const t = [...this.document.system.trasfondos, ""];
    await this.document.update({ "system.trasfondos": t });
  }
  static async #trasfondoMenos(event, target) {
    const t = [...this.document.system.trasfondos];
    t.splice(Number(target.dataset.indice), 1);
    await this.document.update({ "system.trasfondos": t });
  }
  static async #duelo() {
    const { iniciarDuelo } = await import("../apps/duelo.mjs");
    return iniciarDuelo(this.document);
  }
  static async #conducir(event) {
    const { tirarPrueba } = await import("../dice/motor.mjs");
    const veh = this.document.items.find(i => i.type === "equipo" && i.system.vehiculo);
    const partes = [{ etiqueta: "DES", valor: this.document.system.mods.des, siempre: true }];
    if (veh?.system.maniobrabilidad) partes.push({ etiqueta: veh.name, valor: veh.system.maniobrabilidad });
    return tirarPrueba({ actor: this.document, tipo: "conducir", titulo: tr("vieja-escuela.UI.Conduccion"), subtitulo: veh?.name ?? tr("vieja-escuela.UI.ManiobraArriesgada"), partes, ambitos: ["conducir", "atributo:des"], event });
  }
  static async #dinero() {
    const amb = this.amb;
    const D = amb.dinero ?? {};
    if (D.modo === "nivel") {
      const r = await new Roll(D.dado ?? "1d6").evaluate();
      const fila = (D.tabla ?? []).find(([n]) => r.total <= n) ?? D.tabla?.at(-1);
      await this.document.update({ "system.dinero.nivel": fila?.[1] ?? "" });
      return r.toMessage({ speaker: ChatMessage.getSpeaker({ actor: this.document }), flavor: tr("vieja-escuela.UI.NivelAdquisitivoP", { p: fila?.[1] ?? "—" }) });
    }
    const principal = this.document.system.principal;
    const formula = principal?.system?.dinero || D.formula;
    if (!formula) return ui.notifications.info(tr("vieja-escuela.UI.EstaClaseNoIndicaDineroInicial"));
    const r = await new Roll(formula).evaluate();
    await this.document.update({ "system.dinero.valor": r.total });
    return r.toMessage({ speaker: ChatMessage.getSpeaker({ actor: this.document }), flavor: tr("vieja-escuela.UI.DineroInicialFormulaP", { formula, p: D.moneda ?? "" }) });
  }
  static async #estabilizar(event) {
    const a = this.document;
    const regla = String(this.amb.reglas?.estabilizar ?? "");
    // «10 + PV por debajo de 0»: cuanto más hondo, más difícil
    const dificultad = /^\s*10\s*\+/.test(regla) ? 10 + Math.max(0, -a.system.pv.valor) : undefined;
    const { tirarPrueba } = await import("../dice/motor.mjs");
    const r = await tirarPrueba({
      actor: a, tipo: "atributo", subtipo: "con", clave: "con", event, titulo: tr("vieja-escuela.UI.Estabilizarse"), subtitulo: regla || tr("vieja-escuela.UI.PruebaDeConstitucion"),
      partes: [{ etiqueta: "CON", valor: a.system.mods.con, siempre: true }], ambitos: ["atributo:con", "fisico"], dificultad
    });
    if (r?.exito) {
      await a.update({ "system.estado.estabilizado": true });
      if (CONFIG.statusEffects.some(e => e.id === "estabilizado")) await a.toggleStatusEffect("estabilizado", { active: true }).catch(() => null);
    }
  }
}

function agrupar(lista, fn) {
  const out = {};
  for (const x of lista) (out[fn(x)] ??= []).push(x);
  return Object.entries(out).map(([tipo, items]) => ({ tipo, items }));
}
