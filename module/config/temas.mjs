import { registraDatos } from "../i18n.mjs";
/**
 * Temas visuales disponibles. Cada clave necesita:
 *   styles/temas/<clave>.css            (paleta, tipografía y decoración)
 *   templates/actor/cabeceras/<clave>.hbs (cabecera de la hoja de personaje)
 * `npm run nueva` (tools/) añade aquí los temas nuevos automáticamente.
 */
export const TEMAS = {
  revisada: "Grimorio (espada y brujería)",
  japon: "Washi y sumi (Japón feudal)",
  pulp: "Revista pulp",
  oeste: "Cartel de «Se busca»",
  zombies: "Manual de campaña",
  ciudad: "Noche de neón (fantasía urbana)",
  peplum: "Mármol e inscripción",
  verano: "Libreta escolar ochentera",
  cyber: "Terminal de neón",
  arrr: "Carta náutica",
  cosmo: "Terminal ámbar corporativo",
  mascara: "Cómic de superhéroes",
  estrella: "Ópera espacial setentera",
  mitos: "Expediente de investigación",
  rupestre: "Pintura rupestre (prehistoria)",
  conflicto: "Cartel de los años 40 (II Guerra Mundial)",
  misterio: "Cuaderno de casos victoriano (siglo XIX)",
  comando: "Carátula de VHS de acción",
  // ↑ temas nuevos encima de esta línea
};

registraDatos({ TEMAS });
