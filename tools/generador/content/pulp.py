from .common import *

AMB = {
    "id": "pulp", "nombre": "Vieja Escuela Pulp!", "corto": "Pulp!", "genero": "Aventura pulp de los años 30", "tema": "pulp",
    "licencia": "OGL 1.0a — Ramon Balcells",
    "terminos": {"dj": "DJ", "djLargo": "Director de Juego", "pj": "Héroe", "pjs": "Héroes", "grupo": "Expedición", "moneda": "$"},
    "atributos": {"metodo": "4d6dlx6", "tabla": MOD_PULP},
    "habilidades": {"lista": [
        H("alerta", "Alerta", "Percibir peligros, oír ruidos, buscar cosas ocultas"),
        H("comunicacion", "Comunicación", "Influir, motivar, entenderse con otros"),
        H("manipulacion", "Manipulación", "Cerraduras, mecanismos, explosivos, equipo científico"),
        H("erudicion", "Erudición", "Lenguas muertas, jeroglíficos, historia"),
        H("subterfugio", "Subterfugio", "Moverse en silencio, ocultarse, robar"),
        H("supervivencia", "Supervivencia", "Seguir rastros, encontrar agua, orientarse")], "puntos": "4", "maxCreacion": 1, "max": 5, "porNivel": 2},
    "dificultad": {"base": 11, "escala": DIFICULTAD_CLASICA},
    "ejes": [{"key": "clase", "label": "Clase", "principal": True}],
    "progresion": {"campos": [{"key": "atq", "label": "Ataque", "abbr": "ATQ"}, {"key": "pulp", "label": "Puntos Pulp!", "abbr": "pP!"},
                              {"key": "ins", "label": "Instintos", "abbr": "INS"}]},
    "reglas": {"pvInicial": "dgMax+con", "pvSubida": "dg+con", "defensa": {"modo": "mod", "base": 10}, "objetivoAtaque": "def",
               "atq": True, "ins": True, "mov": 10, "px": "10", "carga": "@atributos.fue.valor", "iniciativa": "des",
               "declaracionInversa": True, "critico": 20, "nivelMax": 5, "descansoPV": "@nivel", "vendas": "1d4", "muerteAsaltos": 10,
               "armasFuegoSinCompetencia": "desventaja"},
    "recursos": [{"key": "pulp", "label": "Puntos Pulp!", "abbr": "pP!", "max": "@prog.pulp", "reinicio": "sesion", "uso": "gasto", "barra": True}],
    "cordura": {"modo": "sab", "perdida": "1d6", "permanente": 6},
    "estados": ["incapacitado", "guardia-abierta", "sobrecargado", "envenenado", "aturdido", "derribado", "cegado"],
    "subsistemas": {"competenciaArmasFuego": True, "objetosPulp": True},
    "dinero": {"modo": "monedas", "formula": "3d8*100", "moneda": "$"},
    "pnj": {"generador": {"atq": "@n", "ins": "@n", "pv": "@nd8", "def": "10"}, "nivelMax": 5},
}

CLASES = [
    dict(nombre="Profesor/a", eje="clase", dg="d6", armas="No sabe usar armas de fuego (ataca con desventaja).", armasFuego="ninguna",
         talentosIniciales=["Lo leí en un libro", "Camaleón social"], desc="Académicos y eruditos de prestigio.",
         prog=prog_tabla(["atq", "pulp", "ins"], [(0,1,0),(0,3,0),(1,5,1),(2,7,2),(2,9,3)])),
    dict(nombre="Tipo/a duro/a", eje="clase", dg="d8", armas="Todo tipo de armas de fuego.", armasFuego="todas",
         talentosIniciales=["Con un par", "Resistente"], desc="Músculo, coraje y nudillos pelados.",
         prog=prog_tabla(["atq", "pulp", "ins"], [(2,0,0),(3,0,1),(4,0,2),(5,0,3),(6,0,4)])),
    dict(nombre="Cazatesoros", eje="clase", dg="d6", armas="Pistolas y revólveres.", armasFuego="pistolas",
         talentosIniciales=["Sonrisa angelical", "Ideas frescas"], desc="Aventureros a la caza de reliquias perdidas.",
         prog=prog_tabla(["atq", "pulp", "ins"], [(1,0,1),(2,0,2),(3,0,3),(4,0,4),(5,0,5)])),
    dict(nombre="Mecenas", eje="clase", dg="d4", armas="Rifles y escopetas.", armasFuego="rifles",
         talentosIniciales=["Herencia", "Contactos"], desc="Ricos patrocinadores con sed de gloria.",
         prog=prog_tabla(["atq", "pulp", "ins"], [(1,1,0),(2,2,1),(3,3,2),(4,4,3),(5,5,4)])),
    dict(nombre="Colega", eje="clase", dg="d4", armas="No sabe usar armas de fuego (ataca con desventaja).", armasFuego="ninguna",
         talentosIniciales=["Suerte", "Compañero/a fiel"], desc="El compañero inseparable del héroe.",
         prog=prog_tabla(["atq", "pulp", "ins"], [(0,0,2),(0,0,3),(1,1,4),(2,2,5),(3,3,6)])),
]

