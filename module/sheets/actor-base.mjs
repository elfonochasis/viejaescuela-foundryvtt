import { SYSTEM_ID, RUTA, ATRIBUTOS, NOMBRES_ATRIBUTO, ABREV_ATRIBUTO, firmar, icono, aRomano } from "../helpers.mjs";
import { deActor, lista as listaAmbientaciones, compendio } from "../config/registry.mjs";
import { leerEvento } from "../dice/motor.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2 } = foundry.applications.sheets;
const TextEditor = foundry.applications.ux.TextEditor.implementation;

/** Base común: tema por ambientación, pestañas verticales y acciones sobre objetos. */
export class HojaActorVE extends HandlebarsApplicationMixin(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["vieja-escuela", "ve-hoja"],
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      editarItem: HojaActorVE.#editarItem,
      borrarItem: HojaActorVE.#borrarItem,
      chatItem: HojaActorVE.#chatItem,
      usarItem: HojaActorVE.#usarItem,
      crearItem: HojaActorVE.#crearItem,
      toggleItem: HojaActorVE.#toggleItem,
      usoItem: HojaActorVE.#usoItem,
      efectoToggle: HojaActorVE.#efectoToggle,
      efectoBorrar: HojaActorVE.#efectoBorrar,
      efectoEditar: HojaActorVE.#efectoEditar,
      efectoCrear: HojaActorVE.#efectoCrear,
      abrirCompendio: HojaActorVE.#abrirCompendio,
      cambiarImagen: HojaActorVE.#cambiarImagen
    }
  };

  /** Pestañas visibles: [{id, label, icono}] — las subclases lo sobrescriben. */
  _pestanas() { return []; }

  get amb() { return deActor(this.document); }

  _initializeApplicationOptions(options) {
    const o = super._initializeApplicationOptions(options);
    const amb = deActor(options.document);
    o.classes = [...o.classes, `ve-tema-${amb?.tema ?? "revisada"}`, `ve-amb-${amb?.id ?? "revisada"}`];
    return o;
  }

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const actor = this.document;
    const amb = this.amb;
    const pest = this._pestanas();
    if (!this.tabGroups.primary || !pest.some(p => p.id === this.tabGroups.primary)) this.tabGroups.primary = pest[0]?.id;
    const tabs = Object.fromEntries(pest.map(p => [p.id, { ...p, active: this.tabGroups.primary === p.id, cssClass: this.tabGroups.primary === p.id ? "active" : "", iconoUrl: icono(p.icono) }]));
    Object.assign(ctx, {
      actor, system: actor.system, amb, tema: amb.tema, t: amb.terminos ?? {}, tabs, pestanas: Object.values(tabs),
      editable: this.isEditable, owner: actor.isOwner, gm: game.user.isGM,
      ambientaciones: listaAmbientaciones().map(a => ({ id: a.id, nombre: a.corto || a.nombre, sel: a.id === amb.id })),
      parcialCabecera: `ve-cab-${amb.tema}`
    });
    return ctx;
  }

  async _enriquecer(html) {
    return TextEditor.enrichHTML(html ?? "", { relativeTo: this.document, secrets: this.document.isOwner });
  }

  _itemDe(target) {
    const id = target.closest("[data-item-id]")?.dataset.itemId;
    return id ? this.document.items.get(id) : null;
  }

  _onRender(context, options) {
    super._onRender?.(context, options);
    // Arrastrar objetos de la hoja a la barra de macros
    for (const li of this.element.querySelectorAll("[data-item-id][draggable]")) {
      li.addEventListener("dragstart", (ev) => {
        const item = this.document.items.get(li.dataset.itemId);
        if (item) ev.dataTransfer.setData("text/plain", JSON.stringify(item.toDragData()));
      });
    }
    // Clic derecho sobre un objeto: abrir su hoja
    for (const li of this.element.querySelectorAll("[data-item-id]")) {
      li.addEventListener("contextmenu", (ev) => { ev.preventDefault(); this.document.items.get(li.dataset.itemId)?.sheet.render(true); });
    }
  }

  static async #editarItem(event, target) { this._itemDe(target)?.sheet.render(true); }
  static async #chatItem(event, target) { this._itemDe(target)?.mostrar(); }
  static async #usarItem(event, target) { this._itemDe(target)?.usar(event); }
  static async #borrarItem(event, target) {
    const item = this._itemDe(target);
    if (!item) return;
    if (event.shiftKey) return item.delete();
    return item.deleteDialog?.() ?? item.delete();
  }
  static async #crearItem(event, target) {
    const tipo = target.dataset.tipo;
    const nombres = { talento: "Nuevo talento", arma: "Nueva arma", armadura: "Nueva protección", equipo: "Nuevo objeto", poder: "Nuevo poder", implante: "Nuevo implante", rasgo: "Nueva secuela", clase: "Nueva clase" };
    const system = target.dataset.subtipo ? { tipo: target.dataset.subtipo } : {};
    const [it] = await this.document.createEmbeddedDocuments("Item", [{ name: nombres[tipo] ?? "Nuevo", type: tipo, system }]);
    it?.sheet.render(true);
  }
  static async #toggleItem(event, target) {
    const item = this._itemDe(target);
    const campo = target.dataset.campo;
    if (item && campo) await item.update({ [campo]: !foundry.utils.getProperty(item, campo) });
  }
  static async #usoItem(event, target) {
    const item = this._itemDe(target);
    if (!item) return;
    const u = item.system.usos;
    const delta = event.type === "contextmenu" || event.shiftKey ? 1 : -1;
    await item.update({ "system.usos.valor": Math.max(0, Math.min(u.max, u.valor + delta)) });
  }
  static async #efectoToggle(event, target) {
    const ef = await fromUuid(target.closest("[data-efecto]").dataset.efecto);
    await ef?.update({ disabled: !ef.disabled });
  }
  static async #efectoBorrar(event, target) {
    const ef = await fromUuid(target.closest("[data-efecto]").dataset.efecto);
    await ef?.delete();
  }
  static async #efectoEditar(event, target) {
    const ef = await fromUuid(target.closest("[data-efecto]").dataset.efecto);
    ef?.sheet.render(true);
  }
  static async #efectoCrear() {
    const [ef] = await this.document.createEmbeddedDocuments("ActiveEffect", [{ name: "Nuevo efecto", img: "icons/svg/aura.svg" }]);
    ef?.sheet.render(true);
  }
  static async #abrirCompendio(event, target) {
    const pack = compendio(this.amb, target.dataset.pack);
    if (pack) pack.render(true);
    else ui.notifications.warn("No hay compendio de esa categoría para esta ambientación.");
  }
  static async #cambiarImagen(event, target) {
    const fp = new foundry.applications.apps.FilePicker.implementation({
      type: "image", current: this.document.img, callback: (path) => this.document.update({ img: path })
    });
    fp.render(true);
  }
}

