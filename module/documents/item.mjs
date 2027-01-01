import { SYSTEM_ID, RUTA, escapar, degradarDado, ABREV_ATRIBUTO } from "../helpers.mjs";
import { deItem, idActiva } from "../config/registry.mjs";
import { tirarPrueba, tirarSimple } from "../dice/motor.mjs";
import { t as tr } from "../i18n.mjs";

const renderTemplate = foundry.applications.handlebars.renderTemplate;

export class VEItem extends Item {
  get amb() {
    return deItem(this);
  }

  async _preCreate(data, options, user) {
    if ((await super._preCreate(data, options, user)) === false) return false;
    if (!this.getFlag(SYSTEM_ID, "ambientacion") && !this.parent) {
      this.updateSource({ [`flags.${SYSTEM_ID}.ambientacion`]: idActiva() });
    }
    // Regla «Dado de munición»: un arma a distancia que llega a una hoja sin dado propio empieza con d6 (o el que fije el juego)
    const R = this.parent ? this.amb?.reglas : null;
    if (this.type === "arma" && R?.dadoMunicion && this.system.tipo === "dis" && !this.system.arrojadiza && !this.system.dadoMunicion) {
      this.updateSource({ "system.dadoMunicion": typeof R.dadoMunicion === "string" ? R.dadoMunicion : "d6" });
    }
  }