TALENTOS = [
    tal("Lo leí en un libro", "Gasta 1 pP! y aciertas sin tirar una prueba de Erudición, sea del tema que sea.", coste={"recurso": "pulp", "cantidad": 1}, exitoAuto="habilidad:erudicion"),
    tal("Camaleón social", "Ventaja en Comunicación para realizar primeros contactos con nuevos pueblos y sociedades.", [V("habilidad:comunicacion", "ventaja", "primer contacto")]),
    tal("Sonrisa angelical", "Ventaja en Comunicación cuando la intención sea embaucar o confundir.", [V("habilidad:comunicacion", "ventaja", "embaucar o confundir")]),
    tal("Ideas frescas", "Ventaja en Manipulación para realizar chapuzas o pequeños inventos que resuelvan una situación compleja.", [V("habilidad:manipulacion", "ventaja", "chapuzas e inventos")]),
    tal("Herencia", "Tienes mucho dinero: para adquirir cualquier objeto supera una prueba de Comunicación con la dificultad que fije el DJ."),
    tal("Contactos", "Conoces a gente poderosa. Gastando 1 pP! puedes pedirles un favor (una vez por sesión).", coste={"recurso": "pulp", "cantidad": 1}, usos={"max": 1, "reinicio": "sesion"}),
    tal("Con un par", "En situaciones de máximo riesgo, ventaja en las pruebas de Instinto.", [V("instintos:*", "ventaja", "máximo riesgo")]),
    tal("Resistente", "+1 a la Defensa en combate cuerpo a cuerpo y el daño por caídas se reduce a la mitad.", [V("defensa:cac", "+1", "cuerpo a cuerpo")]),
    tal("Suerte", "Una vez por sesión, repite una prueba y hazlo con ventaja.", usos={"max": 1, "reinicio": "sesion"}),
    tal("Compañero/a fiel", "Otorgas +1 a las pruebas de Manipulación o Erudición del PJ con quien mantienes un lazo emocional si estás cerca. Canjeando 1 pP! se extiende a otros PJs.", coste={"recurso": "pulp", "cantidad": 1}),
]

PODERES = [
    dict(nombre="Botas de Almansur", tipo="objeto", coste=1, recurso="pulp", desc="Activación 1 pP!. Multiplica por 4 el movimiento durante 1 turno."),
    dict(nombre="Capa de ocultación", tipo="objeto", coste=1, recurso="pulp", desc="Activación 1 pP!. Pruebas de Subterfugio con ventaja durante 1 turno."),
    dict(nombre="Guantes sanadores de Buda", tipo="objeto", coste=2, recurso="pulp", dano="2d4", curacion=True, desc="Activación 2 pP! por uso. Curan 2d4 PV."),
]

EQUIPO = [
    arma("Machete", "1d8", precio="5$"), arma("Porra", "1d4", precio="1$"), arma("Cuchillo", "1d4", precio="2$", arrojadiza=True),
    arma("Revólver calibre 22", "1d4", "dis", fuego="pistolas", alcance=20, cadencia=2, precio="15$"),
    arma("Revólver calibre 32", "1d4+1", "dis", fuego="pistolas", alcance=20, precio="25$"),
    arma("Pistola calibre 45", "1d8", "dis", fuego="pistolas", alcance=15, precio="30$"),
    arma("Rifle 30-06", "2d6", "dis", fuego="rifles", alcance=70, precio="70$"),
    arma("Escopeta c.12", "1d10", "dis", fuego="rifles", alcance=8, precio="50$"),
    arma("Granada Mk2", "2d6", "dis", alcance=10, arrojadiza=True, precio="10$", notas="Área"),
    armadura("Chupa de cuero", 1, tipo="ligera", precio="5$"), armadura("Guardapolvo blindado", 2, tipo="media", precio="30$"),
    armadura("Malla blindada", 3, tipo="pesada", precio="75$"),
] + [equipo(n, p, **k) for n, p, k in [("Antorcha (1 hora)", "1$", {"dadoUso": "d6"}), ("Cantimplora (1 litro)", "2$", {}), ("Cuerda (15 m)", "5$", {}),
     ("Equipo de escalada", "15$", {}), ("Equipo de submarinismo", "50$", {}), ("Mochila", "5$", {}), ("Palanca", "3$", {}),
     ("Raciones (1 día)", "5$", {"dadoUso": "d6"}), ("Saco de dormir", "5$", {}), ("Linterna", "25$", {"dadoUso": "d8"}),
     ("Bengala (20 min)", "5$", {}), ("Botiquín", "20$", {"cura": "1d4", "dadoUso": "d6"}), ("Cámara fotográfica", "50$", {}),
     ("Máscara de gas", "40$", {}), ("Equipo de radio", "60$", {}), ("Caja de dinamita (25)", "100$", {"usos": 25})]]

BESTIARIO = [
    pnj("Guardián de Hathor", 1, 9, 1, 11, [A("Colt 45 Government", "1d8", notas="7 balas")], "Tatuaje de Hathor en la muñeca izquierda; cerbatana con veneno de áspid.", atributos={"fue":10,"des":14,"con":9,"int":14,"sab":10,"car":12}),
    pnj("Guardián de Hathor veterano", 2, 14, 2, 11, [A("Colt 45 Government", "1d8")]),
    pnj("Cocodrilo gigante", 2, 20, 2, 11, [A("Mordisco", "1d8")]),
    pnj("Guerrero maya", 1, 6, 1, 11, [A("Maza burda", "1d6"), A("Lanza de madera", "1d6")]),
    pnj("Matón de la mafia", 1, 6, 1, 10, [A("Revólver .38", "1d4+1"), A("Porra", "1d4")]),
    pnj("Cobra egipcia", 1, 3, 1, 13, [A("Mordisco", "1d3", notas="veneno: Instintos CON 14+")]),
]
