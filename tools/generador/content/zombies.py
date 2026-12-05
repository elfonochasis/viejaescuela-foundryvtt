from .common import *

AMB = {
    "id": "zombies", "nombre": "Vieja Escuela: Zombies — Guía de supervivencia", "corto": "Zombies", "genero": "Apocalipsis zombi", "tema": "zombies",
    "licencia": "OGL 1.0a",
    "terminos": {"dj": "DJ", "djLargo": "Director de Juego", "pj": "Superviviente", "pjs": "Supervivientes", "grupo": "Grupo", "moneda": ""},
    "atributos": {"metodo": "4d6dlx6", "tabla": MOD_ZOMBI, "extraCada2": 19},
    "habilidades": {"lista": [
        H("alerta", "Alerta", "Percibir peligros, oír ruidos, buscar"), H("comunicacion", "Comunicación", "Influir, motivar, engañar"),
        H("manipulacion", "Manipulación", "Cerraduras, mecanismos, conducir, explosivos, maquinaria"),
        H("erudicion", "Erudición", "Lenguas, códigos, historia, ciencia, informática"),
        H("subterfugio", "Subterfugio", "Moverse en silencio, ocultarse, robar"),
        H("supervivencia", "Supervivencia", "Rastros, primeros auxilios, comida y agua, orientarse")],
        "puntos": "4", "maxCreacion": 1, "max": 5, "porNivel": 1},
    "dificultad": {"base": 11, "escala": DIFICULTAD_CLASICA},
    "ejes": [{"key": "clase", "label": "Arquetipo", "principal": True}],
    "progresion": {"campos": [{"key": "atq", "label": "Ataque", "abbr": "ATQ"}, {"key": "def", "label": "Defensa", "abbr": "DEF"},
                              {"key": "ps", "label": "Puntos de Supervivencia", "abbr": "PS"}, {"key": "ins", "label": "Instintos", "abbr": "INS"}]},
    "reglas": {"pvInicial": "dgMax+con", "pvSubida": "mitad(dg+con)", "defensa": {"modo": "mod", "base": 10}, "objetivoAtaque": "def",
               "atq": True, "ins": True, "mov": 10, "px": "10", "iniciativa": "des+nivel", "iniciativaVariante": "1d20+des+nivel",
               "critico": 20, "ventajaExtrema": True, "nivelMax": 5, "descansoPV": "max(1,@nivel+@mods.con)", "vendas": "1d4", "muerteAsaltos": 10,
               "letalidad": True, "armasFuegoDificultad": 14, "coberturaParcial": 4, "carreraDefensa": 2, "localizacion": True,
               "talentosComunesMax": 1, "notaNiveles": "Nuevo talento a nivel 3. Trasfondo especial a nivel 5."},
    "recursos": [{"key": "ps", "label": "Puntos de Supervivencia", "abbr": "PS", "max": "@prog.ps", "reinicio": "aventura", "uso": "gasto", "barra": True,
                  "nota": "Solo se recuperan al comenzar una nueva aventura. Permiten repetir la tirada de cordura o de contagio."}],
    "cordura": {"modo": "zombi", "perdida": "1d6", "permanente": 5, "repetirCon": "ps"},
    "estados": ["incapacitado", "guardia-abierta", "sobrecargado", "nerviosismo-ligero", "nerviosismo-fuerte", "panico", "bloqueo", "shock",
                "infectado", "herida-letal", "aturdido", "envenenado"],
    "subsistemas": {"infeccion": True, "localizacion": True, "coberturas": True, "falsoPositivo": True, "matarEngendro": "ataque letal localizado en la cabeza"},
    "dinero": {"modo": "ninguno"},
    "pnj": {"generador": {"atq": "@n", "ins": "@n", "pv": "@nd8", "def": "10"}},
}

def P(*f): return prog_tabla(["atq", "def", "ps", "ins"], f, {3: "talento", 5: "trasfondo"})