  /** Muestra el objeto en el chat con su descripción. */
  async mostrar() {
    const amb = this.amb;
    const descripcion = await foundry.applications.ux.TextEditor.implementation.enrichHTML(this.system.descripcion ?? "", { relativeTo: this });
    const botones = [];
    if (this.parent) {
      const uuid = this.uuid;
      if (this.type === "arma") botones.push({ accion: "usarObjeto", etiqueta: tr("vieja-escuela.UI.Atacar"), datos: { uuid }, icono: "espadas" });
      if (this.type === "poder") botones.push({ accion: "usarObjeto", etiqueta: this.system.curacion ? tr("vieja-escuela.UI.Curar") : tr("vieja-escuela.UI.Usar"), datos: { uuid }, icono: "chispa" });
      if (this.type === "equipo" && this.system.dadoUso) botones.push({ accion: "usarObjeto", etiqueta: tr("vieja-escuela.UI.DadoDeUsoDadouso", { dadoUso: this.system.dadoUso }), datos: { uuid, modo: "dadoUso" }, icono: "dado" });
      if (this.type === "equipo" && this.system.cura) botones.push({ accion: "usarObjeto", etiqueta: tr("vieja-escuela.UI.UsarCuraCura", { cura: this.system.cura }), datos: { uuid }, icono: "corazon" });
      if (this.type === "talento" && (this.system.usos?.max > 0 || this.system.coste?.recurso)) botones.push({ accion: "usarObjeto", etiqueta: tr("vieja-escuela.UI.Usar"), datos: { uuid }, icono: "chispa" });
    }
    const content = await renderTemplate(`${RUTA}/templates/chat/objeto.hbs`, { tema: amb.tema, item: this, descripcion, etiquetas: this.etiquetas(), botones });
    return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: this.parent }), content, flags: { [SYSTEM_ID]: { tipo: "objeto" } } });
  }

  etiquetas() {
    const s = this.system;
    const t = [];
    switch (this.type) {
      case "arma":
        t.push(s.tipo === "dis" ? "Distancia" : tr("vieja-escuela.UI.CuerpoACuerpo"), tr("vieja-escuela.UI.DanoDano", { dano: s.dano }));
        if (s.alcance) t.push(`${s.alcance} m`);
        if (s.trabado) t.push(tr("vieja-escuela.UI.TrabadoTrabado", { trabado: s.trabado === 1 ? "1" : "1-" + s.trabado }));
        if (s.defensaBono) t.push(tr("vieja-escuela.UI.DefDefensabono", { defensaBono: s.defensaBono }));
        if (s.categoria) t.push(s.categoria);
        break;
      case "armadura": t.push(tr("vieja-escuela.UI.DefDef2", { def: s.def }), s.tipo); break;
      case "talento":
        if (s.restriccion) t.push(s.restriccion);
        if (s.coste?.recurso) t.push(tr("vieja-escuela.UI.CosteCantidadP", { cantidad: s.coste.cantidad, p: s.coste.recurso.toUpperCase() }));
        if (s.usos?.max) t.push(tr("vieja-escuela.UI.ValorMaxPorP", { valor: s.usos.valor, max: s.usos.max, p: s.usos.reinicio || "uso" }));
        if (s.critico) t.push(tr("vieja-escuela.UI.CriticoCritico20", { critico: s.critico }));
        break;
      case "poder":
        if (s.coste?.cantidad) t.push(`${s.coste.cantidad} ${s.coste.recurso.toUpperCase()}`);
        if (s.dano) t.push(`${s.curacion ? "Cura" : tr("vieja-escuela.UI.Dano")} ${s.dano}`);
        if (s.clase) t.push(s.clase);
        if (s.cordura?.dificultad) t.push(tr("vieja-escuela.UI.CorduraDificultadPerdida", { dificultad: s.cordura.dificultad, perdida: s.cordura.perdida }));
        break;
      case "equipo":
        if (s.dadoUso) t.push(tr("vieja-escuela.UI.DadoDeUsoDadouso", { dadoUso: s.dadoUso }));
        if (s.cura) t.push(tr("vieja-escuela.UI.CuraCura", { cura: s.cura }));
        if (s.precio) t.push(s.precio);
        break;
      case "implante": t.push(s.alma ? `−${s.alma} Alma` : tr("vieja-escuela.UI.SinCosteDeAlma")); if (s.averiado) t.push("Averiado"); break;
    }
    return t.filter(Boolean);
  }

  /** Acción principal desde la hoja. */
  async usar(event) {
    const actor = this.parent;
    switch (this.type) {
      case "arma": {
        const { atacar } = await import("../dice/ataque.mjs");
        return atacar(actor, this, { event });
      }
      case "equipo":
        if (this.system.dadoUso) return this.tirarDadoUso();
        if (this.system.cura && actor) {
          if (this.system.cantidad <= 0) return ui.notifications.warn(tr("vieja-escuela.UI.NameNoTeQuedaNinguno", { name: this.name }));
          const { total } = await tirarSimple({ actor, formula: this.system.cura, titulo: this.name, subtitulo: tr("vieja-escuela.UI.Curacion") });
          await actor.curar(total, { motivo: this.name });
          if (this.system.cantidad > 0) await this.update({ "system.cantidad": this.system.cantidad - 1 });
          return;
        }
        return this.mostrar();
      case "talento": return this.usarTalento(event, { yaMostrado: event === null });
      case "poder": return this.usarPoder(event);
      default: return this.mostrar();
    }
  }

  async usarTalento(event, { yaMostrado = false } = {}) {
    const actor = this.parent;
    const s = this.system;
    if (s.accion === "transferirEsencia") return actor.transferirEsencia();
    if (s.usos?.max > 0 && s.usos.valor <= 0) return ui.notifications.warn(tr("vieja-escuela.UI.NameNoQuedanUsos", { name: this.name }));
    // Primero el coste: si no se puede pagar, no se gasta el uso
    if (s.coste?.recurso && s.coste.cantidad && actor) {
      const ok = await actor.gastarRecurso(s.coste.recurso, s.coste.cantidad);
      if (!ok) return;
    }
    if (s.usos?.max > 0) await this.update({ "system.usos.valor": s.usos.valor - 1 });
    if (s.manoDelMuerto && actor) {
      // Afortunado: 3d20 y guardar los dos mejores
      const r = await new Roll("3d20").evaluate();
      const v = r.dice[0].results.map(x => x.result).sort((a, b) => b - a).slice(0, 2);
      await actor.update({ "system.estado.manoDelMuerto": v });
      await r.toMessage({ speaker: ChatMessage.getSpeaker({ actor }), flavor: `${this.name}: guardas ${v.join(" y ")}` });
      return;
    }
    if (yaMostrado) {
      const usos = s.usos?.max > 0 ? tr("vieja-escuela.UI.LeQuedanValorMax", { valor: this.system.usos.valor, max: s.usos.max }) : "";
      return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<div class="ve-tarjeta ve-tema-${this.amb.tema} ve-mini"><p>${tr("vieja-escuela.UI.Usa")} <strong>${escapar(this.name)}</strong>.${usos}</p></div>` });
    }
    return this.mostrar();
  }

  async usarPoder(event) {
    const actor = this.parent;
    const s = this.system;
    const amb = this.amb;
    if (s.activo && s.coste?.recurso && s.coste.cantidad) {
      const ok = await actor.gastarRecurso(s.coste.recurso, s.coste.cantidad);
      if (!ok) return;
    }
    const datos = actor?.getRollData?.() ?? {};
    const notas = [];
    if (s.escala === "fmag" && actor?.system?.prog?.fmag) notas.push(tr("vieja-escuela.UI.FuerzaMagicaFmagPorCadaPod", { fmag: actor.system.prog.fmag }));
    if (amb.reglas?.salvacionConjuro) notas.push(tr("vieja-escuela.UI.SalvacionDeLosObjetivosInstintosContra", { p: 10 + (actor?.system?.nivel ?? 1) }));
    // Prueba de poder (Vieja Estrella) o ataque mental (Vieja Máscara)
    if (s.tipo === "mistico" && actor) {
      const at = s.atributo || "sab";
      await tirarPrueba({
        actor, tipo: "poder", titulo: this.name, subtitulo: tr("vieja-escuela.UI.PruebaDePoder"), event, notas,
        partes: [{ etiqueta: "POD", valor: Number(actor.system.prog?.pod) || 0, siempre: true }, { etiqueta: ABREV_ATRIBUTO[at], valor: actor.system.mods[at], siempre: true }],
        ambitos: ["poder"]
      });
    } else if (s.ataque === "mental" && actor) {
      const objetivo = [...game.user.targets][0]?.actor;
      const dc = objetivo ? 10 + (objetivo.system.mods?.sab ?? 0) : null;
      const r = await tirarPrueba({
        actor, tipo: "poder", titulo: this.name, subtitulo: tr("vieja-escuela.UI.AtaqueMental"), event, dificultad: dc, notas,
        partes: [{ etiqueta: "ATQ", valor: actor.system.atq, siempre: true }, { etiqueta: "INT", valor: actor.system.mods.int, siempre: true }],
        botones: s.dano ? [{ accion: "danoFormula", etiqueta: tr("vieja-escuela.UI.DanoMental"), datos: { formula: s.dano, actorUuid: actor.uuid, nombre: this.name }, icono: "cerebro" }] : []
      });
    } else if (s.ataque === "dis" && actor && s.dano) {
      await tirarPrueba({
        actor, tipo: "ataque", titulo: this.name, subtitulo: tr("vieja-escuela.UI.PoderADistancia"), event,
        dificultad: [...game.user.targets][0]?.actor?.system?.def ?? null,
        partes: [{ etiqueta: "ATQ", valor: actor.system.atqDis, siempre: true }], ambitos: ["ataque:dis"],
        botones: [{ accion: "danoFormula", etiqueta: tr("vieja-escuela.UI.Dano"), datos: { formula: s.dano, actorUuid: actor.uuid, nombre: this.name }, icono: "fuego" }]
      });
    } else if (s.dano && actor) {
      const formula = String(s.dano).replace(/@nivel/g, actor.system.nivel ?? 1);
      const { total } = await tirarSimple({ actor, formula, datos, titulo: this.name, subtitulo: s.curacion ? tr("vieja-escuela.UI.Curacion") : tr("vieja-escuela.UI.Dano"), notas,
        botones: s.curacion ? [] : [{ accion: "aplicarDanoTotal", etiqueta: tr("vieja-escuela.UI.AplicarAObjetivos"), datos: {}, icono: "espadas" }] });
      if (s.curacion) await actor.curar(total, { motivo: this.name });
    } else {
      await this.mostrar();
    }
    // Magia peligrosa: prueba de cordura
    if (s.cordura?.dificultad && actor) await actor.pruebaCordura({ dificultad: s.cordura.dificultad, perdida: s.cordura.perdida, origen: `Lanzar ${this.name}` });
  }

  /** Dado de uso: con 1-2 baja un escalón; con d4 y 1-2, se agota. */
  async tirarDadoUso() {
    const dado = this.system.dadoUso;
    if (!dado) return;
    const roll = await new Roll(`1${dado}`).evaluate();
    let texto = tr("vieja-escuela.UI.SigueEnDado", { dado });
    let agotado = false;
    if (roll.total <= 2) {
      const nuevo = degradarDado(dado);
      if (nuevo) texto = tr("vieja-escuela.UI.BajaANuevo", { nuevo });
      else { texto = tr("vieja-escuela.UI.Agotado"); agotado = true; }
      await this.update({ "system.dadoUso": nuevo });
    }
    const amb = this.amb;
    const content = `<div class="ve-tarjeta ve-tema-${amb.tema} ve-dado-uso"><header class="ve-tarjeta-cabecera"><h3>${escapar(this.name)}</h3><p class="ve-sub">${tr("vieja-escuela.UI.DadoDeUsoDado", { dado })}</p></header>${await roll.render()}<p class="ve-veredicto ${agotado ? "fallo" : roll.total <= 2 ? "aviso" : "exito"}">${texto}</p></div>`;
    return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: this.parent }), content, rolls: [roll] });
  }
}
