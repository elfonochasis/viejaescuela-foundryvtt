from .common import *

AMB = {
    "id": "oeste", "nombre": "Vieja Escuela: Salvaje Oeste", "corto": "Salvaje Oeste", "genero": "Western", "tema": "oeste",
    "licencia": "OGL 1.0a",
    "terminos": {"dj": "DJ", "djLargo": "Director de Juego", "pj": "Personaje", "pjs": "Personajes", "grupo": "Banda", "moneda": ""},
    "atributos": {"metodo": "4d6dlx6", "tabla": MOD_PULP, "repetirSi": "ningún 15+ o suma de modificadores negativa"},
    "habilidades": {"lista": [
        H("alerta", "Alerta", "Observar, percibir y reaccionar"), H("comunicacion", "Comunicación", "Dialogar, convencer, oratoria"),
        H("manipulacion", "Manipulación", "Maña, precisión y habilidad manual"), H("erudicion", "Erudición", "Cultura, conocimientos, educación"),
        H("subterfugio", "Subterfugio", "Sigilo, robo, actuar sin ser visto"), H("supervivencia", "Supervivencia", "Rastrear, cazar, sobrevivir")],
        "puntos": "4", "maxCreacion": 1, "max": 10, "porNivel": 2},
    "dificultad": {"base": 10, "escala": [["Fácil", 5], ["Normal", 10], ["Difícil", 15], ["Muy difícil", 20]]},
    "ejes": [{"key": "clase", "label": "Clase", "principal": True}],
    "progresion": {"campos": [{"key": "atq", "label": "Ataque", "abbr": "ATQ"}, {"key": "ins", "label": "Instintos", "abbr": "INS"}]},
    "reglas": {"pvInicial": "dgMax+con", "pvSubida": "dg", "defensa": {"modo": "mod", "base": 14}, "objetivoAtaque": "def",
               "atq": True, "ins": True, "mov": 10, "px": "10", "pxSesion": "1-5", "carga": "5+@mods.fue", "cargaNota": "Dos armas y 5 ± FUE objetos; el resto en las alforjas.",
               "iniciativa": "1d20+des", "critico": 20, "criticoDano": "maxx2", "nivelMax": 10, "descansoPV": "@nivel", "vendas": "1d4",
               "muerteAsaltos": 0, "muerteNota": "A 0 PV cae inconsciente; sin atención médica en horas, muere.",
               "notaNiveles": "Nuevo talento de clase a nivel 5."},
    "recursos": [{"key": "fichaDuelo", "label": "Ficha de duelo", "abbr": "DUELO", "max": "1", "reinicio": "aventura", "uso": "gasto", "barra": False,
                  "nota": "Permite proponer un duelo; una por aventura."}],
    "cordura": {"modo": "sab", "perdida": "1d6", "permanente": 6},
    "estados": ["incapacitado", "guardia-abierta", "sobrecargado", "envenenado", "arma-trabada", "apuntando", "derribado", "a-caballo"],
    "subsistemas": {"duelo": "oeste", "trabado": True, "abanicar": True, "apuntar": True, "caballo": True},
    "dinero": {"modo": "nivel", "tabla": [[1, "Vagabundo"], [2, "Pobre"], [3, "Propietario"], [4, "Acomodado"], [5, "Pudiente"], [6, "Rico"]], "dado": "1d6"},
    "procedencia": {"label": "Etnia", "opciones": ["Blanco", "Chino", "Indio", "Mexicano", "Negro"]},
    "pnj": {"generador": {"atq": "@n", "ins": "@n", "pv": "@nd8", "def": "12"}, "iniciativaFija": True},
}

def P(*f): return prog_tabla(["atq", "ins"], f, {5: "talento"})

