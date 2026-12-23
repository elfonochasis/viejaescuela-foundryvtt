import { SYSTEM_ID, RUTA, ATRIBUTOS, NOMBRES_ATRIBUTO, ABREV_ATRIBUTO, evaluar, maxDado, firmar, escapar, normalizar, modificador } from "../helpers.mjs";
import { deActor, compendio } from "../config/registry.mjs";
import { filaProgresion } from "../data/actor.mjs";

const { DialogV2 } = foundry.applications.api;
const renderTemplate = foundry.applications.handlebars.renderTemplate;

/** Sube de nivel: dado de aguante, recordatorios de talentos/trasfondos y nuevo valor de la tabla. */
export async function subirNivel(actor, { forzar = false } = {}) {
  const S = actor.system;
  const amb = deActor(actor);
  const R = amb.reglas ?? {};
  if (R.sinNiveles) return ui.notifications.info("Esta ambientación no usa niveles: el Director concede talentos, habilidades o trasfondos entre episodios.");
  if (!forzar && !S.puedeSubir) {
    const ok = await DialogV2.confirm({ window: { title: "Subir de nivel" }, content: `<p>${escapar(actor.name)} tiene ${S.px}/${S.pxUmbral ?? "—"} PX. ¿Subir de nivel igualmente?</p>`, rejectClose: false });
    if (!ok) return;
  }
  if (S.nivel >= (R.nivelMax ?? 99)) return ui.notifications.warn(`Nivel máximo (${R.nivelMax}) alcanzado.`);
  const nuevoNivel = S.nivel + 1;
  const upd = { "system.nivel": nuevoNivel };
  if (S.pxUmbral && S.px >= S.pxUmbral) upd["system.px"] = S.px - S.pxUmbral;
  const notas = [];
  const rolls = [];

  // Puntos de vida
  const dg = S.dg || "d6";
  const con = S.mods.con;
  const tenaz = actor.items.filter(i => i.type === "talento").reduce((s, t) => s + (t.system.pvExtraNivel || 0), 0);
  let ganancia = 0;
  switch (R.pvSubida) {
    case null: case undefined: case "": break;
    case "dg": { const r = await new Roll(`1${dg}`).evaluate(); rolls.push(r); ganancia = r.total; break; }
    case "dg+con": { const r = await new Roll(`1${dg} + ${con}`).evaluate(); rolls.push(r); ganancia = Math.max(1, r.total); break; }
    case "dg+con,min1": { const r = await new Roll(`1${dg} + ${con}`).evaluate(); rolls.push(r); ganancia = Math.max(1, r.total); break; }
    case "mitad(dg+con)": { const r = await new Roll(`1${dg} + ${con}`).evaluate(); rolls.push(r); ganancia = Math.max(1, Math.ceil(r.total / 2)); break; }
    case "eje": {
      for (const it of Object.values(S.ejes ?? {})) {
        const fila = (it.system.progresion ?? []).find(f => Number(f.nivel) === nuevoNivel);
        if (fila?.pvExtra) ganancia += Number(fila.pvExtra);
      }
      break;
    }
    case "dgReparto": {
      const r = await new Roll(`1${dg}`).evaluate(); rolls.push(r);
      const calma = (S.recursosCalc ?? []).find(x => x.maxEditable);
      if (calma) {
        const paraPv = await DialogV2.wait({
          window: { title: `Reparte ${r.total} puntos` },
          content: `<p>Has sacado <strong>${r.total}</strong> en el Dado de Aguante (${dg}). ¿Cuántos van a Puntos de Vida? El resto irá a ${escapar(calma.label)}.</p><input type="number" name="pv" value="${Math.ceil(r.total / 2)}" min="0" max="${r.total}">`,
          rejectClose: false,
          buttons: [{ action: "ok", label: "Repartir", default: true, callback: (e, b) => Math.max(0, Math.min(r.total, Number(b.form.elements.pv.value) || 0)) }]
        }) ?? r.total;
        ganancia = paraPv;
        const aCalma = r.total - paraPv;
        upd[`system.recursos.${calma.key}.max`] = (calma.max ?? 0) + aCalma;
        upd[`system.recursos.${calma.key}.valor`] = (calma.valor ?? 0) + aCalma;
        notas.push(`${calma.abbr} máximos +${aCalma}.`);
      } else ganancia = r.total;
      break;
    }
    default: { const r = await new Roll(`1${dg}`).evaluate(); rolls.push(r); ganancia = r.total; }
  }
  ganancia += tenaz;
  if (ganancia) {
    upd["system.pv.max"] = S.pv.max + ganancia;
    upd["system.pv.valor"] = S.pv.valor + ganancia;
    notas.push(`PV máximos +${ganancia} (${S.pv.max} → ${S.pv.max + ganancia}).`);
  }

  // Recordatorios de la tabla de avance
  const marcas = { talento: false, trasfondo: false, atributo: false, poder: false };
  const cambios = [];
  for (const it of Object.values(S.ejes ?? {})) {
    const nueva = (it.system.progresion ?? []).find(f => Number(f.nivel) === nuevoNivel);
    if (!nueva) continue;
    for (const k of Object.keys(marcas)) if (nueva[k]) marcas[k] = true;
    const vieja = filaProgresion(it.system.progresion, S.nivel);
    for (const c of amb.progresion?.campos ?? []) {
      if (nueva[c.key] !== undefined && vieja?.[c.key] !== nueva[c.key]) cambios.push(`${c.abbr}: ${c.tipo === "dado" ? vieja?.[c.key] ?? "—" : firmar(vieja?.[c.key] ?? 0)} → ${c.tipo === "dado" ? nueva[c.key] : firmar(nueva[c.key])}`);
    }
  }
  if (marcas.talento) notas.push("¡Nuevo talento! Elígelo de tu lista de clase.");
  if (marcas.trasfondo) notas.push("¡Nuevo trasfondo! Debe reflejar tu fama y tus andanzas.");
  if (marcas.atributo) notas.push("+1 permanente a un atributo a tu elección.");
  if (marcas.poder) notas.push("¡Nuevo poder!");
  if (amb.habilidades?.porNivel) notas.push(`Reparte ${amb.habilidades.porNivel} punto(s) de habilidad (máx. 1 por habilidad, tope ${amb.habilidades.max}).`);
  await actor.update(upd);

  const content = await renderTemplate(`${RUTA}/templates/chat/nivel.hbs`, {
    tema: amb.tema, nombre: actor.name, img: actor.img, nivel: nuevoNivel, cambios, notas, terminoNivel: amb.terminos?.nivel ?? "Nivel"
  });
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content, rolls, flags: { [SYSTEM_ID]: { tipo: "nivel" } } });
}

