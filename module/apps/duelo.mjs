import { SYSTEM_ID, RUTA, escapar, firmar } from "../helpers.mjs";
import { deActor } from "../config/registry.mjs";
import { t as tr } from "../i18n.mjs";

const { DialogV2 } = foundry.applications.api;
const renderTemplate = foundry.applications.handlebars.renderTemplate;

const d20 = async (f) => (await new Roll(f).evaluate());
const atq = (a) => a.type === "pnj" ? a.system.atq : (a.system.atqDis ?? a.system.atq ?? 0);
const modDes = (a) => a.system.mods?.des ?? 0;
function armaDe(a) {
  if (a.type === "pnj") {
    const at = a.system.ataques?.find(x => /rev|pistol|rifle|katana|espada|winch/i.test(x.nombre)) ?? a.system.ataques?.[0];
    return { nombre: at?.nombre ?? tr("vieja-escuela.UI.Arma"), dano: at?.dano ?? "1d6" };
  }
  const w = a.items.find(i => i.type === "arma" && i.system.equipada) ?? a.items.find(i => i.type === "arma");
  return { nombre: w?.name ?? tr("vieja-escuela.UI.Arma"), dano: w?.system.dano ?? "1d6" };
}

/** Punto de entrada: duelo entre el actor y el objetivo marcado. */
export async function iniciarDuelo(actor) {
  const amb = deActor(actor);
  const objetivo = [...game.user.targets][0]?.actor;
  if (!objetivo) return ui.notifications.warn(tr("vieja-escuela.UI.MarcaComoObjetivoAlRivalDel"));
  const tipo = amb.subsistemas?.duelo;
  if (tipo === "oeste") return dueloOeste(actor, objetivo, amb);
  if (tipo === "japon") return dueloJapon(actor, objetivo, amb);
  return ui.notifications.info(tr("vieja-escuela.UI.EstaAmbientacionResuelveLosDuelosCon"));
}

async function pedirEstilo(a, b) {
  const opt = `<option value="normal">${tr("vieja-escuela.UI.Normal")}</option><option value="rapido">${tr("vieja-escuela.UI.DesenfundadoRapido24")}</option><option value="preciso">${tr("vieja-escuela.UI.DisparoPreciso42")}</option>`;
  return DialogV2.wait({
    window: { title: tr("vieja-escuela.UI.ElDuelo") }, classes: ["ve-dialogo", "ve-tema-oeste"],
    content: `<p class="ve-duelo-intro">${tr("vieja-escuela.UI.ElVientoArrastraUnMatojoPor")}</p>
      <div class="form-group"><label>${escapar(a.name)}</label><select name="a">${opt}</select></div>
      <div class="form-group"><label>${escapar(b.name)}</label><select name="b">${opt}</select></div>`,
    rejectClose: false,
    buttons: [{ action: "ok", label: tr("vieja-escuela.UI.Desenfundad"), default: true, callback: (e, btn) => ({ a: btn.form.elements.a.value, b: btn.form.elements.b.value }) }]
  });
}

const rango = (t) => t <= 5 ? 1 : t <= 10 ? 2 : t <= 15 ? 3 : 4;

