/**
 * Batería de pruebas en un Foundry real, con el juego activo del mundo.
 * Uso (consola del director):  const m = await import("/ve-pruebas/suite.mjs?" + Date.now()); await m.probar();
 * Crea un PJ (dueña: el primer jugador), un PNJ en escena, un grupo y un vehículo; tira todo lo que la hoja
 * permite sin diálogos y devuelve un informe. No toca nada que no haya creado (todo lleva el prefijo «[prueba]»).
 */
const P = "[prueba]";
const espera = (ms) => new Promise(r => setTimeout(r, ms));
const SHIFT = { shiftKey: false, preventDefault() {}, stopPropagation() {} }; // los diálogos se apagan con el ajuste; Mayús los volvería a abrir

export async function probar({ jugador = null, limpiar = true } = {}) {
  const amb = game.settings.get("vieja-escuela-ve", "ambientacion");
  const inf = { amb, errores: [], avisos: [], mensajesRaros: [], hoja: {}, pasos: [], dialogos: [] };
  const paso = (t) => inf.pasos.push(t);

  // --- captura de errores
  const errOrig = console.error;
  console.error = (...a) => { inf.errores.push(a.map(x => x?.stack ?? x?.message ?? String(x)).join(" ").slice(0, 400)); errOrig.apply(console, a); };
  const alRechazo = (e) => inf.errores.push("promesa: " + (e.reason?.stack ?? e.reason?.message ?? String(e.reason)).slice(0, 400));
  const alError = (e) => inf.errores.push("error: " + (e.error?.stack ?? e.message).slice(0, 400));
  window.addEventListener("unhandledrejection", alRechazo);
  window.addEventListener("error", alError);
  const avisoOrig = ui.notifications.warn.bind(ui.notifications);
  ui.notifications.warn = (m, o) => { inf.avisos.push(String(m).slice(0, 200)); return avisoOrig(m, o); };
  const errUiOrig = ui.notifications.error.bind(ui.notifications);
  ui.notifications.error = (m, o) => { inf.errores.push("notificación: " + String(m).slice(0, 200)); return errUiOrig(m, o); };
  const msg0 = game.messages.size;
  const dlgPref = game.settings.get("vieja-escuela-ve", "dialogoTiradas");
  await game.settings.set("vieja-escuela-ve", "dialogoTiradas", false);
  // vigilante: cualquier diálogo que se abra se acepta con su botón por defecto (y se apunta)
  const vistos = new Set();
  const vigilante = setInterval(() => {
    for (const app of foundry.applications.instances.values()) {
      const el = app.element;
      if (!el || vistos.has(app.id)) continue;
      const esDialogo = app instanceof foundry.applications.api.DialogV2 || (el.classList.contains("ve-dialogo") && !el.classList.contains("ve-hoja"));
      if (!esDialogo || app.rendered === false) continue;
      const botones = [...el.querySelectorAll("button")];
      const b = botones.find(x => /^(tirar|aceptar|sí|confirmar|aplicar|ok)$/i.test(x.textContent.trim())) ?? el.querySelector("button[data-action='ok'], button[data-action='yes'], button.default, button[type=submit]");
      if (!b) continue;
      vistos.add(app.id);
      inf.dialogos.push(app.title);
      b.click();
    }
  }, 400);

  try {
    if (limpiar) await limpiarPruebas();
    const jug = jugador ? game.users.getName(jugador) : game.users.find(u => !u.isGM);
    const packs = game.packs.filter(p => p.metadata.packageName === "vieja-escuela-ve" || p.metadata.flags?.["vieja-escuela-ve"]?.ambientacion === amb)
      .filter(p => p.visible || game.user.isGM).filter(p => (p.metadata.flags?.["vieja-escuela-ve"]?.ambientacion ?? amb) === amb);
    inf.packs = packs.map(p => p.metadata.label);
    const docs = async (tipo, filtro = () => true) => {
      const out = [];
      for (const p of packs.filter(p => p.documentName === tipo)) for (const d of await p.getDocuments()) if (filtro(d)) out.push(d);
      return out;
    };
    const items = await docs("Item");
    const porTipo = (t) => items.filter(i => i.type === t);
    inf.contenido = Object.fromEntries(["clase", "talento", "poder", "arma", "armadura", "equipo", "implante", "rasgo"].map(t => [t, porTipo(t).length]));

    // --- PJ
    const a = await Actor.create({ name: `${P} PJ ${amb}`, type: "personaje", ownership: { default: 0, ...(jug ? { [jug.id]: 3 } : {}) } });
    const claves = Object.keys(a.system.atributos ?? {});
    const valores = [15, 14, 13, 12, 11, 10, 9, 8];
    await a.update(Object.fromEntries(claves.map((k, i) => [`system.atributos.${k}.valor`, valores[i] ?? 10])));
    const clases = porTipo("clase").filter(c => (c.system.eje ?? "clase") === "clase");
    const otrosEjes = porTipo("clase").filter(c => c.system.eje && c.system.eje !== "clase");
    const sh = a.sheet;
    await sh.render(true); await espera(500);
    if (clases[0]) { await sh._onDropItem(new DragEvent("drop"), clases[0]); paso(`clase ${clases[0].name}`); }
    for (const eje of [...new Set(otrosEjes.map(c => c.system.eje))]) { const c = otrosEjes.find(x => x.system.eje === eje); await sh._onDropItem(new DragEvent("drop"), c); paso(`eje ${eje}: ${c.name}`); }
    await espera(800);
    const tomar = (t, n) => porTipo(t).slice(0, n);
    const armas = porTipo("arma");
    const elegidas = [...armas.filter(w => w.system.tipo === "cac").slice(0, 2), ...armas.filter(w => w.system.tipo === "dis").slice(0, 3), ...armas.filter(w => !["cac", "dis"].includes(w.system.tipo)).slice(0, 1)];
    for (const d of [...elegidas, ...tomar("armadura", 1), ...tomar("equipo", 4), ...tomar("implante", 1), ...tomar("talento", 3), ...tomar("poder", 2), ...tomar("rasgo", 1)]) {
      try { await sh._onDropItem(new DragEvent("drop"), d); } catch (e) { inf.errores.push(`soltar ${d.type} ${d.name}: ${e.message}`); }
    }
    await espera(500);
    inf.pj = { pv: a.system.pv, nivel: a.system.nivel, items: a.items.map(i => `${i.type}:${i.name}`) };

    // --- PNJ y escena
    const best = (await docs("Actor")).filter(x => x.type === "pnj");
    let escena = game.scenes.find(s => s.name === `${P} escena`);
    if (!escena) escena = await Scene.create({ name: `${P} escena`, width: 2000, height: 1400, grid: { size: 100 } });
    await escena.activate(); await espera(2500);
    const pnjBase = best.find(b => (b.system.pv?.max ?? 0) >= 8 && (b.system.pv?.max ?? 0) <= 40) ?? best[0];
    let pnj = null, tokPnj = null;
    if (pnjBase) {
      pnj = await Actor.create({ ...pnjBase.toObject(), name: `${P} ${pnjBase.name}` });
      const [t1, t2] = await escena.createEmbeddedDocuments("Token", [(await a.getTokenDocument({ x: 400, y: 400 })).toObject(), (await pnj.getTokenDocument({ x: 700, y: 400 })).toObject()]);
      await espera(1200);
      tokPnj = canvas.tokens.placeables.find(t => t.document.actorId === pnj.id) ?? null; // el orden de creación no está garantizado
      tokPnj?.setTarget(true, { releaseOthers: true });
      paso(`PNJ ${pnjBase.name} (PV ${pnj.system.pv?.valor}/${pnj.system.pv?.max})`);
    }

    // --- tiradas del PJ
    for (const k of claves) await a.tirarAtributo(k, SHIFT);
    paso(`atributos ${claves.length}`);
    const habs = Object.keys(a.system.habilidades ?? {});
    for (const k of habs.slice(0, 6)) await a.tirarHabilidad(k, SHIFT);
    if (habs.length) paso(`habilidades ${Math.min(6, habs.length)}/${habs.length}`);
    await a.tirarIniciativaDirecta?.();
    await a.tirarInstintos?.("des", SHIFT).catch(e => inf.errores.push("instintos: " + e.message));

    // armas: atacar, tirar daño y aplicarlo
    const pvAntes = tokPnj?.actor.system.pv?.valor;
    for (const w of a.items.filter(i => i.type === "arma")) {
      const n0 = game.messages.size;
      await w.usar(SHIFT); await espera(400);
      const m = game.messages.contents.at(-1);
      if (game.messages.size === n0) { inf.avisos.push(`arma sin mensaje: ${w.name}`); continue; }
      const btn = document.querySelector(`[data-message-id="${m.id}"] button[data-ve-accion="dano"]`);
      if (btn) {
        btn.click(); await espera(900);
        const md = game.messages.contents.at(-1);
        const ap = [...document.querySelectorAll(`[data-message-id="${md.id}"] button[data-ve-accion="aplicar"]`)].find(b => !b.dataset.factor && !b.dataset.modo) ?? document.querySelector(`[data-message-id="${md.id}"] button[data-ve-accion="aplicar"]`);
        if (ap) { ap.click(); await espera(900); }
      }
    }
    if (tokPnj) paso(`daño al PNJ: ${pvAntes} → ${tokPnj.actor.system.pv?.valor}`);
    // desarmado y municiones
    const ataqueDesarmado = sh.element?.querySelector('[data-action="ataqueDesarmado"]');
    if (ataqueDesarmado) { ataqueDesarmado.dispatchEvent(new MouseEvent("click", { bubbles: true })); await espera(800); }

    // talentos, poderes, equipo con uso
    for (const it of a.items.filter(i => ["talento", "poder", "equipo", "implante"].includes(i.type))) {
      try { await it.usar(SHIFT); } catch (e) { inf.errores.push(`usar ${it.type} ${it.name}: ${e.message}`); }
      await espera(250);
    }
    paso("talentos, poderes y equipo usados");

    // daño al PJ, vendas, descanso, cordura, nivel
    await a.recibirDano(3); await espera(300);
    if (sh.element?.querySelector('[data-action="vendas"]')) { await a.aplicarVendas(); paso("vendas"); }
    await a.descansar("dia");
    const cordura = sh.element?.querySelector('[data-action="cordura"]');
    if (cordura) { await a.pruebaCordura({ event: SHIFT }).catch(e => inf.errores.push("cordura: " + e.message)); paso("cordura"); }
    for (const act of ["moral", "duelo", "conducir"]) {
      const b = sh.element?.querySelector(`[data-action="${act}"]`);
      if (b) { b.dispatchEvent(new MouseEvent("click", { bubbles: true })); await espera(1200); paso(`botón ${act}`); cerrarDialogos(inf, act); }
    }
    await a.update({ "system.px": 999999 });
    await a.subirNivel?.({ forzar: true }).then(() => paso(`nivel → ${a.system.nivel}`)).catch(e => inf.errores.push("subirNivel: " + e.message));
    await espera(800); cerrarDialogos(inf, "subirNivel");

    // --- hojas
    inf.hoja.personaje = await revisarHoja(a.sheet);
    if (pnj) {
      const hs = (tokPnj?.actor ?? pnj).sheet; await hs.render(true); await espera(600);
      const atq = hs.element.querySelector('[data-action="atacarPnj"]');
      if (atq) { atq.dispatchEvent(new MouseEvent("click", { bubbles: true })); await espera(900); cerrarDialogos(inf, "atacarPnj"); }
      inf.hoja.pnj = await revisarHoja(hs);
    }
    for (const tipo of ["grupo", "vehiculo"]) {
      const x = await Actor.create({ name: `${P} ${tipo}`, type: tipo });
      inf.hoja[tipo] = await revisarHoja(x.sheet);
    }
    const objetos = {};
    for (const it of a.items) { if (objetos[it.type]) continue; objetos[it.type] = await revisarHoja(it.sheet); }
    inf.hoja.objetos = objetos;

    // --- mensajes con datos sin rellenar
    for (const m of game.messages.contents.slice(msg0)) {
      const t = (m.flavor ?? "") + " " + m.content.replace(/<[^>]+>/g, " ");
      if (/\bundefined\b|\bNaN\b|\bnull\b|\[object Object\]|\{\{/.test(t)) inf.mensajesRaros.push(t.replace(/\s+/g, " ").trim().slice(0, 200));
    }
    inf.mensajes = game.messages.size - msg0;
  } catch (e) {
    inf.errores.push("FALLO DEL GUION: " + (e.stack ?? e.message).slice(0, 600));
  } finally {
    clearInterval(vigilante);
    await game.settings.set("vieja-escuela-ve", "dialogoTiradas", dlgPref);
    console.error = errOrig;
    window.removeEventListener("unhandledrejection", alRechazo);
    window.removeEventListener("error", alError);
    ui.notifications.warn = avisoOrig;
    ui.notifications.error = errUiOrig;
  }
  return inf;
}

function cerrarDialogos(inf, origen) {
  for (const app of foundry.applications.instances.values()) {
    if (app.element?.classList?.contains("ve-dialogo") || app instanceof foundry.applications.api.DialogV2) {
      inf.avisos.push(`diálogo abierto tras ${origen}: ${app.title}`);
      app.close();
    }
  }
}

/** Recorre las pestañas de una hoja y busca iconos rotos, poco contraste y textos cortados. */
export async function revisarHoja(sheet) {
  const r = { pestanas: [], rotas: [], contraste: [], cortes: [] };
  await sheet.render(true); await espera(700);
  const el = sheet.element;
  const tabs = [...el.querySelectorAll('.tabs [data-tab][data-group]')].map(t => [t.dataset.tab, t.dataset.group]);
  const vistas = tabs.length ? tabs : [[null, null]];
  for (const [tab, grupo] of vistas) {
    if (tab) { try { sheet.changeTab(tab, grupo); } catch (e) { r.rotas.push(`pestaña ${tab}: ${e.message}`); } await espera(250); }
    r.pestanas.push(tab ?? "única");
    revisarVista(el, r, tab ?? "única");
  }
  // URLs de máscaras e imágenes
  const urls = new Set();
  for (const e of el.querySelectorAll("*")) {
    const m = getComputedStyle(e).maskImage; if (m?.startsWith("url(")) urls.add(m.slice(5, -2));
    if (e.tagName === "IMG" && e.getAttribute("src")) urls.add(new URL(e.getAttribute("src"), location.href).href);
  }
  for (const u of urls) { if (u.startsWith("data:")) continue; const s = (await fetch(u, { method: "HEAD" })).status; if (s >= 400) r.rotas.push(`${s} ${u.replace(location.origin, "")}`); }
  r.contraste = [...new Set(r.contraste)].slice(0, 10);
  r.cortes = [...new Set(r.cortes)].slice(0, 10);
  await sheet.close();
  return r;
}

const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
const rgba = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
const lum = (a) => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(a[0]) + .7152 * f(a[1]) + .0722 * f(a[2]); };
function fondo(e) { while (e) { const cs = getComputedStyle(e); if (cs.backgroundImage !== "none" && !cs.backgroundImage.startsWith("linear-gradient(transparent")) return null; const a = rgba(cs.backgroundColor); if (a[3] > 200) return a; e = e.parentElement; } return null; }

function revisarVista(el, r, tab) {
  for (const e of el.querySelectorAll(".window-content *")) {
    if (!e.offsetParent || e.closest("[hidden]")) continue;
    if (e.getBoundingClientRect().width <= 2) continue; // texto solo para lectores de pantalla
    const texto = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (!texto) continue;
    const cs = getComputedStyle(e);
    if (cs.visibility === "hidden" || +cs.opacity < .3) continue;
    const etiqueta = `${tab}: ${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : ""} «${e.textContent.trim().slice(0, 24)}»`;
    const b = fondo(e);
    if (b) { const c = rgba(cs.color); const L1 = lum(c), L2 = lum(b); const ratio = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05); if (ratio < 3) r.contraste.push(`${etiqueta} ${ratio.toFixed(1)}`); }
    if (parseFloat(cs.fontSize) < 10.5) r.cortes.push(`${etiqueta} letra ${cs.fontSize}`);
    // cortado sin puntos suspensivos
    if (e.scrollWidth > e.clientWidth + 2 && cs.overflow !== "visible" && cs.textOverflow !== "ellipsis" && !["auto", "scroll"].includes(cs.overflowX)) r.cortes.push(`${etiqueta} cortado ${e.scrollWidth}>${e.clientWidth}`);
  }
}

