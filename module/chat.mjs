import { SYSTEM_ID } from "./helpers.mjs";
import { deActor } from "./config/registry.mjs";
import { lanzarMoneda, repetirDesdeMensaje, tirarSimple } from "./dice/motor.mjs";
import { t as tr } from "./i18n.mjs";

const SOCKET = `system.${SYSTEM_ID}`;

/** Aplica daño o curación a un actor; si no es nuestro, lo pide al DJ por socket. */
export async function aplicarA(uuid, cantidad, modo = "dano") {
  const doc = await fromUuid(uuid);
  const actor = doc?.actor ?? doc;
  if (!actor) return;
  if (actor.isOwner) return ejecutarAplicacion(actor, cantidad, modo);
  if (!game.users.activeGM) return ui.notifications.warn(tr("vieja-escuela.UI.NoHayNingunDjConectadoPara"));
  game.socket.emit(SOCKET, { accion: "aplicar", uuid: actor.uuid, cantidad, modo });
  ui.notifications.info(tr("vieja-escuela.UI.PeticionEnviadaAlP", { p: deActor(actor).terminos?.dj ?? "DJ" }));
}

async function ejecutarAplicacion(actor, cantidad, modo) {
  if (modo === "curar") return actor.curar(cantidad);
  return actor.recibirDano(cantidad, { debilidad: modo === "debilidad" });
}

export function registrarSocket() {
  game.socket.on(SOCKET, async (data) => {
    if (!game.users.activeGM?.isSelf) return;
    if (data.accion === "aplicar") {
      // lo pide otro cliente: solo los modos y cifras que pueden salir de una tarjeta
      const cantidad = Number(data.cantidad);
      if (!["dano", "curar", "debilidad"].includes(data.modo) || !Number.isInteger(cantidad) || cantidad < 0 || cantidad > 999) return;
      if (typeof data.uuid !== "string") return;
      data.cantidad = cantidad;
      const actor = await fromUuid(data.uuid);
      if (actor) await ejecutarAplicacion(actor, data.cantidad, data.modo);
    }
  });
}

function datosBoton(btn) {
  try {
    return JSON.parse(btn.dataset.veDatos || "{}");
  } catch (e) {
    return {};
  }
}

function actorJugador() {
  return canvas?.tokens?.controlled?.[0]?.actor ?? game.user.character ?? null;
}

