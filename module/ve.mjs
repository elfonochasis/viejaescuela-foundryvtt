/**
 * Vieja Escuela — sistema para Foundry VTT (v13-v14).
 * Un núcleo de reglas común y catorce ambientaciones descritas como datos.
 */
import { ID_ANTIGUO, SYSTEM_ID, RUTA, registrarHelpersHandlebars, escapar } from "./helpers.mjs";
import { registrarAjustes, ajuste } from "./config/settings.mjs";
import { activa, obtener, todas, deActor, invalidarCache, cadenaActiva, ambientacionDePack } from "./config/registry.mjs";
import { SelectorAmbientacion, ambientacionElegida } from "./apps/selector.mjs";
import { variablesAspecto, reglasAspecto } from "./config/aspecto.mjs";
import { ESTADOS } from "./config/ambientaciones.mjs";
import { PersonajeData, PnjData, VehiculoData, GrupoData } from "./data/actor.mjs";
import { ClaseData, TalentoData, PoderData, ArmaData, ArmaduraData, EquipoData, ImplanteData, RasgoData } from "./data/item.mjs";
import { VEActor } from "./documents/actor.mjs";
import { VEItem } from "./documents/item.mjs";
import { VECombatant, registrarGanchosCombate } from "./documents/combat.mjs";
import { HojaPersonaje } from "./sheets/personaje.mjs";
import { HojaPnj, HojaVehiculo, HojaGrupo } from "./sheets/otros.mjs";
import { HojaObjeto } from "./sheets/item.mjs";
import { registrarChat, registrarSocket } from "./chat.mjs";
import { ForjaAmbientaciones } from "./apps/forja.mjs";
import { finDeSesion } from "./apps/sesion.mjs";
import { TEMAS as TEMAS_DISPONIBLES } from "./config/temas.mjs";
import { mudar, ofrecerMudanza, registrarMudanza } from "./mudanza.mjs";
import { registrarSoporte } from "./soporte.mjs";
import { t as tr, D } from "./i18n.mjs";

registrarSoporte({ id: SYSTEM_ID, tipo: "system", titulo: D("vieja-escuela.Datos._.ViejaEscuela", "Vieja Escuela"), repo: "https://github.com/elfonochasis/viejaescuela-foundryvtt" });

const TEMAS = Object.keys(TEMAS_DISPONIBLES);

