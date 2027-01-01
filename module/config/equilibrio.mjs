import { registraDatos } from "../i18n.mjs";
/**
 * Criaturas equilibradas para Vieja Escuela, sin Foundry: lo usan la Forja y las herramientas.
 * Las cifras salen de las simulaciones de los bestiarios de la Forja (tools/<ambientación>/simular.py) y se comprueban
 * con tools/equilibrio_simular.py: cuatro criaturas «normales» de nivel N son un combate justo para cuatro personajes
 * de nivel N. Como el ATQ de las criaturas sube un punto por nivel y la defensa de los personajes casi no cambia, desde el
 * nivel 5 el daño y los PV crecen despacio: la precisión ya las hace más peligrosas.
 */

/** Daño típico de un ataque por nivel (1-12). */
const DANO = ["1d3", "1d4", "1d6", "1d6+1", "1d8", "1d8+1", "1d10", "1d10+1", "2d6+2", "2d8+1", "2d8+2", "2d8+3", "3d8", "3d8+2", "4d8"];
// PV por papel y nivel (1-12), calibrados con tools/equilibrio_calibrar.py y suavizados para que nunca bajen al subir de nivel
const PV = {
  esbirro: [5, 7, 7, 7, 8, 8, 8, 9, 9, 10, 10, 11],
  normal: [10, 15, 20, 22, 25, 26, 26, 26, 26, 28, 30, 32],
  elite: [30, 52, 62, 72, 76, 80, 80, 82, 82, 84, 88, 92],
  jefe: [60, 84, 112, 120, 132, 138, 140, 142, 142, 144, 150, 156]
};
const PERDIDA = ["1d2", "1d2", "1d4", "1d4", "1d4", "1d6", "1d6", "1d6", "1d8", "1d8", "1d8", "1d10", "1d10"];

export const PAPELES = {
  esbirro: { label: "Esbirro", nota: "Vale por media criatura: para rellenar o ir en grupo.", def: -1, dano: -2, ataques: 1 },
  normal: { label: "Normal", nota: "Cuatro de su nivel son un combate justo para cuatro personajes de ese nivel.", def: 0, dano: 0, ataques: 1 },
  elite: { label: "Élite", nota: "Vale por dos criaturas normales.", def: 1, dano: 1, ataques: 1 },
  jefe: { label: "Jefe", nota: "Puede enfrentarse sola a cuatro personajes de su nivel: ataca dos veces por turno.", def: 1, dano: 0, ataques: 2 }
};

const tope = (n, a, b) => Math.max(a, Math.min(b, n));

/**
 * @param {number} nivel 0-12 (0 = criatura insignificante)
 * @param {keyof PAPELES} papel
 * @returns {{nivel:number, papel:string, atq:number, ins:number, pv:number, def:number, dano:string, ataques:number, cordura:{dificultad:number, perdida:string}, nota:string}}
 */
export function criaturaEquilibrada(nivel, papel = "normal") {
  const n = tope(Math.round(Number(nivel) || 0), 0, 12);
  const p = PAPELES[papel] ?? PAPELES.normal;
  return {
    nivel: n, papel: papel in PAPELES ? papel : "normal",
    atq: n, ins: n,
    pv: n === 0 ? 3 : PV[papel in PAPELES ? papel : "normal"][n - 1],
    def: tope(11 + Math.floor(n / 2) + p.def, 10, 19),
    dano: DANO[tope(Math.min(n, 5) + 1 + Math.floor(Math.max(0, n - 5) / 2) + p.dano, 0, DANO.length - 1)],
    ataques: p.ataques,
    cordura: { dificultad: tope(10 + Math.round(n * .6), 10, 18), perdida: PERDIDA[n] },
    nota: p.nota
  };
}

registraDatos({ PAPELES });
