import { t as tr } from "../i18n.mjs";
/**
 * Firma de una ambientación, sin Foundry: lo que hace que se sienta única, según el análisis de los catorce juegos
 * incluidos (docs/identidad-ambientaciones.md). La Forja lo muestra como lista de comprobación en la sección «Firma».
 */

// Cabeceras oficiales que ya lucen un recurso propio (Honor, Puntos Pulp!, Alma, Calma, Doblones, PS, Energía)
const CABECERAS_CON_RECURSO = new Set(["japon", "pulp", "cyber", "cosmo", "arrr", "zombies", "mascara"]);
// Subsistemas que no son una mecánica propia en sí mismos
const NO_FIRMA = new Set(["grupo", "trasfondosNombrados"]);
const REGLAS_FIRMA = ["criticoDano", "carreraDefensa", "encasquillar", "pxSesion", "armasFuegoDificultad", "danoMinimo", "dadoMunicion", "localizacion", "letalidad", "sinNiveles", "conducir", "esquivar", "declaracionInversa", "efectosCriticoPifia", "insSumaSab"];

/**
 * @param {object} a definición de la ambientación
 * @param {object} [base] la ambientación de la que se clonó, para saber si el aspecto es propio
 * @returns {{id:string, label:string, ok:boolean, consejo:string, seccion:string}[]}
 */
export function revisarFirma(a, base = null) {
  const t = a.terminos ?? {};
  const sub = a.subsistemas ?? {};
  const recursos = a.recursos ?? [];
  const cab = a.aspecto?.cabecera || a.tema;
  const aspectoPropio = !base || a.tema !== base.tema || !!(a.colores && Object.keys(a.colores).length) || !!(a.fuentes && Object.keys(a.fuentes).length)
    || !!(a.aspecto?.cabecera || a.aspecto?.textura || a.aspecto?.marco || a.aspecto?.nav);
  const mecanica = Object.keys(sub).some(k => !NO_FIRMA.has(k) && sub[k]) || REGLAS_FIRMA.some(k => a.reglas?.[k]) || !["sab", undefined].includes(a.cordura?.modo);
  return [
    { id: "terminos", seccion: "terminos", label: tr("vieja-escuela.UI.VocabularioPropio"), ok: ["dj", "pj", "grupo", "moneda"].filter(k => t[k]).length >= 3,
      consejo: tr("vieja-escuela.UI.ComoSeLlamaQuienDirigeLos") },
    { id: "recurso", seccion: "recursos", label: tr("vieja-escuela.UI.UnRecursoConNombre"), ok: recursos.length > 0,
      consejo: tr("vieja-escuela.UI.HonorPuntosPulpAlmaDoblonesCada") },
    { id: "destacado", seccion: "firma", label: tr("vieja-escuela.UI.ElRecursoEstrellaSeLuceEn"), ok: recursos.some(r => r.key === a.destacado) || CABECERAS_CON_RECURSO.has(cab),
      consejo: tr("vieja-escuela.UI.ElSelloDeHonorElEstallido") },
    { id: "veredictos", seccion: "terminos", label: tr("vieja-escuela.UI.CriticoYPifiaConVozPropia"), ok: !!(t.critico || t.pifia),
      consejo: tr("vieja-escuela.UI.LosMomentosMasRecordadosDeLa") },
    { id: "grupo", seccion: "firma", label: tr("vieja-escuela.UI.AlgoQueComparteElGrupo"), ok: !!sub.grupo?.recurso,
      consejo: tr("vieja-escuela.UI.LaAlianzaDeViejaCiudadLos") },
    { id: "bio", seccion: "firma", label: tr("vieja-escuela.UI.BiografiaConPreguntasPropias"), ok: !!(sub.trasfondosNombrados?.length || sub.apodo),
      consejo: tr("vieja-escuela.UI.ComoSinLaMascaraOLema") },
    { id: "mecanica", seccion: "json", label: tr("vieja-escuela.UI.UnaMecanicaQueNoTengaNadie"), ok: mecanica,
      consejo: tr("vieja-escuela.UI.DueloCombateNavalInfeccionImplantesSelec") },
    { id: "aspecto", seccion: "aspecto", label: tr("vieja-escuela.UI.AspectoPropio"), ok: aspectoPropio,
      consejo: tr("vieja-escuela.UI.UnClonConElTemaDe") },
    { id: "iconos", seccion: "aspecto", label: tr("vieja-escuela.UI.IconosDePestanaPropios"), ok: !!(a.aspecto?.iconos && Object.keys(a.aspecto.iconos).length),
      consejo: tr("vieja-escuela.UI.LosIconosDeLaBarraLateral") },
    { id: "diario", seccion: "diario", label: tr("vieja-escuela.UI.DiarioQueExpliqueElJuego"), ok: !!a.diario,
      consejo: tr("vieja-escuela.UI.UnaGuiaParaLaMesaTono") }
  ];
}