Hooks.once("init", async () => {
  console.log(`${SYSTEM_ID} | Inicializando Vieja Escuela`);
  registrarAjustes();
  registrarMudanza({ viejo: ID_ANTIGUO, nuevo: SYSTEM_ID });
  registrarHelpersHandlebars();
  const amb = activa();

  CONFIG.Actor.documentClass = VEActor;
  CONFIG.Item.documentClass = VEItem;
  CONFIG.Combatant.documentClass = VECombatant;
  Object.assign(CONFIG.Actor.dataModels, { personaje: PersonajeData, pnj: PnjData, vehiculo: VehiculoData, grupo: GrupoData });
  Object.assign(CONFIG.Item.dataModels, {
    clase: ClaseData, talento: TalentoData, poder: PoderData, arma: ArmaData, armadura: ArmaduraData, equipo: EquipoData, implante: ImplanteData, rasgo: RasgoData
  });
  CONFIG.Actor.trackableAttributes = {
    personaje: { bar: ["pv"], value: ["nivel", "px"] },
    pnj: { bar: ["pv"], value: ["nivel", "def"] },
    vehiculo: { bar: ["aguante", "tripulacion"], value: ["velocidad"] },
    grupo: { bar: ["reserva"], value: [] }
  };
  CONFIG.Combat.initiative = { formula: "1d20", decimals: 2 };

  // Estados de la ambientación activa (con su mecánica en el motor de tiradas)
  const ids = new Set(["incapacitado", "guardia-abierta", ...(amb.estados ?? [])]);
  CONFIG.statusEffects = [...ids].filter(id => ESTADOS[id]).map(id => ({ id, name: ESTADOS[id].label, img: `${RUTA}/icons/estados/${id}.svg` }));
  CONFIG.specialStatusEffects.DEFEATED = amb.estados?.includes("inconsciente") ? "inconsciente" : "incapacitado";

  // Hojas
  const DSC = foundry.applications.apps.DocumentSheetConfig;
  DSC.registerSheet(Actor, SYSTEM_ID, HojaPersonaje, { types: ["personaje"], makeDefault: true, label: tr("vieja-escuela.UI.ViejaEscuelaPersonaje") });
  DSC.registerSheet(Actor, SYSTEM_ID, HojaPnj, { types: ["pnj"], makeDefault: true, label: tr("vieja-escuela.UI.ViejaEscuelaPnj") });
  DSC.registerSheet(Actor, SYSTEM_ID, HojaVehiculo, { types: ["vehiculo"], makeDefault: true, label: tr("vieja-escuela.UI.ViejaEscuelaVehiculo") });
  DSC.registerSheet(Actor, SYSTEM_ID, HojaGrupo, { types: ["grupo"], makeDefault: true, label: tr("vieja-escuela.UI.ViejaEscuelaGrupo") });
  DSC.registerSheet(Item, SYSTEM_ID, HojaObjeto, { makeDefault: true, label: tr("vieja-escuela.UI.ViejaEscuelaObjeto") });

  // Plantillas y parciales
  const parciales = Object.fromEntries(TEMAS.map(t => [`ve-cab-${t}`, `${RUTA}/templates/actor/cabeceras/${t}.hbs`]));
  Object.assign(parciales, {
    "ve-lista-objetos": `${RUTA}/templates/actor/parciales/lista-objetos.hbs`,
    "ve-efectos": `${RUTA}/templates/actor/parciales/efectos.hbs`,
    "ve-recursos": `${RUTA}/templates/actor/parciales/recursos.hbs`
  });
  await foundry.applications.handlebars.loadTemplates(parciales);
  await foundry.applications.handlebars.loadTemplates([
    `${RUTA}/templates/chat/prueba.hbs`, `${RUTA}/templates/chat/dano.hbs`, `${RUTA}/templates/chat/simple.hbs`, `${RUTA}/templates/dialogos/tirada.hbs`
  ]);

  registrarGanchosCombate();
  registrarChat();

  game.viejaEscuela = {
    ambientacion: activa, obtener, todas, deActor,
    forja: () => new ForjaAmbientaciones().render({ force: true }),
    elegirJuego: () => new SelectorAmbientacion().render({ force: true }),
    variablesAspecto: (a) => variablesAspecto(a),
    aplicarTema: () => { invalidarCache(); aplicarTema(); },
    importarContenido: async (contenido, opciones) => (await import("./apps/paquete.mjs")).importarContenido(contenido, opciones),
    finDeSesion, mudar,
    usarObjeto: async (uuid) => (await fromUuid(uuid))?.usar?.(),
    tirarTabla: async (nombre, actor = null) => (await import("./dice/cordura.mjs")).tirarTablaAmb(actor ? deActor(actor) : activa(), nombre, { actor })
  };
});

Hooks.once("setup", () => {
  invalidarCache();
  aplicarTema();
  ocultarPacksAjenos();
});

/**
 * Un mundo, un juego: los compendios de las demás ambientaciones se retiran de la sesión,
 * de modo que no aparecen en la barra lateral, en los buscadores ni en las hojas.
 */
