import { escapar } from "../helpers.mjs";
import { ajuste } from "../config/settings.mjs";
import { t } from "../i18n.mjs";

export class VECombatant extends Combatant {
  /** Cada actor calcula su propia fórmula (orden por DES, d20+DES, DES+nivel, iniciativa fija…). */
  _getInitiativeFormula() {
    return this.actor?.system?.iniciativaFormula || super._getInitiativeFormula();
  }
}

/** Ganchos de combate: guardia abierta, cuenta atrás de agonía, limpieza al acabar. */
export function registrarGanchosCombate() {
  Hooks.on("updateCombat", async (combat, changed) => {
    if (!game.users.activeGM?.isSelf) return;
    if (!("turn" in changed) && !("round" in changed)) return;
    // Al empezar el turno de un combatiente, se recompone de la pifia
    const actual = combat.combatant?.actor;
    if (actual?.statuses?.has("guardia-abierta") && ajuste("guardiaAbierta")) {
      await actual.toggleStatusEffect("guardia-abierta", { active: false }).catch(() => null);
    }
    // Apuntar y correr duran hasta el siguiente turno de quien lo hizo
    for (const st of ["apuntando", "en-carrera"]) if (actual?.statuses?.has(st)) await actual.toggleStatusEffect(st, { active: false }).catch(() => null);
    // Cuenta atrás de agonía al cambiar de asalto
    if ("round" in changed && ajuste("cuentaAtras")) {
      for (const c of combat.combatants) {
        const a = c.actor;
        if (!a || a.type !== "personaje") continue;
        const ag = a.system.estado?.agonia;
        // Sin cuenta (o ya agotada), con PV o estabilizado: no hay nada que descontar
        if (ag === null || ag === undefined || ag <= 0 || a.system.pv.valor > 0 || a.system.estado.estabilizado) continue;
        const resto = ag - 1;
        await a.update({ "system.estado.agonia": resto });
        const amb = a.amb;
        const txt = resto > 0
          ? `<strong>${escapar(a.name)}</strong> ${t("vieja-escuela.UI.SeDesangraLeQuedan")} <strong>${resto}</strong> ${t("vieja-escuela.UI.PParaRecibirAyuda", { p: amb.terminos?.asaltos ?? "asaltos" })}`
          : `<strong>${escapar(a.name)}</strong> ${t("vieja-escuela.UI.NoHaRecibidoAyudaATiempo", { p: amb.reglas?.muerteNota ?? t("vieja-escuela.UI.HaMuerto") })}`;
        await ChatMessage.create({ content: `<div class="ve-tarjeta ve-tema-${amb.tema} ve-mini ve-alerta"><p>${txt}</p></div>`, speaker: { alias: amb.terminos?.dj ?? "DJ" } });
        if (resto <= 0) await c.update({ defeated: true }).catch(() => null);
      }
    }
  });

  Hooks.on("deleteCombat", async (combat) => {
    if (!game.users.activeGM?.isSelf) return;
    for (const c of combat.combatants) {
      const a = c.actor;
      if (!a) continue;
      if (a.type === "personaje" && a.system.estado?.vendasUsadas) await a.update({ "system.estado.vendasUsadas": false });
      for (const it of a.items) {
        if (it.type === "talento" && ["combate", "escena"].includes(it.system.usos.reinicio) && it.system.usos.valor < it.system.usos.max) await it.update({ "system.usos.valor": it.system.usos.max });
      }
      for (const s of ["guardia-abierta", "apuntando", "en-carrera", "arma-trabada", "encasquillado"]) if (a.statuses?.has(s)) await a.toggleStatusEffect(s, { active: false }).catch(() => null);
    }
  });
}
