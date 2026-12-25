import { escapar } from "../helpers.mjs";
import { activa, deActor } from "../config/registry.mjs";

const { DialogV2 } = foundry.applications.api;

/** Herramienta del DJ para cerrar la sesión: PX, recursos por sesión/aventura y reservas de grupo. */
export async function finDeSesion() {
  if (!game.user.isGM) return ui.notifications.warn("Solo el DJ puede cerrar la sesión.");
  const amb = activa();
  const pjs = game.actors.filter(a => a.type === "personaje" && a.hasPlayerOwner);
  const rango = amb.reglas?.pxSesion ?? "0-3";
  const filas = pjs.map(a => `<tr><td><img src="${a.img}" width="28" height="28"></td><td>${escapar(a.name)}</td><td class="num">${a.system.px}${a.system.pxUmbral ? "/" + a.system.pxUmbral : ""}</td>
    <td><input type="number" name="px.${a.id}" value="${amb.reglas?.px ? 2 : 0}" min="0" max="10" ${amb.reglas?.px ? "" : "disabled"}></td></tr>`).join("");
  const res = await DialogV2.wait({
    window: { title: "Fin de sesión", icon: "fa-solid fa-moon" }, classes: ["ve-dialogo", `ve-tema-${amb.tema}`, `ve-amb-${amb.id}`], position: { width: 480 }, rejectClose: false,
    content: `<p class="hint">${amb.reglas?.px ? `Experiencia habitual: 2 PX (rango ${rango}). Valora la dificultad de los retos superados.` : "Esta ambientación no usa experiencia."}</p>
      <table class="ve-tabla"><thead><tr><th></th><th>${escapar(amb.terminos?.pj ?? "Personaje")}</th><th>PX</th><th>+PX</th></tr></thead><tbody>${filas || `<tr><td colspan="4">No hay personajes con jugador.</td></tr>`}</tbody></table>
      <label class="ve-check"><input type="checkbox" name="sesion" checked> Reiniciar recursos y talentos «por sesión»</label>
      <label class="ve-check"><input type="checkbox" name="aventura"> La aventura ha terminado (reinicia recursos «por aventura»)</label>
      ${amb.subsistemas?.grupo?.relleno === "manual"
        ? `<p class="hint">${escapar(amb.subsistemas.grupo.recurso ?? "La reserva del grupo")} se gana y se pierde jugando: no se rellena al cerrar la sesión.</p>`
        : `<label class="ve-check"><input type="checkbox" name="grupos" checked> Rellenar reservas de grupo (Continues, Puntos de Alianza…)</label>`}`,
    buttons: [{ action: "ok", label: "Cerrar la sesión", default: true, callback: (e, b) => new foundry.applications.ux.FormDataExtended(b.form).object }, { action: "no", label: "Cancelar" }]
  });
  if (!res || res === "no") return;
  const resumen = [];
  for (const a of pjs) {
    const px = Number(res[`px.${a.id}`] ?? res.px?.[a.id] ?? 0) || 0;
    const extraHeridas = deActor(a).reglas?.pxExtraPorHerida && res.aventura ? a.items.filter(i => i.type === "rasgo" && i.system.tipo === "herida").length : 0;
    const upd = {};
    if (px || extraHeridas) upd["system.px"] = a.system.px + px + extraHeridas;
    for (const r of a.system.recursosCalc ?? []) {
      if ((res.sesion && r.reinicio === "sesion") || (res.aventura && r.reinicio === "aventura")) if (r.max !== null) upd[`system.recursos.${r.key}.valor`] = r.max;
    }
    if (Object.keys(upd).length) await a.update(upd);
    for (const it of a.items) {
      const u = it.system?.usos;
      if (it.type === "talento" && u?.max && ((res.sesion && u.reinicio === "sesion") || (res.aventura && u.reinicio === "aventura"))) await it.update({ "system.usos.valor": u.max });
    }
    const listo = a.system.pxUmbral && (a.system.px + px + extraHeridas) >= a.system.pxUmbral;
    resumen.push(`<li><strong>${escapar(a.name)}</strong>: +${px + extraHeridas} PX${listo ? " — <em>¡puede subir de nivel!</em>" : ""}</li>`);
  }
  if (res.grupos) {
    // Las reservas que se ganan en la ficción (Prestigio, Moral, Favores…) no se rellenan solas
    for (const g of amb.subsistemas?.grupo?.relleno === "manual" ? [] : game.actors.filter(x => x.type === "grupo")) {
      const max = g.system.reserva.max || g.system.miembros.length;
      await g.update({ "system.reserva.valor": max, "system.reserva.max": max });
      resumen.push(`<li>${escapar(g.name)}: ${escapar(g.system.etiquetaReserva)} a ${max}.</li>`);
    }
  }
  await ChatMessage.create({
    speaker: { alias: amb.terminos?.dj ?? "DJ" },
    content: `<div class="ve-tarjeta ve-tema-${amb.tema}"><header class="ve-tarjeta-cabecera"><h3>Fin de la sesión</h3><p class="ve-sub">${escapar(amb.corto)}</p></header><ul class="ve-notas">${resumen.join("")}</ul></div>`
  });
}
