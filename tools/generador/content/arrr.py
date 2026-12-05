from .common import *

AMB = {
    "id": "arrr", "nombre": "¡Arrr! Vieja Escuela · Piratas", "corto": "¡Arrr!", "genero": "Piratas del Caribe", "tema": "arrr",
    "licencia": "OGL 1.0a / CC BY-NC-SA 4.0",
    "terminos": {"dj": "Comodoro", "djLargo": "Comodoro", "pj": "Aventurero", "pjs": "Aventureros", "grupo": "Tripulación", "moneda": ""},
    "atributos": {"metodo": "3d6x7", "tabla": MOD_ARRR, "puntos": [61, 63, 65]},
    "habilidades": {"lista": [
        H("alerta", "Alerta", "Observar, percibir y reaccionar"), H("comunicacion", "Comunicación", "Dialogar, convencer, oratoria"),
        H("manipulacion", "Manipulación", "Maña y precisión; manejar y reparar embarcaciones"), H("erudicion", "Erudición", "Cultura, conocimientos, educación"),
        H("subterfugio", "Subterfugio", "Sigilo, robo, bajos fondos, trampas y engaños"),
        H("supervivencia", "Supervivencia", "Rastrear, cazar, pescar, curas, clima y estrellas")],
        "puntos": "4+@mods.int", "maxCreacion": 2, "max": 10, "porNivel": 2},
    "dificultad": {"base": 11, "escala": DIFICULTAD_CLASICA},
    "ejes": [{"key": "clase", "label": "Clase", "principal": True}],
    "progresion": {"campos": [{"key": "atq", "label": "Ataque", "abbr": "ATQ"}, {"key": "ins", "label": "Instintos", "abbr": "INS"},
                              {"key": "pod", "label": "Poder", "abbr": "POD"}]},
    "reglas": {"pvInicial": "dgMax+con", "pvSubida": "dg", "defensa": {"modo": "mod", "base": 14}, "objetivoAtaque": "def",
               "atq": True, "ins": True, "mov": 10, "px": "10", "pxExtraPorHerida": True, "iniciativa": "1d20+des", "critico": 20, "nivelMax": 10,
               "descansoPV": "@nivel", "vendas": "1d4", "vendasDificultad": 11, "muerteAsaltos": 10,
               "sorpresa": "Subterfugio contra 10 + nivel del enemigo más poderoso",
               "notaNiveles": "Nuevo talento a niveles 4 y 8. Nuevo trasfondo (y debilidad opcional) a niveles 6 y 10."},
    "recursos": [
        {"key": "doblones", "label": "Doblones", "abbr": "DOB", "max": "3+@mods.car+@debilidades-@heridas", "reinicio": "sesion", "uso": "moneda", "barra": False,
         "nota": "Tras fallar (no con 1 natural) lanza el doblón: tibias = repetir; calavera = éxito con complicación."},
        {"key": "pod", "label": "Poder", "abbr": "POD", "max": "@prog.pod + @mods.int", "reinicio": "dia", "uso": "gasto", "barra": True, "soloSi": "prog.pod"}],
    "cordura": {"modo": "sab", "perdida": "1d6", "permanente": 6, "supersticiones": [[6, 8, 1], [3, 5, 2]]},
    "estados": ["incapacitado", "guardia-abierta", "sobrecargado", "ebrio", "envenenado", "miedo", "derribado", "sorprendido"],
    "subsistemas": {"naval": True, "duelo": "arrr", "debilidades": True, "heridasGuerra": True, "supersticiones": True, "magia": ["Vudú", "Divinidad indígena", "Fe cristiana", "Rituales"]},
    "dinero": {"modo": "nivel", "tabla": [[1, "I. Vagabundo"], [2, "II. Pobre"], [3, "III. Propietario"], [4, "IV. Acomodado"], [5, "V. Pudiente"], [6, "VI. Rico"]], "dado": "1d6"},
    "procedencia": {"label": "Cultura", "opciones": ["Español", "Inglés", "Francés", "Holandés", "Portugués", "Africano", "Indígena centroamericano", "Chino", "Nativo norteamericano"]},
    "pnj": {"generador": {"atq": "@n", "ins": "@n", "pv": "4+4*(@n-1)", "def": "12+@n"}, "iniciativaFija": True},
}