CLASES = [
    dict(nombre="Héroe", eje="clase", dg="d8", eleccion=2, talentosLista=["Acción heroica", "Entereza", "Reflejos de combate", "Cazador de engendros"],
         desc="Valientes, soñadores y cabezotas que se enfrentan a la plaga cara a cara.", prog=P((1,1,1,1),(2,1,1,2),(3,2,2,2),(4,2,2,3),(5,3,3,3))),
    dict(nombre="Superviviente", eje="clase", dg="d6", eleccion=2, talentosLista=["Duro de pelar", "Resistencia natural", "Ángel de la guarda", "Rata escurridiza"],
         desc="Dotados por naturaleza para aguantar lo peor, evitándolo o resistiéndolo.", prog=P((0,1,2,1),(1,1,2,2),(1,2,3,3),(2,2,3,4),(2,3,4,5))),
    dict(nombre="Apto", eje="clase", dg="d4", eleccion=2, talentosLista=["Pro", "Versátil", "Lumbreras", "Trucos y recursos"],
         desc="Versátiles y prácticos: su capacidad de adaptación es su mejor arma.", prog=P((0,0,3,0),(1,0,3,1),(1,1,4,1),(2,1,4,2),(2,2,5,2))),
]

PS = lambda: {"recurso": "ps", "cantidad": 1}
TALENTOS = [
    tal("Acción heroica", "Gasta 1 PS para obtener ventaja en una acción de riesgo extremo, en un ataque, o para que un rival ataque con desventaja.", coste=PS(), restriccion="Héroe"),
    tal("Entereza", "Ventaja en cualquier prueba de Salud Mental.", [V("cordura", "ventaja")], restriccion="Héroe"),
    tal("Reflejos de combate", "Sin protecciones pesadas ni grandes cargas, +2 permanente a la DEF. Gastando 1 PS repites una tirada de instintos contra un ataque especial o de área.",
        efectos=[["system.bonos.def", 2]], coste=PS(), restriccion="Héroe"),
    tal("Cazador de engendros", "+1 al ataque y Defensa contra engendros. Gastando 1 PS, ventaja al seguir su rastro o en erudición sobre ellos.",
        [V("ataque:*", "+1", "contra engendros")], coste=PS(), restriccion="Héroe"),
    tal("Duro de pelar", "Gasta 1 PS y supera INS (CON) contra CD 5 + daño recibido para reducir a la mitad cualquier daño sufrido.", coste=PS(), restriccion="Superviviente"),
    tal("Resistencia natural", "Gasta 1 PS para recuperar el doble de PV al descansar o ser curado, acortar enfermedades o lesiones, o tener ventaja al resistir venenos, contagios o cansancio.",
        coste=PS(), restriccion="Superviviente"),
    tal("Ángel de la guarda", "Alguien vela por ti: por 1 PS repites una tirada de Instintos.", coste=PS(), restriccion="Superviviente"),
    tal("Rata escurridiza", "Gasta 1 PS para repetir una acción de huida, escapar o evitar una trampa, emboscada o persecución.", coste=PS(), restriccion="Superviviente"),
    tal("Pro", "Esto es lo tuyo: por 1 PS repites una tirada de habilidad ligada a tus trasfondos.", coste=PS(), restriccion="Apto"),
    tal("Versátil", "Eliges un segundo trasfondo durante la creación del personaje.", restriccion="Apto"),
    tal("Lumbreras", "Antes de tirar, gasta 1 PS para aplicar tu INT en una tirada que requiera otro atributo (excepto CON).", coste=PS(), restriccion="Apto"),
    tal("Trucos y recursos", "Si el DJ lo permite y gastas 1 PS, sacas ese útil que hace falta (ganzúas, botiquín, cuerda, linterna…), de uso limitado.", coste=PS(), restriccion="Apto"),
    tal("Ambidextro", "Tus dos manos valen lo mismo: luchar con dos armas no te da desventaja.", comun=True, anulaDosArmas=True),
    tal("Chi", "Gasta 1 PS para reducir la dificultad de proezas físicas o realizar un golpe chi CaC que añade 1d4 al daño.", [V("dano:cac", "+1d4", "golpe chi (1 PS)")], comun=True, coste=PS()),
    tal("Emboscar", "Ventaja al moverte en silencio o esconderte. Gastando 1 PS añades 1d6 al daño contra objetivos desprevenidos.",
        [V("habilidad:subterfugio", "ventaja", "silencio u ocultarse"), V("dano:*", "+1d6", "desprevenido (1 PS)")], comun=True, coste=PS()),
    tal("Espíritu americano", "Ignoras la desventaja inicial con armas de fuego; con un trasfondo afín, tienes ventaja.", comun=True, armasFuego="todas"),
    tal("Forzudo", "Ventaja en pruebas de fuerza e intimidar; tu daño desarmado es 1d4. Requiere FUE o CON 14.", [V("atributo:fue", "ventaja"), V("habilidad:comunicacion", "ventaja", "intimidar")], comun=True),
    tal("Inmunidad a la plaga", "Tras fallar una tirada de instintos contra la infección, gasta 1 PS para superarla automáticamente.", comun=True, coste=PS()),
    tal("Luchador experto X", "Con el tipo de arma elegido, +1 al ataque y al daño. Gastando 1 PS desenfundas o cambias de arma como acción gratuita.",
        [V("ataque:*", "+1", "arma elegida"), V("dano:*", "+1", "arma elegida")], comun=True),
    tal("Mascota fiel", "Un perro te acompaña y obedece fielmente. Si muere o se pierde, obtienes otro en la próxima aventura.", comun=True),
    tal("Meditación sanadora", "Tras un día de descanso recuperas el doble de Salud Mental y PS.", comun=True),
    tal("Presencia influyente", "Gastando 1 PS repites una tirada de Comunicación.", comun=True, coste=PS()),
    tal("Vigor", "Tu DA es d10 si eres héroe, d8 si superviviente o d6 si apto. Solo en la creación.", comun=True, dgMejora=True),
    tal("Vista aguda", "Ventaja al usar la vista en pruebas de alerta, buscar, rastrear o detectar peligro. Gastando 1 PS, un ataque a distancia con ventaja.",
        [V("habilidad:alerta", "ventaja", "vista")], comun=True, coste=PS()),
]

