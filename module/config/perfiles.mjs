import { t, registraDatos } from "../i18n.mjs";
/**
 * Perfiles de género para la Forja, sin Foundry. Cada perfil es un paquete de palancas que el motor aplica de verdad
 * (no banderas descriptivas), sacado de cómo los juegos incluidos adaptan el reglamento a su género.
 * Análisis completo en docs/identidad-ambientaciones.md.
 */

export const PERFILES = {
  clasico: {
    label: "Clásico", inspirado: "Vieja Escuela",
    efecto: "El punto de partida: 3d6 en orden, diez niveles, críticos con daño máximo, salud mental por SAB y monedas.",
    cambios: { "atributos.metodo": "3d6x7", "reglas.pvSubida": "dg", "reglas.nivelMax": 10, "reglas.criticoDano": null, "reglas.muerteAsaltos": 10,
      "reglas.pxSesion": "0-3", "reglas.sinNiveles": false, "dinero.modo": "monedas", "dificultad.base": 11,
      "dificultad.escala": [["Complicada, o con prisas", 11], ["Exigente, o con presión", 14], ["Muy exigente, o con mucha presión", 17], ["Casi imposible, o contrarreloj", 20]] }
  },
  heroico: {
    label: "Heroico", inspirado: "Pulp, Péplum",
    efecto: "Héroes que empiezan mejor y aguantan más: 4d6 quitando el menor, PV con CON al subir y solo cinco niveles muy marcados.",
    cambios: { "atributos.metodo": "4d6dlx6", "reglas.pvSubida": "dg+con", "reglas.nivelMax": 5, "reglas.pxSesion": "1-3" }
  },
  supervivencia: {
    label: "Supervivencia", inspirado: "Zombies",
    efecto: "Cada recurso cuenta: PV que suben poco, sin dinero (se trueca), ventaja extrema, coberturas y carrera para sobrevivir.",
    cambios: { "atributos.metodo": "4d6dlx6", "reglas.pvSubida": "mitad(dg+con)", "reglas.nivelMax": 5, "reglas.ventajaExtrema": true,
      "reglas.coberturaParcial": 4, "reglas.carreraDefensa": 2, "dinero.modo": "ninguno" }
  },
  tiroteos: {
    label: "Tiroteos letales", inspirado: "Salvaje Oeste, Vieja Ciudad",
    efecto: "Las balas deciden: crítico de máximo ×2, munición que se agota, armas que se encasquillan y caer a 0 PV deja fuera de combate.",
    cambios: { "reglas.criticoDano": "maxx2", "reglas.dadoMunicion": true, "reglas.encasquillar": 1, "reglas.coberturaParcial": 4,
      "reglas.iniciativa": "1d20+des", "reglas.muerteAsaltos": 0 }
  },
  horror: {
    label: "Horror e investigación", inspirado: "Viejos Mitos, Cosmophobia",
    efecto: "Todo cuesta más y se aprende por sesión: dificultad base 13, cinco niveles, curación lenta y experiencia por caso.",
    cambios: { "dificultad.base": 13, "dificultad.escala": [["Compleja o apresurada", 13], ["Difícil o bajo estrés", 16], ["Muy difícil o bajo mucho estrés", 19], ["Extremadamente difícil", 22]],
      "reglas.nivelMax": 5, "reglas.descansoPV": "1+max(0,@mods.con)", "reglas.pxSesion": "1-3" }
  },
  juvenil: {
    label: "Juvenil sin niveles", inspirado: "Nuestro Último Verano",
    efecto: "Gente corriente: sin niveles ni ATQ, se defiende con la DES y crece entre episodios con talentos y trasfondos.",
    cambios: { "reglas.sinNiveles": true, "reglas.nivelMax": 1, "reglas.atq": false, "reglas.px": null, "reglas.pvSubida": null,
      "reglas.objetivoAtaque": "des", "reglas.defensa": { modo: "valor", atributo: "des" } }
  },
  superheroes: {
    label: "Superhéroes", inspirado: "Vieja Máscara",
    efecto: "Nadie muere: a 0 PV quedas fuera de la página, la curación es generosa, no hay salud mental y la escala de dificultad llega a 26.",
    cambios: { "reglas.muerteAsaltos": 0, "reglas.descansoPV": "1d3+@nivel", "cordura": { modo: "ninguno" },
      "dificultad.escala": [["Fácil", 11], ["Normal", 14], ["Difícil", 17], ["Muy difícil", 20], ["Heroico", 23], ["Legendario", 26]] }
  }
};

const leer = (o, ruta) => ruta.split(".").reduce((x, k) => x?.[k], o);
function escribir(o, ruta, v) {
  const ks = ruta.split("."); let x = o;
  for (const k of ks.slice(0, -1)) x = x[k] = (x[k] && typeof x[k] === "object") ? x[k] : {};
  if (v === null) delete x[ks.at(-1)]; else x[ks.at(-1)] = v;
}

/**
 * Aplica un perfil a una copia de la definición.
 * @returns {{def: object, cambios: {ruta: string, antes: any, despues: any}[]}} solo las rutas que cambian de verdad
 */
export function aplicarPerfil(def, id) {
  const p = PERFILES[id];
  if (!p) throw new Error(t("vieja-escuela.UI.PerfilDesconocidoId", { id }));
  const nueva = structuredClone(def);
  const cambios = [];
  for (const [ruta, v] of Object.entries(p.cambios)) {
    const antes = leer(nueva, ruta);
    if (JSON.stringify(antes ?? null) === JSON.stringify(v ?? null)) continue;
    escribir(nueva, ruta, v);
    cambios.push({ ruta, antes: antes ?? null, despues: v });
  }
  return { def: nueva, cambios };
}

registraDatos({ PERFILES });