/** Listas preparadas de objetos para las plantillas. */
export async function prepararObjetos(actor, enriquecer) {
  const out = { talentos: [], poderes: [], armas: [], armaduras: [], equipo: [], implantes: [], rasgos: [], clases: [] };
  const ord = (a, b) => (a.sort - b.sort) || a.name.localeCompare(b.name);
  for (const it of [...actor.items].sort(ord)) {
    const base = { id: it.id, name: it.name, img: it.img, type: it.type, system: it.system, etiquetas: it.etiquetas?.() ?? [] };
    switch (it.type) {
      case "talento":
        base.desc = await enriquecer(it.system.descripcion);
        base.tieneUsos = it.system.usos.max > 0;
        base.usosLista = Array.from({ length: it.system.usos.max }, (_, i) => i < it.system.usos.valor);
        out.talentos.push(base); break;
      case "poder": base.desc = await enriquecer(it.system.descripcion); out.poderes.push(base); break;
      case "arma": {
        const S = actor.system;
        const atq = actor.type === "pnj" ? S.atq : (it.system.tipo === "dis" ? S.atqDis : S.atqCac);
        base.atq = firmar((atq ?? 0) + (it.system.bonoAtq ?? 0));
        base.modos = Object.entries(it.system.modos ?? {}).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(" · ");
        out.armas.push(base); break;
      }
      case "armadura": out.armaduras.push(base); break;
      case "equipo": out.equipo.push(base); break;
      case "implante": base.desc = await enriquecer(it.system.descripcion); out.implantes.push(base); break;
      case "rasgo": base.desc = await enriquecer(it.system.descripcion); out.rasgos.push(base); break;
      case "clase": out.clases.push(base); break;
    }
  }
  return out;
}

export function efectosDe(actor) {
  const out = [];
  for (const ef of actor.allApplicableEffects?.() ?? actor.effects) {
    out.push({ uuid: ef.uuid, name: ef.name, img: ef.img, disabled: ef.disabled, origen: ef.parent?.name ?? "", propio: ef.parent === actor,
      cambios: ef.changes.map(c => `${c.key.replace("system.bonos.", "")} ${c.value}`).join(", "), estado: ef.statuses?.size > 0 });
  }
  return out;
}

export { firmar, aRomano };