/** Acciones de los botones de las tarjetas de chat. */
const ACCIONES = {
  async dano(message, d) {
    const autor = d.actorUuid ? await fromUuid(d.actorUuid) : null;
    if (autor && !autor.isOwner) return ui.notifications.warn(tr("vieja-escuela.UI.SoloQuienControlaAlAtacantePuede"));
    const { tirarDano } = await import("./dice/ataque.mjs");
    return tirarDano(d);
  },
  async danoFormula(message, d) {
    const actor = d.actorUuid ? await fromUuid(d.actorUuid) : null;
    return tirarSimple({ actor, formula: d.formula, titulo: d.nombre ?? tr("vieja-escuela.UI.Dano"), subtitulo: tr("vieja-escuela.UI.Dano"),
      botones: [{ accion: "aplicarDanoTotal", etiqueta: tr("vieja-escuela.UI.AplicarAObjetivos"), datos: {}, icono: "espadas" }] });
  },
  async aplicar(message, d, btn) {
    const total = message.getFlag(SYSTEM_ID, "total") ?? 0;
    const factor = Number(btn.dataset.factor ?? d.factor ?? 1);
    const cantidad = Math.floor(total * factor);
    const modo = btn.dataset.modo ?? "dano";
    // Por objetivo concreto; si no, las fichas seleccionadas; si no hay, las marcadas como objetivo
    let objetivos = d.uuid ? [d.uuid] : canvas.tokens.controlled.map(t => t.actor?.uuid).filter(Boolean);
    if (!objetivos.length) objetivos = [...game.user.targets].map(t => t.actor?.uuid).filter(Boolean);
    if (!objetivos.length) return ui.notifications.warn(tr("vieja-escuela.UI.SeleccionaOMarcaFichasEnEl"));
    for (const u of objetivos) await aplicarA(u, cantidad, modo);
  },
  async aplicarDanoTotal(message) {
    const total = message.getFlag(SYSTEM_ID, "total") ?? 0;
    const objetivos = [...game.user.targets].map(t => t.actor?.uuid).filter(Boolean);
    const lista = objetivos.length ? objetivos : canvas.tokens.controlled.map(t => t.actor?.uuid).filter(Boolean);
    if (!lista.length) return ui.notifications.warn(tr("vieja-escuela.UI.MarcaObjetivosOSeleccionaFichas"));
    for (const u of lista) await aplicarA(u, total, "dano");
  },
  async moneda(message, d) {
    const actor = await fromUuid(message.getFlag(SYSTEM_ID, "actorUuid"));
    if (!actor?.isOwner) return ui.notifications.warn(tr("vieja-escuela.UI.NoControlasAEstePersonaje"));
    return lanzarMoneda({ actor, recurso: d.recurso, grupoUuid: d.grupo, mensajeOrigen: message });
  },
  async repetir(message, d) {
    const actor = await fromUuid(message.getFlag(SYSTEM_ID, "actorUuid"));
    if (!actor?.isOwner) return;
    const t = actor.items.get(d.item);
    if (!t || t.system.usos.valor <= 0) return ui.notifications.warn(tr("vieja-escuela.UI.NoQuedanUsos"));
    await t.update({ "system.usos.valor": t.system.usos.valor - 1 });
    const ventaja = /suerte/i.test(t.name) && /pulp|estrella/.test(deActor(actor).id) ? 1 : 0;
    return repetirDesdeMensaje(message, { ventaja, notas: [tr("vieja-escuela.UI.NameRepeticion", { name: t.name })] });
  },
  async repetirConRecurso(message, d) {
    const actor = await fromUuid(message.getFlag(SYSTEM_ID, "actorUuid"));
    if (!actor?.isOwner) return;
    const ok = await actor.gastarRecurso(d.recurso, 1);
    if (!ok) return;
    const datos = message.getFlag(SYSTEM_ID, "datos") ?? {};
    if (datos.revertir) {
      const sab = actor.system.atributos.sab;
      await actor.update({ "system.atributos.sab.temp": Math.max(0, sab.temp - (datos.revertir.temp || 0)), "system.atributos.sab.valor": sab.valor + (datos.revertir.perm || 0) });
    }
    return actor.pruebaCordura({ dificultad: datos.dificultad, perdida: datos.perdida, origen: `${datos.origen ?? ""} (repetición)` });
  },
  async tabla(message, d) {
    const actorUuid = message.getFlag(SYSTEM_ID, "actorUuid");
    const actor = actorUuid ? await fromUuid(actorUuid) : null;
    const { tirarTablaAmb } = await import("./dice/cordura.mjs");
    return tirarTablaAmb(actor ? deActor(actor) : deActor(null), d.tabla, { actor });
  },
  async cordura(message, d) {
    const actor = actorJugador();
    if (!actor || actor.type !== "personaje") return ui.notifications.warn(tr("vieja-escuela.UI.SeleccionaTuFichaOAsignaUn"));
    return actor.pruebaCordura({ dificultad: d.dificultad, perdida: d.perdida, origen: d.origen });
  },
  async instintos(message, d) {
    const actor = actorJugador();
    if (!actor) return ui.notifications.warn(tr("vieja-escuela.UI.SeleccionaTuFicha"));
    return actor.tirarInstintos(d.atributo ?? "des", null, { dificultad: d.dificultad, subtitulo: d.origen ?? "" });
  },
  async deshacer(message, d, btn) {
    const actor = d.uuid ? await fromUuid(d.uuid) : null;
    if (!actor) return;
    if (!actor.isOwner) return ui.notifications.warn(tr("vieja-escuela.UI.SoloElDjOQuienControla"));
    await actor.deshacerDano(d.previo ?? {});
    btn.closest(".ve-tarjeta")?.classList.add("deshecho");
    btn.replaceWith(Object.assign(document.createElement("span"), { className: "hint", textContent: "Deshecho." }));
    if (message.isOwner) await message.update({ content: message.content.replace(/<footer class="ve-botones ve-botones-mini">[\s\S]*?<\/footer>/, '<p class="hint">Daño deshecho.</p>') }).catch(() => null);
  },
  /** Botones de la tarjeta de un objeto enviado al chat: usar, atacar, dado de uso. */
  async usarObjeto(message, d) {
    const item = d.uuid ? await fromUuid(d.uuid) : null;
    if (!item) return ui.notifications.warn(tr("vieja-escuela.UI.ElObjetoYaNoExiste"));
    if (!item.isOwner) return ui.notifications.warn(tr("vieja-escuela.UI.NoControlasEsteObjeto"));
    if (d.modo === "dadoUso") return item.tirarDadoUso();
    return item.usar(null);
  },
  async duelo(message, d, btn) {
    const { accionDuelo } = await import("./apps/duelo.mjs");
    return accionDuelo(message, d, btn);
  }
};

