import { SYSTEM_ID, RUTA, escapar, slug } from "../helpers.mjs";
import { todas, obtener, invalidarCache, AMBIENTACION_BASE, idActiva } from "../config/registry.mjs";
import { SelectorAmbientacion } from "./selector.mjs";
import { ORDEN_AMBIENTACIONES } from "../config/ambientaciones.mjs";
import { TEMAS } from "../config/temas.mjs";

const { ApplicationV2, HandlebarsApplicationMixin, DialogV2 } = foundry.applications.api;



/**
 * La Forja de ambientaciones: clona una ambientación existente, ajusta su terminología, reglas y aspecto,
 * o edita su JSON completo. Las ambientaciones personalizadas se guardan en el mundo y se pueden exportar.
 */
export class ForjaAmbientaciones extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "ve-forja",
    classes: ["vieja-escuela", "ve-forja"],
    tag: "form",
    window: { title: "Forja de ambientaciones", icon: "fa-solid fa-hammer", resizable: true },
    position: { width: 980, height: 720 },
    form: { handler: ForjaAmbientaciones.#guardar, submitOnChange: false, closeOnSubmit: false },
    actions: {
      elegir: ForjaAmbientaciones.#elegir, clonar: ForjaAmbientaciones.#clonar, nueva: ForjaAmbientaciones.#nueva,
      exportar: ForjaAmbientaciones.#exportar, importar: ForjaAmbientaciones.#importar, eliminar: ForjaAmbientaciones.#eliminar,
      activar: ForjaAmbientaciones.#activar, compendios: ForjaAmbientaciones.#compendios, vista: ForjaAmbientaciones.#vista
    }
  };

  static PARTS = { cuerpo: { template: `${RUTA}/templates/apps/forja.hbs`, scrollable: [".ve-forja-lista", ".ve-forja-editor"] } };

  seleccion = null;
  modo = "formulario";

  async _prepareContext() {
    const all = todas();
    if (!this.seleccion || !all[this.seleccion]) this.seleccion = idActiva();
    const sel = all[this.seleccion];
    const editable = sel.integrada === false;
    return {
      lista: Object.values(all).map(a => ({ id: a.id, nombre: a.corto || a.nombre, genero: a.genero, tema: a.tema, integrada: a.integrada !== false, activa: a.id === idActiva(), sel: a.id === this.seleccion })),
      sel, editable, modo: this.modo, temas: TEMAS,
      json: JSON.stringify(Object.fromEntries(Object.entries(sel).filter(([k]) => k !== "integrada")), null, 2),
      habilidadesTxt: (sel.habilidades?.lista ?? []).map(h => `${h.key} | ${h.label} | ${h.hint ?? ""}`).join("\n"),
      tablaTxt: (sel.atributos?.tabla ?? []).map(r => r.join(" ")).join("\n"),
      escalaTxt: (sel.dificultad?.escala ?? []).map(r => `${r[1]} | ${r[0]}`).join("\n"),
      recursosTxt: (sel.recursos ?? []).map(r => `${r.key} | ${r.label} | ${r.abbr} | ${r.max ?? ""} | ${r.reinicio ?? ""} | ${r.uso ?? "gasto"}`).join("\n"),
      progresionTxt: (sel.progresion?.campos ?? []).map(c => `${c.key} | ${c.label} | ${c.abbr}${c.tipo ? " | " + c.tipo : ""}`).join("\n"),
      ejesTxt: (sel.ejes ?? []).map(e => `${e.key} | ${e.label}${e.principal ? " | principal" : ""}`).join("\n"),
      colores: sel.colores ?? {}
    };
  }

  _onRender() {
    // La Forja se viste con el tema de la ambientación seleccionada
    for (const c of [...this.element.classList]) if (c.startsWith("ve-tema-")) this.element.classList.remove(c);
    this.element.classList.add(`ve-tema-${obtener(this.seleccion)?.tema ?? "revisada"}`);
    this.element.querySelector("[name=modo]")?.addEventListener("change", (ev) => { this.modo = ev.target.value; this.render(); });
  }

  static async #elegir(event, target) {
    this.seleccion = target.dataset.id;
    this.render();
  }

  static async #nueva() {
    const id = await pedirId("nueva-ambientacion");
    if (!id) return;
    await guardarPersonalizada(id, { ...foundry.utils.deepClone(AMBIENTACION_BASE), id, nombre: "Nueva ambientación", corto: "Nueva" });
    this.seleccion = id; this.render();
  }

  static async #clonar() {
    const base = obtener(this.seleccion);
    const id = await pedirId(`${base.id}-variante`);
    if (!id) return;
    const copia = foundry.utils.deepClone(base);
    delete copia.integrada;
    copia.id = id; copia.nombre = `${base.nombre} (variante)`; copia.corto = `${base.corto} (var.)`; copia.base = base.id;
    await guardarPersonalizada(id, copia);
    this.seleccion = id; this.render();
    ui.notifications.info(`Ambientación «${copia.corto}» creada a partir de «${base.corto}».`);
  }

  static async #guardar(event, form, formData) {
    const sel = obtener(this.seleccion);
    if (sel.integrada !== false) return ui.notifications.warn("Las ambientaciones integradas no se editan: clónala primero.");
    const d = foundry.utils.expandObject(formData.object);
    let def;
    if (this.modo === "json") {
      try { def = JSON.parse(d.json); } catch (err) { return ui.notifications.error(`JSON no válido: ${err.message}`); }
    } else {
      def = foundry.utils.deepClone(sel);
      delete def.integrada;
      foundry.utils.mergeObject(def, { nombre: d.nombre, corto: d.corto, genero: d.genero, tema: d.tema, licencia: d.licencia, terminos: d.terminos, colores: d.colores });
      def.reglas = foundry.utils.mergeObject(def.reglas ?? {}, {
        defensa: { modo: d.reglas.defensaModo, base: Number(d.reglas.defensaBase) || 10, atributo: "des" }, objetivoAtaque: d.reglas.objetivoAtaque,
        atq: !!d.reglas.atq, ins: !!d.reglas.ins, mov: isNaN(Number(d.reglas.mov)) ? d.reglas.mov : Number(d.reglas.mov), px: d.reglas.px || null,
        iniciativa: d.reglas.iniciativa, critico: Number(d.reglas.critico) || 20, nivelMax: Number(d.reglas.nivelMax) || 10,
        pvInicial: d.reglas.pvInicial, pvSubida: d.reglas.pvSubida || null, descansoPV: d.reglas.descansoPV, ventajaExtrema: !!d.reglas.ventajaExtrema
      });
      def.atributos = { ...(def.atributos ?? {}), metodo: d.atributos.metodo, tabla: parsearFilas(d.tablaTxt, 3).map(r => r.map(Number)) };
      def.dificultad = { ...(def.dificultad ?? {}), base: Number(d.dificultad.base) || 11, escala: parsearFilas(d.escalaTxt, 2, "|").map(([n, t]) => [t, Number(n)]) };
      const habs = parsearFilas(d.habilidadesTxt, 2, "|");
      def.habilidades = habs.length ? { ...(def.habilidades ?? { puntos: "4", maxCreacion: 1, max: 10, porNivel: 2 }), lista: habs.map(([key, label, hint]) => ({ key: slug(key), label, hint: hint ?? "" })) } : null;
      if (def.habilidades) Object.assign(def.habilidades, { puntos: String(d.habilidades?.puntos ?? def.habilidades.puntos), maxCreacion: Number(d.habilidades?.maxCreacion ?? 1), max: Number(d.habilidades?.max ?? 10), porNivel: Number(d.habilidades?.porNivel ?? 2) });
      def.recursos = parsearFilas(d.recursosTxt, 3, "|").map(([key, label, abbr, max, reinicio, uso]) => {
        const prev = (sel.recursos ?? []).find(r => r.key === slug(key)) ?? {};
        return { ...prev, key: slug(key), label, abbr, max: max ?? "", reinicio: reinicio || "sesion", uso: uso || "gasto", barra: prev.barra ?? true };
      });
      def.progresion = { campos: parsearFilas(d.progresionTxt, 3, "|").map(([key, label, abbr, tipo]) => ({ key: slug(key), label, abbr, ...(tipo ? { tipo } : {}) })) };
      def.ejes = parsearFilas(d.ejesTxt, 2, "|").map(([key, label, p]) => ({ key: slug(key), label, ...(p === "principal" ? { principal: true } : {}) }));
      if (!def.ejes.some(e => e.principal) && def.ejes[0]) def.ejes[0].principal = true;
      def.cordura = { ...(def.cordura ?? {}), modo: d.cordura.modo };
    }
    def.id = sel.id;
    await guardarPersonalizada(sel.id, def);
    ui.notifications.info(`«${def.corto ?? def.nombre}» guardada.`);
    this.render();
  }

  static async #exportar() {
    const sel = obtener(this.seleccion);
    const data = Object.fromEntries(Object.entries(sel).filter(([k]) => k !== "integrada"));
    foundry.utils.saveDataToFile(JSON.stringify(data, null, 2), "application/json", `ambientacion-${sel.id}.json`);
  }

  static async #importar() {
    const input = document.createElement("input");
    input.type = "file"; input.accept = ".json,application/json";
    input.addEventListener("change", async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const def = JSON.parse(await file.text());
        let id = slug(def.id || def.corto || def.nombre || "importada");
        if (ORDEN_AMBIENTACIONES.includes(id)) id = `${id}-importada`;
        def.id = id;
        await guardarPersonalizada(id, def);
        this.seleccion = id; this.render();
        ui.notifications.info(`Ambientación «${def.corto ?? def.nombre}» importada.`);
      } catch (err) {
        ui.notifications.error(`No se pudo importar: ${err.message}`);
      }
    });
    input.click();
  }

  static async #eliminar() {
    const sel = obtener(this.seleccion);
    if (sel.integrada !== false) return ui.notifications.warn("Las ambientaciones integradas no se pueden eliminar.");
    const ok = await DialogV2.confirm({ window: { title: "Eliminar ambientación" }, content: `<p>¿Eliminar «${escapar(sel.corto)}»? Los actores que la usen pasarán a la ambientación activa.</p>` });
    if (!ok) return;
    const todasP = foundry.utils.deepClone(game.settings.get(SYSTEM_ID, "ambientacionesPersonalizadas"));
    delete todasP[sel.id];
    await game.settings.set(SYSTEM_ID, "ambientacionesPersonalizadas", todasP);
    invalidarCache();
    this.seleccion = null; this.render();
  }

  /** Usar la ambientación seleccionada en este mundo: pasa por el selector, que avisa si ya hay datos. */
  static async #activar() {
    const sel = new SelectorAmbientacion();
    sel.seleccion = this.seleccion;
    sel.render(true);
  }

  static async #vista() {
    document.body.dataset.veTema = obtener(this.seleccion).tema;
    ui.notifications.info("Vista previa del tema aplicada a la interfaz (no se guarda).");
  }

  /** Crea compendios de mundo vacíos para la nueva ambientación (clases, talentos, equipo, bestiario). */
  static async #compendios() {
    const sel = obtener(this.seleccion);
    const tipos = [["clases", "Item", "Clases y orígenes"], ["talentos", "Item", "Talentos"], ["poderes", "Item", "Poderes"], ["equipo", "Item", "Equipo"], ["bestiario", "Actor", "Bestiario"]];
    const CC = foundry.documents.collections.CompendiumCollection;
    let n = 0;
    for (const [k, type, label] of tipos) {
      const name = `${sel.id}-${k}`;
      if (game.packs.get(`world.${name}`)) continue;
      await CC.createCompendium({ name, label: `${sel.corto} · ${label}`, type, flags: { [SYSTEM_ID]: { ambientacion: sel.id } } });
      n++;
    }
    ui.notifications.info(n ? `${n} compendios creados para «${sel.corto}». Arrastra a ellos tus clases, talentos y criaturas.` : "Los compendios ya existían.");
  }
}

function parsearFilas(txt, min = 1, sep = null) {
  return String(txt ?? "").split(/\r?\n/).map(l => l.trim()).filter(Boolean)
    .map(l => (sep ? l.split(sep) : l.split(/[\s,;|]+/)).map(s => s.trim()))
    .filter(r => r.length >= min);
}

async function pedirId(sugerido) {
  const id = await DialogV2.prompt({
    window: { title: "Identificador" },
    content: `<p>Identificador corto (minúsculas, sin espacios). Se usará para los compendios y archivos.</p><input type="text" name="id" value="${sugerido}">`,
    ok: { label: "Crear", callback: (e, b) => slug(b.form.elements.id.value) }
  }).catch(() => null);
  if (!id) return null;
  if (todas()[id]) { ui.notifications.error("Ya existe una ambientación con ese identificador."); return null; }
  return id;
}

async function guardarPersonalizada(id, def) {
  const todasP = foundry.utils.deepClone(game.settings.get(SYSTEM_ID, "ambientacionesPersonalizadas") ?? {});
  todasP[id] = def;
  await game.settings.set(SYSTEM_ID, "ambientacionesPersonalizadas", todasP);
  invalidarCache();
}