def P(f, pod=False):
    rows = []
    for a, i, p in f:
        rows.append((a, i, p if pod else 0))
    return prog_tabla(["atq", "ins", "pod"], rows, {4: "talento", 6: "trasfondo", 8: "talento", 10: "trasfondo"})

CLASES = [
    dict(nombre="Luchador/a", eje="clase", dg="d8", eleccion=2, talentosLista=["Ataque certero", "Ataques múltiples", "Brazo poderoso", "Lucha con X"],
         desc="Oficial de la Armada, corsario, duelista de alquiler, esclavo fugado: prefieres el sable a los argumentos.",
         prog=P([(0,0,0),(1,1,0),(1,2,0),(2,3,0),(2,4,0),(3,5,0),(4,6,0),(5,7,0),(6,8,0),(7,9,0)])),
    dict(nombre="Erudito/a", eje="clase", dg="d6", eleccion=2, talentosLista=["Buena reputación", "Cirujano", "Instruido", "Manitas"],
         desc="Cirujano de a bordo, misionero, cartógrafo, carpintero naval, guardián de leyendas.",
         prog=P([(0,0,0),(0,1,0),(0,2,0),(1,3,0),(1,4,0),(2,5,0),(2,6,0),(3,7,0),(3,8,0),(3,9,0)])),
    dict(nombre="Bribón/a", eje="clase", dg="d6", eleccion=2, talentosLista=["Compañero animal", "Emboscar", "Lengua afilada", "Red de contactos"],
         desc="Ladronzuelo, asesino a sueldo, espía cortesano, contrabandista, explorador de nuevas tierras.",
         prog=P([(0,1,0),(0,2,0),(1,3,0),(1,4,0),(2,5,0),(2,6,0),(3,7,0),(3,8,0),(4,9,0),(5,10,0)])),
    dict(nombre="Brujo/a", eje="clase", dg="d4", eleccion=2, talentosLista=["Coraje", "Sensibilidad mágica", "Sexto sentido", "Transferir esencia"],
         desc="Quienes tratan con espíritus y dioses del Caribe: videntes, sacerdotes y practicantes de vudú.",
         prog=P([(0,1,2),(0,2,3),(0,3,4),(1,4,5),(1,5,6),(2,6,7),(2,7,8),(3,8,9),(3,9,10),(3,10,11)], pod=True)),
]