function ocultarPacksAjenos() {
  if (!game.packs?.size) return 0;
  const validas = new Set(cadenaActiva());
  let n = 0;
  for (const pack of [...game.packs]) {
    const amb = ambientacionDePack(pack);
    if (amb && !validas.has(amb)) { game.packs.delete(pack.collection); n++; }
  }
  // Si la ambientación tiene su propia copia de un compendio del juego base, el original se oculta
  const [propia, ...bases] = cadenaActiva();
  for (const pack of [...game.packs]) {
    if (pack.metadata.packageType !== "world" || ambientacionDePack(pack) !== propia) continue;
    const suf = pack.metadata.name.slice(propia.length + 1);
    for (const b of bases) {
      const orig = game.packs.get(`${SYSTEM_ID}.${b}-${suf}`);
      if (orig) { game.packs.delete(orig.collection); n++; }
    }
  }
  if (n) game.packs.initializeTree?.();
  return n;
}

/** Nombres de las carpetas de compendios que declara el sistema. */
function carpetasDelSistema() {
  const out = new Set();
  const rec = (fs) => { for (const f of fs ?? []) { out.add(f.name); rec(f.folders); } };
  rec(game.system.packFolders ?? game.system.toObject?.().packFolders);
  return out;
}

// En la barra de compendios, las carpetas que quedan vacías tampoco se muestran
Hooks.on("renderCompendiumDirectory", (app, html) => {
  const raiz = html instanceof HTMLElement ? html : html?.[0];
  if (!raiz) return;
  const delSistema = carpetasDelSistema();
  for (const f of raiz.querySelectorAll(".directory-item.folder, li.folder")) {
    const nombre = f.querySelector(":scope > header .folder-name, :scope > header h3, :scope > .folder-header h3")?.textContent?.trim();
    if (nombre && delSistema.has(nombre) && !f.querySelector(".directory-item.compendium, li.compendium, [data-pack]")) f.remove();
  }
});

Hooks.once("ready", async () => {
  registrarSocket();
  if (await ofrecerMudanza()) return; // un mundo del id antiguo ya tenía juego elegido
  if (ocultarPacksAjenos()) ui.compendium?.render();
  // Mundo nuevo: el DJ elige el juego antes de nada
  if (!ambientacionElegida()) {
    if (game.user.isGM) new SelectorAmbientacion({ primeraVez: true }).render({ force: true });
    else ui.notifications.info(tr("vieja-escuela.UI.ElDjTodaviaNoHaElegido"), { permanent: true });
    return;
  }
  // Bienvenida para el DJ con accesos directos
  if (game.user.isGM && ajuste("versionBienvenida") !== game.system.version) {
    const amb = activa();
    await ChatMessage.create({
      whisper: [game.user.id], speaker: { alias: tr("vieja-escuela.Datos._.ViejaEscuela") },
      content: `<div class="ve-tarjeta ve-tema-${amb.tema}"><header class="ve-tarjeta-cabecera"><h3>${tr("vieja-escuela.UI.ViejaEscuelaVersion", { version: game.system.version })}</h3><p class="ve-sub">${tr("vieja-escuela.UI.AmbientacionActivaNombre", { nombre: escapar(amb.nombre) })}</p></header>
        <ul class="ve-notas"><li>${tr("vieja-escuela.UI.EsteMundoUsaUnUnicoJuego")} <em>${tr("vieja-escuela.UI.ConfigurarAjustesViejaEscuelaElegirJuego")}</em>).</li>
        <li>${tr("vieja-escuela.UI.DesdeElDirectorioDeActores")} <strong>${tr("vieja-escuela.UI.Forja")}</strong> ${tr("vieja-escuela.UI.CrearOAdaptarAmbientacionesY")} <strong>${tr("vieja-escuela.UI.FinDeSesion")}</strong> ${tr("vieja-escuela.UI.PxYRecursos")}</li>
        <li>${tr("vieja-escuela.UI.ClicEnUnAtributoHabilidadO")}</li></ul></div>`
    });
    await game.settings.set(SYSTEM_ID, "versionBienvenida", game.system.version);
  }
});