CLASES = [
    dict(nombre="Pistolero", eje="clase", dg="d8", eleccion=2, talentosLista=["El más rápido del Oeste", "La tumba puede esperar", "Le llamaban «dos pistolas»", "Matador"],
         desc="Cuando desenfundas, normalmente alguien acaba muerto.", prog=P((1,1),(2,2),(3,3),(4,4),(5,5),(6,6),(7,7),(8,8),(9,9),(10,10))),
    dict(nombre="Explorador", eje="clase", dg="d6", eleccion=2, talentosLista=["Nacido salvaje", "Hermano caballo", "Cazador nocturno", "Ojo de águila"],
         desc="Más cómodo al raso que en la cama de un hotel.", prog=P((1,2),(1,3),(2,4),(2,5),(3,6),(3,7),(4,8),(5,9),(6,10),(7,11))),
    dict(nombre="Tahúr", eje="clase", dg="d6", eleccion=2, talentosLista=["Un as bajo la manga", "La «mano del muerto»", "No es nada personal", "Nunca juegues de espaldas a la puerta"],
         desc="Nadie te ha visto perder.", prog=P((0,0),(1,1),(1,2),(2,3),(2,4),(3,5),(3,6),(4,7),(4,8),(5,9))),
    dict(nombre="Predicador", eje="clase", dg="d4", eleccion=2, talentosLista=["Más sabe el diablo…", "La palabra de Dios", "El buen pastor", "Justicia divina"],
         desc="Biblia en una mano y revólver en la otra: lleva la justicia del cielo a la frontera.", prog=P((0,0),(0,0),(1,1),(1,2),(2,3),(2,4),(3,5),(3,6),(4,7),(4,8))),
]

TALENTOS = [
    tal("El más rápido del Oeste", "Ventaja en las pruebas de Iniciativa.", [V("iniciativa", "ventaja")], restriccion="Pistolero"),
    tal("La tumba puede esperar", "Una vez al día, si un golpe te iba a dejar a 0 PV o menos, sigues en pie con 1 PV.", usos={"max": 1, "reinicio": "dia"}, salvavidas=True, restriccion="Pistolero"),
    tal("Le llamaban «dos pistolas»", "Armado con dos Peacemaker: renunciando al movimiento haces dos ataques (al mismo o distintos objetivos), anunciándolo antes de tirar.", restriccion="Pistolero"),
    tal("Matador", "Tienes un arma de fuego favorita: con ella sumas +1 a atacar y a dañar.", [V("ataque:dis", "+1", "arma elegida"), V("dano:dis", "+1", "arma elegida")], restriccion="Pistolero"),
    tal("Nacido salvaje", "Ventaja en las pruebas de Supervivencia.", [V("habilidad:supervivencia", "ventaja")], restriccion="Explorador"),
    tal("Hermano caballo", "Tu montura y tú sois uno: ventaja en Instintos cuando el caballo está en juego.", [V("instintos:*", "ventaja", "acciones con el caballo")], restriccion="Explorador"),
    tal("Cazador nocturno", "Ventaja en Subterfugio para moverte en silencio u ocultarte. +1d6 al daño contra un objetivo desprevenido.",
        [V("habilidad:subterfugio", "ventaja", "silencio y sombras"), V("dano:*", "+1d6", "objetivo desprevenido")], restriccion="Explorador"),
    tal("Ojo de águila", "Divisas un jinete en el horizonte antes que nadie: ventaja en Alerta para ver.", [V("habilidad:alerta", "ventaja", "vista")], restriccion="Explorador"),
    tal("Un as bajo la manga", "Ventaja en las pruebas de Manipulación basadas en juegos de manos.", [V("habilidad:manipulacion", "ventaja", "juego de manos")], restriccion="Tahúr"),
    tal("La «mano del muerto»", "Tras cada noche, lanza 2d20 y anota los resultados: puedes sustituir con ellos una tirada (tuya, de un compañero o del DJ) anunciándolo antes de tirar.",
        restriccion="Tahúr", manoDelMuerto=True),
    tal("No es nada personal", "Solo son negocios: ventaja en Subterfugio cuando robas.", [V("habilidad:subterfugio", "ventaja", "robo")], restriccion="Tahúr"),
    tal("Nunca juegues de espaldas a la puerta", "Siempre sentado de cara a la entrada: ventaja en Alerta para oír lo que se acerca.", [V("habilidad:alerta", "ventaja", "oído")], restriccion="Tahúr"),
    tal("Más sabe el diablo…", "Ventaja en las pruebas de Erudición.", [V("habilidad:erudicion", "ventaja")], restriccion="Predicador"),
    tal("La palabra de Dios", "Ventaja en las pruebas de Comunicación.", [V("habilidad:comunicacion", "ventaja")], restriccion="Predicador"),
    tal("El buen pastor", "Ventaja en las pruebas de Alerta para percibir engaños e intenciones.", [V("habilidad:alerta", "ventaja", "engaños e intenciones")], restriccion="Predicador"),
    tal("Justicia divina", "Elige un arma de fuego concreta: +1 al Ataque con ella.", [V("ataque:dis", "+1", "arma elegida")], restriccion="Predicador"),
]

