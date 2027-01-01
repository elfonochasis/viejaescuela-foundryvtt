import { SYSTEM_ID } from "../helpers.mjs";
import { invalidarCache } from "./registry.mjs";
import { MenuAmbientacion } from "../apps/selector.mjs";
import { t } from "../i18n.mjs";

export function registrarAjustes() {
  const S = game.settings;
  S.register(SYSTEM_ID, "ambientacionesPersonalizadas", {
    scope: "world", config: false, type: Object, default: {},
    onChange: () => invalidarCache()
  });
  // Un mundo, un juego: se elige al crear el mundo (vacío = sin elegir) y se cambia desde el menú
  S.register(SYSTEM_ID, "ambientacion", {
    name: t("vieja-escuela.UI.JuegoDelMundo"),
    scope: "world", config: false, type: String, default: "",
    onChange: () => foundry.utils.debouncedReload?.() ?? window.location.reload()
  });
  S.registerMenu(SYSTEM_ID, "elegirAmbientacion", {
    name: t("vieja-escuela.UI.JuegoDelMundo"),
    label: t("vieja-escuela.UI.ElegirJuego"),
    hint: t("vieja-escuela.UI.JuegoDeLaFamiliaViejaEscuela"),
    icon: "fa-solid fa-dice-d20", type: MenuAmbientacion, restricted: true
  });
  S.register(SYSTEM_ID, "temaInterfaz", {
    name: t("vieja-escuela.UI.VestirLaInterfazConElTema"),
    hint: t("vieja-escuela.UI.AplicaLaTipografiaYLaPaleta"),
    scope: "client", config: true, type: Boolean, default: true, requiresReload: true
  });
  S.register(SYSTEM_ID, "dialogoTiradas", {
    name: t("vieja-escuela.UI.AbrirDialogoAntesDeTirar"),
    hint: t("vieja-escuela.UI.SiEstaDesactivadoLasTiradasSe"),
    scope: "client", config: true, type: Boolean, default: true
  });
  S.register(SYSTEM_ID, "guardiaAbierta", {
    name: t("vieja-escuela.UI.PifiasAplicarGuardiaAbiertaAutomaticamen"),
    hint: t("vieja-escuela.UI.AlPifiarUnAtaqueElAtacante"),
    scope: "world", config: true, type: Boolean, default: true
  });
  S.register(SYSTEM_ID, "cuentaAtras", {
    name: t("vieja-escuela.UI.CuentaAtrasDeAgonia"),
    hint: t("vieja-escuela.UI.LlevaLaCuentaDeLosAsaltos"),
    scope: "world", config: true, type: Boolean, default: true
  });
  S.register(SYSTEM_ID, "salvavidasAuto", {
    name: t("vieja-escuela.UI.UsarAutomaticamenteTalentosSalvavidas"),
    hint: t("vieja-escuela.UI.TalentosComoFervorFanaticoOLa"),
    scope: "world", config: true, type: Boolean, default: true
  });
  S.register(SYSTEM_ID, "municionAuto", {
    name: t("vieja-escuela.UI.TirarElDadoDeMunicionAl"),
    hint: t("vieja-escuela.UI.SiElArmaTieneDadoDe"),
    scope: "world", config: true, type: Boolean, default: true
  });
  S.register(SYSTEM_ID, "pvAlColocar", {
    name: t("vieja-escuela.UI.TirarLosPvDeLosPnj"),
    hint: t("vieja-escuela.UI.SiElPnjTieneUnaFormula"),
    scope: "world", config: true, type: Boolean, default: true
  });
  S.register(SYSTEM_ID, "derrotaAuto", {
    name: t("vieja-escuela.UI.MarcarComoDerrotadosALosPnj"),
    hint: t("vieja-escuela.UI.EnCombateElPnjQueLlega"),
    scope: "world", config: true, type: Boolean, default: true
  });
  S.register(SYSTEM_ID, "cargaAuto", {
    name: t("vieja-escuela.UI.AplicarSobrecargadoAutomaticamente"),
    hint: t("vieja-escuela.UI.CuandoLosBultosSuperanLaCapacidad"),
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
