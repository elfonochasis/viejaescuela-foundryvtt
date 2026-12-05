const f = foundry.data.fields;
const num = (initial = 0, opts = {}) => new f.NumberField({ required: true, nullable: false, integer: true, initial, ...opts });
const numN = (opts = {}) => new f.NumberField({ required: false, nullable: true, integer: true, initial: null, ...opts });
const txt = (initial = "") => new f.StringField({ required: false, blank: true, initial });
const bool = (initial = false) => new f.BooleanField({ initial });
const html = () => new f.HTMLField({ required: false, blank: true, initial: "" });
const lista = () => new f.ArrayField(new f.StringField({ blank: true }));
const ventajas = () => new f.ArrayField(new f.SchemaField({ ambito: txt(""), efecto: txt("ventaja"), condicion: txt("") }));
const coste = () => new f.SchemaField({ recurso: txt(""), cantidad: num(0, { min: 0 }) });

/** Clase, raza, esencia, máscara, bioforma… cualquier "eje" con tabla de progresión. */
export class ClaseData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      eje: txt("clase"), dg: txt(""), pvBase: numN(), pvNivel: num(0), mov: numN(), rama: txt(""), armas: txt(""), dinero: txt(""), honor: numN(),
      talentosIniciales: lista(), talentosLista: lista(), eleccion: num(0, { min: 0 }), equipoInicial: txt(""), debilidad: txt(""), especial: txt(""),
      simbolo: txt(""), pepPorNivel: numN(), sintetico: bool(), androide: bool(), armasFuego: txt(""),
      progresion: new f.ArrayField(new f.ObjectField()),
      descripcion: html()
    };
  }
}

export class TalentoData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      descripcion: html(), restriccion: txt(""), comun: bool(), ventajas: ventajas(), critico: numN({ min: 2, max: 20 }), coste: coste(),
      usos: new f.SchemaField({ valor: num(0, { min: 0 }), max: num(0, { min: 0 }), reinicio: txt("") }),
      dg: txt(""), salvavidas: bool(), encadenar: bool(), repetir: bool(), mitadDano: bool(), reduccionDano: txt(""), defensaBase: numN(), mov: numN(),
      carga: txt(""), poderPorNivel: numN(), pepExtra: num(0), pvExtraNivel: num(0), pvExtraInicial: txt(""), anulaDosArmas: bool(), armasFuego: txt(""),
      fuegoAutomatico: numN(), manoDelMuerto: bool(), iniciativaPrimero: bool(), sutileza: bool(), accion: txt(""), implanteGratis: num(0), descansoPV: txt(""),
      exitoAuto: txt("")
    };
  }
}

export class PoderData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      descripcion: html(), tipo: txt("poder"), activo: bool(true), coste: coste(), dano: txt(""), curacion: bool(), ataque: txt(""), escala: txt(""),
      clase: txt(""), atributo: txt(""), sintonia: numN(), cordura: new f.SchemaField({ dificultad: numN(), perdida: txt("") }), reduccionDano: txt(""),
      efectosNivel: new f.ArrayField(new f.ArrayField(new f.AnyField())), dificultad: numN()
    };
  }
}

export class ArmaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      tipo: txt("cac"), dano: txt("1d6"), danoLejano: txt(""), modos: new f.TypedObjectField(new f.StringField({ blank: true })), alcance: numN(),
      cadencia: num(1, { min: 0 }), trabado: num(0, { min: 0, max: 20 }), recarga: bool(), arrojadiza: bool(), manos: num(1, { min: 1, max: 2 }),
      categoria: txt(""), defensaBono: num(0), fuego: txt(""), dificultadFija: numN(), cargador: new f.SchemaField({ valor: num(0, { min: 0 }), max: num(0, { min: 0 }) }),
      dadoMunicion: txt(""), rafaga: bool(), revolver: bool(), rifle: bool(), precio: txt(""), bultos: num(1, { min: 0 }), equipada: bool(true),
      bonoAtq: num(0), bonoDano: txt(""), critico: numN({ min: 2, max: 20 }), descripcion: html()
    };
  }
}

export class ArmaduraData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return { def: num(1), tipo: txt("ligera"), precio: txt(""), movMax: numN(), sobrecarga: bool(), equipada: bool(false), bultos: num(1, { min: 0 }), descripcion: html() };
  }
}

export class EquipoData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      cantidad: num(1, { min: 0 }), bultos: num(1, { min: 0 }), precio: txt(""), dadoUso: txt(""), usos: new f.SchemaField({ valor: num(0, { min: 0 }), max: num(0, { min: 0 }) }),
      cura: txt(""), maniobrabilidad: numN(), vehiculo: bool(), descripcion: html()
    };
  }
}

export class ImplanteData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return { descripcion: html(), alma: num(1, { min: 0 }), precio: txt(""), tara: txt(""), averiado: bool(), abandonware: bool(), dano: txt("") };
  }
}

export class RasgoData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return { tipo: txt("secuela"), descripcion: html(), ventajas: ventajas() };
  }
}