EQUIPO = [
    arma("Manos desnudas", "1d3"), arma("Arma improvisada", "1d3"), arma("Cuchillo", "1d4", arrojadiza=True), arma("Palo", "1d6"),
    arma("Sable", "1d8"), arma("Hacha", "1d6"), arma("Tomahawk", "1d8", arrojadiza=True, notas="Solo etnia india"),
    arma("Derringer", "1d6", "dis", trabado=2, notas="No permite Abanicar"), arma("Peacemaker", "1d8", "dis", trabado=1, revolver=True),
    arma("Schofield", "2d4", "dis", trabado=2, revolver=True), arma("Colt Dragoon", "1d10", "dis", trabado=3, revolver=True),
    arma("Remington", "1d6+2", "dis", trabado=2, revolver=True),
    arma("Henry", "2d6", "dis", trabado=2, rifle=True), arma("Winchester", "1d12", "dis", trabado=1, rifle=True),
    arma("Arco", "1d8", "dis", rifle=True), arma("Escopeta", "2d8", "dis", trabado=2),
    arma("Dinamita", "4d6", "dis", arrojadiza=True, danoLejano="2d6", notas="4d6 hasta 5 m; 2d6 de 6 a 10 m. Si se coloca, explota un asalto después."),
] + [equipo(n) for n in ["Alforjas", "Anteojos", "Armónica", "Banjo", "Baraja de naipes", "Biblia", "Botella de whisky", "Cantimplora", "Catalejo", "Cecina",
                          "Cerillas", "Cuerda", "Guitarra", "Grilletes", "Jabón", "Lámpara de aceite", "Lápiz", "Lupa", "Manta", "Mapa", "Pañuelo",
                          "Pedernal", "Perfume", "Petate", "Pipa", "Prismáticos", "Reloj de bolsillo", "Saco", "Sombrero", "Tabaco (y papel)", "Caballo"]]

BESTIARIO = [
    pnj("Oso", 4, 20, 4, 14, [A("Mordisco", "2d6"), A("Garras", "1d10")], iniciativa=10),
    pnj("Bisonte", 3, 16, 3, 12, [A("Embestida", "1d10")], iniciativa=10),
    pnj("Puma", 3, 15, 3, 16, [A("Mordisco", "1d10"), A("Garras", "1d6")], iniciativa=13),
    pnj("Coyote", 1, 6, 1, 12, [A("Mordisco", "1d6"), A("Garras", "1d3")], iniciativa=11),
    pnj("Serpiente de cascabel", 1, 3, 1, 13, [A("Mordisco", "1d3")], "Veneno: la primera víctima mordida supera INS DIF 12 o pierde 1d3 PV por hora hasta extraer el veneno.", iniciativa=13),
    pnj("Lobo", 2, 10, 2, 14, [A("Mordisco", "1d8"), A("Garras", "1d4")], iniciativa=12),
    pnj("Cuatrero", 2, 10, 2, 14, [A("Revólver", "1d8"), A("Rifle", "1d12")], iniciativa=11),
    pnj("Guerrero indio", 0, 4, 0, 11, [A("Cuchillo", "1d6")], iniciativa=11),
    pnj("Guerrero indio experimentado", 1, 6, 1, 12, [A("Tomahawk", "1d8"), A("Arco", "1d8")], iniciativa=12),
    pnj("Matón de saloon", 0, 4, 0, 11, [A("Revólver", "1d8")], "Perro ladrador: cobarde y poco diestro; ataca con Desventaja.", iniciativa=9),
    pnj("Asesino", 4, 16, 4, 16, [A("Revólver", "1d10"), A("Rifle", "1d12")], iniciativa=12),
    pnj("Soldado", 2, 10, 2, 12, [A("Rifle", "2d6"), A("Revólver", "1d8"), A("Sable", "1d8")], iniciativa=11),
    pnj("Agente de la ley", 3, 12, 3, 14, [A("Revólver", "1d8"), A("Rifle", "2d6")], "Prefiere ver a sus presas ante el juez: intenta arrestar antes de disparar a matar.", iniciativa=11),
    pnj("Vagabundo loco", 1, 6, 1, 10, [A("Revólver", "1d8"), A("Cuchillo", "1d6")], "Ido: herido, carga cuerpo a cuerpo contra el más cercano.", iniciativa=10),
    pnj("Bandido", 1, 6, 1, 12, [A("Revólver", "1d8")], "No me pagan lo suficiente: huye si se ve superado en número.", iniciativa=10),
]
