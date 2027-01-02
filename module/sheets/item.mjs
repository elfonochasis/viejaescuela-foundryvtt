import { RUTA, arreglarArrays, unificarFormulario } from "../helpers.mjs";
import { deItem } from "../config/registry.mjs";
import { t as tr } from "../i18n.mjs";

const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ItemSheetV2 } = foundry.applications.sheets;
const TextEditor = foundry.applications.ux.TextEditor.implementation;

/** Hoja única para todos los tipos de objeto, con editor de tablas de progresión para las clases. */
export class HojaObjeto extends HandlebarsApplicationMixin(ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["vieja-escuela", "ve-hoja", "ve-objeto"],
    position: { width: 600, height: 640 },
    window: { resizable: true },
    form: { submitOnChange: true },
    actions: {
      filaMas: HojaObjeto.#filaMas, filaMenos: HojaObjeto.#filaMenos, pegarTabla: HojaObjeto.#pegarTabla, ventajaMas: HojaObjeto.#ventajaMas,
      ventajaMenos: HojaObjeto.#ventajaMenos, listaMas: HojaObjeto.#listaMas, listaMenos: HojaObjeto.#listaMenos, cambiarImagen: HojaObjeto.#cambiarImagen,
      usar: HojaObjeto.#usar
    }
  };
  static PARTS = { cuerpo: { template: `${RUTA}/templates/item/objeto.hbs`, scrollable: [".ve-objeto-cuerpo"] } };

  _initializeApplicationOptions(options) {
    const o = super._initializeApplicationOptions(options);
    o.classes = [...o.classes, `ve-tema-${deItem(options.document)?.tema ?? "revisada"}`, `ve-amb-${deItem(options.document)?.id ?? "revisada"}`, `ve-tipo-${options.document.type}`];
    if (options.document.type === "clase") o.position = { ...o.position, width: 760, height: 720 };
    return o;
  }

  async _prepareContext(options) {
    const ctx = await super._prepareContext(options);
    const item = this.document;
    const amb = deItem(item);
    const S = item.system;
    Object.assign(ctx, {
      item, system: S, amb, tema: amb.tema, editable: this.isEditable, tipo: item.type,
      descripcion: await TextEditor.enrichHTML(S.descripcion ?? "", { relativeTo: item, secrets: item.isOwner }),
      etiquetas: item.etiquetas?.() ?? [],
      recursos: [{ key: "", label: "—" }, ...(amb.recursos ?? []).map(r => ({ key: r.key, label: `${r.label} (${r.abbr})` }))],
      ejes: amb.ejes ?? [],
      tiposRasgo: { secuela: tr("vieja-escuela.UI.Secuela"), debilidad: tr("vieja-escuela.UI.Debilidad2"), supersticion: tr("vieja-escuela.UI.Supersticion"), tara: tr("vieja-escuela.UI.TaraSintetica"), herida: tr("vieja-escuela.UI.HeridaDeGuerra"), marca: tr("vieja-escuela.UI.Marca"), fobia: tr("vieja-escuela.UI.Fobia"), trauma: tr("vieja-escuela.UI.Trauma") },
      tiposArmadura: { ligera: tr("vieja-escuela.UI.Ligera"), media: tr("vieja-escuela.UI.Media"), pesada: tr("vieja-escuela.UI.Pesada"), escudo: tr("vieja-escuela.UI.Escudo"), casco: tr("vieja-escuela.UI.Casco") },
      reinicios: { "": "—", sesion: tr("vieja-escuela.UI.PorSesion"), dia: tr("vieja-escuela.UI.PorDia"), descanso: tr("vieja-escuela.UI.PorDescanso"), aventura: tr("vieja-escuela.UI.PorAventura"), combate: tr("vieja-escuela.UI.PorCombate"), escena: tr("vieja-escuela.UI.PorEscenaSeRecargaAlAcabar") },
      dados: ["", "d4", "d6", "d8", "d10", "d12", "d20"],
      ambitos: ["habilidad:*", ...(amb.habilidades?.lista ?? []).map(h => `habilidad:${h.key}`), "atributo:fue", "atributo:des", "atributo:con", "atributo:int", "atributo:sab", "atributo:car",
        "instintos:*", "instintos:fue", "instintos:des", "instintos:con", "instintos:int", "instintos:sab", "instintos:car", "ataque:*", "ataque:cac", "ataque:dis",
        "dano:*", "dano:cac", "dano:dis", "cordura", "moral", "iniciativa", "conducir", "poder", "panico", "favor"]
    });
    if (item.type === "clase") {
      // Campos propios de algunos juegos: se muestran si el juego los usa o si ya tienen valor; el resto, plegados
      const usa = (v) => v !== null && v !== undefined && v !== "" && v !== 0 && v !== false;
      const t = amb.tema;
      const reglas = {
        pvBase: amb.reglas?.pvInicial === "pvBase+con", pvNivel: amb.reglas?.pvSubida === "eje", rama: t === "peplum",
        honor: (amb.recursos ?? []).some(r => r.key === "honor"), armasFuego: !!(amb.subsistemas?.competenciaArmasFuego || amb.reglas?.armasFuegoDificultad),
        sintetico: ["cyber", "cosmo"].includes(t), androide: t === "estrella", debilidad: t === "ciudad", dinero: true, mov: true
      };
      ctx.ver = Object.fromEntries(Object.entries(reglas).map(([k, v]) => [k, v || usa(S[k])]));
      ctx.hayOcultos = Object.values(ctx.ver).some(v => !v);
      const campos = amb.progresion?.campos ?? [];
      ctx.campos = campos;
      ctx.filas = (S.progresion ?? []).map((f, i) => ({ i, nivel: f.nivel, valores: campos.map(c => ({ key: c.key, valor: f[c.key] ?? "", dado: c.tipo === "dado" })),
        talento: !!f.talento, trasfondo: !!f.trasfondo, atributo: !!f.atributo, poder: !!f.poder, pvExtra: f.pvExtra ?? "" }));
      ctx.listaIniciales = (S.talentosIniciales ?? []).map((t, i) => ({ i, t }));
      ctx.listaOpciones = (S.talentosLista ?? []).map((t, i) => ({ i, t }));
    }
    if (item.type === "arma") ctx.modos = ["TT", "RF", "FA"].map(k => ({ k, v: S.modos?.[k] ?? "" }));
    return ctx;
  }

  /** Las filas de la tabla se editan como un bloque: se reconstruye el array completo al cambiar. */
  _processFormData(event, form, formData) {
    unificarFormulario(event, form, formData, this.document);
    const data = super._processFormData(event, form, formData);
    arreglarArrays(data, this.document, ["system.talentosIniciales", "system.talentosLista", "system.ventajas"]);
    const flat = foundry.utils.flattenObject(data);
    if (this.document.type === "clase" && Object.keys(flat).some(k => k.startsWith("prog."))) {
      const prog = foundry.utils.deepClone(this.document.system.progresion ?? []);
      for (const [k, v] of Object.entries(flat)) {
        if (!k.startsWith("prog.")) continue;
        const [, i, campo] = k.split(".");
        prog[Number(i)] ??= { nivel: Number(i) + 1 };
        const num = v === "" || v === null ? "" : (typeof v === "boolean" ? v : (isNaN(Number(v)) ? v : Number(v)));
        prog[Number(i)][campo] = num;
      }
      delete data.prog;
      foundry.utils.setProperty(data, "system.progresion", prog);
    }
    if (this.document.type === "arma" && data.modosTxt) {
      // Los modos vaciados se borran de verdad (una actualización normal solo fusiona claves)
      const modos = {};
      for (const [k, v] of Object.entries(data.modosTxt)) {
        if (String(v ?? "").trim()) modos[k] = String(v).trim();
        else if (this.document.system.modos?.[k] === undefined) continue;
        else if (globalThis._del) modos[k] = _del;
        else modos[`-=${k}`] = null; // v13:
      }
      foundry.utils.setProperty(data, "system.modos", modos);
      delete data.modosTxt;
    }
    return data;
  }

  static async #filaMas() {
    const prog = [...(this.document.system.progresion ?? [])];
    const ultima = prog.at(-1) ?? { nivel: 0 };
    prog.push({ ...ultima, nivel: Number(ultima.nivel) + 1, talento: false, trasfondo: false, atributo: false, poder: false });
    await this.document.update({ "system.progresion": prog });
  }
  static async #filaMenos(event, target) {
    const prog = [...(this.document.system.progresion ?? [])];
    prog.splice(Number(target.dataset.indice), 1);
    await this.document.update({ "system.progresion": prog });
  }
  /** Pegar una tabla de avance desde una hoja de cálculo o el PDF (una fila por nivel, columnas en el orden de la ambientación). */
  static async #pegarTabla() {
    const { DialogV2 } = foundry.applications.api;
    const campos = deItem(this.document).progresion?.campos ?? [];
    const txt = await DialogV2.prompt({
      window: { title: tr("vieja-escuela.UI.PegarTablaDeAvance") },
      content: `<p>${tr("vieja-escuela.UI.UnaLineaPorNivel")} <code>${tr("vieja-escuela.UI.NivelP", { p: campos.map(c => c.abbr).join(" ") })}</code>${tr("vieja-escuela.UI.SeparadoresEspaciosTabuladoresComasOPunt")}</p><textarea name="t" rows="12" style="width:100%;font-family:monospace"></textarea>`,
      ok: { label: tr("vieja-escuela.UI.Importar"), callback: (e, b) => b.form.elements.t.value }
    }).catch(() => null);
    if (!txt) return;
    if ((this.document.system.progresion ?? []).length) {
      const ok = await DialogV2.confirm({ window: { title: tr("vieja-escuela.UI.ReemplazarTabla") }, content: `<p>${tr("vieja-escuela.UI.LaClaseYaTieneLengthNiveles", { length: this.document.system.progresion.length })}</p>`, rejectClose: false });
      if (!ok) return;
    }
    // Admite el signo menos tipográfico y guiones sueltos («—» = vacío) de los PDF
    const valor = (v, dado) => {
      const t = String(v).replace(/[−–]/g, "-").replace(/^\+/, "");
      if (/^[-—]$/.test(t)) return "";
      if (dado) return t;
      return Number.isNaN(Number(t)) ? t : Number(t);
    };
    const filas = [];
    for (const l of txt.split(/\r?\n/)) {
      const p = l.trim().split(/[\s,;|]+/).filter(Boolean);
      if (!p.length) continue;
      const marca = p[0];
      const fila = { nivel: parseInt(marca), talento: /\*/.test(marca) && !/\*\*/.test(marca), trasfondo: /\*\*/.test(marca), atributo: false, poder: false };
      campos.forEach((c, i) => { const v = p[i + 1]; if (v !== undefined) fila[c.key] = valor(v, c.tipo === "dado"); });
      if (!isNaN(fila.nivel)) filas.push(fila);
    }
    await this.document.update({ "system.progresion": filas });
    ui.notifications.info(`${filas.length} niveles importados.`);
  }
  static async #ventajaMas() {
    await this.document.update({ "system.ventajas": [...(this.document.system.ventajas ?? []), { ambito: "habilidad:*", efecto: "ventaja", condicion: "" }] });
  }
  static async #ventajaMenos(event, target) {
    const l = [...this.document.system.ventajas];
    l.splice(Number(target.dataset.indice), 1);
    await this.document.update({ "system.ventajas": l });
  }
  static async #listaMas(event, target) {
    const campo = target.dataset.campo;
    await this.document.update({ [`system.${campo}`]: [...(this.document.system[campo] ?? []), ""] });
  }
  static async #listaMenos(event, target) {
    const campo = target.dataset.campo;
    const l = [...(this.document.system[campo] ?? [])];
    l.splice(Number(target.dataset.indice), 1);
    await this.document.update({ [`system.${campo}`]: l });
  }
  static async #cambiarImagen() {
    new foundry.applications.apps.FilePicker.implementation({ type: "image", current: this.document.img, callback: (p) => this.document.update({ img: p }) }).render({ force: true });
  }
  static async #usar(event) { return this.document.usar?.(event); }
}
