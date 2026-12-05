from .common import *

AMB = {
    "id": "peplum", "nombre": "Vieja Escuela Péplum", "corto": "Péplum", "genero": "Mitología y antigüedad clásica", "tema": "peplum",
    "licencia": "OGL 1.0a",
    "terminos": {"dj": "DJ", "djLargo": "Director de Juego", "pj": "Héroe", "pjs": "Héroes", "grupo": "Cohorte", "moneda": "mo"},
    "atributos": {"metodo": "4d6dlx7", "tabla": MOD_ZOMBI, "extraCada2": 19},
    "habilidades": {"lista": [
        H("alerta", "Alerta", "Percibir peligros, oír ruidos, buscar cosas ocultas"), H("comunicacion", "Comunicación", "Influir, motivar, engañar"),
        H("manipulacion", "Manipulación", "Cerraduras, mecanismos, artesanía, herrería, cocina"), H("erudicion", "Erudición", "Lenguas, leyendas, historia, ciencias"),
        H("subterfugio", "Subterfugio", "Moverse en silencio, ocultarse, robar"), H("supervivencia", "Supervivencia", "Rastros, primeros auxilios, agua y comida")],
        "puntos": "4", "maxCreacion": 1, "max": 5, "porNivel": 2},
    "dificultad": {"base": 11, "escala": DIFICULTAD_CLASICA, "resolucionMixta": True},
    "ejes": [{"key": "clase", "label": "Clase", "principal": True}],
    "progresion": {"campos": [{"key": "atq", "label": "Ataque", "abbr": "ATQ"}, {"key": "def", "label": "Defensa", "abbr": "DEF"},
                              {"key": "ins", "label": "Instintos", "abbr": "INS"}]},
    "reglas": {"pvInicial": "dgMax+4+con", "pvSubida": "dg+con,min1", "defensa": {"modo": "mod", "base": 10}, "objetivoAtaque": "def",
               "atq": True, "ins": True, "mov": "12+@mods.des", "px": "10", "iniciativa": "des", "critico": 20, "criticoMinimo": 18,
               "nivelMax": 5, "descansoPV": "max(1,@nivel+@mods.con)", "vendas": "1d4", "muerteAsaltos": 10, "letalidad": True,
               "indefensionLeve": 2, "acciones": "Movimiento + acción por asalto", "coberturaMax": 4,
               "notaNiveles": "+1 a un atributo en niveles 2 y 4. Nuevo talento a nivel 3. Trasfondo especial a nivel 5."},
    "recursos": [{"key": "pep", "label": "Puntos Péplum", "abbr": "PEP", "max": "@nivel*@pepPorNivel + max(0,@mods.int)", "reinicio": "dia", "recuperaDia": 1,
                  "uso": "gasto", "barra": True, "nota": "Se recupera 1 al día; el DJ puede premiar acciones muy péplum."}],
    "cordura": {"modo": "sab", "perdida": "1d6", "permanente": 6, "moral": True},
    "estados": ["incapacitado", "guardia-abierta", "sobrecargado", "miedo", "panico", "herido", "trabado", "indefension-leve", "derribado", "aturdido", "envenenado"],
    "subsistemas": {"moral": True, "persecucion": True, "accionesCombate": ["Cargar", "Apuntar", "Contragolpe", "Defenderse (+3 DEF)", "Golpe brutal", "Intimidar", "Disparo múltiple"],
                    "favorDivino": True, "prodigios": True},
    "dinero": {"modo": "monedas", "formula": "3d6*10", "moneda": "mo", "divisas": "1 mo = 10 mp"},
    "pnj": {"generador": {"atq": "@n", "ins": "@n", "pv": "@nd8", "def": "10+@n"}},
}

FORTIS = [(1,1,1),(2,1,2),(3,2,2),(4,2,3),(5,3,3)]
HABILIS = [(0,0,1),(1,0,2),(1,1,3),(2,1,4),(2,2,4)]
FELIX = [(0,0,0),(0,0,1),(1,0,1),(1,0,2),(1,1,2)]
MK = {2: "atributo", 3: "talento", 4: "atributo", 5: "trasfondo"}
def P(rama): return prog_tabla(["atq", "def", "ins"], {"Fortis": FORTIS, "Habilis": HABILIS, "Felix": FELIX}[rama], MK)

