import { SYSTEM_ID } from "../helpers.mjs";
import { invalidarCache } from "./registry.mjs";
import { MenuAmbientacion } from "../apps/selector.mjs";

export function registrarAjustes() {
  const S = game.settings;
  S.register(SYSTEM_ID, "ambientacionesPersonalizadas", {
    scope: "world", config: false, type: Object, default: {},
    onChange: () => invalidarCache()
  });
  // Un mundo, un juego: se elige al crear el mundo (vacío = sin elegir) y se cambia desde el menú
  S.register(SYSTEM_ID, "ambientacion", {
    name: "Juego del mundo",
    scope: "world", config: false, type: String, default: "",
    onChange: () => foundry.utils.debouncedReload?.() ?? window.location.reload()
  });
  S.registerMenu(SYSTEM_ID, "elegirAmbientacion", {
    name: "Juego del mundo",
    label: "Elegir juego",
    hint: "Juego de la familia Vieja Escuela que usa este mundo: reglas, terminología, hojas, compendios y aspecto. Todos los actores y objetos lo comparten; los compendios de los demás juegos quedan ocultos.",
    icon: "fa-solid fa-dice-d20", type: MenuAmbientacion, restricted: true
  });
  S.register(SYSTEM_ID, "temaInterfaz", {
    name: "Vestir la interfaz con el tema de la ambientación",
    hint: "Aplica la tipografía y la paleta de la ambientación activa al chat, la barra lateral y los diálogos.",
    scope: "client", config: true, type: Boolean, default: true, requiresReload: true
  });
  S.register(SYSTEM_ID, "dialogoTiradas", {
    name: "Abrir diálogo antes de tirar",
    hint: "Si está desactivado, las tiradas se hacen directamente (mantén Mayús para abrir el diálogo). Si está activado, Mayús tira sin diálogo. Ctrl = ventaja, Alt = desventaja.",
    scope: "client", config: true, type: Boolean, default: true
  });
  S.register(SYSTEM_ID, "guardiaAbierta", {
    name: "Pifias: aplicar «Guardia abierta» automáticamente",
    hint: "Al pifiar un ataque, el atacante recibe el estado y todos los ataques contra él tienen ventaja hasta su siguiente turno.",
    scope: "world", config: true, type: Boolean, default: true
  });
  S.register(SYSTEM_ID, "cuentaAtras", {
    name: "Cuenta atrás de agonía",
    hint: "Lleva la cuenta de los asaltos que un personaje a 0 PV puede aguantar antes de morir y avisa en el chat.",
    scope: "world", config: true, type: Boolean, default: true
  });
  S.register(SYSTEM_ID, "salvavidasAuto", {
    name: "Usar automáticamente talentos salvavidas",
    hint: "Talentos como Fervor fanático o La tumba puede esperar dejan al personaje a 1 PV si les quedan usos.",
    scope: "world", config: true, type: Boolean, default: true
  });
  S.register(SYSTEM_ID, "municionAuto", {
    name: "Tirar el dado de munición al disparar",
    hint: "Si el arma tiene dado de munición, se tira tras cada ataque (y se degrada con 1-2).",
    scope: "world", config: true, type: Boolean, default: true
  });
  S.register(SYSTEM_ID, "pvAlColocar", {
    name: "Tirar los PV de los PNJ al colocar sus fichas",
    hint: "Si el PNJ tiene una fórmula de PV con dados, cada ficha sin vincular que se coloque en la escena tira sus propios PV.",
    scope: "world", config: true, type: Boolean, default: true
  });
  S.register(SYSTEM_ID, "derrotaAuto", {
    name: "Marcar como derrotados a los PNJ a 0 PV",
    hint: "En combate, el PNJ que llega a 0 PV queda marcado como derrotado en el registro de combate.",
    scope: "world", config: true, type: Boolean, default: true
  });
  S.register(SYSTEM_ID, "cargaAuto", {
    name: "Aplicar «Sobrecargado» automáticamente",
    hint: "Cuando los bultos superan la capacidad de carga, el personaje recibe el estado (si la ambientación lo usa).",
    scope: "world", config: true, type: Boolean, default: true
  });
  S.register(SYSTEM_ID, "versionBienvenida", { scope: "world", config: false, type: String, default: "" });
}

export function ajuste(clave) {
  try {
    return game.settings.get(SYSTEM_ID, clave);
  } catch (e) {
    return undefined;
  }
}
