// Banco de pruebas visual: renderiza las plantillas reales con datos de los compendios
// y genera una página HTML por ambientación que imita la ventana de Foundry.
import Handlebars from "handlebars";
import fs from "node:fs";
import path from "node:path";

const SYS = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "..");
const OUT = path.join(SYS, "tools", "capturas", "html");
fs.mkdirSync(OUT, { recursive: true });
globalThis.Handlebars = Handlebars;
globalThis.foundry = { utils: { escapeHTML: s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])), getProperty: (o, p) => p.split(".").reduce((a, k) => a?.[k], o) } };
const H = await import(`${SYS}/module/helpers.mjs`);
H.registrarHelpersHandlebars();
// helpers nativos de Foundry usados en las plantillas
const ES = JSON.parse(fs.readFileSync(path.join(SYS, "lang/es.json"), "utf8"));
const buscaEs = k => k.split(".").reduce((a, x) => a?.[x], ES);
const i18n = { lang: "es", translations: ES, has: k => typeof buscaEs(k) === "string", localize: k => (typeof buscaEs(k) === "string" ? buscaEs(k) : k), format: (k, d = {}) => i18n.localize(k).replace(/\{(\w+)\}/g, (m, n) => (n in d ? d[n] : m)) };
globalThis.game = { ...(globalThis.game ?? {}), i18n };
Handlebars.registerHelper("localize", (k, o) => (o?.hash && Object.keys(o.hash).length ? i18n.format(k, o.hash) : i18n.localize(k)));

const tpl = p => Handlebars.compile(fs.readFileSync(path.join(SYS, "templates", p), "utf8"));
const temas = fs.readdirSync(`${SYS}/templates/actor/cabeceras`).map(f => f.replace(".hbs", ""));
for (const t of temas) Handlebars.registerPartial(`ve-cab-${t}`, fs.readFileSync(`${SYS}/templates/actor/cabeceras/${t}.hbs`, "utf8"));
Handlebars.registerPartial("ve-lista-objetos", fs.readFileSync(`${SYS}/templates/actor/parciales/lista-objetos.hbs`, "utf8"));
Handlebars.registerPartial("ve-efectos", fs.readFileSync(`${SYS}/templates/actor/parciales/efectos.hbs`, "utf8"));
Handlebars.registerPartial("ve-recursos", fs.readFileSync(`${SYS}/templates/actor/parciales/recursos.hbs`, "utf8"));

// Paquete de la Forja extra (VE_PAQUETE=ruta.json): se previsualiza como una ambientación más, con su aspecto personalizado
const EXTRA = process.env.VE_PAQUETE ? JSON.parse(fs.readFileSync(process.env.VE_PAQUETE, "utf8")) : null;
const packsExtra = Object.fromEntries((EXTRA?.compendios ?? []).map(c => [`${EXTRA.ambientacion.id}-${c.sufijo}`, c.documentos]));
const { variablesAspecto, reglasAspecto, cabeceraDe, iconoPestana } = await import(`${SYS}/module/config/aspecto.mjs`);
const leerPack = n => { if (packsExtra[n]) return structuredClone(packsExtra[n]); const d = `${SYS}/src/packs/${n}`; return fs.existsSync(d) ? fs.readdirSync(d).map(f => JSON.parse(fs.readFileSync(`${d}/${f}`, "utf8"))) : []; };
const ruta = s => s?.startsWith("systems/vieja-escuela-ve/") ? s.replace("systems/vieja-escuela-ve/", `${SYS}/`) : s;
const fix = o => JSON.parse(JSON.stringify(o).replaceAll("systems/vieja-escuela-ve/", `file://${SYS}/`));
const RETRATO = `file://${SYS}/icons/ui/ojo.svg`;

const cssLinks = JSON.parse(fs.readFileSync(`${SYS}/system.json`, "utf8")).styles.map(s => `<link rel="stylesheet" href="file://${SYS}/${s}">`).join("\n");
// Font Awesome: copia local si existe (FA_CSS=/ruta/all.min.css), si no, CDN.
const FA = [process.env.FA_CSS, path.join(SYS, "tools", "node_modules", "@fortawesome", "fontawesome-free", "css", "all.min.css"), "/opt/npm-tools/node_modules/@fortawesome/fontawesome-free/css/all.min.css"]
  .filter(Boolean).find(p => fs.existsSync(p));