CLASES = [
    dict(nombre="Amazona", eje="clase", rama="Heros Fortis", dg="d8", armas="Cualquier arma o protección. Solo mujeres.",
         talentosIniciales=["Tradición amazónica", "Orgullo femenino"], talentosLista=["Ligera de cascos", "Firmeza", "Ataque encadenado", "Temible"], eleccion=1,
         desc="Estirpe mítica de mujeres guerreras.", prog=P("Fortis")),
    dict(nombre="Aristócrata", eje="clase", rama="Heros Felix", dg="d4", armas="Sin protecciones. Dagas, bastones y arcos.",
         talentosIniciales=["Suspicacias", "Recursos e influencias"], talentosLista=["Partidarios", "Orador", "Aristócrata guerrero", "Compañero de aventuras"], eleccion=1,
         desc="Intrigas, traiciones y costumbres: la lengua y la astucia afiladas.", prog=P("Felix")),
    dict(nombre="Aventurero", eje="clase", rama="Heros Habilis", dg="d6", armas="Cualquier arma y protección que no sea pesada.",
         talentosIniciales=["Intrépido", "Diestro con X"], talentosLista=["Sutileza", "Ligero de cascos", "Avezado en lo suyo", "Firmeza"], eleccion=1,
         desc="El mortal al que su ansia de aventura puede más que el miedo.", prog=P("Habilis")),
    dict(nombre="Gladiador", eje="clase", rama="Heros Fortis", dg="d8", armas="Cualquier arma o protección.",
         talentosIniciales=["Luchador de la arena", "Diestro con X"], talentosLista=["Ataque encadenado", "Firmeza", "Curtido en la batalla", "Temible"], eleccion=1,
         desc="Forjado entre sangre y arena.", prog=P("Fortis")),
    dict(nombre="Héroe divino", eje="clase", rama="Heros Fortis", dg="d10", armas="Cualquier arma o armadura.", pepPorNivel=2,
         talentosLista=["Físico hercúleo", "Diseñado por Ares", "Héroe clásico", "Invulnerable", "Favor de X", "Firmeza", "Compañero de aventuras", "Ataque encadenado", "Temible", "Artefacto divino"], eleccion=2,
         desc="Solo en ambientaciones fantásticas. Semidiós o bendecido por los dioses: elige uno de Físico hercúleo, Diseñado por Ares o Héroe clásico y otro más. Gana 2 PEP por nivel.",
         prog=P("Fortis")),
    dict(nombre="Místico", eje="clase", rama="Heros Felix", dg="d4", armas="Sin protecciones. Bastones, dagas y hondas.",
         talentosIniciales=["Fe", "Trucos y milagros"], talentosLista=["Partidarios", "Orador", "Favor de X", "Compañero de aventuras"], eleccion=1,
         desc="Los dioses te escuchan, y tú sabes cosas vedadas a los mortales comunes.", prog=P("Felix")),
    dict(nombre="Pícaro", eje="clase", rama="Heros Habilis", dg="d6", armas="Solo protecciones y armas ligeras.",
         talentosIniciales=["Lucha sucia", "Ligero de cascos"], talentosLista=["Sutileza", "Suspicacias", "Ágil", "Avezado en lo suyo"], eleccion=1,
         desc="Astuto vividor, bribón o canalla… y quizá el héroe que el mundo necesita.", prog=P("Habilis")),
    dict(nombre="Soldado", eje="clase", rama="Heros Fortis", dg="d8", armas="Cualquier arma o protección.",
         talentosIniciales=["Firmeza", "Instrucción de X"], talentosLista=["Curtido en la batalla", "Pertrechado para la guerra", "Ataque encadenado", "Temible"], eleccion=1,
         desc="Legionario, espartano, mercenario: nacido para venir, ver y vencer.", prog=P("Fortis")),
]

