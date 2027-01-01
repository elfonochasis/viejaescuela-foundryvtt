import { SYSTEM_ID, escapar, urlCss } from "../helpers.mjs";
import { lista, obtener } from "../config/registry.mjs";
import { t } from "../i18n.mjs";

const { ApplicationV2, HandlebarsApplicationMixin, DialogV2 } = foundry.applications.api;

/** Emblema de cada juego en el selector: icons/emblemas/<id>.svg (glifos de game-icons.net sin fondo). */
export const EMBLEMAS = {
  revisada: "revisada/crossed-swords", japon: "japon/katana", pulp: "pulp/revolver", oeste: "oeste/card-ace-spades",
  zombies: "zombies/shambling-zombie", ciudad: "ciudad/vampire-dracula", peplum: "peplum/laurel-crown", verano: "verano/skateboard",
  cyber: "cyber/cyber-eye", arrr: "arrr/sailboat", cosmo: "cosmo/alien-skull", mascara: "mascara/fist", estrella: "estrella/spaceship", mitos: "mitos/tentacle-strike"
};
export const emblema = (a) => urlCss(a.emblema ? a.emblema : EMBLEMAS[a.id] || EMBLEMAS[a.base] ? `systems/${SYSTEM_ID}/icons/emblemas/${EMBLEMAS[a.id] ? a.id : a.base}.svg` : `systems/${SYSTEM_ID}/icons/ui/dado.svg`);

/** Ambientación elegida para este mundo (vacío: todavía no se ha elegido). */
export function ambientacionElegida() {
  try { return game.settings.get(SYSTEM_ID, "ambientacion") || ""; } catch (e) { return ""; }
}

/**
 * Elección de juego del mundo. Un mundo usa una sola ambientación: sus reglas, hojas,
 * compendios y aspecto. Se muestra al DJ la primera vez que abre un mundo nuevo y,
 * después, desde Configurar ajustes.
 */
export class SelectorAmbientacion extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "ve-selector-ambientacion",
    classes: ["vieja-escuela", "ve-selector"],
    tag: "div",
    window: { title: "vieja-escuela.UI.EligeElJuegoDeEsteMundo", icon: "fa-solid fa-dice-d20", resizable: true },
    position: { width: 920, height: 680 },
    actions: { elegir: SelectorAmbientacion.#elegir, confirmar: SelectorAmbientacion.#confirmar }
  };

  static PARTS = { cuerpo: { template: `systems/${SYSTEM_ID}/templates/apps/selector.hbs`, scrollable: [".ve-selector-rejilla"] } };

  /** @param {{primeraVez?: boolean}} opciones */
  constructor(opciones = {}) {
    super(opciones);
    this.primeraVez = !!opciones.primeraVez;
    this.seleccion = ambientacionElegida() || null;
  }

  async _prepareContext() {
    const actual = ambientacionElegida();
    const hayDatos = game.actors.size > 0 || game.items.size > 0;
    return {
      primeraVez: this.primeraVez,
      actual: actual ? obtener(actual) : null,
      aviso: !!actual && hayDatos,
      seleccion: this.seleccion ? obtener(this.seleccion) : null,
      cambia: !!this.seleccion && this.seleccion !== actual,
      juegos: lista().map(a => ({
        id: a.id, nombre: a.nombre, corto: a.corto || a.nombre, genero: a.genero, tema: a.tema, emblema: emblema(a), descripcion: a.descripcion ?? "", externa: !!a.externa,
        personalizada: a.integrada === false, base: a.base ? obtener(a.base).corto : "",
        sel: a.id === this.seleccion, actual: a.id === actual
      }))
    };
  }

  _onRender(context, options) {
    super._onRender?.(context, options);
    for (const li of this.element.querySelectorAll(".ve-selector-juego")) {
      li.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); li.click(); } });
      li.addEventListener("dblclick", () => { this.seleccion = li.dataset.id; SelectorAmbientacion.#confirmar.call(this); });
    }
    this.element.querySelector(".ve-selector-juego.sel")?.scrollIntoView({ block: "nearest" });
  }

  static #elegir(event, target) {
    this.seleccion = target.dataset.id;
    this.render();
  }

  static async #confirmar() {
    const id = this.seleccion;
    if (!id) return;
    const actual = ambientacionElegida();
    if (id === actual) return this.close();
    const amb = obtener(id);
    if (actual && (game.actors.size || game.items.size)) {
      const ok = await DialogV2.confirm({
        window: { title: t("vieja-escuela.UI.CambiarElJuegoDelMundo") },
        content: `<p>${t("vieja-escuela.UI.EsteMundoYaTieneActoresU2")} <strong>${escapar(obtener(actual).corto)}</strong>.</p>
          <p>${t("vieja-escuela.UI.AlCambiarA")} <strong>${escapar(amb.corto)}</strong> ${t("vieja-escuela.UI.TodosPasaranAUsarSusReglas")}</p>
          <p>${t("vieja-escuela.UI.ParaEmpezarConOtroJuegoLo")} <strong>${t("vieja-escuela.UI.CrearUnMundoNuevo")}</strong>${t("vieja-escuela.UI.CambiarIgualmente")}</p>`,
        rejectClose: false, modal: true
      });
      if (!ok) return;
    }
    // Primera elección: lo creado antes de elegir pasa a ser del juego elegido
    if (!actual) {
      const act = game.actors.filter(a => a.system?.ambientacion !== id).map(a => ({ _id: a.id, "system.ambientacion": id }));
      const its = game.items.filter(i => i.getFlag(SYSTEM_ID, "ambientacion") !== id).map(i => ({ _id: i.id, [`flags.${SYSTEM_ID}.ambientacion`]: id }));
      if (act.length) await Actor.updateDocuments(act);
      if (its.length) await Item.updateDocuments(its);
    }
    await game.settings.set(SYSTEM_ID, "ambientacion", id);
    // El ajuste recarga todos los clientes conectados (onChange); aquí se recarga el del DJ.
    foundry.utils.debouncedReload?.() ?? window.location.reload();
  }
}

/** Menú de Configurar ajustes que abre el selector. */
export class MenuAmbientacion extends SelectorAmbientacion {
  constructor(opciones = {}) { super({ ...opciones, primeraVez: false }); }
}