const paginaBase = (cuerpo, extra = "") => `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="${FA ? `file://${FA}` : "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"}">
${cssLinks}
<style>
  body{margin:0;padding:20px;background:#26262a;font-family:sans-serif;display:flex;gap:20px;align-items:flex-start;flex-wrap:wrap;width:1240px}
  .application{position:relative;display:flex;flex-direction:column;box-shadow:0 0 20px #000;border-radius:6px;overflow:hidden}
  .window-header{background:#111;color:#ddd;padding:4px 10px;font-size:13px;height:30px;display:flex;align-items:center}
  .window-content{flex:1;min-height:0}
  .tab:not(.active){display:none}
  #chat{width:300px;border-radius:6px;display:flex;flex-direction:column;gap:8px;background:#1c1c1c;padding:8px}
  ${extra}
</style></head><body>${cuerpo}</body></html>`;

const sheetTpl = { cab: tpl("actor/cabecera.hbs"), nav: tpl("actor/nav.hbs"), cuerpo: tpl("actor/personaje.hbs") };
const pnjTpl = { cab: tpl("actor/cabecera-pnj.hbs"), cuerpo: tpl("actor/pnj.hbs") };
const vehTpl = { cab: tpl("actor/cabecera-vehiculo.hbs"), cuerpo: tpl("actor/vehiculo.hbs") };
const grupoTpl = { cab: tpl("actor/cabecera-grupo.hbs"), cuerpo: tpl("actor/grupo.hbs") };
const objetoTpl = tpl("chat/objeto.hbs"), aplicadoTpl = tpl("chat/dano-aplicado.hbs");
const pruebaTpl = tpl("chat/prueba.hbs"), danoTpl = tpl("chat/dano.hbs"), monedaTpl = tpl("chat/moneda.hbs");

const ICON = n => `file://${SYS}/icons/ui/${n}.svg`;
const firmar = H.firmar;

const definiciones = EXTRA ? [EXTRA.ambientacion] : fs.readdirSync(`${SYS}/ambientaciones`).map(f => JSON.parse(fs.readFileSync(`${SYS}/ambientaciones/${f}`, "utf8")));
for (const amb of definiciones) {
  const id = amb.id;
  const clases = fix(leerPack(`${id}-clases`));
  const talentos = fix(leerPack(`${id}-talentos`)).slice(0, 4);
  const equipo = fix(leerPack(`${id}-equipo`));
  const best = fix(leerPack(`${id}-bestiario`)).filter(a => a.type === "pnj");
  const clase = clases.find(c => c.system.eje === amb.ejes.find(e => e.principal).key) ?? clases[0];
  const vals = { fue: 13, des: 15, con: 11, int: 9, sab: 14, car: 7 };
  const mods = Object.fromEntries(Object.entries(vals).map(([k, v]) => [k, H.modificador(v, amb.atributos)]));
  const atributos = H.ATRIBUTOS.map(k => ({ key: k, label: H.NOMBRES_ATRIBUTO[k], abbr: H.ABREV_ATRIBUTO[k], valor: vals[k], temp: k === "sab" ? 2 : 0, mod: firmar(mods[k]), danado: k === "sab" }));
  const R = amb.reglas ?? {};
  const pestanas = [["ficha", "Ficha", "dado"], ["talentos", "Talentos", "chispa"], ["equipo", "Equipo", "mochila"], ...(amb.subsistemas?.implantes ? [["implantes", "Implantes", "chip"]] : []), ["secuelas", "Secuelas", "cicatriz"], ["progresion", "Progresión", "nivel"], ["bio", "Historia", "pluma"], ["efectos", "Efectos", "efecto"]]
    .map(([pid, label, ic], i) => ({ id: pid, label, iconoUrl: iconoPestana(amb, pid, ICON(ic)), cssClass: i === 0 ? "active" : "", active: i === 0 }));
  const tabs = Object.fromEntries(pestanas.map(p => [p.id, p]));
  const recursos = (amb.recursos ?? []).filter(r => !r.soloSi).map(r => {
    const max = typeof r.max === "number" ? r.max : (r.key === "alma" ? 4 : 3);
    const valor = Math.max(0, max - 1);
    return { ...r, valor, max, pct: Math.round(valor / max * 100), puntos: max <= 12 ? Array.from({ length: max }, (_, i) => i < valor) : null, moneda: r.uso === "moneda", contador: r.uso === "contador" };
  });
  const armas = equipo.filter(i => i.type === "arma").slice(0, 3).map(i => ({ ...i, id: i._id, desc: i.system.descripcion, sub: i.system.tipo === "dis" ? "a distancia" : "cuerpo a cuerpo", atq: "+2", modos: Object.entries(i.system.modos ?? {}).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(" · ") }));
  const ctx = {
    actor: { id: "AbC123xyz", name: { revisada: "Brunilda la Tuerta", japon: "Takeda Hanzō", pulp: "Doc Calavera", oeste: "Jack «Seis Balas» Morgan", zombies: "Marta Requena", ciudad: "Elías Vantor", peplum: "Lucius Varro", verano: "Dani Ortega", cyber: "N1KKA", arrr: "Ana «Ojo de Plata» Bonny", cosmo: "OKAFOR, Ruth", mascara: "Capitana Voltio", estrella: "Zarn Okkuru", mitos: "Prof. Amelia Hartley", saurio: "Ugga Paso Largo", conflicto: "Sgto. Elena Márquez", misterio: "Dña. Inés de Arteaga", comando: "Mike «Mamut» Kowalski" }[id] ?? "Aventurera", img: clase?.img ?? RETRATO },
    amb, tema: amb.tema, t: amb.terminos ?? {}, tabs, pestanas, destacado: recursos.find(r => r.key === amb.destacado) ?? null, editable: true, owner: true, gm: true, parcialCabecera: `ve-cab-${cabeceraDe(amb)}`, emblema: amb.emblema ?? `systems/vieja-escuela-ve/icons/emblemas/${id}.svg`,
    system: {
      nivel: 3, px: 14, pv: { valor: 9, max: 14 }, def: R.defensa?.modo === "valor" ? 15 : 13, mov: 10, prog: Object.fromEntries((amb.progresion?.campos ?? []).filter(c => ["pod", "fmag"].includes(c.key)).map(c => [c.key, c.key === "pod" ? 1 : 2])), implantesCuenta: 2,
      bio: { apodo: "la Sombra", concepto: "Superviviente", procedencia: "", notas: "" }, dinero: { valor: 120, nivel: 1 }, estado: {},
      ejes: Object.fromEntries((amb.ejes ?? []).map(e => [e.key, clases.find(c => c.system.eje === e.key) ? { ...clases.find(c => c.system.eje === e.key) } : null])),
      estadoMental: id === "mitos" ? { nombre: "Fobia", efecto: "Desventaja ante su objeto" } : null
    },
    atributos, habilidades: (amb.habilidades?.lista ?? []).map((h, i) => ({ ...h, valor: i % 3 })), usaHabilidades: !!amb.habilidades,
    puntosHabilidad: amb.habilidades ? { gastados: 5, max: amb.habilidades.max } : null,
    combate: { def: 13, atq: "+2", atqCac: "+3", atqDis: "+2", ins: R.ins !== false ? "+1" : null, mov: 10, critico: "20", usaAtq: R.atq !== false, usaIns: R.ins !== false, defLabel: R.defensa?.modo === "valor" ? "DES (a superar)" : "Defensa" },
    recursos, carga: R.carga ? { bultos: 8, max: 13, pct: 61, sobre: false } : null,
    ejes: (amb.ejes ?? []).map(e => ({ ...e, item: clases.find(c => c.system.eje === e.key) ? { ...clases.find(c => c.system.eje === e.key), id: "x" } : null })),
    principal: clase, nivelRomano: "III",
    objetos: { talentos: talentos.map((t, i) => ({ ...t, id: t._id, desc: t.system.descripcion, abierto: i === 0, sub: t.system.restriccion, tieneUsos: t.system.usos?.max > 0, usosLista: Array.from({ length: t.system.usos?.max ?? 0 }, (_, i) => i < 1), etiquetas: [t.system.usos?.max ? `${t.system.usos.max}/${t.system.usos.max} por ${t.system.usos.reinicio || "uso"}` : "", t.system.critico ? `Crítico ${t.system.critico}-20` : ""].filter(Boolean) })), poderes: [], armas, armaduras: equipo.filter(i => i.type === "armadura").slice(0, 1).map(i => ({ ...i, id: i._id, desc: i.system.descripcion })), equipo: equipo.filter(i => i.type === "equipo").slice(0, 3).map((i, n) => ({ ...i, id: i._id, desc: i.system.descripcion, abierto: n === 0, datos: [["Bultos", i.system.bultos], ["Precio", i.system.precio], ["Dado de uso", i.system.dadoUso]].filter(x => x[1]) })), implantes: [], rasgos: [], clases: [] },
    rasgosPorTipo: [], efectos: [], notasEnriquecidas: "<p>Notas de la partida.</p>", estadoMental: id === "mitos" ? { nombre: "Fobia", efecto: "x" } : null,
    trasfondos: [{ i: 0, t: "Criada entre contrabandistas" }, { i: 1, t: "Deuda con el gremio" }], trasfondosNombrados: (amb.subsistemas?.trasfondosNombrados ?? []).map(n => ({ n, valor: "" })),
    dinero: amb.dinero ?? { modo: "ninguno" }, procedencia: amb.procedencia ?? null, sub: amb.subsistemas ?? {}, instintosAtributos: H.ATRIBUTOS.map(k => ({ key: k, abbr: H.ABREV_ATRIBUTO[k] })),
    tablas: clase ? [{ nombre: clase.name, eje: clase.system.eje, id: "x", campos: (amb.progresion?.campos ?? []).filter(c => (clase.system.progresion ?? []).some(fl => fl[c.key] != null && fl[c.key] !== "")), filas: (clase.system.progresion ?? []).map(fl => ({ nivel: fl.nivel, actual: fl.nivel === 3, valores: (amb.progresion?.campos ?? []).filter(c => (clase.system.progresion ?? []).some(x => x[c.key] != null && x[c.key] !== "")).map(c => c.tipo === "dado" ? fl[c.key] : firmar(fl[c.key] ?? 0)), marcas: fl.talento ? "talento" : "" })) }] : [],
    px: { valor: 14, umbral: 20, pct: 70, puede: false, sinNiveles: !!R.sinNiveles }, notaNiveles: R.notaNiveles ?? "", sinPV: false, mostrarPoderes: true,
    extPacks: { talentos: "ext-talentos", armas: "ext-armas" }
  };
  const ventana = (clases, cab, nav, cuerpo, w = 820, h = 720) => `<div class="application sheet actor ${clases}" style="width:${w}px;height:${h}px"><header class="window-header">${ctx.actor.name}</header><section class="window-content">${cab}${nav}${cuerpo}</section></div>`;
  const hoja = ventana(`vieja-escuela ve-hoja ve-personaje ve-tema-${amb.tema} ve-amb-${id}`, sheetTpl.cab(ctx), sheetTpl.nav(ctx), sheetTpl.cuerpo(ctx), 880, 780);

  // PNJ
  const p = best.find(b => b.system.resistente) ?? best[0];
  let pnjHtml = "";
  if (p) {
    const pctx = { ...ctx, debilidades: !!amb.subsistemas?.debilidades, actor: { ...p, id: "pnj", img: p.img }, system: { ...p.system, mods: {} }, pestanas: [{ id: "perfil", label: "Perfil", iconoUrl: iconoPestana(amb, "perfil", ICON("espadas")), cssClass: "active" }, { id: "objetos", label: "Objetos", iconoUrl: iconoPestana(amb, "objetos", ICON("mochila")), cssClass: "" }, { id: "notas", label: "Notas", iconoUrl: iconoPestana(amb, "notas", ICON("pluma")), cssClass: "" }], tabs: { perfil: { cssClass: "active" }, objetos: {}, notas: {} }, usaIns: amb.reglas?.ins !== false, usaCordura: amb.cordura?.modo !== "ninguno", estresCordura: ["calma", "zombi"].includes(amb.cordura?.modo), ataques: (p.system.ataques ?? []).map((a, i) => ({ ...a, i })), objetos: { armas: [], talentos: [], poderes: [] }, notasEnriquecidas: p.system.notas, efectos: [] };
    try { pnjHtml = ventana(`vieja-escuela ve-hoja ve-pnj ve-tema-${amb.tema} ve-amb-${id}`, pnjTpl.cab(pctx), sheetTpl.nav(pctx), pnjTpl.cuerpo(pctx), 560, 520); } catch (e) { pnjHtml = `<pre style="color:red">${e.message}</pre>`; }
  }

  // Chat
  const prueba = (exito, natural) => pruebaTpl({ tema: amb.tema, titulo: "Prueba de Destreza", subtitulo: ctx.actor.name, img: ctx.actor.img, natural, total: natural + 2, dificultad: amb.dificultad?.base ?? 11, exito, critico: natural === 20, pifia: natural === 1,
    veredicto: natural === 20 ? (amb.terminos?.critico || "¡Crítico!") : natural === 1 ? (amb.terminos?.pifia || "Pifia") : exito ? (amb.terminos?.exito || "Éxito") : (amb.terminos?.fallo || "Fallo"), grado: exito ? "Superas la dificultad por 3." : "", partes: [{ etiqueta: "d20", valor: natural }, { etiqueta: "DES", valor: "+2" }], notas: ["Ventaja por trasfondo"], botones: (() => { const r = (amb.recursos ?? []).find(x => ["repetir", "ventaja", "moneda"].includes(x.uso)); return [{ accion: "repetir", etiqueta: r ? (r.uso === "moneda" ? `Lanzar ${r.label.replace(/s$/, "")}` : `Repetir gastando ${r.label}`) : "Repetir" }]; })() });
  let chat = "";
  try { chat = prueba(true, 20) + prueba(false, 1) + danoTpl({ tema: amb.tema, debilidades: !!amb.subsistemas?.debilidades, titulo: "Daño", subtitulo: armas[0]?.name ?? "Espada", total: 7, formula: "1d8+1", partes: [], botones: [{ accion: "aplicar", etiqueta: "Aplicar" }, { accion: "aplicar", etiqueta: "Mitad" }] }); } catch (e) { chat = `<pre style="color:red">${e.message}</pre>`; }
  // Segunda vista: pestañas de Talentos y Equipo con objetos desplegados
  const conTab = (tab) => ({ ...ctx, tabs: Object.fromEntries(pestanas.map(pp => [pp.id, { ...pp, cssClass: pp.id === tab ? "active" : "", active: pp.id === tab }])), pestanas: pestanas.map(pp => ({ ...pp, cssClass: pp.id === tab ? "active" : "", active: pp.id === tab })) });
  let objetosHtml = "";
  try {
    for (const tab of ["talentos", "equipo"]) { const c = conTab(tab); objetosHtml += ventana(`vieja-escuela ve-hoja ve-personaje ve-tema-${amb.tema} ve-amb-${id}`, sheetTpl.cab(c), sheetTpl.nav(c), sheetTpl.cuerpo(c), 880, 640); }
  } catch (e) { objetosHtml = `<pre style="color:red">${e.message}</pre>`; }
  // Vehículo y grupo (solo para revisión visual: tools/capturas/html/<juego>-otros.html)
  let otros = "";
  try {
    const nave = [...fix(leerPack(`${id}-bestiario`)), ...fix(leerPack(`${id}-ext-bestiario`))].find(a => a.type === "vehiculo");
    const pest = (ids) => { const l = ids.map(([pid, label, ic], i) => ({ id: pid, label, iconoUrl: ICON(ic), cssClass: i === 0 ? "active" : "" })); return { pestanas: l, tabs: Object.fromEntries(l.map(x => [x.id, x])) }; };
    if (nave) {
      const vctx = { ...ctx, ...pest([["datos", "Características", "barco"], ["batalla", "Batalla naval", "espadas"], ["notas", "Notas", "pluma"]]), actor: { ...nave, id: "veh" }, system: { ...nave.system, penalizacionTripulacion: -2 }, tamanos: ["Pequeño", "Mediano", "Grande"], notasEnriquecidas: nave.system.notas };
      otros += ventana(`vieja-escuela ve-hoja ve-vehiculo ve-tema-${amb.tema}`, vehTpl.cab(vctx), sheetTpl.nav(vctx), vehTpl.cuerpo(vctx), 620, 520);
    }
    const gctx = { ...ctx, ...pest([["miembros", "Miembros", "grupo"], ["base", "Base", "barco"], ["notas", "Notas", "pluma"]]), actor: { name: "La Banda", img: RETRATO, id: "grp" },
      system: { grito: "¡Juntos hasta el final!", reserva: { valor: 2, max: 4 }, etiquetaReserva: "Reserva", moneda: true, objetivo: "Encontrar el tesoro", trasfondo: "", vinculos: "", base: {}, notas: "" },
      pips: [true, true, false, false], miembros: [{ uuid: "a", name: ctx.actor.name, img: ctx.actor.img, pv: { valor: 9, max: 14 }, pct: 64, nivel: 3, apodo: "la Sombra", clase: clase?.name ?? "" }, { uuid: "b", name: "Brann", img: RETRATO, pv: { valor: 0, max: 11 }, pct: 0, caido: true, nivel: 2, clase: "Guerrero" }], pvGrupo: { valor: 9, max: 25 }, sub: {} };
    otros += ventana(`vieja-escuela ve-hoja ve-grupo ve-tema-${amb.tema}`, grupoTpl.cab(gctx), sheetTpl.nav(gctx), grupoTpl.cuerpo(gctx), 560, 520);
    const it = equipo.find(i => i.type === "arma");
    if (it) otros += `<div id="chat">${objetoTpl({ tema: amb.tema, item: it, descripcion: it.system.descripcion || "<p>Descripción del arma.</p>", etiquetas: ["Cuerpo a cuerpo", `Daño ${it.system.dano}`], botones: [{ accion: "usarObjeto", etiqueta: "Atacar", datos: {}, icono: "espadas" }] })}${aplicadoTpl({ tema: amb.tema, nombre: "Bandido", img: RETRATO, dano: 5, nuevo: 0, max: 5, etiqueta: "PV", notas: ["Firmeza: −1"], caido: true, deshacer: { uuid: "x", previo: {} } })}</div>`;
  } catch (e) { otros += `<pre style="color:red">${e.message}</pre>`; }
  const aspecto = EXTRA ? `.ve-amb-${id}, #chat .ve-tarjeta{${variablesAspecto(amb).join(";")}}\n${reglasAspecto(amb, { hoja: `.ve-amb-${id}.vieja-escuela`, chat: "#chat .ve-tarjeta" })}` : "";
  const pagina = (cuerpo) => paginaBase(cuerpo, aspecto);
  fs.writeFileSync(`${OUT}/${id}-otros.html`, pagina(otros).replaceAll("systems/vieja-escuela-ve/", `file://${SYS}/`));
  fs.writeFileSync(`${OUT}/${id}-objetos.html`, pagina(objetosHtml).replaceAll("systems/vieja-escuela-ve/", `file://${SYS}/`));
  fs.writeFileSync(`${OUT}/${id}.html`, pagina(`${hoja}<div id="chat">${chat}</div>${pnjHtml}`).replaceAll("systems/vieja-escuela-ve/", `file://${SYS}/`));
  console.log("ok", id, clase?.name, talentos.length, armas.length, best.length);
}

// Selector de juego que ve el DJ al crear un mundo
if (!EXTRA) {
  const orden = ["revisada", "japon", "pulp", "oeste", "zombies", "ciudad", "peplum", "verano", "cyber", "arrr", "cosmo", "mascara", "estrella", "mitos"];
  const ambs = orden.map(id => JSON.parse(fs.readFileSync(`${SYS}/ambientaciones/${id}.json`, "utf8")));
  const ctx = { primeraVez: true, seleccion: ambs[8], juegos: ambs.map(a => ({ emblema: `file://${SYS}/icons/emblemas/${a.id}.svg`, id: a.id, nombre: a.nombre, corto: a.corto, genero: a.genero, tema: a.tema, sel: a.id === "cyber" })) };
  const html = `<div id="ve-selector-ambientacion" class="application vieja-escuela ve-selector" style="width:920px;height:680px"><header class="window-header">Elige el juego de este mundo</header><section class="window-content" style="height:650px">${tpl("apps/selector.hbs")(ctx)}</section></div>`;
  fs.writeFileSync(`${OUT}/selector.html`, paginaBase(html).replaceAll("systems/vieja-escuela-ve/", `file://${SYS}/`));
}
