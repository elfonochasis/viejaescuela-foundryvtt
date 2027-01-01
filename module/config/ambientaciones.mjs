import { registraDatos } from "../i18n.mjs";
// Archivo generado por tools a partir de ambientaciones/*.json. No editar a mano.
export const AMBIENTACIONES_INTEGRADAS = {
 "revisada": {
  "id": "revisada",
  "nombre": "Vieja Escuela: el juego de rol (Edición revisada)",
  "corto": "Vieja Escuela",
  "genero": "Espada y brujería",
  "tema": "revisada",
  "licencia": "OGL 1.0a / CC BY-SA 4.0 — Javier “cabohicks” García",
  "terminos": {
   "dj": "DJ",
   "djLargo": "Director de Juego",
   "pj": "Aventurero",
   "pjs": "Aventureros",
   "grupo": "Compañía",
   "moneda": "mo",
   "asalto": "asalto",
   "turno": "turno"
  },
  "atributos": {
   "metodo": "3d6x7",
   "tabla": [
    [
     3,
     3,
     -2
    ],
    [
     4,
     8,
     -1
    ],
    [
     9,
     12,
     0
    ],
    [
     13,
     17,
     1
    ],
    [
     18,
     18,
     2
    ]
   ]
  },
  "habilidades": {
   "lista": [
    {
     "key": "alerta",
     "label": "Alerta",
     "hint": "Notar algo, oír un ruido, buscar o registrar un lugar"
    },
    {
     "key": "comunicacion",
     "label": "Comunicación",
     "hint": "Influir, motivar, entenderse con otros seres"
    },
    {
     "key": "manipulacion",
     "label": "Manipulación",
     "hint": "Cerraduras, mecanismos, trampas, hurtos"
    },
    {
     "key": "erudicion",
     "label": "Erudición",
     "hint": "Lenguas antiguas, leyendas, historia, identificar criaturas"
    },
    {
     "key": "subterfugio",
     "label": "Subterfugio",
     "hint": "Deslizarse en silencio, ocultarse en las sombras"
    },
    {
     "key": "supervivencia",
     "label": "Supervivencia",
     "hint": "Rastrear, orientarse, forrajear"
    }
   ],
   "puntos": "4",
   "maxCreacion": 1,
   "max": 10,
   "porNivel": 2
  },
  "dificultad": {
   "base": 11,
   "escala": [
    [
     "Complicada, o con prisas",
     11
    ],
    [
     "Exigente, o con presión",
     14
    ],
    [
     "Muy exigente, o con mucha presión",
     17
    ],
    [
     "Casi imposible, o contrarreloj",
     20
    ]
   ]
  },
  "ejes": [
   {
    "key": "raza",
    "label": "Raza"
   },
   {
    "key": "clase",
    "label": "Clase",
    "principal": true
   }
  ],
  "progresion": {
   "campos": [
    {
     "key": "atq",
     "label": "Ataque",
     "abbr": "ATQ"
    },
    {
     "key": "pod",
     "label": "Poder",
     "abbr": "POD"
    },
    {
     "key": "ins",
     "label": "Instintos",
     "abbr": "INS"
    }
   ]
  },
  "reglas": {
   "pvInicial": "dgMax+con",
   "pvSubida": "dg",
   "defensa": {
    "modo": "mod",
    "base": 10
   },
   "objetivoAtaque": "def",
   "atq": true,
   "ins": true,
   "mov": 12,
   "px": "10",
   "carga": "@atributos.fue.valor",
   "iniciativa": "des",
   "critico": 20,
   "nivelMax": 14,
   "descansoPV": "@nivel",
   "vendas": "1d4",
   "muerteAsaltos": 10,
   "salvacionConjuro": "10 + nivel del lanzador"
  },
  "recursos": [
   {
    "key": "pod",
    "label": "Poder",
    "abbr": "POD",
    "max": "@prog.pod + @mods.int",
    "reinicio": "dia",
    "uso": "gasto",
    "barra": true,
    "soloSi": "prog.pod"
   }
  ],
  "cordura": {
   "modo": "sab",
   "perdida": "1d6",
   "permanente": 6
  },
  "estados": [
   "incapacitado",
   "guardia-abierta",
   "sobrecargado",
   "envenenado",
   "paralizado",
   "aturdido",
   "cegado",
   "derribado",
   "hechizado",
   "petrificado"
  ],
  "subsistemas": {
   "magiaNegociada": true,
   "pergaminos": true
  },
  "dinero": {
   "modo": "monedas",
   "formula": "3d6*10",
   "moneda": "mo",
   "divisas": "1 mo = 10 mp = 100 mc"
  },
  "pnj": {
   "generador": {
    "atq": "@n",
    "ins": "@n",
    "pv": "@nd8",
    "def": "11"
   }
  },
  "version": "1.0.0",
  "integrada": true
 },
 "japon": {
  "id": "japon",
  "nombre": "Vieja Escuela: Japón Feudal",
  "corto": "Japón Feudal",
  "genero": "Chanbara / Sengoku",
  "tema": "japon",
  "licencia": "OGL 1.0a — Darío Palacios",
  "terminos": {
   "dj": "DJ",
   "djLargo": "Director de Juego",
   "pj": "Personaje",
   "pjs": "Personajes",
   "grupo": "Clan",
   "moneda": "Ryō",
   "asalto": "asalto"
  },
  "atributos": {
   "metodo": "3d6x7",
   "tabla": [
    [
     3,
     3,
     -3
    ],
    [
     4,
     5,
     -2
    ],
    [
     6,
     8,
     -1
    ],
    [
     9,
     12,
     0
    ],
    [
     13,
     15,
     1
    ],
    [
     16,
     17,
     2
    ],
    [
     18,
     18,
     3
    ]
   ]
  },
  "habilidades": {
   "lista": [
    {
     "key": "alerta",
     "label": "Alerta",
     "hint": "Advertir lo que sucede alrededor, evitar emboscadas"
    },
    {
     "key": "callejeo",
     "label": "Callejeo",
     "hint": "Moverse por entornos urbanos o rurales, contactos, mercado clandestino"
    },
    {
     "key": "corte",
     "label": "Corte",
     "hint": "Reputación e interacción con el círculo más elitista"
    },
    {
     "key": "guerra",
     "label": "Guerra",
     "hint": "Tiradas estratégicas en escaramuzas y grandes batallas"
    },
    {
     "key": "manipulacion",
     "label": "Manipulación",
     "hint": "Maña, precisión y habilidad manual"
    },
    {
     "key": "supervivencia",
     "label": "Supervivencia",
     "hint": "Caza, rastreo, recolección"
    }
   ],
   "puntos": "4",
   "maxCreacion": 1,
   "max": 10,
   "porNivel": 2
  },
  "dificultad": {
   "base": 11,
   "escala": [
    [
     "Complicada, o con prisas",
     11
    ],
    [
     "Exigente, o con presión",
     14
    ],
    [
     "Muy exigente, o con mucha presión",
     17
    ],
    [
     "Casi imposible, o contrarreloj",
     20
    ]
   ]
  },
  "ejes": [
   {
    "key": "clase",
    "label": "Clase",
    "principal": true
   }
  ],
  "progresion": {
   "campos": [
    {
     "key": "atq",
     "label": "Ataque",
     "abbr": "ATQ"
    },
    {
     "key": "ins",
     "label": "Instintos",
     "abbr": "INS"
    }
   ]
  },
  "reglas": {
   "pvInicial": "dgMax+con",
   "pvSubida": "dg",
   "defensa": {
    "modo": "mod",
    "base": 10
   },
   "objetivoAtaque": "def",
   "atq": true,
   "ins": true,
   "mov": 10,
   "px": "10",
   "iniciativa": "1d20+des",
   "critico": 20,
   "nivelMax": 10,
   "descansoPV": "@nivel",
   "vendas": "1d4",
   "muerteAsaltos": 10,
   "dosArmasDesventaja": true,
   "talentosEleccion": 2,
   "notaNiveles": "Nuevo talento a nivel 5 y 10. Nuevo trasfondo a nivel 10."
  },
  "recursos": [
   {
    "key": "honor",
    "label": "Honor",
    "abbr": "HON",
    "max": "",
    "reinicio": "nunca",
    "uso": "contador",
    "barra": false,
    "nota": "Campesinos y monjes empiezan con 0; samuráis y cortesanos con 2. A 0 hay que reparar el honor (seppuku o hacerse rōnin)."
   },
   {
    "key": "voluntad",
    "label": "Voluntad",
    "abbr": "VOL",
    "max": "",
    "reinicio": "sesion",
    "uso": "gasto",
    "barra": false,
    "nota": "Se gasta para éxitos directos en negociaciones y contactos (talentos)."
   }
  ],
  "cordura": {
   "modo": "sab",
   "perdida": "1d6",
   "permanente": 6
  },
  "estados": [
   "incapacitado",
   "guardia-abierta",
   "sobrecargado",
   "envenenado",
   "aturdido",
   "derribado",
   "posicion-defensiva",
   "deshonrado"
  ],
  "subsistemas": {
   "duelo": "japon",
   "honor": true,
   "guerra": true,
   "posicionDefensiva": true
  },
  "dinero": {
   "modo": "monedas",
   "formula": "",
   "moneda": "Ryō",
   "divisas": "1 Ryō = 4 Bu = 16 Shu"
  },
  "pnj": {
   "generador": {
    "atq": "@n",
    "ins": "@n",
    "pv": "@nd8",
    "def": "10"
   }
  },
  "version": "1.0.0",
  "integrada": true
 },
 "pulp": {
  "id": "pulp",
  "nombre": "Vieja Escuela Pulp!",
  "corto": "Pulp!",
  "genero": "Aventura pulp de los años 30",
  "tema": "pulp",
  "licencia": "OGL 1.0a — Ramon Balcells",
  "terminos": {
   "dj": "DJ",
   "djLargo": "Director de Juego",
   "pj": "Héroe",
   "pjs": "Héroes",
   "grupo": "Expedición",
   "moneda": "$"
  },
  "atributos": {
   "metodo": "4d6dlx6",
   "tabla": [
    [
     3,
     3,
     -2
    ],
    [
     4,
     6,
     -1
    ],
    [
     7,
     14,
     0
    ],
    [
     15,
     17,
     1
    ],
    [
     18,
     18,
     2
    ]
   ]
  },
  "habilidades": {
   "lista": [
    {
     "key": "alerta",
     "label": "Alerta",
     "hint": "Percibir peligros, oír ruidos, buscar cosas ocultas"
    },
    {
     "key": "comunicacion",
     "label": "Comunicación",
     "hint": "Influir, motivar, entenderse con otros"
    },
    {
     "key": "manipulacion",
     "label": "Manipulación",
     "hint": "Cerraduras, mecanismos, explosivos, equipo científico"
    },
    {
     "key": "erudicion",
     "label": "Erudición",
     "hint": "Lenguas muertas, jeroglíficos, historia"
    },
    {
     "key": "subterfugio",
     "label": "Subterfugio",
     "hint": "Moverse en silencio, ocultarse, robar"
    },
    {
     "key": "supervivencia",
     "label": "Supervivencia",
     "hint": "Seguir rastros, encontrar agua, orientarse"
    }
   ],
   "puntos": "4",
   "maxCreacion": 1,
   "max": 5,
   "porNivel": 2
  },
  "dificultad": {
   "base": 11,
   "escala": [
    [
     "Complicada, o con prisas",
     11
    ],
    [
     "Exigente, o con presión",
     14
    ],
    [
     "Muy exigente, o con mucha presión",
     17
    ],
    [
     "Casi imposible, o contrarreloj",
     20
    ]
   ]
  },
  "ejes": [
   {
    "key": "clase",
    "label": "Clase",
    "principal": true
   }
  ],
  "progresion": {
   "campos": [
    {
     "key": "atq",
     "label": "Ataque",
     "abbr": "ATQ"
    },
    {
     "key": "pulp",
     "label": "Puntos Pulp!",
     "abbr": "pP!"
    },
    {
     "key": "ins",
     "label": "Instintos",
     "abbr": "INS"
    }
   ]
  },
  "reglas": {
   "pvInicial": "dgMax+con",
   "pvSubida": "dg+con",
   "defensa": {
    "modo": "mod",
    "base": 10
   },
   "objetivoAtaque": "def",
   "atq": true,
   "ins": true,
   "mov": 10,
   "px": "10",
   "carga": "@atributos.fue.valor",
   "iniciativa": "des",
   "declaracionInversa": true,
   "critico": 20,
   "nivelMax": 5,
   "descansoPV": "@nivel",
   "vendas": "1d4",
   "muerteAsaltos": 10,
   "armasFuegoSinCompetencia": "desventaja"
  },
  "recursos": [
   {
    "key": "pulp",
    "label": "Puntos Pulp!",
    "abbr": "pP!",
    "max": "@prog.pulp",
    "reinicio": "sesion",
    "uso": "gasto",
    "barra": true
   }
  ],
  "cordura": {
   "modo": "sab",
   "perdida": "1d6",
   "permanente": 6
  },
  "estados": [
   "incapacitado",
   "guardia-abierta",
   "sobrecargado",
   "envenenado",
   "aturdido",
   "derribado",
   "cegado"
  ],
  "subsistemas": {
   "competenciaArmasFuego": true,
   "objetosPulp": true
  },
  "dinero": {
   "modo": "monedas",
   "formula": "3d8*100",
   "moneda": "$"
  },
  "pnj": {
   "generador": {
    "atq": "@n",
    "ins": "@n",
    "pv": "@nd8",
    "def": "10"
   },
   "nivelMax": 5
  },
  "version": "1.0.0",
  "integrada": true
 },
 "oeste": {
  "id": "oeste",
  "nombre": "Vieja Escuela: Salvaje Oeste",
  "corto": "Salvaje Oeste",
  "genero": "Western",
  "tema": "oeste",
  "licencia": "OGL 1.0a",
  "terminos": {
   "dj": "DJ",
   "djLargo": "Director de Juego",
   "pj": "Personaje",
   "pjs": "Personajes",
   "grupo": "Banda",
   "moneda": ""
  },
  "atributos": {
   "metodo": "4d6dlx6",
   "tabla": [
    [
     3,
     3,
     -2
    ],
    [
     4,
     6,
     -1
    ],
    [
     7,
     14,
     0
    ],
    [
     15,
     17,
     1
    ],
    [
     18,
     18,
     2
    ]
   ],
   "repetirSi": "ningún 15+ o suma de modificadores negativa"
  },
  "habilidades": {
   "lista": [
    {
     "key": "alerta",
     "label": "Alerta",
     "hint": "Observar, percibir y reaccionar"
    },
    {
     "key": "comunicacion",
     "label": "Comunicación",
     "hint": "Dialogar, convencer, oratoria"
    },
    {
     "key": "manipulacion",
     "label": "Manipulación",
     "hint": "Maña, precisión y habilidad manual"
    },
    {
     "key": "erudicion",
     "label": "Erudición",
     "hint": "Cultura, conocimientos, educación"
    },
    {
     "key": "subterfugio",
     "label": "Subterfugio",
     "hint": "Sigilo, robo, actuar sin ser visto"
    },
    {
     "key": "supervivencia",
     "label": "Supervivencia",
     "hint": "Rastrear, cazar, sobrevivir"
    }
   ],
   "puntos": "4",
   "maxCreacion": 1,
   "max": 10,
   "porNivel": 2
  },
  "dificultad": {
   "base": 10,
   "escala": [
    [
     "Fácil",
     5
    ],
    [
     "Normal",
     10
    ],
    [
     "Difícil",
     15
    ],
    [
     "Muy difícil",
     20
    ]
   ]
  },
  "ejes": [
   {
    "key": "clase",
    "label": "Clase",
    "principal": true
   }
  ],
  "progresion": {
   "campos": [
    {
     "key": "atq",
     "label": "Ataque",
     "abbr": "ATQ"
    },
    {
     "key": "ins",
     "label": "Instintos",
     "abbr": "INS"
    }
   ]
  },
  "reglas": {
   "pvInicial": "dgMax+con",
   "pvSubida": "dg",
   "defensa": {
    "modo": "mod",
    "base": 14
   },
   "objetivoAtaque": "def",
   "atq": true,
   "ins": true,
   "mov": 10,
   "px": "10",
   "pxSesion": "1-5",
   "carga": "5+@mods.fue",
   "cargaNota": "Dos armas y 5 ± FUE objetos; el resto en las alforjas.",
   "iniciativa": "1d20+des",
   "critico": 20,
   "criticoDano": "maxx2",
   "nivelMax": 10,
   "descansoPV": "@nivel",
   "vendas": "1d4",
   "muerteAsaltos": 0,
   "muerteNota": "A 0 PV cae inconsciente; sin atención médica en horas, muere.",
   "notaNiveles": "Nuevo talento de clase a nivel 5."
  },
  "recursos": [
   {
    "key": "fichaDuelo",
    "label": "Ficha de duelo",
    "abbr": "DUELO",
    "max": "1",
    "reinicio": "aventura",
    "uso": "gasto",
    "barra": false,
    "nota": "Permite proponer un duelo; una por aventura."
   }
  ],
  "cordura": {
   "modo": "sab",
   "perdida": "1d6",
   "permanente": 6
  },
  "estados": [
   "incapacitado",
   "guardia-abierta",
   "sobrecargado",
   "envenenado",
   "arma-trabada",
   "apuntando",
   "derribado",
   "a-caballo"
  ],
  "subsistemas": {
   "duelo": "oeste",
   "trabado": true,
   "abanicar": true,
   "apuntar": true,
   "caballo": true
  },
  "dinero": {
   "modo": "nivel",
   "tabla": [
    [
     1,
     "Vagabundo"
    ],
    [
     2,
     "Pobre"
    ],
    [
     3,
     "Propietario"
    ],
    [
     4,
     "Acomodado"
    ],
    [
     5,
     "Pudiente"
    ],
    [
     6,
     "Rico"
    ]
   ],
   "dado": "1d6"
  },
  "procedencia": {
   "label": "Etnia",
   "opciones": [
    "Blanco",
    "Chino",
    "Indio",
    "Mexicano",
    "Negro"
   ]
  },
  "pnj": {
   "generador": {
    "atq": "@n",
    "ins": "@n",
    "pv": "@nd8",
    "def": "12"
   },
   "iniciativaFija": true
  },
  "version": "1.0.0",
  "integrada": true
 },
 "zombies": {
  "id": "zombies",
  "nombre": "Vieja Escuela: Zombies — Guía de supervivencia",
  "corto": "Zombies",
  "genero": "Apocalipsis zombi",
  "tema": "zombies",
  "licencia": "OGL 1.0a",
  "terminos": {
   "dj": "DJ",
   "djLargo": "Director de Juego",
   "pj": "Superviviente",
   "pjs": "Supervivientes",
   "grupo": "Grupo",
   "moneda": ""
  },
  "atributos": {
   "metodo": "4d6dlx6",
   "tabla": [
    [
     0,
     3,
     -3
    ],
    [
     4,
     6,
     -2
    ],
    [
     7,
     8,
     -1
    ],
    [
     9,
     12,
     0
    ],
    [
     13,
     15,
     1
    ],
    [
     16,
     17,
     2
    ],
    [
     18,
     19,
     3
    ]
   ],
   "extraCada2": 19
  },
  "habilidades": {
   "lista": [
    {
     "key": "alerta",
     "label": "Alerta",
     "hint": "Percibir peligros, oír ruidos, buscar"
    },
    {
     "key": "comunicacion",
     "label": "Comunicación",
     "hint": "Influir, motivar, engañar"
    },
    {
     "key": "manipulacion",
     "label": "Manipulación",
     "hint": "Cerraduras, mecanismos, conducir, explosivos, maquinaria"
    },
    {
     "key": "erudicion",
     "label": "Erudición",
     "hint": "Lenguas, códigos, historia, ciencia, informática"
    },
    {
     "key": "subterfugio",
     "label": "Subterfugio",
     "hint": "Moverse en silencio, ocultarse, robar"
    },
    {
     "key": "supervivencia",
     "label": "Supervivencia",
     "hint": "Rastros, primeros auxilios, comida y agua, orientarse"
    }
   ],
   "puntos": "4",
   "maxCreacion": 1,
   "max": 5,
   "porNivel": 1
  },
  "dificultad": {
   "base": 11,
   "escala": [
    [
     "Complicada, o con prisas",
     11
    ],
    [
     "Exigente, o con presión",
     14
    ],
    [
     "Muy exigente, o con mucha presión",
     17
    ],
    [
     "Casi imposible, o contrarreloj",
     20
    ]
   ]
  },
  "ejes": [
   {
    "key": "clase",
    "label": "Arquetipo",
    "principal": true
   }
  ],
  "progresion": {
   "campos": [
    {
     "key": "atq",
     "label": "Ataque",
     "abbr": "ATQ"
    },
    {
     "key": "def",
     "label": "Defensa",
     "abbr": "DEF"
    },
    {
     "key": "ps",
     "label": "Puntos de Supervivencia",
     "abbr": "PS"
    },
    {
     "key": "ins",
     "label": "Instintos",
     "abbr": "INS"
    }
   ]
  },
  "reglas": {
   "pvInicial": "dgMax+con",
   "pvSubida": "mitad(dg+con)",
   "defensa": {
    "modo": "mod",
    "base": 10
   },
   "objetivoAtaque": "def",
   "atq": true,
   "ins": true,
   "mov": 10,
   "px": "10",
   "iniciativa": "des+nivel",
   "iniciativaVariante": "1d20+des+nivel",
   "critico": 20,
   "ventajaExtrema": true,
   "nivelMax": 5,
   "descansoPV": "max(1,@nivel+@mods.con)",
   "vendas": "1d4",
   "muerteAsaltos": 10,
   "letalidad": true,
   "armasFuegoDificultad": 14,
   "coberturaParcial": 4,
   "carreraDefensa": 2,
   "localizacion": true,
   "talentosComunesMax": 1,
   "notaNiveles": "Nuevo talento a nivel 3. Trasfondo especial a nivel 5."
  },
  "recursos": [
   {
    "key": "ps",
    "label": "Puntos de Supervivencia",
    "abbr": "PS",
    "max": "@prog.ps",
    "reinicio": "aventura",
    "uso": "gasto",
    "barra": true,
    "nota": "Solo se recuperan al comenzar una nueva aventura. Permiten repetir la tirada de cordura o de contagio."
   }
  ],
  "cordura": {
   "modo": "zombi",
   "perdida": "1d6",
   "permanente": 5,
   "repetirCon": "ps"
  },
  "estados": [
   "incapacitado",
   "guardia-abierta",
   "sobrecargado",
   "nerviosismo-ligero",
   "nerviosismo-fuerte",
   "panico",
   "bloqueo",
   "shock",
   "infectado",
   "herida-letal",
   "aturdido",
   "envenenado"
  , "en-carrera"],
  "subsistemas": {
   "infeccion": true,
   "localizacion": true,
   "coberturas": true,
   "falsoPositivo": true,
   "matarEngendro": "ataque letal localizado en la cabeza"
  },
  "dinero": {
   "modo": "ninguno"
  },
  "pnj": {
   "generador": {
    "atq": "@n",
    "ins": "@n",
    "pv": "@nd8",
    "def": "10"
   }
  },
  "version": "1.0.0",
  "integrada": true
 },
 "ciudad": {
  "id": "ciudad",
  "nombre": "Vieja Ciudad",
  "corto": "Vieja Ciudad",
  "genero": "Fantasía urbana noir",
  "tema": "ciudad",
  "licencia": "OGL 1.0a",
  "terminos": {
   "dj": "DJ",
   "djLargo": "Director de Juego",
   "pj": "Personaje",
   "pjs": "Personajes",
   "grupo": "Alianza",
   "moneda": "$",
   "asalto": "asalto (3 s)"
  },
  "atributos": {
   "metodo": "4d6dlx6",
   "tabla": [
    [
     3,
     3,
     -3
    ],
    [
     4,
     5,
     -2
    ],
    [
     6,
     8,
     -1
    ],
    [
     9,
     12,
     0
    ],
    [
     13,
     15,
     1
    ],
    [
     16,
     17,
     2
    ],
    [
     18,
     18,
     3
    ]
   ]
  },
  "habilidades": {
   "lista": [
    {
     "key": "ratero",
     "label": "Ratero",
     "hint": "Mercado negro, esconder cosas, dedos rápidos"
    },
    {
     "key": "politico",
     "label": "Político",
     "hint": "Seducir, engañar, sacar información"
    },
    {
     "key": "manitas",
     "label": "Manitas",
     "hint": "Montar, reparar y operar máquinas"
    },
    {
     "key": "ciudadano",
     "label": "Ciudadano",
     "hint": "Moverse por las calles: zonas, comercios, rutas y volante"
    },
    {
     "key": "ocultista",
     "label": "Ocultista",
     "hint": "Saber esotérico y olfato para lo sobrenatural"
    },
    {
     "key": "veterano",
     "label": "Veterano",
     "hint": "Vida a la intemperie, fuera del asfalto"
    }
   ],
   "puntos": "6",
   "maxCreacion": 2,
   "max": 10,
   "porNivel": 2
  },
  "dificultad": {
   "base": 11,
   "escala": [
    [
     "Complicada, o con prisas",
     11
    ],
    [
     "Exigente, o con presión",
     14
    ],
    [
     "Muy exigente, o con mucha presión",
     17
    ],
    [
     "Casi imposible, o contrarreloj",
     20
    ]
   ],
   "exitoParcial": true
  },
  "ejes": [
   {
    "key": "esencia",
    "label": "Esencia",
    "principal": true,
    "nota": "Lo que eres"
   },
   {
    "key": "mascara",
    "label": "Máscara",
    "nota": "Quién finges ser"
   }
  ],
  "progresion": {
   "campos": [
    {
     "key": "atq",
     "label": "Ataque",
     "abbr": "ATQ"
    },
    {
     "key": "ins",
     "label": "Instintos",
     "abbr": "INS"
    },
    {
     "key": "def",
     "label": "Defensa",
     "abbr": "DEF"
    },
    {
     "key": "pod",
     "label": "Poder máximo",
     "abbr": "POD"
    },
    {
     "key": "fmag",
     "label": "Fuerza mágica",
     "abbr": "F.MÁG",
     "tipo": "dado"
    }
   ]
  },
  "reglas": {
   "pvInicial": "pvBase+con",
   "pvSubida": "eje",
   "defensa": {
    "modo": "mod",
    "base": 10
   },
   "objetivoAtaque": "def",
   "atq": true,
   "ins": true,
   "mov": 10,
   "px": "7+@nivel",
   "iniciativa": "1d20+des",
   "critico": 20,
   "nivelMax": 10,
   "descansoPV": "@nivel",
   "muerteAsaltos": 10,
   "encasquillar": 1,
   "dadoMunicion": true,
   "notaNiveles": "Nuevo poder a niveles 4 y 8. Nuevo trasfondo a niveles 6 y 10. Aumento de PV de la Máscara a 3, 5, 7 y 9."
  },
  "recursos": [
   {
    "key": "pod",
    "label": "Poder",
    "abbr": "POD",
    "max": "@prog.pod",
    "reinicio": "nunca",
    "uso": "gasto",
    "barra": true,
    "nota": "Cada Esencia recupera POD a su manera: sangre, tótem, canalización o pactos."
   }
  ],
  "cordura": {
   "modo": "sab",
   "perdida": "1d6",
   "permanente": 6,
   "danoMental": true
  },
  "estados": [
   "incapacitado",
   "guardia-abierta",
   "encasquillado",
   "sangrando",
   "abstinencia",
   "transformado",
   "cobertura-parcial",
   "aturdido"
  ],
  "subsistemas": {
   "grupo": {
    "tipo": "alianza",
    "recurso": "Puntos de Alianza",
    "abbr": "PA"
   },
   "selectorFuego": true,
   "dadoMunicion": true,
   "poderesNegociados": true
  },
  "dinero": {
   "modo": "monedas",
   "formula": "2d8*100",
   "moneda": "$"
  },
  "pnj": {
   "generador": {
    "atq": "@n",
    "ins": "@n",
    "pv": "6+2*@n",
    "def": "10+@n"
   }
  },
  "version": "1.0.0",
  "integrada": true
 },
 "peplum": {
  "id": "peplum",
  "nombre": "Vieja Escuela Péplum",
  "corto": "Péplum",
  "genero": "Mitología y antigüedad clásica",
  "tema": "peplum",
  "licencia": "OGL 1.0a",
  "terminos": {
   "dj": "DJ",
   "djLargo": "Director de Juego",
   "pj": "Héroe",
   "pjs": "Héroes",
   "grupo": "Cohorte",
   "moneda": "mo"
  },
  "atributos": {
   "metodo": "4d6dlx7",
   "tabla": [
    [
     0,
     3,
     -3
    ],
    [
     4,
     6,
     -2
    ],
    [
     7,
     8,
     -1
    ],
    [
     9,
     12,
     0
    ],
    [
     13,
     15,
     1
    ],
    [
     16,
     17,
     2
    ],
    [
     18,
     19,
     3
    ]
   ],
   "extraCada2": 19
  },
  "habilidades": {
   "lista": [
    {
     "key": "alerta",
     "label": "Alerta",
     "hint": "Percibir peligros, oír ruidos, buscar cosas ocultas"
    },
    {
     "key": "comunicacion",
     "label": "Comunicación",
     "hint": "Influir, motivar, engañar"
    },
    {
     "key": "manipulacion",
     "label": "Manipulación",
     "hint": "Cerraduras, mecanismos, artesanía, herrería, cocina"
    },
    {
     "key": "erudicion",
     "label": "Erudición",
     "hint": "Lenguas, leyendas, historia, ciencias"
    },
    {
     "key": "subterfugio",
     "label": "Subterfugio",
     "hint": "Moverse en silencio, ocultarse, robar"
    },
    {
     "key": "supervivencia",
     "label": "Supervivencia",
     "hint": "Rastros, primeros auxilios, agua y comida"
    }
   ],
   "puntos": "4",
   "maxCreacion": 1,
   "max": 5,
   "porNivel": 2
  },
  "dificultad": {
   "base": 11,
   "escala": [
    [
     "Complicada, o con prisas",
     11
    ],
    [
     "Exigente, o con presión",
     14
    ],
    [
     "Muy exigente, o con mucha presión",
     17
    ],
    [
     "Casi imposible, o contrarreloj",
     20
    ]
   ],
   "resolucionMixta": true
  },
  "ejes": [
   {
    "key": "clase",
    "label": "Clase",
    "principal": true
   }
  ],
  "progresion": {
   "campos": [
    {
     "key": "atq",
     "label": "Ataque",
     "abbr": "ATQ"
    },
    {
     "key": "def",
     "label": "Defensa",
     "abbr": "DEF"
    },
    {
     "key": "ins",
     "label": "Instintos",
     "abbr": "INS"
    }
   ]
  },
  "reglas": {
   "pvInicial": "dgMax+4+con",
   "pvSubida": "dg+con,min1",
   "defensa": {
    "modo": "mod",
    "base": 10
   },
   "objetivoAtaque": "def",
   "atq": true,
   "ins": true,
   "mov": "12+@mods.des",
   "px": "10",
   "iniciativa": "des",
   "critico": 20,
   "criticoMinimo": 18,
   "nivelMax": 5,
   "descansoPV": "max(1,@nivel+@mods.con)",
   "vendas": "1d4",
   "muerteAsaltos": 10,
   "letalidad": true,
   "indefensionLeve": 2,
   "acciones": "Movimiento + acción por asalto",
   "coberturaMax": 4,
   "notaNiveles": "+1 a un atributo en niveles 2 y 4. Nuevo talento a nivel 3. Trasfondo especial a nivel 5."
  },
  "recursos": [
   {
    "key": "pep",
    "label": "Puntos Péplum",
    "abbr": "PEP",
    "max": "@nivel*@pepPorNivel + max(0,@mods.int)",
    "reinicio": "dia",
    "recuperaDia": 1,
    "uso": "gasto",
    "barra": true,
    "nota": "Se recupera 1 al día; el DJ puede premiar acciones muy péplum."
   }
  ],
  "cordura": {
   "modo": "sab",
   "perdida": "1d6",
   "permanente": 6,
   "moral": true
  },
  "estados": [
   "incapacitado",
   "guardia-abierta",
   "sobrecargado",
   "miedo",
   "panico",
   "herido",
   "trabado",
   "indefension-leve",
   "derribado",
   "aturdido",
   "envenenado"
  ],
  "subsistemas": {
   "moral": true,
   "persecucion": true,
   "accionesCombate": [
    "Cargar",
    "Apuntar",
    "Contragolpe",
    "Defenderse (+3 DEF)",
    "Golpe brutal",
    "Intimidar",
    "Disparo múltiple"
   ],
   "favorDivino": true,
   "prodigios": true
  },
  "dinero": {
   "modo": "monedas",
   "formula": "3d6*10",
   "moneda": "mo",
   "divisas": "1 mo = 10 mp"
  },
  "pnj": {
   "generador": {
    "atq": "@n",
    "ins": "@n",
    "pv": "@nd8",
    "def": "10+@n"
   }
  },
  "version": "1.0.0",
  "integrada": true
 },
 "verano": {
  "id": "verano",
  "nombre": "Nuestro Último Verano",
  "corto": "Último Verano",
  "genero": "Aventuras juveniles en los 80",
  "tema": "verano",
  "licencia": "OGL 1.0a",
  "terminos": {
   "dj": "Director",
   "djLargo": "Director",
   "pj": "Chaval/a",
   "pjs": "Pandilla",
   "grupo": "Pandilla",
   "moneda": "duros"
  },
  "atributos": {
   "metodo": "3d6x7",
   "tabla": [
    [
     3,
     3,
     -3
    ],
    [
     4,
     5,
     -2
    ],
    [
     6,
     8,
     -1
    ],
    [
     9,
     12,
     0
    ],
    [
     13,
     15,
     1
    ],
    [
     16,
     17,
     2
    ],
    [
     18,
     18,
     3
    ]
   ]
  },
  "habilidades": {
   "lista": [
    {
     "key": "alloro",
     "label": "Al loro",
     "hint": "Percibir peligros, oír ruidos, buscar cosas ocultas"
    },
    {
     "key": "empollon",
     "label": "Empollón",
     "hint": "Cultura general, historia, ciencia, idiomas"
    },
    {
     "key": "manitas",
     "label": "Manitas",
     "hint": "Cerraduras, mecanismos, aparatos electrónicos"
    },
    {
     "key": "ninja",
     "label": "Ninja",
     "hint": "Moverse en silencio, ocultarse, robar"
    },
    {
     "key": "palique",
     "label": "Palique",
     "hint": "Influir, motivar, entenderse con otros"
    },
    {
     "key": "rambo",
     "label": "Rambo",
     "hint": "Rastros, comida o agua, orientarse, encender fuego"
    }
   ],
   "puntos": "6",
   "maxCreacion": 4,
   "max": 6,
   "porNivel": 0
  },
  "dificultad": {
   "base": 11,
   "escala": [
    [
     "Complejo",
     11
    ],
    [
     "Difícil",
     14
    ],
    [
     "Muy difícil",
     17
    ],
    [
     "Casi imposible",
     20
    ]
   ]
  },
  "ejes": [
   {
    "key": "clase",
    "label": "Clase",
    "principal": true
   }
  ],
  "progresion": {
   "campos": [
    {
     "key": "ins",
     "label": "Instintos",
     "abbr": "INS"
    }
   ]
  },
  "reglas": {
   "pvInicial": "pvBase+con",
   "pvSubida": null,
   "defensa": {
    "modo": "valor",
    "atributo": "des"
   },
   "objetivoAtaque": "des",
   "atq": false,
   "ins": true,
   "mov": 10,
   "px": null,
   "sinNiveles": true,
   "iniciativa": "des",
   "critico": 20,
   "nivelMax": 1,
   "descansoPV": "1",
   "descansoHoras": 8,
   "vendas": "1d3",
   "vendasDificultad": 11,
   "muerteAsaltos": 10,
   "muerteNota": "A 0 PV quedas fuera de juego (no necesariamente muerto): inconsciente, huyes a casa, paralizado por el miedo…",
   "desarmado": "1",
   "piedras": "1d2",
   "conducir": true,
   "progresionNota": "Sin niveles: entre episodios el Director puede conceder otro talento, puntos de habilidad o un trasfondo."
  },
  "recursos": [],
  "cordura": {
   "modo": "verano",
   "perdida": "1d3",
   "permanente": 0,
   "miedoInstintos": "sab"
  },
  "estados": [
   "incapacitado",
   "guardia-abierta",
   "miedo",
   "castigado",
   "fuera-de-juego",
   "derribado"
  ],
  "subsistemas": {
   "grupo": {
    "tipo": "pandilla",
    "recurso": "Continues",
    "abbr": "CONT",
    "moneda": true,
    "base": true
   },
   "conducir": true,
   "vinculos": true,
   "apodo": true
  },
  "dinero": {
   "modo": "monedas",
   "formula": "",
   "moneda": "duros",
   "etiqueta": "Paga"
  },
  "pnj": {
   "generador": {
    "pv": "6",
    "des": "10"
   },
   "defensaDes": true,
   "sinNivel": true
  },
  "version": "1.0.0",
  "integrada": true
 },
 "cyber": {
  "id": "cyber",
  "nombre": "Vieja Escuela: Cyberpunk",
  "corto": "Cyberpunk",
  "genero": "Cyberpunk",
  "tema": "cyber",
  "licencia": "OGL 1.0a",
  "terminos": {
   "dj": "Arquitecto",
   "djLargo": "Arquitecto",
   "pj": "Runner",
   "pjs": "Runners",
   "grupo": "Equipo",
   "moneda": "bityens",
   "asalto": "asalto (3 s)"
  },
  "atributos": {
   "metodo": "3d6x7",
   "tabla": [
    [
     3,
     3,
     -3
    ],
    [
     4,
     5,
     -2
    ],
    [
     6,
     8,
     -1
    ],
    [
     9,
     12,
     0
    ],
    [
     13,
     15,
     1
    ],
    [
     16,
     17,
     2
    ],
    [
     18,
     18,
     3
    ]
   ]
  },
  "habilidades": {
   "lista": [
    {
     "key": "corporate",
     "label": "Corporate",
     "hint": "Reputación corporativa, contactos y equipo legal"
    },
    {
     "key": "cyber",
     "label": "Cyber",
     "hint": "Informática, programación, datos, la Red"
    },
    {
     "key": "hardware",
     "label": "Hardware",
     "hint": "Pilotar, explosivos, armería, mecánica, implantes, cerraduras"
    },
    {
     "key": "punk",
     "label": "Punk",
     "hint": "Mercado negro, bandas, bajos fondos"
    },
    {
     "key": "savage",
     "label": "Savage",
     "hint": "Supervivencia fuera de la ciudad, caza, rastreo, escalada"
    },
    {
     "key": "urban",
     "label": "Urban",
     "hint": "La jungla de asfalto: quién es quién"
    }
   ],
   "puntos": "6",
   "maxCreacion": 2,
   "max": 10,
   "porNivel": 2
  },
  "dificultad": {
   "base": 11,
   "escala": [
    [
     "Complicada, o con prisas",
     11
    ],
    [
     "Exigente, o con presión",
     14
    ],
    [
     "Muy exigente, o con mucha presión",
     17
    ],
    [
     "Casi imposible, o contrarreloj",
     20
    ]
   ]
  },
  "ejes": [
   {
    "key": "clase",
    "label": "Clase",
    "principal": true
   }
  ],
  "progresion": {
   "campos": [
    {
     "key": "atq",
     "label": "Ataque",
     "abbr": "ATQ"
    },
    {
     "key": "ins",
     "label": "Instintos",
     "abbr": "INS"
    }
   ]
  },
  "reglas": {
   "pvInicial": "dgMax+con",
   "pvSubida": "dg",
   "defensa": {
    "modo": "mod",
    "base": 10
   },
   "objetivoAtaque": "def",
   "atq": true,
   "ins": true,
   "mov": 10,
   "px": "10",
   "pxTaraInexperiencia": 2,
   "iniciativa": "1d20+des",
   "critico": 20,
   "nivelMax": 10,
   "descansoPV": "@nivel",
   "muerteAsaltos": 10,
   "encasquillar": 1,
   "implantesMax": 4,
   "notaNiveles": "Nuevo talento a niveles 4 y 8. Nuevo trasfondo a niveles 6 y 10."
  },
  "recursos": [
   {
    "key": "alma",
    "label": "Alma",
    "abbr": "ALMA",
    "max": "4",
    "reinicio": "nunca",
    "uso": "contador",
    "barra": false,
    "calculado": "alma",
    "nota": "4 menos un punto por implante instalado. No se recupera."
   },
   {
    "key": "powerups",
    "label": "PowerUps",
    "abbr": "POW",
    "max": "@recursos.alma.valor",
    "reinicio": "sesion",
    "uso": "ventaja",
    "barra": true,
    "nota": "Gasta 1 para tirar con ventaja, anular una desventaja propia, causar desventaja a un oponente o activar talentos."
   }
  ],
  "cordura": {
   "modo": "sab",
   "perdida": "1d6",
   "permanente": 6
  },
  "estados": [
   "incapacitado",
   "guardia-abierta",
   "encasquillado",
   "colocado",
   "abstinencia",
   "hielo-negro",
   "implante-averiado",
   "cobertura-parcial"
  ],
  "subsistemas": {
   "implantes": true,
   "taras": [
    "Falta de creatividad",
    "Falta de empatía",
    "Inexperiencia",
    "Pérdida de recuerdos"
   ],
   "selectorFuego": true,
   "hacking": true,
   "drogas": true
  },
  "dinero": {
   "modo": "monedas",
   "formula": "500+4d6*100",
   "moneda": "bityens"
  },
  "pnj": {
   "generador": {
    "atq": "@n",
    "ins": "@n",
    "pv": "@nd8",
    "def": "10+@n"
   }
  },
  "version": "1.0.0",
  "integrada": true
 },
 "arrr": {
  "id": "arrr",
  "nombre": "¡Arrr! Vieja Escuela · Piratas",
  "corto": "¡Arrr!",
  "genero": "Piratas del Caribe",
  "tema": "arrr",
  "licencia": "OGL 1.0a / CC BY-NC-SA 4.0",
  "terminos": {
   "dj": "Comodoro",
   "djLargo": "Comodoro",
   "pj": "Aventurero",
   "pjs": "Aventureros",
   "grupo": "Tripulación",
   "moneda": ""
  },
  "atributos": {
   "metodo": "3d6x7",
   "tabla": [
    [
     3,
     5,
     -2
    ],
    [
     6,
     8,
     -1
    ],
    [
     9,
     12,
     0
    ],
    [
     13,
     15,
     1
    ],
    [
     16,
     18,
     2
    ]
   ],
   "puntos": [
    61,
    63,
    65
   ]
  },
  "habilidades": {
   "lista": [
    {
     "key": "alerta",
     "label": "Alerta",
     "hint": "Observar, percibir y reaccionar"
    },
    {
     "key": "comunicacion",
     "label": "Comunicación",
     "hint": "Dialogar, convencer, oratoria"
    },
    {
     "key": "manipulacion",
     "label": "Manipulación",
     "hint": "Maña y precisión; manejar y reparar embarcaciones"
    },
    {
     "key": "erudicion",
     "label": "Erudición",
     "hint": "Cultura, conocimientos, educación"
    },
    {
     "key": "subterfugio",
     "label": "Subterfugio",
     "hint": "Sigilo, robo, bajos fondos, trampas y engaños"
    },
    {
     "key": "supervivencia",
     "label": "Supervivencia",
     "hint": "Rastrear, cazar, pescar, curas, clima y estrellas"
    }
   ],
   "puntos": "4+@mods.int",
   "maxCreacion": 2,
   "max": 10,
   "porNivel": 2
  },
  "dificultad": {
   "base": 11,
   "escala": [
    [
     "Complicada, o con prisas",
     11
    ],
    [
     "Exigente, o con presión",
     14
    ],
    [
     "Muy exigente, o con mucha presión",
     17
    ],
    [
     "Casi imposible, o contrarreloj",
     20
    ]
   ]
  },
  "ejes": [
   {
    "key": "clase",
    "label": "Clase",
    "principal": true
   }
  ],
  "progresion": {
   "campos": [
    {
     "key": "atq",
     "label": "Ataque",
     "abbr": "ATQ"
    },
    {
     "key": "ins",
     "label": "Instintos",
     "abbr": "INS"
    },
    {
     "key": "pod",
     "label": "Poder",
     "abbr": "POD"
    }
   ]
  },
  "reglas": {
   "pvInicial": "dgMax+con",
   "pvSubida": "dg",
   "defensa": {
    "modo": "mod",
    "base": 14
   },
   "objetivoAtaque": "def",
   "atq": true,
   "ins": true,
   "mov": 10,
   "px": "10",
   "pxExtraPorHerida": true,
   "iniciativa": "1d20+des",
   "critico": 20,
   "nivelMax": 10,
   "descansoPV": "@nivel",
   "vendas": "1d4",
   "vendasDificultad": 11,
   "muerteAsaltos": 10,
   "sorpresa": "Subterfugio contra 10 + nivel del enemigo más poderoso",
   "notaNiveles": "Nuevo talento a niveles 4 y 8. Nuevo trasfondo (y debilidad opcional) a niveles 6 y 10."
  },
  "recursos": [
   {
    "key": "doblones",
    "label": "Doblones",
    "abbr": "DOB",
    "max": "3+@mods.car+@debilidades-@heridas",
    "reinicio": "sesion",
    "uso": "moneda",
    "barra": false,
    "nota": "Tras fallar (no con 1 natural) lanza el doblón: tibias = repetir; calavera = éxito con complicación."
   },
   {
    "key": "pod",
    "label": "Poder",
    "abbr": "POD",
    "max": "@prog.pod + @mods.int",
    "reinicio": "dia",
    "uso": "gasto",
    "barra": true,
    "soloSi": "prog.pod"
   }
  ],
  "cordura": {
   "modo": "sab",
   "perdida": "1d6",
   "permanente": 6,
   "supersticiones": [
    [
     6,
     8,
     1
    ],
    [
     3,
     5,
     2
    ]
   ]
  },
  "estados": [
   "incapacitado",
   "guardia-abierta",
   "sobrecargado",
   "ebrio",
   "envenenado",
   "miedo",
   "derribado",
   "sorprendido"
  ],
  "subsistemas": {
   "naval": true,
   "duelo": "arrr",
   "debilidades": true,
   "heridasGuerra": true,
   "supersticiones": true,
   "magia": [
    "Vudú",
    "Divinidad indígena",
    "Fe cristiana",
    "Rituales"
   ]
  },
  "dinero": {
   "modo": "nivel",
   "tabla": [
    [
     1,
     "I. Vagabundo"
    ],
    [
     2,
     "II. Pobre"
    ],
    [
     3,
     "III. Propietario"
    ],
    [
     4,
     "IV. Acomodado"
    ],
    [
     5,
     "V. Pudiente"
    ],
    [
     6,
     "VI. Rico"
    ]
   ],
   "dado": "1d6"
  },
  "procedencia": {
   "label": "Cultura",
   "opciones": [
    "Español",
    "Inglés",
    "Francés",
    "Holandés",
    "Portugués",
    "Africano",
    "Indígena centroamericano",
    "Chino",
    "Nativo norteamericano"
   ]
  },
  "pnj": {
   "generador": {
    "atq": "@n",
    "ins": "@n",
    "pv": "4+4*(@n-1)",
    "def": "12+@n"
   },
   "iniciativaFija": true
  },
  "version": "1.0.0",
  "integrada": true
 },
 "cosmo": {
  "id": "cosmo",
  "nombre": "Cosmophobia",
  "corto": "Cosmophobia",
  "genero": "Horror espacial corporativo",
  "tema": "cosmo",
  "licencia": "OGL 1.0a",
  "terminos": {
   "dj": "DC",
   "djLargo": "Director Corporativo",
   "pj": "Tripulante",
   "pjs": "Tripulación",
   "grupo": "Tripulación",
   "moneda": "₳"
  },
  "atributos": {
   "metodo": "3d6x7",
   "tabla": [
    [
     3,
     3,
     -3
    ],
    [
     4,
     5,
     -2
    ],
    [
     6,
     8,
     -1
    ],
    [
     9,
     12,
     0
    ],
    [
     13,
     15,
     1
    ],
    [
     16,
     17,
     2
    ],
    [
     18,
     18,
     3
    ]
   ],
   "maxExtra": [
    [
     19,
     30,
     4
    ]
   ]
  },
  "habilidades": {
   "lista": [
    {
     "key": "alerta",
     "label": "Alerta",
     "hint": "Observar, percibir y reaccionar ante los acontecimientos"
    },
    {
     "key": "atletismo",
     "label": "Atletismo",
     "hint": "Trepar, saltar, nadar, moverse en silencio"
    },
    {
     "key": "conocimientos",
     "label": "Conocimientos",
     "hint": "Cultura, educación, resolver problemas intelectuales"
    },
    {
     "key": "precision",
     "label": "Precisión",
     "hint": "Maña y habilidad manual"
    },
    {
     "key": "relaciones",
     "label": "Relaciones",
     "hint": "Dialogar, convencer, negociar"
    },
    {
     "key": "tecnologia",
     "label": "Tecnología",
     "hint": "Operar y reparar dispositivos"
    }
   ],
   "puntos": "3",
   "maxCreacion": 1,
   "max": 10,
   "porNivel": 2,
   "atributoMasHabilidad": true
  },
  "dificultad": {
   "base": 11,
   "escala": [
    [
     "Complicada, o con prisas",
     11
    ],
    [
     "Exigente, o con presión",
     14
    ],
    [
     "Muy exigente, o con mucha presión",
     17
    ],
    [
     "Casi imposible, o contrarreloj",
     20
    ]
   ]
  },
  "ejes": [
   {
    "key": "clase",
    "label": "Clase",
    "principal": true
   }
  ],
  "progresion": {
   "campos": [
    {
     "key": "atq",
     "label": "Ataque",
     "abbr": "ATQ"
    },
    {
     "key": "ins",
     "label": "Instintos",
     "abbr": "INS"
    }
   ]
  },
  "reglas": {
   "pvInicial": "dgMax+con",
   "pvSubida": "dgReparto",
   "defensa": {
    "modo": "mod",
    "base": 10
   },
   "objetivoAtaque": "def",
   "atq": true,
   "ins": true,
   "mov": "10+@mods.des",
   "px": "10",
   "iniciativa": "1d20+des",
   "critico": 20,
   "nivelMax": 10,
   "descansoPV": "@nivel",
   "trasfondoSinBono": true,
   "dadoUso": true,
   "muerteAsaltos": 10,
   "notaNiveles": "Nuevo talento de clase (u otra, si encaja) a nivel 4. Al subir, reparte el Dado de Aguante entre PV y PC."
  },
  "recursos": [
   {
    "key": "calma",
    "label": "Puntos de Calma",
    "abbr": "PC",
    "max": "@dgMax + @mods.sab",
    "maxEditable": true,
    "reinicio": "nunca",
    "recuperaDia": "@nivel",
    "uso": "ventaja",
    "barra": true,
    "perderAlDano": 1,
    "panicoACero": true,
    "noSi": "sintetico",
    "nota": "Gasta 1 para tirar con ventaja. Pierdes 1 cada vez que sufres daño. A 0 (o con pifia en INS de SAB): tirada de Pánico."
   }
  ],
  "cordura": {
   "modo": "calma",
   "recurso": "calma",
   "niveles": [
    [
     "Levemente extraño o inquietante",
     11,
     "1d4"
    ],
    [
     "Misterioso y perturbador",
     14,
     "1d6"
    ],
    [
     "Alucinante y pavoroso",
     17,
     "1d8"
    ],
    [
     "Desafía la realidad: horror absoluto",
     20,
     "1d10"
    ]
   ]
  },
  "estados": [
   "incapacitado",
   "guardia-abierta",
   "adrenalina",
   "hiperventilando",
   "paralizado-miedo",
   "huida",
   "sin-oxigeno",
   "radiacion",
   "ingravidez",
   "infectado"
  ],
  "subsistemas": {
   "dadoUso": true,
   "entorno": [
    "Asfixia",
    "Deshidratación",
    "Gravedad",
    "Hambre",
    "Presión",
    "Radiación",
    "Temperaturas extremas"
   ],
   "estructuras": true,
   "naves": true
  },
  "dinero": {
   "modo": "monedas",
   "formula": "1d6*100",
   "moneda": "₳"
  },
  "pnj": {
   "generador": {
    "atq": "@n",
    "ins": "@n",
    "pv": "5*@n",
    "def": "10+@n",
    "iniciativa": "10+@n"
   },
   "iniciativaFija": true
  },
  "version": "1.0.0",
  "integrada": true
 },
 "mascara": {
  "id": "mascara",
  "nombre": "Vieja Máscara",
  "corto": "Vieja Máscara",
  "genero": "Superhéroes",
  "tema": "mascara",
  "licencia": "OGL 1.0a",
  "terminos": {
   "dj": "Dibujante",
   "djLargo": "Dibujante",
   "pj": "Héroe",
   "pjs": "Héroes",
   "grupo": "Supergrupo",
   "moneda": "$",
   "asalto": "viñeta",
   "asaltos": "viñetas",
   "turno": "página"
  },
  "atributos": {
   "metodo": "3d6x7",
   "tabla": [
    [
     3,
     3,
     -2
    ],
    [
     4,
     6,
     -1
    ],
    [
     7,
     10,
     0
    ],
    [
     11,
     14,
     1
    ],
    [
     15,
     17,
     2
    ],
    [
     18,
     18,
     3
    ]
   ]
  },
  "habilidades": {
   "lista": [
    {
     "key": "ciudadano",
     "label": "Ciudadano",
     "hint": "Orientarse y seguir rastros en la ciudad"
    },
    {
     "key": "detective",
     "label": "Detective",
     "hint": "Atención, buscar pistas, detalles ocultos"
    },
    {
     "key": "profesor",
     "label": "Profesor",
     "hint": "Cultura general, idiomas, historia, ciencia"
    },
    {
     "key": "ingeniero",
     "label": "Ingeniero",
     "hint": "Superordenadores, máquinas y programas"
    },
    {
     "key": "idolo",
     "label": "Ídolo",
     "hint": "Fama, motivar, comprender, engañar"
    },
    {
     "key": "sombra",
     "label": "Sombra",
     "hint": "Ocultarse, aparecer de la nada, moverse sin ser detectado"
    }
   ],
   "puntos": "6",
   "maxCreacion": 4,
   "max": 10,
   "porNivel": 2,
   "porNivelNota": "+1 a dos habilidades"
  },
  "dificultad": {
   "base": 11,
   "escala": [
    [
     "Desafiante o que requiera ritmo",
     11
    ],
    [
     "Difícil o angustiosa",
     14
    ],
    [
     "Muy difícil o bajo mucho estrés",
     17
    ],
    [
     "Al límite de lo humano",
     20
    ],
    [
     "Sobrehumana",
     23
    ],
    [
     "Difícil hasta para un héroe",
     26
    ]
   ]
  },
  "ejes": [
   {
    "key": "clase",
    "label": "Clase",
    "principal": true
   }
  ],
  "progresion": {
   "campos": [
    {
     "key": "atq",
     "label": "Ataque",
     "abbr": "ATQ"
    },
    {
     "key": "ene",
     "label": "Energía",
     "abbr": "ENE"
    },
    {
     "key": "ins",
     "label": "Instintos",
     "abbr": "INS"
    }
   ]
  },
  "reglas": {
   "pvInicial": "dgMax+con",
   "pvSubida": "dg",
   "defensa": {
    "modo": "mod",
    "base": 10
   },
   "objetivoAtaque": "def",
   "atq": true,
   "ins": true,
   "mov": 10,
   "px": "10",
   "iniciativa": "des",
   "critico": 20,
   "nivelMax": 10,
   "descansoPV": "1d3+@nivel",
   "curacionProfesor": "1d3",
   "muerteAsaltos": 0,
   "muerteNota": "A 0 PV caes inconsciente; una página entera así y quedas fuera de juego.",
   "desarmado": "1d3",
   "efectosCriticoPifia": true,
   "notaNiveles": "Nuevo poder a niveles 3, 6 y 9 (puede ser de otra clase: escala como nivel 1)."
  },
  "recursos": [
   {
    "key": "ene",
    "label": "Energía",
    "abbr": "ENE",
    "max": "@prog.ene + 2",
    "reinicio": "descanso",
    "uso": "gasto",
    "barra": true,
    "nota": "Cada poder activo cuesta 1 de Energía."
   }
  ],
  "cordura": {
   "modo": "ninguno"
  },
  "estados": [
   "inconsciente",
   "guardia-abierta",
   "aturdido",
   "debilitado",
   "poder-anulado",
   "volando",
   "controlado-mental",
   "derribado"
  ],
  "subsistemas": {
   "trasfondosNombrados": [
    "Origen",
    "Sin la máscara",
    "Relaciones",
    "Lema"
   ],
   "poderesEscalan": true,
   "villanos": true
  },
  "dinero": {
   "modo": "ninguno"
  },
  "pnj": {
   "generador": {
    "atq": "@n",
    "ins": "@n",
    "pv": "@nd8",
    "def": "10+@n"
   },
   "rangos": [
    "Secuaz",
    "Villano",
    "Archienemigo"
   ]
  },
  "version": "1.0.0",
  "integrada": true
 },
 "estrella": {
  "id": "estrella",
  "nombre": "Vieja Estrella",
  "corto": "Vieja Estrella",
  "genero": "Ópera espacial",
  "tema": "estrella",
  "licencia": "OGL 1.0a",
  "terminos": {
   "dj": "DJ",
   "djLargo": "Director de Juego",
   "pj": "Tripulante",
   "pjs": "Tripulación",
   "grupo": "Tripulación",
   "moneda": "CR"
  },
  "atributos": {
   "metodo": "3d6x7",
   "tabla": [
    [
     3,
     3,
     -2
    ],
    [
     4,
     6,
     -1
    ],
    [
     7,
     14,
     0
    ],
    [
     15,
     17,
     1
    ],
    [
     18,
     18,
     2
    ]
   ]
  },
  "habilidades": {
   "lista": [
    {
     "key": "alerta",
     "label": "Alerta",
     "hint": "Percibir, oír, buscar, registrar"
    },
    {
     "key": "comunicacion",
     "label": "Comunicación",
     "hint": "Influenciar, motivar, engañar, entenderse"
    },
    {
     "key": "erudicion",
     "label": "Erudición",
     "hint": "Lenguas alienígenas, leyes, historia, astrografía"
    },
    {
     "key": "subterfugio",
     "label": "Subterfugio",
     "hint": "Silencio, sombras, robar"
    },
    {
     "key": "supervivencia",
     "label": "Supervivencia",
     "hint": "Rastrear, orientarse, forrajear"
    },
    {
     "key": "tecnologia",
     "label": "Tecnología",
     "hint": "Pilotar, reparar, abrir puertas, hackear"
    }
   ],
   "puntos": "4+@mods.int",
   "maxCreacion": 1,
   "max": 10,
   "porNivel": 2
  },
  "dificultad": {
   "base": 11,
   "escala": [
    [
     "Complicada, o con prisas",
     11
    ],
    [
     "Exigente, o con presión",
     14
    ],
    [
     "Muy exigente, o con mucha presión",
     17
    ],
    [
     "Casi imposible, o contrarreloj",
     20
    ]
   ]
  },
  "ejes": [
   {
    "key": "bioforma",
    "label": "Bioforma"
   },
   {
    "key": "clase",
    "label": "Clase",
    "principal": true
   }
  ],
  "progresion": {
   "campos": [
    {
     "key": "atq",
     "label": "Ataque",
     "abbr": "ATQ"
    },
    {
     "key": "ins",
     "label": "Instintos",
     "abbr": "INS"
    },
    {
     "key": "pod",
     "label": "Poder",
     "abbr": "POD"
    }
   ]
  },
  "reglas": {
   "pvInicial": "dgMax+con",
   "pvSubida": "dg",
   "defensa": {
    "modo": "mod",
    "base": 10
   },
   "objetivoAtaque": "def",
   "atq": true,
   "ins": true,
   "insSumaSab": true,
   "mov": 12,
   "px": "10",
   "carga": "10+@mods.fue",
   "iniciativa": "des",
   "critico": 20,
   "nivelMax": 10,
   "descansoPV": "@nivel",
   "danoMinimo": 1,
   "muerteAsaltos": 10,
   "notaNiveles": "Talento adicional a niveles 4 y 8. Trasfondo adicional a niveles 6 y 10."
  },
  "recursos": [],
  "poderModificador": true,
  "cordura": {
   "modo": "sab",
   "perdida": "1d6",
   "permanente": 6
  },
  "estados": [
   "incapacitado",
   "guardia-abierta",
   "sobrecargado",
   "aturdido",
   "sin-oxigeno",
   "ingravidez",
   "derribado",
   "envenenado"
  ],
  "subsistemas": {
   "naves": true,
   "misticismo": true,
   "burocracia": true
  },
  "dinero": {
   "modo": "monedas",
   "formula": "3d6*10",
   "moneda": "CR"
  },
  "pnj": {
   "generador": {
    "atq": "@n",
    "ins": "@n",
    "pv": "5*@n",
    "def": "10+@n"
   }
  },
  "version": "1.0.0",
  "integrada": true
 },
 "mitos": {
  "id": "mitos",
  "nombre": "Viejos Mitos",
  "corto": "Viejos Mitos",
  "genero": "Horror cósmico lovecraftiano",
  "tema": "mitos",
  "licencia": "OGL 1.0a — grapas&mapas",
  "terminos": {
   "dj": "Gran Antiguo",
   "djLargo": "Gran Antiguo",
   "pj": "Investigador",
   "pjs": "Investigadores",
   "grupo": "Círculo",
   "moneda": ""
  },
  "atributos": {
   "metodo": "3d6x7",
   "tabla": [
    [
     3,
     3,
     -3
    ],
    [
     4,
     5,
     -2
    ],
    [
     6,
     8,
     -1
    ],
    [
     9,
     12,
     0
    ],
    [
     13,
     15,
     1
    ],
    [
     16,
     17,
     2
    ],
    [
     18,
     18,
     3
    ]
   ]
  },
  "habilidades": null,
  "dificultad": {
   "base": 13,
   "escala": [
    [
     "Compleja o apresurada",
     13
    ],
    [
     "Difícil o bajo estrés",
     16
    ],
    [
     "Muy difícil o bajo mucho estrés",
     19
    ],
    [
     "Extremadamente difícil o en tiempo récord",
     22
    ]
   ],
   "categoriaExtra": true,
   "exitoConCoste": true
  },
  "ejes": [
   {
    "key": "clase",
    "label": "Clase",
    "principal": true
   }
  ],
  "progresion": {
   "campos": []
  },
  "reglas": {
   "pvInicial": "1d6+4+con",
   "pvSubida": null,
   "defensa": {
    "modo": "mod",
    "base": 10
   },
   "objetivoAtaque": "def",
   "atq": false,
   "ins": false,
   "mov": 10,
   "px": "10",
   "pxSesion": "1-3",
   "iniciativa": "1d20+des",
   "critico": 20,
   "nivelMax": 5,
   "descansoPV": "1+max(0,@mods.con)",
   "descansoHoras": 6,
   "primerosAuxilios": {
    "dificultad": 13,
    "cura": "1d4",
    "atributo": "int"
   },
   "estabilizar": "10 + PV por debajo de 0 (CON)",
   "muerteAsaltos": 10,
   "esquivar": true,
   "apuntar": true,
   "notaNiveles": "Cuarto talento a nivel 3 y quinto a nivel 5. +1 Poder por nivel."
  },
  "recursos": [
   {
    "key": "poder",
    "label": "Poder",
    "abbr": "POD",
    "max": "@nivel*@poderPorNivel",
    "reinicio": "dia",
    "uso": "gasto",
    "barra": true,
    "nota": "El Poder es igual a tu nivel (el doble con Consonancia sobrenatural). Lanzar hechizos cuesta cordura."
   }
  ],
  "cordura": {
   "modo": "mitos",
   "estados": [
    [
     9,
     99,
     "Sin efectos",
     ""
    ],
    [
     7,
     8,
     "Confusión",
     "Desventaja en todas las pruebas de Inteligencia."
    ],
    [
     5,
     6,
     "Intranquilidad",
     "Desventaja en INT, SAB y CAR; ventaja en ataques cuerpo a cuerpo."
    ],
    [
     3,
     4,
     "Trastorno",
     "Desventaja en todas las pruebas."
    ],
    [
     1,
     2,
     "Demencia",
     "El investigador pasa a manos del Gran Antiguo."
    ],
    [
     -99,
     0,
     "Muerte",
     ""
    ]
   ],
   "reaccion": true,
   "marcaSi": 4,
   "colapso": true,
   "terapia": 2
  },
  "estados": [
   "incapacitado",
   "estabilizado",
   "guardia-abierta",
   "paralizado-miedo",
   "huida",
   "furia-ciega",
   "colapso",
   "esquivando",
   "apuntando",
   "apresado"
  ],
  "subsistemas": {
   "hechizos": true,
   "libros": true,
   "artefactos": true,
   "marcas": true
  },
  "dinero": {
   "modo": "nivel",
   "dado": "1d20",
   "tabla": [
    [
     2,
     "Vagabundo"
    ],
    [
     9,
     "Pobre"
    ],
    [
     14,
     "Propietario"
    ],
    [
     17,
     "Acomodado"
    ],
    [
     19,
     "Pudiente"
    ],
    [
     20,
     "Rico"
    ]
   ]
  },
  "pnj": {
   "generador": {
    "atq": "@n",
    "pv": "@nd8",
    "def": "10+@n",
    "iniciativa": "@n"
   }
  },
  "version": "1.0.0",
  "integrada": true
 }
};
export const ORDEN_AMBIENTACIONES = ["revisada", "japon", "pulp", "oeste", "zombies", "ciudad", "peplum", "verano", "cyber", "arrr", "cosmo", "mascara", "estrella", "mitos"];
export const ESTADOS = {
 "incapacitado": {
  "label": "Incapacitado",
  "mecanica": {}
 },
 "inconsciente": {
  "label": "Inconsciente",
  "mecanica": {}
 },
 "fuera-de-juego": {
  "label": "Fuera de juego",
  "mecanica": {}
 },
 "guardia-abierta": {
  "label": "Guardia abierta",
  "mecanica": {
   "contra": "ventaja"
  }
 },
 "sobrecargado": {
  "label": "Sobrecargado",
  "mecanica": {
   "ataque": "desventaja",
   "fisico": "desventaja"
  }
 },
 "envenenado": {
  "label": "Envenenado",
  "mecanica": {}
 },
 "paralizado": {
  "label": "Paralizado",
  "mecanica": {}
 },
 "aturdido": {
  "label": "Aturdido",
  "mecanica": {
   "todo": -2
  }
 },
 "cegado": {
  "label": "Cegado",
  "mecanica": {
   "ataque": "desventaja"
  }
 },
 "derribado": {
  "label": "Derribado",
  "mecanica": {
   "contraCac": "ventaja"
  }
 },
 "hechizado": {
  "label": "Hechizado",
  "mecanica": {}
 },
 "petrificado": {
  "label": "Petrificado",
  "mecanica": {}
 },
 "posicion-defensiva": {
  "label": "Posición defensiva",
  "mecanica": {
   "defArma": true
  }
 },
 "deshonrado": {
  "label": "Deshonrado",
  "mecanica": {}
 },
 "arma-trabada": {
  "label": "Arma trabada",
  "mecanica": {}
 },
 "apuntando": {
  "label": "Apuntando",
  "mecanica": {
   "ataque": "ventaja"
  }
 },
 "a-caballo": {
  "label": "A caballo",
  "mecanica": {}
 },
 "nerviosismo-ligero": {
  "label": "Ligero nerviosismo",
  "mecanica": {
   "todo": -2
  }
 },
 "nerviosismo-fuerte": {
  "label": "Fuerte nerviosismo",
  "mecanica": {
   "todo": "desventaja"
  }
 },
 "panico": {
  "label": "Pánico",
  "mecanica": {
   "todo": "desventaja",
   "def": -3
  }
 },
 "bloqueo": {
  "label": "Bloqueo",
  "mecanica": {
   "def": -5,
   "todo": "desventaja"
  }
 },
 "shock": {
  "label": "Shock total",
  "mecanica": {
   "def": -5,
   "todo": "desventaja"
  }
 },
 "infectado": {
  "label": "Infectado",
  "mecanica": {}
 },
 "herida-letal": {
  "label": "Herida letal",
  "mecanica": {}
 },
 "encasquillado": {
  "label": "Encasquillado",
  "mecanica": {}
 },
 "sangrando": {
  "label": "Sangrando",
  "mecanica": {}
 },
 "abstinencia": {
  "label": "Abstinencia",
  "mecanica": {}
 },
 "transformado": {
  "label": "Transformado",
  "mecanica": {}
 },
 "en-carrera": {
  "label": "En carrera",
  "mecanica": {
   "def": 2
  }
 },
 "cobertura-parcial": {
  "label": "Cobertura parcial",
  "mecanica": {
   "def": 4
  }
 },
 "miedo": {
  "label": "Miedo",
  "mecanica": {
   "todo": -2
  }
 },
 "herido": {
  "label": "Herido",
  "mecanica": {}
 },
 "trabado": {
  "label": "Trabado en combate",
  "mecanica": {}
 },
 "indefension-leve": {
  "label": "Indefensión leve",
  "mecanica": {
   "def": -2
  }
 },
 "castigado": {
  "label": "Castigado",
  "mecanica": {}
 },
 "colocado": {
  "label": "Colocado",
  "mecanica": {}
 },
 "hielo-negro": {
  "label": "Hielo negro",
  "mecanica": {}
 },
 "implante-averiado": {
  "label": "Implante averiado",
  "mecanica": {}
 },
 "ebrio": {
  "label": "Ebrio",
  "mecanica": {
   "todo": -2
  }
 },
 "sorprendido": {
  "label": "Sorprendido",
  "mecanica": {}
 },
 "adrenalina": {
  "label": "Adrenalina",
  "mecanica": {
   "todo": "ventaja"
  }
 },
 "hiperventilando": {
  "label": "Hiperventilando",
  "mecanica": {
   "todo": "desventaja"
  }
 },
 "paralizado-miedo": {
  "label": "Paralizado de miedo",
  "mecanica": {
   "contra": "ventaja"
  }
 },
 "huida": {
  "label": "Huida despavorida",
  "mecanica": {}
 },
 "sin-oxigeno": {
  "label": "Sin oxígeno",
  "mecanica": {}
 },
 "radiacion": {
  "label": "Radiación",
  "mecanica": {}
 },
 "ingravidez": {
  "label": "Ingravidez",
  "mecanica": {}
 },
 "debilitado": {
  "label": "Debilitado",
  "mecanica": {
   "todo": -1,
   "def": -1
  }
 },
 "poder-anulado": {
  "label": "Poder anulado",
  "mecanica": {}
 },
 "volando": {
  "label": "Volando",
  "mecanica": {}
 },
 "controlado-mental": {
  "label": "Controlado mentalmente",
  "mecanica": {}
 },
 "estabilizado": {
  "label": "Estabilizado",
  "mecanica": {}
 },
 "furia-ciega": {
  "label": "Furia ciega",
  "mecanica": {}
 },
 "colapso": {
  "label": "Colapso mental",
  "mecanica": {}
 },
 "esquivando": {
  "label": "Esquivando",
  "mecanica": {
   "contra": "desventaja"
  }
 },
 "apresado": {
  "label": "Apresado",
  "mecanica": {}
 }
};

registraDatos({ AMBIENTACIONES_INTEGRADAS, ESTADOS });
