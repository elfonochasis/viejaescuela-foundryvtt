import { ATRIBUTOS, modificador, evaluar, maxDado, mayorDado, normalizar } from "../helpers.mjs";
import { obtener, idActiva } from "../config/registry.mjs";

const f = foundry.data.fields;
const num = (initial = 0, opts = {}) => new f.NumberField({ required: true, nullable: false, integer: true, initial, ...opts });
const numN = (opts = {}) => new f.NumberField({ required: false, nullable: true, integer: true, initial: null, ...opts });
const txt = (initial = "") => new f.StringField({ required: false, blank: true, initial });
const html = () => new f.HTMLField({ required: false, blank: true, initial: "" });

/** Las barras de token de Foundry esperan {value, max}: reflejamos «valor» como «value» (derivado, no se guarda). */
function espejarValores(sys) {
  for (const k of ["pv", "aguante", "tripulacion", "reserva"]) if (sys[k] && "valor" in sys[k]) sys[k].value = sys[k].valor;
  if (sys.recursos) for (const r of Object.values(sys.recursos)) if (r && "valor" in r) r.value = r.valor;
}

/** Datos comunes a todos los actores. */
class ActorBase extends foundry.abstract.TypeDataModel {
  get amb() {
    return obtener(idActiva());  // un mundo, un juego
  }
}

/* -------------------------------------------- */
/*  Personaje jugador                           */
/* -------------------------------------------- */
export class PersonajeData extends ActorBase {
  static defineSchema() {
    const atributo = () => new f.SchemaField({ valor: num(10, { min: 0 }), temp: num(0, { min: 0 }) });
    return {
      ambientacion: txt(""),
      nivel: num(1, { min: 0 }),
      px: num(0, { min: 0 }),
      atributos: new f.SchemaField(Object.fromEntries(ATRIBUTOS.map(a => [a, atributo()]))),
      habilidades: new f.TypedObjectField(num(0, { min: 0 })),
      pv: new f.SchemaField({ valor: num(0), max: num(0, { min: 0 }) }),
      recursos: new f.TypedObjectField(new f.SchemaField({ valor: numN(), max: numN() })),
      trasfondos: new f.ArrayField(new f.StringField({ blank: true })),
      trasfondosNombrados: new f.TypedObjectField(new f.StringField({ blank: true })),
      bonos: new f.SchemaField({
        atq: num(0), atqCac: num(0), atqDis: num(0), dano: num(0), danoCac: num(0), danoDis: num(0),
        def: num(0), ins: num(0), mov: num(0), iniciativa: num(0), carga: num(0)
      }),
      bio: new f.SchemaField({
        apodo: txt(), concepto: txt(), procedencia: txt(), genero: txt(), edad: txt(), aspecto: txt(),
        ambiciones: txt(), vinculos: txt(), notas: html()
      }),
      dinero: new f.SchemaField({ valor: num(0), nivel: txt("") }),
      estado: new f.SchemaField({
        agonia: numN(), estabilizado: new f.BooleanField({ initial: false }), vendasUsadas: new f.BooleanField({ initial: false }),
        manoDelMuerto: new f.ArrayField(new f.NumberField({ integer: true }))
      })
    };
  }