/** Al soltar una clase/eje sobre un personaje: sustituye la anterior y prepara el nivel 1. */
export async function alSoltarEje(actor, itemData) {
  const amb = deActor(actor);
  const eje = itemData.system?.eje || "clase";
  const previo = actor.items.find(i => i.type === "clase" && (i.system.eje || "clase") === eje);
  if (previo) {
    const iniciales = (previo.system.talentosIniciales ?? []).map(n => normalizar(n));
    const suyos = actor.items.filter(i => i.type === "talento" && iniciales.includes(normalizar(i.name)));
    const ok = await DialogV2.confirm({
      window: { title: "Cambiar " + eje },
      content: `<p>¿Sustituir <strong>${escapar(previo.name)}</strong> por <strong>${escapar(itemData.name)}</strong>?</p>${suyos.length ? `<label class="ve-check"><input type="checkbox" name="talentos" checked> Quitar también sus talentos iniciales (${suyos.map(t => escapar(t.name)).join(", ")})</label>` : ""}`,
      ok: { callback: (e, b) => ({ talentos: !!b.form?.elements?.talentos?.checked }) },
      rejectClose: false
    });
    if (!ok) return false;
    if (ok.talentos && suyos.length) await actor.deleteEmbeddedDocuments("Item", suyos.map(t => t.id));
    await previo.delete();
  }
  return true;
}

/** Tras crear el eje: PV iniciales, honor, talentos iniciales y recordatorio de elección. */
export async function prepararEje(actor, item) {
  const S = actor.system;
  const amb = deActor(actor);
  const R = amb.reglas ?? {};
  const upd = {};
  const notas = [];
  const principal = (amb.ejes.find(e => e.principal) ?? amb.ejes[0])?.key ?? "clase";
  if (S.nivel <= 1 && (item.system.eje || "clase") === principal && !S.pv.max) {
    const con = S.mods.con;
    let pv = 0;
    const dgMax = maxDado(item.system.dg || S.dg);
    switch (R.pvInicial) {
      case "pvBase+con": pv = (item.system.pvBase ?? 6) + con; break;
      case "dgMax+4+con": pv = dgMax + 4 + con; break;
      case "1d6+4+con": pv = (await new Roll("1d6 + 4").evaluate()).total + con; break;
      default: pv = dgMax + con;
    }
    pv = Math.max(1, pv);
    upd["system.pv.max"] = pv; upd["system.pv.valor"] = pv;
    notas.push(`PV iniciales: ${pv}.`);
  }
  // Ciudad: la esencia marca los PV iniciales aunque no sea el eje "principal" de combate
  if (R.pvInicial === "pvBase+con" && item.system.pvBase && !S.pv.max && !upd["system.pv.max"]) {
    const pv = Math.max(1, item.system.pvBase + S.mods.con);
    upd["system.pv.max"] = pv; upd["system.pv.valor"] = pv; notas.push(`PV iniciales: ${pv}.`);
  }
  if (item.system.honor !== null && item.system.honor !== undefined && amb.recursos.some(r => r.key === "honor")) {
    upd["system.recursos.honor.valor"] = item.system.honor;
    notas.push(`Honor inicial: ${item.system.honor}.`);
  }
  if (Object.keys(upd).length) await actor.update(upd);
  // Talentos iniciales desde el compendio de la ambientación
  const iniciales = item.system.talentosIniciales ?? [];
  if (iniciales.length) {
    const creados = await anadirTalentosPorNombre(actor, amb, iniciales);
    if (creados.length) notas.push(`Talentos: ${creados.join(", ")}.`);
  }
  if (item.system.eleccion && item.system.talentosLista?.length) {
    notas.push(`Elige ${item.system.eleccion} talento(s) entre: ${item.system.talentosLista.join(", ")}. Arrástralos desde el compendio o usa la pestaña Talentos.`);
  }
  if (notas.length) {
    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }), whisper: [game.user.id],
      content: `<div class="ve-tarjeta ve-tema-${amb.tema}"><header class="ve-tarjeta-cabecera"><h3>${escapar(item.name)}</h3><p class="ve-sub">${escapar(actor.name)}</p></header><ul class="ve-notas">${notas.map(n => `<li>${escapar(n)}</li>`).join("")}</ul></div>`
    });
  }
}