async function dueloOeste(A, B, amb) {
  const est = await pedirEstilo(A, B);
  if (!est) return;
  const mod = { normal: [0, 0], rapido: [2, -4], preciso: [-4, 2] };
  const log = [];
  const rolls = [];
  const rapido = (x) => x.items?.some(i => i.type === "talento" && /más rápido/i.test(i.name));
  const ini = async (x, e) => { const r = await d20(`${rapido(x) ? "2d20kh" : "1d20"} + ${modDes(x) + mod[e][0]}`); rolls.push(r); return r.total; };
  const ia = await ini(A, est.a), ib = await ini(B, est.b);
  const ra = rango(ia), rb = rango(ib);
  log.push(`<strong>${tr("vieja-escuela.UI.Desenfundado")}</strong>${tr("vieja-escuela.UI.NameIaRangoRaName2Ib", { name: escapar(A.name), ia, ra, name2: escapar(B.name), ib, rb })}`);
  const pv = new Map([[A, A.system.pv.valor], [B, B.system.pv.valor]]);
  const enPie = (x) => pv.get(x) > 0 && !caidos.has(x);
  const caidos = new Set();
  const disparar = async (tirador, blanco, e) => {
    const r = await d20(`1d20 + ${atq(tirador) + mod[e][1]}`); rolls.push(r);
    const nat = r.dice[0].total;
    let f = null;
    if (nat === 1 || r.total <= 5) { log.push(`${tr("vieja-escuela.UI.NameDisparaTotal", { name: escapar(tirador.name), total: r.total })} <em>falla</em>.`); return; }
    f = r.total <= 10 ? "2d20kl" : r.total <= 15 ? "1d20" : "2d20kh";
    const dr = await d20(f); rolls.push(dr);
    const t = dr.total;
    const actual = pv.get(blanco);
    let nuevo, texto;
    if (t <= 5) { const p = (await d20("1d3")).total; nuevo = Math.max(1, actual - p); texto = tr("vieja-escuela.UI.PierdeNuevoPvYSigueEn", { nuevo: actual - nuevo }); }
    else if (t <= 10) { nuevo = actual - Math.floor(actual / 2); texto = tr("vieja-escuela.UI.PierdeLaMitadDeSusPv"); }
    else if (t <= 15) { nuevo = 1; texto = tr("vieja-escuela.UI.QuedaA1PvYCae"); caidos.add(blanco); }
    else { nuevo = 0; texto = blanco.type === "pnj" ? "cae fulminado" : "cae inconsciente"; caidos.add(blanco); }
    pv.set(blanco, nuevo);
    log.push(`${tr("vieja-escuela.UI.NameDisparaTotalDanoT", { name: escapar(tirador.name), total: r.total, t })} <strong>${escapar(blanco.name)}</strong> ${texto}.`);
  };
  // Primera andanada según rango
  if (ra === rb) { await Promise.all([disparar(A, B, est.a), disparar(B, A, est.b)]); }
  else {
    const [p, s, ep, es] = ra > rb ? [A, B, est.a, est.b] : [B, A, est.b, est.a];
    await disparar(p, s, ep);
    if (enPie(s)) await disparar(s, p, es);
  }
  let vueltas = 0;
  while (enPie(A) && enPie(B) && vueltas++ < 6) {
    log.push(`<em>${tr("vieja-escuela.UI.AmbosSiguenEnPieNuevoIntercambio")}</em>`);
    await disparar(A, B, est.a); await disparar(B, A, est.b);
  }
  for (const x of [A, B]) if (pv.get(x) !== x.system.pv.valor) await x.update({ "system.pv.valor": pv.get(x) });
  for (const x of caidos) if (pv.get(x) <= 0) await x.toggleStatusEffect?.(x.type === "pnj" ? "incapacitado" : "incapacitado", { active: true }).catch(() => null);
  if (A.type === "personaje" && (A.system.recursos?.fichaDuelo?.valor ?? 1) > 0) await A.update({ "system.recursos.fichaDuelo.valor": 0 });
  const content = await renderTemplate(`${RUTA}/templates/chat/duelo.hbs`, { tema: amb.tema, titulo: tr("vieja-escuela.UI.Duelo"), a: A, b: B, log });
  return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: A }), content, rolls, flags: { [SYSTEM_ID]: { tipo: "duelo" } } });
}