/** Aplica tipografía y paleta de la ambientación activa a toda la interfaz. */
function aplicarTema() {
  const amb = activa();
  document.body.dataset.veTema = amb.tema;
  document.body.dataset.veAmb = amb.id;
  if (ajuste("temaInterfaz") !== false) document.body.classList.add("ve-ui");
  // Colores personalizados de ambientaciones creadas con la Forja
  const reglas = [];
  for (const a of Object.values(todas())) {
    if (a.integrada !== false && !a.externa) continue;
    const v = variablesAspecto(a);
    if (v.length) reglas.push(`.ve-amb-${a.id}, .ve-amb-${a.id} .ve-tarjeta, body[data-ve-amb="${a.id}"].ve-ui, body[data-ve-amb="${a.id}"] .ve-tarjeta{${v.join(";")}}`);
    reglas.push(reglasAspecto(a, { hoja: `.ve-amb-${a.id}.vieja-escuela`, chat: `body[data-ve-amb="${a.id}"] .ve-tarjeta` }));
  }
  let st = document.getElementById("ve-colores-personalizados");
  if (!st) { st = document.createElement("style"); st.id = "ve-colores-personalizados"; document.head.append(st); }
  st.textContent = reglas.join("\n");
}

// Accesos directos del DJ en el directorio de actores
Hooks.on("renderActorDirectory", (app, html) => {
  if (!game.user.isGM) return;
  const raiz = html instanceof HTMLElement ? html : html[0];
  if (raiz.querySelector(".ve-atajos")) return;
  const barra = document.createElement("div");
  barra.className = "ve-atajos";
  barra.innerHTML = `<button type="button" data-ve="forja"><i class="fa-solid fa-hammer"></i> ${tr("vieja-escuela.UI.Forja")}</button><button type="button" data-ve="sesion"><i class="fa-solid fa-moon"></i> ${tr("vieja-escuela.UI.FinDeSesion")}</button>`;
  barra.querySelector('[data-ve="forja"]').addEventListener("click", () => game.viejaEscuela.forja());
  barra.querySelector('[data-ve="sesion"]').addEventListener("click", () => finDeSesion());
  const destino = raiz.querySelector(".directory-header") ?? raiz.querySelector("header") ?? raiz;
  destino.append(barra);
});

// Arrastrar un objeto de una hoja a la barra de macros
Hooks.on("hotbarDrop", (bar, data, slot) => {
  if (data.type !== "Item" || !data.uuid || data.uuid.startsWith("Compendium")) return;
  (async () => {
    const item = await fromUuid(data.uuid);
    if (!item?.parent) return;
    const command = `game.viejaEscuela.usarObjeto("${data.uuid}");`;
    let macro = game.macros.find(m => m.command === command);
    macro ??= await Macro.create({ name: `${item.parent.name}: ${item.name}`, type: "script", img: item.img, command });
    game.user.assignHotbarMacro(macro, slot);
  })();
  return false;
});

// Nada de mezclar juegos: los objetos y actores marcados como de otra ambientación no entran en el mundo
function deOtroJuego(doc, data) {
  const marca = foundry.utils.getProperty(data ?? {}, `flags.${SYSTEM_ID}.ambientacion`) ?? doc.getFlag?.(SYSTEM_ID, "ambientacion")
    ?? (doc.documentName === "Actor" ? (data?.system?.ambientacion || doc.system?.ambientacion || null) : null);
  return marca && todas()[marca] && !cadenaActiva().includes(marca) ? obtener(marca) : null;
}
for (const tipo of [D("vieja-escuela.Datos._.Item", "Item"), D("vieja-escuela.Datos._.Actor", "Actor")]) {
  Hooks.on(`preCreate${tipo}`, (doc, data, options, userId) => {
    if (userId !== game.user.id || options.veForzar) return;
    const otro = deOtroJuego(doc, data);
    if (!otro) return;
    ui.notifications.warn(tr("vieja-escuela.UI.NamePerteneceACortoYEste", { name: doc.name, corto: otro.corto, corto2: activa().corto }));
    return false;
  });
}