TABLAS = [
    {"nombre": "Estados alterados", "formula": "1d20", "resultados": [
        [1, 7, "Nervios: −2 a todo hasta que te tranquilices.", "nerviosismo-ligero"],
        [8, 12, "Nervios de punta: desventaja en todo hasta que te tranquilices.", "nerviosismo-fuerte"],
        [13, 16, "Pánico: solo piensas en escapar. DEF −3; desventaja en todo menos correr, saltar o empujar, que van con ventaja.", "panico"],
        [17, 19, "Bloqueo: te quedas inmóvil. DEF −5 y solo puedes tirar Instintos, con desventaja.", "bloqueo"],
        [20, 20, "Shock: como el bloqueo, y cada turno Instintos de CON; si fallas te desmayas, con pifia el corazón se para.", "shock"]]},
    {"nombre": "Secuelas mentales", "formula": "1d20", "resultados": [
        [1, 5, "Mente alterada durante 1d4 días: −2 a lo que hagas, también a recuperarte.", ""],
        [6, 7, "Te has vuelto huraño: desventaja en Comunicación y en todo lo que dependa del trato.", ""],
        [8, 9, "No duermes bien: cada descanso o susto exige Instintos de SAB.", ""],
        [10, 11, "Hundimiento: desventaja en las pruebas de salud mental.", ""],
        [12, 13, "Lagunas: el DJ decide qué o a quién has borrado de tu memoria.", ""],
        [14, 15, "Miedo irracional a algo concreto; al enfrentarte a ello, salud mental contra 15.", ""],
        [16, 17, "Desconfías de todos: el DJ puede pedirte Instintos de SAB y, si fallas, actúas de forma temeraria.", ""],
        [18, 20, "Pierdes 1d6 SAB temporal; si sale 5 o 6, uno de esos puntos no vuelve.", "perdidaSab"]]},
    {"nombre": "Localización de impactos", "formula": "1d20", "resultados": [
        [1, 3, "Pierna derecha", ""], [4, 6, "Pierna izquierda", ""], [7, 14, "Torso", ""], [15, 16, "Brazo derecho", ""], [17, 18, "Brazo izquierdo", ""], [19, 20, "Cabeza", ""]]},
]