DOB = lambda: {"recurso": "doblones", "cantidad": 1}
TALENTOS = [
    tal("Afortunado", "Al inicio de la sesión gasta 1 Doblón y tira 3d20; anota dos y sustituye con ellos tiradas durante la sesión.", coste=DOB(), manoDelMuerto=True),
    tal("Buena reputación", "Una vez por sesión, éxito automático en Comunicación por tu renombre; 1 Doblón detiene un conflicto armado o social.", usos={"max": 1, "reinicio": "sesion"}, coste=DOB()),
    tal("Ataque certero", "Tus ataques son críticos con 19-20.", critico=19),
    tal("Ataques múltiples", "Al derrotar a un enemigo, ataque adicional inmediato contra otro a tu alcance (máximo igual a tu nivel).", encadenar=True),
    tal("Brazo poderoso", "+1 al daño CaC y con armas arrojadizas; doblas su alcance.", [V("dano:cac", "+1")], efectos=[["system.bonos.danoCac", 1]]),
    tal("Cirujano", "Ventaja en Erudición médica (venenos, antídotos…). Para vendar en combate usas Erudición en vez de Supervivencia.", [V("habilidad:erudicion", "ventaja", "medicina")]),
    tal("Compañero animal", "Mono, loro, caimán enano…: acuerda una capacidad y úsalo como Trasfondo adicional. Puede morir."),
    tal("Coraje", "Ventaja en INS + SAB para resistir pruebas de Miedo.", [V("instintos:sab", "ventaja", "miedo"), V("cordura", "ventaja")]),
    tal("Elegante", "Ventaja en Comunicación en ambientes de corte y nobleza.", [V("habilidad:comunicacion", "ventaja", "corte y nobleza")]),
    tal("Emboscar", "Ventaja en Subterfugio para moverte en silencio y acechar; si te acercas con éxito, +1d4 al daño.", [V("habilidad:subterfugio", "ventaja", "acechar"), V("dano:*", "+1d4", "tras acercarte en silencio")]),
    tal("Hígado de acero", "Ventaja en INS + CON contra borracheras y venenos. 1 Doblón elimina la penalización por ebriedad durante tantos asaltos como tu nivel.", [V("instintos:con", "ventaja", "alcohol y venenos")], coste=DOB()),
    tal("Ímpetu emprendedor", "Ganas un Trasfondo adicional."),
    tal("Instruido", "Escoge una materia: ventaja en Erudición sobre ella.", [V("habilidad:erudicion", "ventaja", "tu materia")]),
    tal("Lengua afilada", "En un Duelo, ventaja en la Evaluación del contrincante. Ventaja en Comunicación para enfadar, humillar o descolocar.", [V("habilidad:comunicacion", "ventaja", "provocar")]),
    tal("Lobo de mar", "Ventaja en Manipulación y Supervivencia relativas a embarcaciones o altamar.", [V("habilidad:manipulacion", "ventaja", "embarcaciones"), V("habilidad:supervivencia", "ventaja", "altamar")]),
    tal("Lucha con X", "Escoge un arma: +1 al ATQ y daño; si es tu arma principal con dos armas, anula sus penalizaciones.", [V("ataque:*", "+1", "arma elegida"), V("dano:*", "+1", "arma elegida")]),
    tal("Manitas", "Ventaja en reparaciones y manipulación de mecanismos.", [V("habilidad:manipulacion", "ventaja", "reparar")]),
    tal("Red de contactos", "Comunicación CD 14 para encontrar un contacto (Hermandad de la Costa, corte francesa…). Con 1 Doblón, éxito automático.", coste=DOB()),
    tal("Sensibilidad mágica", "Puedes gastar puntos de Poder (POD) para realizar conjuros."),
    tal("Sexto sentido", "Ventaja en Alerta o INS para evitar peligros. Con 1 Doblón el Comodoro te dice si algo es peligroso.", [V("habilidad:alerta", "ventaja", "peligros"), V("instintos:*", "ventaja", "peligros")], coste=DOB()),
    tal("Transferir esencia", "Puedes convertir 3 PV en 1 POD.", accion="transferirEsencia"),
    tal("Volver de entre los muertos", "Una vez por aventura, cuando una única fuente de daño fuese a dejarte a 0 PV, gasta 1 Doblón e ignora ese daño.", usos={"max": 1, "reinicio": "aventura"}, coste=DOB()),
]

RASGOS = [dict(nombre=n, tipo="herida", desc=d) for n, d in [
    ("Herida de guerra: ojo", "Parche en el ojo: desventaja en Alerta para ver. Pierdes 1 doblón máximo."),
    ("Herida de guerra: mano", "Desventaja en Manipulación; sin armas a dos manos. Puedes acoplar un garfio. −1 Doblón máximo."),
    ("Herida de guerra: pie", "Pata de palo o cojera: mueves la mitad y las hazañas físicas te cuestan (desventaja). Pierdes 1 doblón máximo."),
    ("Herida de guerra: oreja", "Te falta una oreja: desventaja en Alerta para oír. Pierdes 1 doblón máximo."),
    ("Herida de guerra: fea cicatriz", "Desventaja en Comunicación para agradar. −1 Doblón máximo.")]] + \
    [dict(nombre=n, tipo="debilidad", desc="Debilidad narrativa: concede 1 Doblón adicional; el Comodoro se queda tu primer Doblón gastado para invocarla.") for n in
     ["Maldecido", "Código de honor", "Fe ciega", "Endeudado", "Bocazas", "Marcado", "Perseguido", "Enemigo jurado", "Pasado oculto"]] + \
    [dict(nombre="Superstición", tipo="supersticion", desc="Funciona como una Debilidad pero no da Doblón. SAB 6-8: una; SAB 3-5: dos.")]

EQUIPO = [
    arma("Sable", "1d8"), arma("Chafarote", "1d8"), arma("Espada ropera", "1d6+1"), arma("Puñal", "1d4", arrojadiza=True), arma("Hacha de abordaje", "1d6"),
    arma("Pistola de chispa", "1d8", "dis", alcance=15, recarga=True, notas="Un asalto para recargar"), arma("Mosquete", "1d10", "dis", alcance=60, recarga=True),
    arma("Trabuco", "2d6", "dis", alcance=8, recarga=True), arma("Granada de mano", "2d6", "dis", arrojadiza=True, alcance=10),
    armadura("Coleto de cuero", 1, tipo="ligera"), armadura("Peto y yelmo", 2, tipo="media"),
    equipo("Ron", dadoUso="d6"), equipo("Catalejo"), equipo("Brújula"), equipo("Carta náutica"), equipo("Pólvora y balas", dadoUso="d8"), equipo("Vendas", cura="1d4"),
]