export async function anadirTalentosPorNombre(actor, amb, nombres) {
  // Busca primero en el compendio básico y después en el expandido.
  const fuentes = [];
  for (const t of ["talentos", "ext-talentos"]) {
    const pack = compendio(amb, t);
    if (pack) fuentes.push({ pack, idx: await pack.getIndex() });
  }
  if (!fuentes.length) return [];
  const docs = [];
  for (const n of nombres) {
    const base = normalizar(n);
    if (actor.items.some(i => normalizar(i.name) === base) || docs.some(d => normalizar(d.name) === base)) continue;
    for (const { pack, idx } of fuentes) {
      const e = idx.find(x => normalizar(x.name) === base);
      if (e) { docs.push((await pack.getDocument(e._id)).toObject()); break; }
    }
  }
  if (docs.length) await actor.createEmbeddedDocuments("Item", docs);
  return docs.map(d => d.name);
}

/** Generador de atributos según el método de la ambientación. */
export async function tirarAtributos(actor) {
  const amb = deActor(actor);
  const metodo = amb.atributos?.metodo ?? "3d6x7";
  const [formula, veces] = { "3d6x7": ["3d6", 7], "3d6x6": ["3d6", 6], "4d6dlx6": ["4d6dl", 6], "4d6dlx7": ["4d6dl", 7] }[metodo] ?? ["3d6", 7];
  const rolls = [];
  for (let i = 0; i < veces; i++) rolls.push(await new Roll(formula).evaluate());
  const valores = rolls.map(r => r.total).sort((a, b) => b - a);
  const usados = valores.slice(0, 6);
  const contenido = await renderTemplate(`${RUTA}/templates/dialogos/atributos.hbs`, {
    tema: amb.tema, valores, usados, descartado: veces > 6 ? valores[6] : null, metodo: formula + " × " + veces,
    atributos: ATRIBUTOS.map((a, i) => ({ key: a, label: NOMBRES_ATRIBUTO[a], abbr: ABREV_ATRIBUTO[a], sugerido: usados[i] })),
    nota: amb.atributos?.repetirSi ? `Puedes repetir si: ${amb.atributos.repetirSi}.` : ""
  });
  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }), rolls,
    content: `<div class="ve-tarjeta ve-tema-${amb.tema}"><header class="ve-tarjeta-cabecera"><h3>Atributos</h3><p class="ve-sub">${formula} × ${veces}</p></header><p class="ve-valores">${valores.map((v, i) => `<span class="${i >= 6 ? "descartado" : ""}">${v}</span>`).join("")}</p></div>`
  });
  const asignacion = await DialogV2.wait({
    window: { title: "Asignar atributos", icon: "fa-solid fa-dice" }, classes: ["ve-dialogo", `ve-tema-${amb.tema}`, `ve-amb-${amb.id}`], position: { width: 420 },
    content: contenido, rejectClose: false,
    buttons: [{ action: "ok", label: "Aplicar", default: true, callback: (e, b) => new foundry.applications.ux.FormDataExtended(b.form).object }, { action: "no", label: "Cancelar" }]
  });
  if (!asignacion || asignacion === "no") return;
  const elegidos = ATRIBUTOS.map(a => Number(asignacion[a]));
  const pool = [...usados];
  for (const v of elegidos) {
    const i = pool.indexOf(v);
    if (i < 0) return ui.notifications.error("La asignación no coincide con las tiradas: cada valor solo puede usarse una vez.");
    pool.splice(i, 1);
  }
  const upd = {};
  ATRIBUTOS.forEach((a, i) => { upd[`system.atributos.${a}.valor`] = elegidos[i]; upd[`system.atributos.${a}.temp`] = 0; });
  await actor.update(upd);
}
