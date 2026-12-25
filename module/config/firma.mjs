/**
 * Firma de una ambientación, sin Foundry: lo que hace que se sienta única, según el análisis de los catorce juegos
 * incluidos (docs/identidad-ambientaciones.md). La Forja lo muestra como lista de comprobación en la sección «Firma».
 */

// Cabeceras oficiales que ya lucen un recurso propio (Honor, Puntos Pulp!, Alma, Calma, Doblones, PS, Energía)
const CABECERAS_CON_RECURSO = new Set(["japon", "pulp", "cyber", "cosmo", "arrr", "zombies", "mascara"]);
// Subsistemas que no son una mecánica propia en sí mismos
const NO_FIRMA = new Set(["grupo", "trasfondosNombrados"]);
const REGLAS_FIRMA = ["criticoDano", "carreraDefensa", "encasquillar", "pxSesion", "armasFuegoDificultad", "danoMinimo", "selectorFuego", "dadoMunicion", "localizacion", "letalidad", "sinNiveles", "conducir", "esquivar", "declaracionInversa", "efectosCriticoPifia", "insSumaSab"];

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
    { id: "terminos", seccion: "terminos", label: "Vocabulario propio", ok: ["dj", "pj", "grupo", "moneda"].filter(k => t[k]).length >= 3,
      consejo: "Cómo se llama quien dirige, los personajes, el grupo y el dinero. Los juegos incluidos nunca dicen «DJ» a secas." },
    { id: "recurso", seccion: "recursos", label: "Un recurso con nombre", ok: recursos.length > 0,
      consejo: "Honor, Puntos Pulp!, Alma, Doblones… Cada juego incluido tiene al menos uno que marca su tono." },
    { id: "destacado", seccion: "firma", label: "El recurso estrella se luce en la cabecera", ok: recursos.some(r => r.key === a.destacado) || CABECERAS_CON_RECURSO.has(cab),
      consejo: "El sello de Honor, el estallido Pulp, la moneda de Doblones: la cabecera enseña lo que importa. Elige aquí cuál." },
    { id: "veredictos", seccion: "terminos", label: "Crítico y pifia con voz propia", ok: !!(t.critico || t.pifia),
      consejo: "Los momentos más recordados de la mesa. Cámbiales el nombre en Terminología (y el tema les da su efecto en el chat)." },
    { id: "grupo", seccion: "firma", label: "Algo que comparte el grupo", ok: !!sub.grupo?.recurso,
      consejo: "La Alianza de Vieja Ciudad, los Continues de la pandilla: una reserva común en la hoja de grupo, con su base." },
    { id: "bio", seccion: "firma", label: "Biografía con preguntas propias", ok: !!(sub.trasfondosNombrados?.length || sub.apodo),
      consejo: "Como «Sin la máscara» o «Lema» en Vieja Máscara: dos o tres preguntas que solo tienen sentido en este mundo." },
    { id: "mecanica", seccion: "json", label: "Una mecánica que no tenga nadie más", ok: mecanica,
      consejo: "Duelo, combate naval, infección, implantes, selector de fuego, salud mental propia… Al menos una regla distinta." },
    { id: "aspecto", seccion: "aspecto", label: "Aspecto propio", ok: aspectoPropio,
      consejo: "Un clon con el tema de su juego base se ve igual que él. Cambia el tema, los colores, las letras o la cabecera." },
    { id: "iconos", seccion: "aspecto", label: "Iconos de pestaña propios", ok: !!(a.aspecto?.iconos && Object.keys(a.aspecto.iconos).length),
      consejo: "Los iconos de la barra lateral son lo primero que se ve al abrir la hoja." },
    { id: "diario", seccion: "diario", label: "Diario que explique el juego", ok: !!a.diario,
      consejo: "Una guía para la mesa: tono, cómo es una partida y consejos para quien dirige." }
  ];
}