VEHICULOS = [
    dict(nombre="Balandro (barco pequeño)", tamano="Pequeño", velocidad=2, maniobrabilidad=2, aguante=9, tripulacion=3, potencia="1d4"),
    dict(nombre="Bergantín (barco mediano)", tamano="Mediano", velocidad=0, maniobrabilidad=0, aguante=13, tripulacion=4, potencia="1d6"),
    dict(nombre="Galeón (barco grande)", tamano="Grande", velocidad=-2, maniobrabilidad=-2, aguante=17, tripulacion=5, potencia="1d8"),
]

BESTIARIO = [
    pnj("Soldado / marinero", 1, 4, 1, 13, [A("Pica", "1d4")], iniciativa=10),
    pnj("Oficial", 3, 15, 3, 15, [A("Espada", "1d8")], "Talento: Líder.", iniciativa=12),
    pnj("Almirante de flota", 5, 20, 5, 17, [A("Sable de caballería", "1d6")], "Talento: Líder.", iniciativa=14),
    pnj("Pirata", 1, 4, 1, 13, [A("Machete", "1d6")], "Embestida, Furia descerebrada.", iniciativa=10),
    pnj("Cazarrecompensas", 5, 30, 5, 17, [A("Chafarote", "1d8")], "Presa.", iniciativa=14),
    pnj("Marino curtido", 3, 12, 3, 15, [A("Todo tipo de arma", "1d6")], "Furia descerebrada.", iniciativa=12),
    pnj("Capitán pirata legendario", 7, 28, 7, 19, [A("Golpe de derecha y giro", "1d8", notas="dos ataques por turno")], "Líder, Sugestión hipnótica.", iniciativa=16),
    pnj("Guerrero nativo", 1, 4, 1, 13, [A("Arco corto", "1d4")], "Camuflado, Veneno (INS+CON CD 11).", iniciativa=10),
    pnj("Guerrero de élite nativo", 3, 15, 3, 15, [A("Lanza primitiva", "1d6")], "Furia descerebrada, Veneno (INS+CON CD 13).", iniciativa=12),
    pnj("Sacerdote de un culto impío", 5, 20, 3, 17, [A("Cetro sagrado", "1d6"), A("Magia impía", "1d2")], "Dolor de ultratumba, Líder, Sugestión hipnótica.", iniciativa=14),
    pnj("Caimán", 3, 10, 3, 15, [A("Mordisco", "1d6")], "Camuflado, Presa.", iniciativa=12),
    pnj("Tiburón", 5, 30, 5, 17, [A("Mordisco", "1d8")], "Embestida, Furia descerebrada, Ser terrorífico.", iniciativa=14),
    pnj("Jaguar", 5, 20, 5, 17, [A("Garras y dientes", "1d8")], "Agilidad inhumana, Camuflado.", iniciativa=16),
    pnj("Anguila eléctrica", 1, 4, 1, 13, [A("Descarga eléctrica", "1d4")], "Agilidad inhumana, Presa.", iniciativa=10),
    pnj("Kraken", 7, 42, 7, 19, [A("Ventosas desgarradoras", "1d8", notas="cuatro ataques por turno")], "Presa, Ser terrorífico.", iniciativa=16),
    pnj("Mono travieso", 1, 4, 1, 13, [A("Cocos arrojadizos", "1d4")], "Agilidad sobrehumana, Camuflado, Sugestión hipnótica.", iniciativa=10),
    pnj("Cadejo", 3, 12, 3, 15, [A("Mordisco", "1d6")], "Camuflado, Furia descerebrada, Revivido, Ser terrorífico.", iniciativa=12),
    pnj("Zombi vudú", 1, 8, 0, 11, [A("Zarpazo o mordisco", "1d4")], "Revivido, Ser terrorífico, Enfermedad contagiosa.", iniciativa=8),
    pnj("Esqueleto maldito", 3, 12, 1, 15, [A("Espada oxidada", "1d6")], "Revivido, Ser terrorífico.", iniciativa=10),
    pnj("Pirata fantasma", 5, 20, 5, 17, [A("Contacto gélido", "1d2")], "Rasgos: se oculta en la bruma, su toque hiela, vuelve tras caer, aterroriza y confunde la mente.", iniciativa=14),
]