TALENTOS = [
    tal("Ágil", "Sin protecciones o con ligeras y sin sobrecarga: ventaja en pruebas de agilidad, equilibrio o movimiento.", [V("atributo:des", "ventaja", "agilidad o movimiento")]),
    tal("Ataque encadenado", "Una vez por asalto, tras un ataque con éxito obtienes un segundo ataque inmediato (con desventaja si es contra otro objetivo).", encadenar=True),
    tal("Aristócrata guerrero", "Puedes llevar cualquier arma o protección; +1 permanente al ataque e Ins, +2 PV máximos por nivel y +1 DEF al nivel 3.",
        efectos=[["system.bonos.atq", 1], ["system.bonos.ins", 1]]),
    tal("Artefacto divino", "Los dioses te regalaron un objeto de propiedades sobrenaturales (piel del León de Nemea, sandalias voladoras…)."),
    tal("Avezado en lo suyo", "Adquieres un trasfondo adicional relacionado con tu clase."),
    tal("Compañero de aventuras", "Te acompaña un compañero fiel (escudero, mascota, pegaso…) de nivel inferior. Si muere, consigues otro en la próxima aventura."),
    tal("Curtido en la batalla", "Ventaja en todas las pruebas para superar desmoralizaciones. Si estás consciente y sereno, das +2 al resto de PJ en esas tiradas.", [V("moral", "ventaja")]),
    tal("Diestro con X", "Elige un estilo (desarmado, arma y escudo, dos armas, arma sin escudo, proyectiles, arrojadizas) o un tipo de arma: +1 al ataque y críticos con 19-20.",
        [V("ataque:*", "+1", "estilo elegido")], critico=19),
    tal("Diseñado por Ares", "Asigna tus tres mejores tiradas a FUE, CON y DES y súmales +3; además +1 al Atq y a la Def.", efectos=[["system.bonos.atq", 1], ["system.bonos.def", 1]]),
    tal("Favor de X", "Una deidad elegida por el DJ: obtienes ventaja cuando implores su favor.", [V("favor", "ventaja", "implorar a tu deidad")]),
    tal("Fe", "Ventaja en pruebas de salud mental o desmoralización y para resistir tentaciones contra tus principios. +1 PEP máximo por nivel.", [V("cordura", "ventaja"), V("moral", "ventaja")], pepExtra=1),
    tal("Firmeza", "Todo daño recibido por golpes, caídas o impactos físicos se reduce a la mitad (redondeando hacia arriba).", mitadDano=True),
    tal("Físico hercúleo", "Asigna tus dos mejores tiradas a FUE y CON y súmales +3. Puedes gastar PEP en proezas de Fuerza y Constitución negociadas con el DJ."),
    tal("Héroe clásico", "Algo corre por tu sangre: +2 permanente a todos tus atributos."),
    tal("Intrépido", "Gastando 1 PEP, ventaja en pruebas de Ins para evitar trampas, caídas, ataques de área, accidentes…", coste={"recurso": "pep", "cantidad": 1}),
    tal("Instrucción de X", "Tipo de soldado (legionario, espartano…): +1 al ataque y daño con sus armas y funciona como trasfondo militar.",
        [V("ataque:*", "+1", "armas de tu instrucción"), V("dano:*", "+1", "armas de tu instrucción")]),
    tal("Invulnerable", "Cada vez que recibas daño, resta 1d10. Gastando 1 PEP anulas el daño restante o un efecto físico.", reduccionDano="1d10", coste={"recurso": "pep", "cantidad": 1}),
    tal("Ligera de cascos", "Sin protecciones o con ligeras: +1 a la Defensa, a pruebas de agilidad, subterfugio y movimiento, a la iniciativa y al movimiento.",
        efectos=[["system.bonos.def", 1], ["system.bonos.mov", 1]]),
    tal("Ligero de cascos", "Ventaja en las pruebas de Comunicación (no al implorar a un dios, aunque entonces sumas Comunicación).", [V("habilidad:comunicacion", "ventaja")]),
    tal("Lucha sucia", "Una vez por combate, gasta 1 PEP para dar desventaja al ataque de un enemigo cercano o ventaja a un ataque contra él.", coste={"recurso": "pep", "cantidad": 1}),
    tal("Luchador de la arena", "+1 a la defensa y al ataque sin armaduras medias o pesadas ni sobrecarga.", efectos=[["system.bonos.def", 1], ["system.bonos.atq", 1]]),
    tal("Orador", "Si gastas 1 PEP obtienes ventaja en una prueba enfrentada o tirada de ataque contra un ser masculino.", coste={"recurso": "pep", "cantidad": 1}),
    tal("Orgullo femenino", "Gastando 1 PEP, ventaja en una prueba enfrentada o ataque contra un ser masculino.", coste={"recurso": "pep", "cantidad": 1}, restriccion="Amazona"),
    tal("Partidarios", "Gastando PEP y con una tirada de CAR o Comunicación, el DJ introduce seguidores que te ayudarán.", coste={"recurso": "pep", "cantidad": 1}),
    tal("Pertrechado para la guerra", "Puedes alegar llevar herramientas o raciones de campaña; reduces en 2 la penalización por protecciones y el requisito de FUE."),
    tal("Recursos e influencias", "Empiezas con 3d6×50 monedas; para comprar, una prueba de Comunicación. Privilegios legales y sociales."),
    tal("Suspicacias", "Ventaja en Alerta, Sabiduría o Instintos para detectar mentiras, conspiraciones o movimientos sospechosos.",
        [V("habilidad:alerta", "ventaja", "detectar engaños"), V("atributo:sab", "ventaja", "detectar engaños")]),
    tal("Sutileza", "Con armas ligeras CaC usas DES para atacar en lugar de FUE (el daño sigue con FUE).", sutileza=True),
    tal("Temible", "Tu presencia hiela la sangre: quien intente resistir tus amenazas lo hace con desventaja."),
    tal("Tradición amazónica", "+2 a cabalgar o trato con equinos, +1 al ataque y daño con arco, -2 al requisito de FUE de armaduras; +2 al implorar a deidades femeninas o guerreras.",
        [V("ataque:dis", "+1", "con arco"), V("dano:dis", "+1", "con arco")], restriccion="Amazona"),
    tal("Trucos y milagros", "Aprendes un prodigio en los niveles 1, 3 y 5 (o dos al azar de la tabla).", restriccion="Místico"),
]