async function dueloJapon(A, B, amb) {
  const modo = await DialogV2.wait({
    window: { title: tr("vieja-escuela.UI.Duelo") }, classes: ["ve-dialogo", "ve-tema-japon"], rejectClose: false,
    content: `<p class="ve-duelo-intro">${tr("vieja-escuela.UI.DosAcerosUnInstante")}</p><div class="form-group"><label>${tr("vieja-escuela.UI.Condicion")}</label><select name="m"><option value="sangre">${tr("vieja-escuela.UI.APrimeraSangre")}</option><option value="muerte">${tr("vieja-escuela.UI.AMuerte")}</option></select></div>`,
    buttons: [{ action: "ok", label: tr("vieja-escuela.UI.Comenzar"), default: true, callback: (e, b) => b.form.elements.m.value }]
  });
  if (!modo) return;
  const log = [], rolls = [];
  // Fase 0: medir al rival (SAB 11)
  for (const [x, y] of [[A, B], [B, A]]) {
    const r = await d20(`1d20 + ${x.system.mods?.sab ?? 0}`); rolls.push(r);
    log.push(r.total >= 11 ? `${tr("vieja-escuela.UI.NameMideASuRivalSu", { name: escapar(x.name) })} <strong>${firmar(y.system.atq ?? 0)}</strong>.` : tr("vieja-escuela.UI.NameSubestimaASuRival", { name: escapar(x.name) }));
  }
  const pv = new Map([[A, A.system.pv.valor], [B, B.system.pv.valor]]);
  let vueltas = 0, sangre = false;
  while (pv.get(A) > 0 && pv.get(B) > 0 && vueltas++ < 8 && !(modo === "sangre" && sangre)) {
    const ia = await d20(`1d20 + ${modDes(A)}`), ib = await d20(`1d20 + ${modDes(B)}`); rolls.push(ia, ib);
    const simultaneo = Math.abs(ia.total - ib.total) <= 3;
    log.push(`<strong>${tr("vieja-escuela.UI.Desenvainado")}</strong>${tr("vieja-escuela.UI.TotalContraTotal2P", { total: ia.total, total2: ib.total, p: simultaneo ? tr("vieja-escuela.UI.AtacanALaVez") : "" })}`);
    const orden = simultaneo ? [[A, B], [B, A]] : ia.total > ib.total ? [[A, B], [B, A]] : [[B, A], [A, B]];
    for (const [x, y] of orden) {
      if (!simultaneo && pv.get(x) <= 0) break;
      if (!simultaneo && modo === "sangre" && sangre) break;
      const r = await d20(`1d20 + ${x.system.atq ?? 0}`); rolls.push(r);
      const w = armaDe(x);
      if (r.total < 11) { log.push(tr("vieja-escuela.UI.NameTotalElTajoNoEncuentra", { name: escapar(x.name), total: r.total })); continue; }
      const formula = r.total > 16 ? `2*(${w.dano})` : w.dano;
      const dr = await d20(formula.includes("2*") ? `${w.dano} + ${w.dano}` : formula); rolls.push(dr);
      pv.set(y, pv.get(y) - dr.total); sangre = true;
      log.push(`${tr("vieja-escuela.UI.NameTotalPNombreCausa", { name: escapar(x.name), total: r.total, p: r.total > 16 ? tr("vieja-escuela.UI.GolpePerfectoDanoDoble") : "", nombre: escapar(w.nombre) })} <strong>${dr.total}</strong> a ${escapar(y.name)}.`);
    }
  }
  for (const x of [A, B]) if (pv.get(x) !== x.system.pv.valor) await x.update({ "system.pv.valor": pv.get(x) });
  if (modo === "muerte" && pv.get(A) > 0 && pv.get(B) > 0) log.push(tr("vieja-escuela.UI.ElDueloContinuaComoUnCombate"));
  const content = await renderTemplate(`${RUTA}/templates/chat/duelo.hbs`, { tema: amb.tema, titulo: modo === "sangre" ? tr("vieja-escuela.UI.DueloAPrimeraSangre") : tr("vieja-escuela.UI.DueloAMuerte"), a: A, b: B, log });
  return ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor: A }), content, rolls, flags: { [SYSTEM_ID]: { tipo: "duelo" } } });
}

export async function accionDuelo() { /* reservado para duelos por fases interactivas */ }