export async function limpiarPruebas() {
  const ids = game.actors.filter(a => a.name.startsWith(P)).map(a => a.id);
  if (ids.length) await Actor.deleteDocuments(ids);
  const esc = game.scenes.find(s => s.name === `${P} escena`);
  if (esc) await esc.deleteEmbeddedDocuments("Token", esc.tokens.map(t => t.id));
}

/** Pasada rápida de aspecto: PJ con clase y algo de equipo, un PNJ, un grupo y un vehículo; devuelve solo los avisos de las hojas. */
export async function barrido() {
  const amb = game.settings.get("vieja-escuela-ve", "ambientacion");
  await limpiarPruebas();
  const packs = game.packs.filter(p => (p.metadata.flags?.["vieja-escuela-ve"]?.ambientacion) === amb);
  const docs = async (tipo) => (await Promise.all(packs.filter(p => p.documentName === tipo).map(p => p.getDocuments()))).flat();
  const items = await docs("Item");
  const a = await Actor.create({ name: `${P} PJ ${amb}`, type: "personaje" });
  const sh = a.sheet; await sh.render(true); await espera(400);
  const por = (t) => items.filter(i => i.type === t);
  const clase = por("clase").find(c => (c.system.eje ?? "clase") === "clase");
  for (const d of [clase, ...[...new Set(por("clase").filter(c => c.system.eje && c.system.eje !== "clase").map(c => c.system.eje))].map(e => por("clase").find(c => c.system.eje === e)),
    ...por("arma").slice(0, 3), ...por("armadura").slice(0, 1), ...por("equipo").slice(0, 3), ...por("talento").slice(0, 2), ...por("poder").slice(0, 2), ...por("implante").slice(0, 1), ...por("rasgo").slice(0, 1)].filter(Boolean))
    await sh._onDropItem(new DragEvent("drop"), d).catch(() => null);
  await espera(500);
  const out = { amb, hojas: {} };
  out.hojas.personaje = await revisarHoja(sh);
  const best = (await docs("Actor")).find(x => x.type === "pnj");
  if (best) { const p = await Actor.create({ ...best.toObject(), name: `${P} ${best.name}` }); out.hojas.pnj = await revisarHoja(p.sheet); }
  for (const t of ["grupo", "vehiculo"]) out.hojas[t] = await revisarHoja((await Actor.create({ name: `${P} ${t}`, type: t })).sheet);
  const it = a.items.find(i => i.type === "clase"); if (it) out.hojas.clase = await revisarHoja(it.sheet);
  const lista = [];
  for (const [k, r] of Object.entries(out.hojas)) for (const c of ["rotas", "contraste", "cortes"]) for (const x of r[c]) lista.push(`${k} ${c}: ${x}`);
  return { amb, avisos: lista };
}