  prepareDerivedData() {
    espejarValores(this);
    const actor = this.parent;
    const amb = this.amb;
    const R = amb.reglas ?? {};
    const items = actor.items;
    const nivel = Math.max(1, this.nivel || 1);

    // Atributos y modificadores
    this.mods = {};
    for (const a of ATRIBUTOS) {
      const at = this.atributos[a];
      at.actual = Math.max(0, (at.valor ?? 10) - (at.temp ?? 0));
      at.mod = modificador(at.actual, amb.atributos);
      this.mods[a] = at.mod;
    }

    // Ejes (clase, raza, esencia, máscara, bioforma…) y progresión acumulada
    const ejes = {};
    for (const it of items) if (it.type === "clase") ejes[it.system.eje || "clase"] = it;
    this.ejes = ejes;
    const principalKey = (amb.ejes.find(e => e.principal) ?? amb.ejes[0])?.key ?? "clase";
    this.principal = ejes[principalKey] ?? null;
    const campos = amb.progresion?.campos ?? [];
    this.prog = {};
    this.marcasNivel = { talento: false, trasfondo: false, atributo: false, poder: false };
    for (const c of campos) this.prog[c.key] = c.tipo === "dado" ? "" : 0;
    for (const it of Object.values(ejes)) {
      const fila = filaProgresion(it.system.progresion, nivel);
      if (!fila) continue;
      for (const c of campos) {
        const v = fila[c.key];
        if (v === undefined || v === null || v === "") continue;
        if (c.tipo === "dado") this.prog[c.key] = v;
        else this.prog[c.key] += Number(v) || 0;
      }
    }

    // Talentos y otros elementos que modifican reglas
    const talentos = items.filter(i => i.type === "talento");
    const implantes = items.filter(i => i.type === "implante");
    const rasgos = items.filter(i => i.type === "rasgo");
    let dg = this.principal?.system.dg || "";
    let critico = R.critico ?? 20;
    let defBase = R.defensa?.base ?? 10;
    let movTalento = null;
    let cargaFormula = R.carga ?? null;
    let pepPorNivel = this.principal?.system.pepPorNivel ?? 1;
    let poderPorNivel = 1;
    let implanteGratis = 0;
    for (const t of talentos) {
      const s = t.system;
      if (s.dg) dg = mayorDado(dg, s.dg);
      if (s.critico) critico = Math.min(critico, s.critico);
      if (s.defensaBase) defBase = Math.max(defBase, s.defensaBase);
      if (s.mov) movTalento = s.mov;
      if (s.carga) cargaFormula = s.carga;
      if (s.pepExtra) pepPorNivel += s.pepExtra;
      if (s.poderPorNivel) poderPorNivel = Math.max(poderPorNivel, s.poderPorNivel);
      if (s.implanteGratis) implanteGratis += s.implanteGratis;
    }
    this.dg = dg;
    this.dgMax = maxDado(dg);
    // el suelo del juego (Péplum: 18) limita cuánto pueden ampliar el crítico los talentos
    this.critico = Math.max(critico, R.criticoMinimo ?? 1);

    // Datos para fórmulas
    const datos = this.datosFormula = {
      nivel, n: nivel, mods: this.mods, prog: this.prog, dgMax: this.dgMax, pepPorNivel, poderPorNivel,
      atributos: Object.fromEntries(ATRIBUTOS.map(a => [a, { valor: this.atributos[a].actual, mod: this.mods[a] }])),
      debilidades: rasgos.filter(r => r.system.tipo === "debilidad").length,
      heridas: rasgos.filter(r => r.system.tipo === "herida").length,
      recursos: {}
    };

    // Combate
    const armaduras = items.filter(i => i.type === "armadura" && i.system.equipada);
    const protec = armaduras.reduce((s, a) => s + (Number(a.system.def) || 0), 0);
    let def;
    if (R.defensa?.modo === "valor") {
      const at = R.defensa.atributo || "des";
      def = this.atributos[at].actual + this.bonos.def;
    } else {
      def = defBase + this.mods.des + protec + (Number(this.prog.def) || 0) + this.bonos.def;
    }
    if (actor.statuses?.has?.("posicion-defensiva")) {
      const bonoArma = Math.max(0, ...items.filter(i => i.type === "arma" && i.system.equipada).map(a => Number(a.system.defensaBono) || 0));
      def += bonoArma;
    }
    this.def = def;
    this.atq = R.atq === false ? 0 : (Number(this.prog.atq) || 0) + this.bonos.atq;
    this.atqCac = this.atq + this.mods.fue + this.bonos.atqCac;
    this.atqDis = this.atq + this.mods.des + this.bonos.atqDis;
    this.ins = R.ins === false ? null : (Number(this.prog.ins) || 0) + this.bonos.ins + (R.insSumaSab ? this.mods.sab : 0);

    // Movimiento
    let mov = typeof R.mov === "string" ? evaluar(R.mov, datos, 10) : (R.mov ?? 10);
    for (const it of Object.values(ejes)) if (it.system.mov) mov = it.system.mov;
    if (movTalento) mov = movTalento;
    mov += this.bonos.mov;
    const movMax = Math.min(...armaduras.map(a => a.system.movMax || Infinity));
    if (Number.isFinite(movMax)) mov = Math.min(mov, movMax);
    this.mov = mov;

    // Carga
    const cargables = items.filter(i => ["arma", "armadura", "equipo"].includes(i.type) && !i.system.vehiculo);
    this.bultos = cargables.reduce((s, i) => s + (Number(i.system.bultos) || 0) * (i.type === "equipo" ? Math.max(0, Number(i.system.cantidad) || 0) : 1), 0);
    this.carga = cargaFormula ? evaluar(cargaFormula, datos, 0) + this.bonos.carga : null;
    this.sobrecargado = (this.carga !== null && this.bultos > this.carga) || armaduras.some(a => a.system.sobrecarga);

    // Recursos
    const implantesAlma = implantes.filter(i => (Number(i.system.alma) || 0) > 0).length;
    this.implantesCuenta = implantes.length;
    this.recursosCalc = [];
    const esSintetico = !!this.principal?.system.sintetico;
    for (const r of amb.recursos ?? []) {
      if (r.soloSi && !foundry.utils.getProperty(this, r.soloSi)) continue;
      if (r.noSi === "sintetico" && esSintetico) continue;
      const guardado = this.recursos[r.key] ?? {};
      let max;
      if (r.calculado === "alma") max = Math.max(0, 4 + implanteGratis - implantesAlma);
      else if (r.maxEditable && guardado.max) max = guardado.max;
      else max = r.max ? Math.max(0, Math.floor(evaluar(r.max, datos, 0))) : null;
      let valor = guardado.valor ?? (max ?? 0);
      if (r.calculado === "alma") valor = max;
      if (max !== null && r.uso !== "contador") valor = Math.min(valor, max);
      const calc = { ...r, valor, max };
      datos.recursos[r.key] = { valor, max };
      this.recursosCalc.push(calc);
    }

    // Experiencia
    this.pxUmbral = R.px ? Math.max(1, evaluar(R.px, datos, 10)) * (rasgos.some(r => normalizar(r.name) === "inexperiencia") ? (R.pxTaraInexperiencia ?? 2) : 1) : null;
    this.puedeSubir = !!this.pxUmbral && this.px >= this.pxUmbral && nivel < (R.nivelMax ?? 99);

    // Estado mental (Viejos Mitos)
    const cord = amb.cordura ?? {};
    this.estadoMental = null;
    if (cord.modo === "mitos" && Array.isArray(cord.estados)) {
      const sab = this.atributos.sab.actual;
      const e = cord.estados.find(([a, b]) => sab >= a && sab <= b);
      if (e) this.estadoMental = { nombre: e[2], efecto: e[3] };
    }

    // Iniciativa (fórmula ya resuelta)
    this.iniciativaFormula = formulaIniciativa(R.iniciativa, {
      des: this.atributos.des.actual, modDes: this.mods.des, nivel, bono: this.bonos.iniciativa,
      ventaja: talentos.some(t => (t.system.ventajas ?? []).some(v => v.ambito === "iniciativa" && v.efecto === "ventaja")),
      primero: talentos.some(t => t.system.iniciativaPrimero)
    });

    // PV
    this.pv.pct = this.pv.max ? Math.max(0, Math.min(100, Math.round((this.pv.valor / this.pv.max) * 100))) : 0;
  }

