import { firmar, icono, aRomano, normalizar, urlCss, unificarFormulario } from "../helpers.mjs";
import { deActor, compendio } from "../config/registry.mjs";
import { cabeceraDe, iconoPestana } from "../config/aspecto.mjs";
import { emblema } from "../apps/selector.mjs";
import { t as tr } from "../i18n.mjs";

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
      cambiarImagen: HojaActorVE.#cambiarImagen,
      alternarItem: HojaActorVE.#alternarItem,
      plegarTodo: HojaActorVE.#plegarTodo,
      cantidad: HojaActorVE.#cantidad
    }
  };

  /** Pestañas visibles: [{id, label, icono}] — las subclases lo sobrescriben. */
  _pestanas() { return []; }

  get amb() { return deActor(this.document); }

  /** Ids de objetos desplegados; se conserva entre renderizados de la hoja. */
  _abiertos = new Set();

  /** Texto de los filtros de cada lista; también se conserva entre renderizados. */
  _filtros = {};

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
    const tabs = Object.fromEntries(pest.map(p => [p.id, { ...p, active: this.tabGroups.primary === p.id, cssClass: this.tabGroups.primary === p.id ? "active" : "", iconoUrl: urlCss(iconoPestana(amb, p.id, icono(p.icono))) }]));
    Object.assign(ctx, {
      actor, system: actor.system, amb, tema: amb.tema, t: amb.terminos ?? {}, tabs, pestanas: Object.values(tabs),
      editable: this.isEditable, owner: actor.isOwner, gm: game.user.isGM,
      parcialCabecera: `ve-cab-${cabeceraDe(amb)}`, emblema: emblema(amb),
      extPacks: Object.fromEntries(["talentos", "poderes", "armas", "armaduras", "objetos", "implantes", "clases", "rasgos"]
        .map(t => [t, compendio(amb, `ext-${t}`) ? `ext-${t}` : null]))
    });
    return ctx;
  }

  async _enriquecer(html) {
    return TextEditor.enrichHTML(html ?? "", { relativeTo: this.document, secrets: this.document.isOwner });
  }

  _processFormData(event, form, formData) {
    unificarFormulario(event, form, formData, this.document);
    return super._processFormData(event, form, formData);
  }

  _itemDe(target) {
    const id = target.closest("[data-item-id]")?.dataset.itemId;
    return id ? this.document.items.get(id) : null;
  }

  _ajustarNombre() {
    const el = this.element?.querySelector(".ve-cabecera .cab-nombre");
    if (!el?.isConnected || !el.clientWidth) return;
    el.style.fontSize = "";
    const base = parseFloat(getComputedStyle(el).fontSize);
    let t = base;
    while (el.scrollWidth > el.clientWidth + 1 && t > base * .55) el.style.fontSize = `${--t}px`;
  }

  _onRender(context, options) {
    super._onRender?.(context, options);
    // Un nombre largo encoge hasta caber en la cabecera (como mucho al 55 %) en lugar de cortarse
    this._ajustarNombre();
    // al cerrar y reabrir la hoja el elemento es otro: hay que volver a engancharlo
    if (this._nombreObservado !== this.element) {
      this._nombreObservado = this.element;
      this.element.addEventListener("input", ev => { if (ev.target.matches(".cab-nombre")) this._ajustarNombre(); });
      if (typeof ResizeObserver === "function") new ResizeObserver(() => this._ajustarNombre()).observe(this.element);
    }
    // Arrastrar objetos de la hoja a la barra de macros
    for (const li of this.element.querySelectorAll("[data-item-id][draggable]")) {
      li.addEventListener("dragstart", (ev) => {
        const item = this.document.items.get(li.dataset.itemId);
        if (item) ev.dataTransfer.setData("text/plain", JSON.stringify(item.toDragData()));
      });
    }
    // Resaltar la hoja mientras se arrastra algo encima
    if (this.isEditable && this._dropListo !== this.element) {
      this._dropListo = this.element;
      const el = this.element;
      let n = 0;
      el.addEventListener("dragenter", () => { n++; el.classList.add("ve-soltando"); });
      el.addEventListener("dragleave", () => { if (--n <= 0) { n = 0; el.classList.remove("ve-soltando"); } });
      el.addEventListener("drop", () => { n = 0; el.classList.remove("ve-soltando"); });
    }
    // Filtros de las listas largas (no envían el formulario)
    for (const inp of this.element.querySelectorAll("input.ve-filtro")) {
      const lista = inp.closest(".ve-lista")?.querySelector(".ve-items");
      const aplicar = () => {
        const q = normalizar(inp.value);
        this._filtros[inp.dataset.filtro] = inp.value;
        for (const li of lista?.querySelectorAll(".ve-item") ?? []) li.hidden = !!q && !normalizar(li.querySelector(".ve-item-nombre")?.textContent).includes(q);
      };
      inp.value = this._filtros[inp.dataset.filtro] ?? "";
      inp.addEventListener("input", aplicar);
      inp.addEventListener("change", ev => ev.stopPropagation());
      inp.addEventListener("keydown", ev => { if (ev.key === "Enter") ev.preventDefault(); });
      if (inp.value) aplicar();
    }
    // Clic derecho sobre un objeto: abrir su hoja
    for (const li of this.element.querySelectorAll("[data-item-id]")) {
      li.addEventListener("contextmenu", (ev) => { ev.preventDefault(); this.document.items.get(li.dataset.itemId)?.sheet.render({ force: true }); });
    }
  }

  static #alternarItem(event, target) {
    const li = target.closest("[data-item-id]");
    if (!li) return;
    const id = li.dataset.itemId;
    const abierto = li.classList.toggle("abierto");
    target.setAttribute("aria-expanded", String(abierto));
    if (abierto) this._abiertos.add(id); else this._abiertos.delete(id);
  }
  static #plegarTodo(event, target) {
    const lis = [...target.closest("section").querySelectorAll(".ve-item[data-item-id]")];
    const abrir = lis.some(li => !li.classList.contains("abierto"));
    for (const li of lis) {
      li.classList.toggle("abierto", abrir);
      li.querySelector("[aria-expanded]")?.setAttribute("aria-expanded", String(abrir));
      if (abrir) this._abiertos.add(li.dataset.itemId); else this._abiertos.delete(li.dataset.itemId);
    }
  }
  static async #cantidad(event, target) {
    const item = this._itemDe(target);
    if (!item) return;
    const paso = Number(target.dataset.paso) * (event.shiftKey ? 5 : 1);
    await item.update({ "system.cantidad": Math.max(0, (Number(item.system.cantidad) || 0) + paso) });
  }
  static async #editarItem(event, target) { this._itemDe(target)?.sheet.render({ force: true }); }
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
    const nombres = { talento: tr("vieja-escuela.UI.NuevoTalento"), arma: tr("vieja-escuela.UI.NuevaArma"), armadura: tr("vieja-escuela.UI.NuevaProteccion"), equipo: tr("vieja-escuela.UI.NuevoObjeto"), poder: tr("vieja-escuela.UI.NuevoPoder"), implante: tr("vieja-escuela.UI.NuevoImplante"), rasgo: tr("vieja-escuela.UI.NuevaSecuela"), clase: "Nueva clase" };
    const system = target.dataset.subtipo ? { tipo: target.dataset.subtipo } : {};
    const [it] = await this.document.createEmbeddedDocuments("Item", [{ name: nombres[tipo] ?? tr("vieja-escuela.UI.Nuevo"), type: tipo, system }]);
    it?.sheet.render({ force: true });
  }
  static async #toggleItem(event, target) {
    const item = this._itemDe(target);
    const campo = target.dataset.campo;
    if (!item || !campo) return;
    const nuevo = !foundry.utils.getProperty(item, campo);
    await item.update({ [campo]: nuevo });
    // Solo una armadura de cuerpo a la vez: al ponerse una, se quita la anterior (escudos y cascos aparte)
    const cuerpo = (t) => !["escudo", "casco"].includes(t);
    if (campo === "system.equipada" && nuevo && item.type === "armadura" && cuerpo(item.system.tipo)) {
      const otras = this.document.items.filter(i => i.type === "armadura" && i.id !== item.id && i.system.equipada && cuerpo(i.system.tipo));
      if (otras.length) {
        await this.document.updateEmbeddedDocuments("Item", otras.map(i => ({ _id: i.id, "system.equipada": false })));
        ui.notifications.info(tr("vieja-escuela.UI.TeQuitasPParaPonerteName", { p: otras.map(i => i.name).join(", "), name: item.name }));
      }
    }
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
    ef?.sheet.render({ force: true });
  }
  static async #efectoCrear() {
    const [ef] = await this.document.createEmbeddedDocuments("ActiveEffect", [{ name: tr("vieja-escuela.UI.NuevoEfecto"), img: "icons/svg/aura.svg" }]);
    ef?.sheet.render({ force: true });
  }
  static async #abrirCompendio(event, target) {
    const pack = compendio(this.amb, target.dataset.pack);
    if (pack) pack.render({ force: true });
    else ui.notifications.warn(tr("vieja-escuela.UI.NoHayCompendioDeEsaCategoria"));
  }
  static async #cambiarImagen(event, target) {
    // Mayús+clic (o sin permiso de edición): mostrar el retrato; el DJ puede enseñárselo a todos
    if (event.shiftKey || !this.isEditable) {
      const IP = foundry.applications.apps.ImagePopout;
      const pop = new IP({ src: this.document.img, uuid: this.document.uuid, window: { title: this.document.name } });
      await pop.render({ force: true });
      if (game.user.isGM && event.shiftKey) pop.shareImage?.();
      return;
    }
    const fp = new foundry.applications.apps.FilePicker.implementation({
      type: "image", current: this.document.img, callback: (path) => this.document.update({ img: path })
    });
    fp.render({ force: true });
  }
}