export function registrarChat() {
  Hooks.on("renderChatMessageHTML", (message, html) => {
    const raiz = html instanceof HTMLElement ? html : html?.[0];
    if (!raiz) return;
    // El color del tema también envuelve la burbuja completa del mensaje
    const tarjeta = raiz.querySelector(".ve-tarjeta");
    if (tarjeta) {
      raiz.classList.add("ve-mensaje");
      const tema = [...tarjeta.classList].find(c => c.startsWith("ve-tema-"));
      if (tema) raiz.classList.add(tema);
    }
    for (const btn of raiz.querySelectorAll("[data-ve-accion]")) {
      btn.addEventListener("click", async (ev) => {
        ev.preventDefault();
        const fn = ACCIONES[btn.dataset.veAccion];
        if (!fn) return;
        btn.disabled = true;
        try {
          await fn(message, datosBoton(btn), btn);
        } catch (err) {
          console.error(err);
          ui.notifications.error(tr("vieja-escuela.UI.ViejaEscuelaMessage", { message: err.message }));
        } finally {
          btn.disabled = false;
        }
      });
    }
    // Los objetos enviados al chat se pueden arrastrar a una hoja, a otro compendio o a la barra de macros
    const objeto = raiz.querySelector(".ve-objeto-chat[data-ve-item-uuid]");
    if (objeto?.dataset.veItemUuid) {
      const cab = objeto.querySelector(".ve-tarjeta-cabecera");
      cab.draggable = true;
      cab.classList.add("ve-arrastrable");
      cab.dataset.tooltip = tr("vieja-escuela.UI.ArrastraloAUnaHojaParaAnadirlo");
      cab.addEventListener("dragstart", (ev) => {
        ev.dataTransfer.setData("text/plain", JSON.stringify({ type: "Item", uuid: objeto.dataset.veItemUuid }));
      });
    }
    // Resaltar al pasar sobre un objetivo
    for (const el of raiz.querySelectorAll("[data-ve-objetivo]")) {
      el.addEventListener("mouseenter", async () => {
        const doc = await fromUuid(el.dataset.veObjetivo);
        const tok = (doc?.actor ?? doc)?.getActiveTokens?.()[0];
        tok?._onHoverIn?.(new Event("mouseenter"), { hoverOutOthers: true });
      });
      el.addEventListener("mouseleave", async () => {
        const doc = await fromUuid(el.dataset.veObjetivo);
        const tok = (doc?.actor ?? doc)?.getActiveTokens?.()[0];
        tok?._onHoverOut?.(new Event("mouseleave"));
      });
    }
  });
}