  getRollData() {
    return this.datosFormula ?? {};
  }
}

/** Fila de progresión aplicable a un nivel (la última con nivel <= al del personaje). */
export function filaProgresion(tabla, nivel) {
  if (!Array.isArray(tabla) || !tabla.length) return null;
  let fila = null;
  for (const r of tabla) {
    if ((Number(r.nivel) || 0) <= nivel) {
      if (!fila || Number(r.nivel) >= Number(fila.nivel)) fila = r;
    }
  }
  return fila ?? tabla[0];
}

export function formulaIniciativa(modo, { des = 10, modDes = 0, nivel = 1, bono = 0, ventaja = false, primero = false, fija = null } = {}) {
  const sum = (n) => (Number(n) || 0) === 0 ? "" : ` ${n < 0 ? "-" : "+"} ${Math.abs(n)}`;
  const extra = sum(bono) + (primero ? " + 100" : "");
  if (fija !== null && fija !== undefined) return `${Number(fija) + (Number(bono) || 0) + (primero ? 100 : 0)}`;
  const d20 = ventaja ? "2d20kh" : "1d20";
  // La fracción por Destreza deshace empates de forma estable.
  const desempate = ` + ${((Number(des) || 0) / 100).toFixed(2)}`;
  switch (modo) {
    case "1d20+des": return `${d20}${sum(modDes)}${extra}`;
    case "des+nivel": return `${des + nivel}${extra}${desempate}`;
    case "1d20+des+nivel": return `${d20}${sum(des + nivel)}${extra}`;
    case "des":
    default:
      return ventaja ? `${des}${extra} + 1d10/100` : `${des}${extra}${desempate}`;
  }
}