/** Listas preparadas de objetos para las plantillas. */
export async function prepararObjetos(actor, enriquecer, abiertos = new Set()) {
  const out = { talentos: [], poderes: [], armas: [], armaduras: [], equipo: [], implantes: [], rasgos: [], clases: [] };
  const ord = (a, b) => (a.sort - b.sort) || a.name.localeCompare(b.name);
  for (const it of [...actor.items].sort(ord)) {
    const S = it.system;
    const base = {
      id: it.id, name: it.name, img: it.img, type: it.type, system: S, etiquetas: it.etiquetas?.() ?? [],
      abierto: abiertos.has(it.id), desc: S.descripcion ? await enriquecer(S.descripcion) : ""
    };
    const d = (k, v) => (v !== undefined && v !== null && v !== "" && v !== 0) ? [k, v] : null;
    const datos = {
      arma: () => [d(tr("vieja-escuela.UI.Dano"), S.dano), d("Lejos", S.danoLejano), d("Alcance", S.alcance ? `${S.alcance} m` : ""), d(tr("vieja-escuela.UI.Critico2"), S.critico ? `${S.critico}+` : ""),
        d(tr("vieja-escuela.UI.BonoAtq"), S.bonoAtq ? firmar(S.bonoAtq) : ""), d(tr("vieja-escuela.UI.Municion"), S.dadoMunicion), d("Bultos", S.bultos), d("Precio", S.precio)],
      armadura: () => [d("Defensa", S.def ? `+${S.def}` : ""), d("Tipo", S.tipo), d(tr("vieja-escuela.UI.MovMax"), S.movMax), d("Bultos", S.bultos), d("Precio", S.precio)],
      equipo: () => [d("Cantidad", S.cantidad), d(tr("vieja-escuela.UI.DadoDeUso"), S.dadoUso), d(tr("vieja-escuela.UI.Dano"), S.dano), d("Cura", S.cura), d("Bultos", S.bultos), d("Precio", S.precio)],
      poder: () => [d("Tipo", S.tipo !== "poder" ? S.tipo : ""), d(tr("vieja-escuela.UI.Dano"), S.dano), d("Ataque", S.ataque), d("Escala", S.escala)],
      implante: () => [d("Alma", S.alma), d(tr("vieja-escuela.UI.Dano"), S.dano), d("Tara", S.tara), d("Precio", S.precio)]
    }[it.type]?.().filter(Boolean) ?? [];
    base.datos = datos;
    if (S.usos?.max > 0) {
      base.tieneUsos = true;
      base.usosLista = Array.from({ length: Math.min(200, S.usos.max) }, (_, i) => i < S.usos.valor);
    }
    switch (it.type) {
      case "talento":
        base.sub = [S.restriccion, S.comun ? tr("vieja-escuela.UI.Comun") : ""].filter(Boolean).join(" · ");
        out.talentos.push(base); break;
      case "poder":
        base.sub = [S.tipo && S.tipo !== "poder" ? S.tipo : "", S.dano ? tr("vieja-escuela.UI.DanoDano2", { dano: S.dano }) : "", S.escala].filter(Boolean).join(" · ");
        base.apagado = S.activo === false;
        out.poderes.push(base); break;
      case "arma": {
        const A = actor.system;
        const atq = actor.type === "personaje" ? (S.tipo === "dis" ? A.atqDis : A.atqCac) : A.atq;
        base.atq = firmar((Number(atq) || 0) + (Number(S.bonoAtq) || 0));
        base.modos = Object.entries(S.modos ?? {}).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(" · ");
        base.sub = S.tipo === "dis" ? "a distancia" : "cuerpo a cuerpo";
        out.armas.push(base); break;
      }
      case "armadura": base.apagado = !S.equipada; out.armaduras.push(base); break;
      case "equipo": base.sub = S.bultos ? `${S.bultos} bulto${S.bultos == 1 ? "" : "s"}` : ""; out.equipo.push(base); break;
      case "implante": base.sub = [S.alma ? `${S.alma} ALMA` : "", S.abandonware ? "abandonware" : ""].filter(Boolean).join(" · "); out.implantes.push(base); break;
      case "rasgo": out.rasgos.push(base); break;
      case "clase": out.clases.push(base); break;
    }
  }
  return out;
}

export function efectosDe(actor) {
  const out = [];
  for (const ef of actor.allApplicableEffects?.() ?? actor.effects) {
    out.push({ uuid: ef.uuid, name: ef.name, img: ef.img, disabled: ef.disabled, origen: ef.parent?.name ?? "", propio: ef.parent === actor,
      cambios: (ef.system?.changes ?? ef.changes).map(c => `${c.key.replace("system.bonos.", "")} ${c.value}`).join(", "), estado: ef.statuses?.size > 0 }); // v13: changes
  }
  return out;
}

export { firmar, aRomano };