PODERES = [dict(nombre="Favor de los dioses", tipo="favor", recurso="pep", coste=1,
                desc="Implorar a una deidad: prueba de CAR (o Comunicación, según el caso). El DJ fija la dificultad y el coste en PEP según la magnitud del favor.")]

EQUIPO = [
    arma("Gladio", "1d6", categoria="Ligera"), arma("Espada larga", "1d8", categoria="Mediana"), arma("Pugio", "1d4", categoria="Pequeña", arrojadiza=True),
    arma("Lanza", "1d6", categoria="Mediana", arrojadiza=True), arma("Jabalina", "1d6", "dis", arrojadiza=True, alcance=20),
    arma("Arco corto", "1d6", "dis", alcance=40, notas="Máximo +1 de FUE al daño"), arma("Arco largo", "1d8", "dis", alcance=60, notas="Máximo +2 de FUE al daño"),
    arma("Honda", "1d4", "dis", alcance=20), arma("Tridente", "1d6", categoria="Mediana"), arma("Red", "0", notas="Enreda: Ins (DES)"),
    armadura("Túnica acolchada", 1, tipo="ligera"), armadura("Lorica hamata", 3, tipo="media"), armadura("Lorica segmentata", 4, tipo="pesada"),
    armadura("Escudo (scutum)", 2, tipo="escudo"), armadura("Casco", 0, tipo="casco"),
    equipo("Odre de vino"), equipo("Ofrenda votiva"), equipo("Raciones de marcha", dadoUso="d8"), equipo("Antorcha", dadoUso="d6"),
]

BESTIARIO = [
    pnj("Legionario", 2, 10, 2, 15, [A("Gladio", "1d6"), A("Pilum", "1d6")]),
    pnj("Gladiador de la arena", 2, 12, 2, 13, [A("Tridente", "1d6"), A("Red", "—", notas="enreda")]),
    pnj("Bandido de los caminos", 1, 6, 1, 11, [A("Daga", "1d4")]),
    pnj("Centauro", 4, 22, 4, 14, [A("Arco", "1d8"), A("Coces", "1d6")]),
    pnj("Minotauro", 6, 30, 6, 15, [A("Hacha doble", "2d6"), A("Cornada", "1d8")], "Aterrador: provoca prueba de moral."),
    pnj("Cíclope", 7, 40, 7, 13, [A("Garrote", "2d8"), A("Roca", "2d6")], "Aterrador."),
    pnj("Arpía", 3, 12, 3, 13, [A("Garras", "1d6")]),
    pnj("Esqueleto de Esparta", 2, 9, 2, 14, [A("Lanza", "1d6")], "Inmune a efectos mentales."),
]