/* -------------------------------------------- */
/*  PNJ / monstruo                              */
/* -------------------------------------------- */
export class PnjData extends ActorBase {
  static defineSchema() {
    return {
      ambientacion: txt(""),
      nivel: num(1, { min: 0 }),
      rango: txt(""),
      pv: new f.SchemaField({ valor: num(4), max: num(4, { min: 0 }), formula: txt("") }),
      def: num(10),
      atq: num(0),
      ins: num(0),
      des: numN(),
      mov: num(10),
      iniciativa: numN(),
      ataques: new f.ArrayField(new f.SchemaField({ nombre: txt("Ataque"), dano: txt("1d6"), bono: numN(), notas: txt("") })),
      atributos: new f.TypedObjectField(new f.NumberField({ integer: true, nullable: true })),
      cordura: new f.SchemaField({ dificultad: numN(), perdida: txt("") }),
      // Subsistema «debilidades»: sin usar su debilidad, la criatura sufre la mitad del daño
      resistente: new f.BooleanField({ initial: false }), debilidad: txt(""),
      notas: html()
    };
  }

  prepareDerivedData() {
    espejarValores(this);
    const amb = this.amb;
    this.mods = {};
    for (const a of ATRIBUTOS) {
      const v = this.atributos?.[a];
      // Si el PNJ no tiene atributos, su nivel actúa como modificador (Viejos Mitos) o 0.
      this.mods[a] = (v === undefined || v === null) ? (amb.reglas?.atq === false ? this.nivel : 0) : modificador(v, amb.atributos);
    }
    const defDes = amb.reglas?.objetivoAtaque === "des";
    this.objetivo = defDes ? (this.des ?? 10) : this.def;
    this.critico = 20;
    const desVal = this.des ?? this.atributos?.des ?? 10;
    this.iniciativaFormula = formulaIniciativa(amb.reglas?.iniciativa, { des: desVal, modDes: this.mods.des, nivel: this.nivel, fija: this.iniciativa });
    this.pv.pct = this.pv.max ? Math.max(0, Math.min(100, Math.round((this.pv.valor / this.pv.max) * 100))) : 0;
    this.datosFormula = { nivel: this.nivel, n: this.nivel, mods: this.mods };
  }
}

/* -------------------------------------------- */
/*  Vehículo / barco / nave                     */
/* -------------------------------------------- */
export class VehiculoData extends ActorBase {
  static defineSchema() {
    return {
      ambientacion: txt(""),
      tipo: txt("vehiculo"),
      tamano: txt("Mediano"),
      velocidad: num(0),
      maniobrabilidad: num(0),
      aguante: new f.SchemaField({ valor: num(10), max: num(10, { min: 0 }) }),
      tripulacion: new f.SchemaField({ valor: num(4), max: num(4, { min: 0 }) }),
      potencia: txt("1d6"),
      def: num(10),
      batalla: new f.SchemaField({
        activa: new f.BooleanField({ initial: false }), enemigo: txt(""), enemigoTamano: txt("Mediano"),
        exitos: num(0, { min: 0 }), fallos: num(0, { min: 0 }), objetivoExitos: num(4), objetivoFallos: num(3), objetivo: txt("")
      }),
      notas: html()
    };
  }
  prepareDerivedData() {
    espejarValores(this);
    this.aguante.pct = this.aguante.max ? Math.round((this.aguante.valor / this.aguante.max) * 100) : 0;
    this.penalizacionTripulacion = this.tripulacion.valor < Math.floor(this.tripulacion.max / 2) ? "desventaja" : (this.tripulacion.valor < this.tripulacion.max ? -2 : 0);
  }
}

/* -------------------------------------------- */
/*  Grupo: pandilla, alianza, tripulación…      */
/* -------------------------------------------- */
export class GrupoData extends ActorBase {
  static defineSchema() {
    return {
      ambientacion: txt(""),
      tipo: txt("grupo"),
      reserva: new f.SchemaField({ valor: num(0, { min: 0 }), max: num(0, { min: 0 }), etiqueta: txt("") }),
      grito: txt(""),
      objetivo: txt(""),
      trasfondo: txt(""),
      base: new f.SchemaField({ nombre: txt(""), descripcion: txt(""), rasgo: txt("") }),
      miembros: new f.ArrayField(new f.StringField({ blank: false })),
      vinculos: txt(""),
      notas: html()
    };
  }
  prepareDerivedData() {
    espejarValores(this);
    const sub = this.amb.subsistemas?.grupo;
    this.etiquetaReserva = this.reserva.etiqueta || sub?.recurso || "Reserva";
    this.abrevReserva = sub?.abbr || this.etiquetaReserva;
    this.moneda = !!sub?.moneda;
  }
}