/**
 * Edita cada campo de una hoja como lo haría un usuario (valor nuevo + «change»), la cierra, la reabre
 * y comprueba que el documento guarda el valor. Devuelve los campos que no persisten y los errores.
 */
export async function probarEdicion(doc) {
  const out = { doc: `${doc.documentName}:${doc.type}:${doc.name}`, probados: 0, fallos: [], errores: [] };
  const errOrig = console.error;
  console.error = (...a) => { out.errores.push(a.map(x => x?.message ?? String(x)).join(" ").slice(0, 300)); errOrig.apply(console, a); };
  const rech = (e) => out.errores.push("promesa: " + (e.reason?.message ?? e.reason));
  window.addEventListener("unhandledrejection", rech);
  try {
    const sheet = doc.sheet;
    await sheet.render(true); await espera(700);
    const tabs = [...sheet.element.querySelectorAll(".tabs [data-tab][data-group]")].map(t => [t.dataset.tab, t.dataset.group]);
    const esperados = new Map();
    for (const [tab, grupo] of (tabs.length ? tabs : [[null, null]])) {
      if (tab) { sheet.changeTab(tab, grupo); await espera(200); }
      const campos = [...sheet.element.querySelectorAll("input[name], select[name], textarea[name]")]
        .filter(e => e.offsetParent && !e.disabled && !e.readOnly && e.type !== "hidden" && e.type !== "file" && !e.name.startsWith("_") && !esperados.has(e.name));
      for (const el of campos) {
        if (!sheet.rendered) await sheet.render(true);
        const vivo = sheet.element.querySelector(`[name="${CSS.escape(el.name)}"]`);
        if (!vivo) continue;
        let nuevo;
        if (vivo.type === "checkbox") { vivo.checked = !vivo.checked; nuevo = vivo.checked; }
        else if (vivo.tagName === "SELECT") { const op = [...vivo.options].find(o => o.value !== vivo.value && o.value !== ""); if (!op) continue; vivo.value = op.value; nuevo = op.value; }
        else if (vivo.type === "number" || vivo.classList.contains("ve-num")) { const min = vivo.min !== "" ? +vivo.min : 0, max = vivo.max !== "" ? +vivo.max : 99; let v = Math.min(max, Math.max(min, (+vivo.value || 0) + 1)); if (v === +vivo.value) v = Math.max(min, v - 1); if (v === +vivo.value) continue; vivo.value = String(v); nuevo = v; }
        else { nuevo = `${vivo.value || ""}x`.slice(-40); vivo.value = nuevo; }
        esperados.set(vivo.name, nuevo);
        vivo.dispatchEvent(new Event("change", { bubbles: true }));
        out.probados++;
        await espera(350);
      }
    }
    await sheet.close(); await espera(300);
    await sheet.render(true); await espera(600);
    for (const [nombre, nuevo] of esperados) {
      const guardado = foundry.utils.getProperty(doc, nombre);
      const igual = typeof nuevo === "number" ? Number(guardado) === nuevo : (typeof nuevo === "boolean" ? !!guardado === nuevo : String(guardado ?? "") === String(nuevo));
      if (!igual) out.fallos.push(`${nombre}: puse ${JSON.stringify(nuevo)}, queda ${JSON.stringify(guardado)}`);
    }
    await sheet.close();
  } catch (e) { out.errores.push("FALLO DEL GUION: " + (e.stack ?? e.message).slice(0, 400)); }
  finally { console.error = errOrig; window.removeEventListener("unhandledrejection", rech); }
  out.fallos = out.fallos.slice(0, 25);
  return out;
}