EQUIPO = [
    arma("Desarmado", "1d3", notas="+2 a la iniciativa"), arma("Navaja", "1d4", categoria="Ligera"), arma("Bate de béisbol", "1d6", categoria="Mediana"),
    arma("Machete", "1d6+1", categoria="Mediana"), arma("Hacha de bombero", "1d8", categoria="Grande", manos=2),
    arma("Pistola", "1d6", "dis", fuego="corta", alcance=15, dificultadFija=14), arma("Revólver", "1d8", "dis", fuego="corta", alcance=15, dificultadFija=14),
    arma("Escopeta", "2d6", "dis", fuego="larga", alcance=10, dificultadFija=14), arma("Rifle de caza", "2d6", "dis", fuego="larga", alcance=80, dificultadFija=14),
    arma("Ballesta", "1d8", "dis", alcance=40),
    armadura("Ropa gruesa de cuero", 1, tipo="ligera"), armadura("Equipo antidisturbios", 3, tipo="pesada"),
    equipo("Botiquín de primeros auxilios", cura="1d4", dadoUso="d6"), equipo("Linterna", dadoUso="d8"), equipo("Munición (caja)", dadoUso="d10"),
    equipo("Latas de comida", dadoUso="d6"), equipo("Agua potable", dadoUso="d6"), equipo("Walkie-talkie"), equipo("Ganzúas"),
]

BESTIARIO = [
    pnj("Zombi común (caminante)", 1, 6, 0, 8, [A("Garras", "1d4"), A("Mordisco", "1d6", notas="contagio: riesgo alto")], "Lento, torpe y estúpido. Solo muere con un ataque letal en la cabeza."),
    pnj("Zombi 2.0 (corredor)", 1, 6, 1, 10, [A("Garras", "1d4"), A("Mordisco", "1d6")], "Rápido para un zombi."),
    pnj("Saqueador", 1, 6, 1, 11, [A("Según el arma", "1d6")], "Criminales que actúan en grupo y tienden emboscadas."),
    pnj("Rata zombi (ratamala)", 0, 2, 0, 12, [A("Mordisco", "1d2")], "Ultracontagioso, pequeño, rápido para un zombi, mordedor."),
    pnj("Zombi acuático", 1, 6, 0, 8, [A("Garras", "1d4"), A("Mordisco", "1d6")], "Acuático y jabonoso."),
    pnj("Perro guardián", 1, 4, 1, 13, [A("Garras x2", "1d3"), A("Mordisco", "1d4")], "Percepción (olfato y oído), mordisco apresador."),
    pnj("Perro zombi (sarnoso)", 1, 5, 1, 13, [A("Garras x2", "1d4"), A("Mordisco", "1d6")], "Rápido para un zombi, percepción (olfato y oído)."),
    pnj("Zombi tóxico (podrido)", 1, 6, 0, 8, [A("Garras", "1d4"), A("Mordisco", "1d6")], "Ultracontagioso y hedor nauseabundo."),
    pnj("Zombi hinchado (bomba)", 1, 6, 0, 8, [A("Garras", "1d4")], "Hinchado y vomitador: puede reventar como una bomba."),
    pnj("Zombi infantil", 1, 4, 1, 10, [A("Garras", "1d4"), A("Mordisco", "1d6")], "Rápido y listo para un zombi; pequeño."),
    pnj("Zombi enorme (brutalidad)", 3, 20, 1, 10, [A("Arma pesada", "1d8+4"), A("Mordisco", "1d12")], "Lanza objetos pesados como coches."),
    pnj("Zombi alfa", 4, 12, 3, 16, [A("Garras x2", "1d6"), A("Mordisco", "1d8")], "Percepción aguda, regeneración, agilidad sobrenatural, trepador, listo para un zombi."),
]