// Fichas de PNJ con PV por dados: cada ficha sin vincular tira los suyos al colocarse (ajuste «pvAlColocar»)
Hooks.on("createToken", async (token, options, userId) => {
  if (game.user.id !== userId || !game.user.isGM) return;
  const a = token.actor;
  if (a?.type !== "pnj" || token.actorLink || ajuste("pvAlColocar") === false) return;
  const S = a.system;
  if (S.pv.formula && /d\d/.test(S.pv.formula)) {
    const r = await new Roll(S.pv.formula).evaluate();
    await a.update({ "system.pv.max": r.total, "system.pv.valor": r.total });
  }
});

// «Sobrecargado» automático: se sincroniza con la carga cuando cambian los objetos o los atributos
async function sincronizarCarga(actor) {
  if (actor?.type !== "personaje" || !actor.isOwner || ajuste("cargaAuto") === false) return;
  if (!CONFIG.statusEffects.some(e => e.id === "sobrecargado")) return;
  const S = actor.system;
  if (S.carga === null || S.carga === undefined) return;
  const debe = !!S.sobrecargado;
  if (debe !== actor.statuses.has("sobrecargado")) await actor.toggleStatusEffect("sobrecargado", { active: debe }).catch(() => null);
}
for (const h of ["createItem", "updateItem", "deleteItem"]) {
  Hooks.on(h, (item, a, b, userId) => {
    const uid = typeof b === "string" ? b : userId;
    if (uid === game.user.id && item.parent instanceof Actor) sincronizarCarga(item.parent);
  });
}
Hooks.on("updateActor", (actor, changes, options, userId) => {
  if (userId === game.user.id && (foundry.utils.hasProperty(changes, "system.atributos") || foundry.utils.hasProperty(changes, "system.recursos"))) sincronizarCarga(actor);
});

// Aviso (una vez por nivel) cuando un personaje reúne los PX para subir
Hooks.on("updateActor", async (actor, changes, options, userId) => {
  if (userId !== game.user.id || actor.type !== "personaje" || !foundry.utils.hasProperty(changes, "system.px")) return;
  const S = actor.system;
  if (!S.puedeSubir || actor.getFlag(SYSTEM_ID, "avisoNivel") === S.nivel) return;
  await actor.setFlag(SYSTEM_ID, "avisoNivel", S.nivel);
  const amb = actor.amb;
  const destinatarios = game.users.filter(u => actor.testUserPermission(u, "OWNER")).map(u => u.id);
  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }), whisper: destinatarios,
    content: `<div class="ve-tarjeta ve-tema-${amb.tema} ve-mini"><p><strong>${escapar(actor.name)}</strong> ${tr("vieja-escuela.UI.TienePxPxumbralPxPuedeSubir", { px: S.px, pxUmbral: S.pxUmbral, p: escapar(amb.terminos?.nivel ?? "nivel"), p2: S.nivel + 1 })} <em>${tr("vieja-escuela.UI.SubirDeNivel")}</em> ${tr("vieja-escuela.UI.EnLaPestanaProgresion")}</p></div>`
  });
});

// Al recargar (volver a escribir el dado de munición) se quita la marca de arma agotada
Hooks.on("preUpdateItem", (item, changes) => {
  // «changes» trae el formulario entero, también lo que no cambia: solo cuenta si el dado es otro.
  const dado = foundry.utils.getProperty(changes, "system.dadoMunicion");
  if (item.type === "arma" && dado && dado !== item._source.system.dadoMunicion && item.getFlag(SYSTEM_ID, "municionAgotada")) {
    if (globalThis._del) foundry.utils.setProperty(changes, `flags.${SYSTEM_ID}.municionAgotada`, _del);
    else foundry.utils.setProperty(changes, `flags.${SYSTEM_ID}.-=municionAgotada`, null); // v13:
  }
});

