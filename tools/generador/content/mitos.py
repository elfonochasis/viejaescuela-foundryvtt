from .common import *

AMB = {
    "id": "mitos", "nombre": "Viejos Mitos", "corto": "Viejos Mitos", "genero": "Horror cósmico lovecraftiano", "tema": "mitos",
    "licencia": "OGL 1.0a — grapas&mapas",
    "terminos": {"dj": "Gran Antiguo", "djLargo": "Gran Antiguo", "pj": "Investigador", "pjs": "Investigadores", "grupo": "Círculo", "moneda": ""},
    "atributos": {"metodo": "3d6x7", "tabla": MOD_AMPLIA},
    "habilidades": None,
    "dificultad": {"base": 13, "escala": [["Compleja o apresurada", 13], ["Difícil o bajo estrés", 16], ["Muy difícil o bajo mucho estrés", 19],
                                          ["Extremadamente difícil o en tiempo récord", 22]], "categoriaExtra": True, "exitoConCoste": True},
    "ejes": [{"key": "clase", "label": "Clase", "principal": True}],
    "progresion": {"campos": []},
    "reglas": {"pvInicial": "1d6+4+con", "pvSubida": None, "defensa": {"modo": "mod", "base": 10}, "objetivoAtaque": "def",
               "atq": False, "ins": False, "mov": 10, "px": "10", "pxSesion": "1-3", "iniciativa": "1d20+des", "critico": 20, "nivelMax": 5,
               "descansoPV": "1+max(0,@mods.con)", "descansoHoras": 6, "primerosAuxilios": {"dificultad": 13, "cura": "1d4", "atributo": "int"},
               "estabilizar": "10 + PV por debajo de 0 (CON)", "muerteAsaltos": 10, "esquivar": True, "apuntar": True,
               "notaNiveles": "Cuarto talento a nivel 3 y quinto a nivel 5. +1 Poder por nivel."},
    "recursos": [{"key": "poder", "label": "Poder", "abbr": "POD", "max": "@nivel*@poderPorNivel", "reinicio": "dia", "uso": "gasto", "barra": True,
                  "nota": "El Poder es igual a tu nivel (el doble con Consonancia sobrenatural). Lanzar hechizos cuesta cordura."}],
    "cordura": {"modo": "mitos", "estados": [[9, 99, "Sin efectos", ""], [7, 8, "Confusión", "Desventaja en todas las pruebas de Inteligencia."],
                                             [5, 6, "Intranquilidad", "Desventaja en INT, SAB y CAR; ventaja en ataques cuerpo a cuerpo."],
                                             [3, 4, "Trastorno", "Desventaja en todas las pruebas."], [1, 2, "Demencia", "El investigador pasa a manos del Gran Antiguo."],
                                             [-99, 0, "Muerte", ""]],
                "reaccion": True, "marcaSi": 4, "colapso": True, "terapia": 2},
    "estados": ["incapacitado", "estabilizado", "guardia-abierta", "paralizado-miedo", "huida", "furia-ciega", "colapso", "esquivando", "apuntando", "apresado"],
    "subsistemas": {"hechizos": True, "libros": True, "artefactos": True, "marcas": True},
    "dinero": {"modo": "nivel", "dado": "1d20", "tabla": [[2, "Vagabundo"], [9, "Pobre"], [14, "Propietario"], [17, "Acomodado"], [19, "Pudiente"], [20, "Rico"]]},
    "pnj": {"generador": {"atq": "@n", "pv": "@nd8", "def": "10+@n", "iniciativa": "@n"}},
}

def C(n, tals, desc): return dict(nombre=n, eje="clase", eleccion=3, talentosLista=tals, desc=desc, prog=prog_tabla([], [()]*5, {3: "talento", 5: "talento"}))
CLASES = [
    C("Académica", ["Biblioteconomía", "La dosis justa y necesaria", "Burocracia", "Idiomas", "Círculos académicos", "Subterfugio", "Erudito", "Viajero", "Estratega"],
      "Ilustrados y cultos: antropólogos, profesoras, diletantes, hackers, doctoras."),
    C("Granuja", ["As del volante", "La suerte le sonríe", "Bajos fondos", "Maestro del disfraz", "Don de gentes", "Pelea", "Duro como la roca", "Subterfugio", "Juego de manos"],
      "Versátiles y cómodos fuera de la ley."),
    C("Mística", ["Alineación de los chakras", "Don de gentes", "Clarividencia", "Meditación", "Conocimiento arcano", "Psicoanálisis", "Consonancia sobrenatural", "Idiomas", "Cultos innombrables"],
      "Quienes han rozado lo oculto: espiritistas, videntes y miembros de sociedades secretas."),
    C("Sabuesa", ["Burocracia", "Investigación", "Contacto con autoridades", "Pelea", "Disparo rápido", "Psicoanálisis", "Guardaespaldas", "Puntería", "Intimidación"],
      "Obsesionados con la verdad: detectives, agentes, periodistas."),
]

TALENTOS = [
    tal("Alineación de los chakras", "Si consigues estabilizarte estando incapacitado, recuperas la consciencia y 1 PV, evitando la muerte."),
    tal("As del volante", "Ventaja en Destreza para conducir cualquier vehículo.", [V("conducir", "ventaja"), V("atributo:des", "ventaja", "conducir")]),
    tal("Bajos fondos", "Ventaja en Carisma para buscar contactos en los bajos fondos o tratar con delincuentes.", [V("atributo:car", "ventaja", "bajos fondos")]),
    tal("Biblioteconomía", "Ventaja en Inteligencia para investigar en archivos, librerías o bibliotecas.", [V("atributo:int", "ventaja", "bibliotecas")]),
    tal("Burocracia", "Ventaja en INT en archivos gubernamentales y en CAR con agencias oficiales.", [V("atributo:int", "ventaja", "archivos oficiales"), V("atributo:car", "ventaja", "agencias oficiales")]),
    tal("Círculos académicos", "Ventaja en Carisma para buscar contactos académicos.", [V("atributo:car", "ventaja", "academia")]),
    tal("Clarividencia", "Ventaja en salud mental ante horrores o ataques de monstruos de los Mitos.", [V("cordura", "ventaja", "Mitos")]),
    tal("Conocimiento arcano", "Ventaja en Inteligencia sobre magia, astrología, espiritismo y los Mitos.", [V("atributo:int", "ventaja", "ocultismo")]),
    tal("Consonancia sobrenatural", "Tu Poder es el doble: empieza en 2 y sube 2 por nivel.", poderPorNivel=2),
    tal("Contacto con autoridades", "Ventaja en Carisma para buscar contactos en gobiernos y fuerzas de seguridad.", [V("atributo:car", "ventaja", "autoridades")]),
    tal("Cultos innombrables", "Ventaja en Carisma con cultos y sectas.", [V("atributo:car", "ventaja", "cultos")]),
    tal("Disparo rápido", "Una vez por encuentro, dos disparos en el mismo asalto con cualquier arma de fuego.", usos={"max": 1, "reinicio": "combate"}),
    tal("Don de gentes", "Ventaja en Carisma para agradar, seducir o influir positivamente.", [V("atributo:car", "ventaja", "agradar")]),
    tal("Duro como la roca", "Añade 1d4 + 2 PV a tus Puntos de vida iniciales.", pvExtraInicial="1d4+2"),
    tal("Erudito", "Ventaja en Inteligencia sobre una disciplina concreta no definida en tu trasfondo.", [V("atributo:int", "ventaja", "tu disciplina")]),
    tal("Estratega", "Una vez por sesión, dos aliados que te oigan obtienen ventaja en su siguiente prueba.", usos={"max": 1, "reinicio": "sesion"}),
    tal("Guardaespaldas", "Una vez por sesión puedes recibir el daño de un aliado adyacente.", usos={"max": 1, "reinicio": "sesion"}),
    tal("Idiomas", "Ventaja en Inteligencia para comprender idiomas.", [V("atributo:int", "ventaja", "idiomas")]),
    tal("Intimidación", "Ventaja en Carisma para intimidar, coaccionar o interrogar con dureza.", [V("atributo:car", "ventaja", "intimidar")]),
    tal("Investigación", "Ventaja en Inteligencia para investigar pruebas, escenas del crimen o pistas.", [V("atributo:int", "ventaja", "investigar")]),
    tal("Juego de manos", "Ventaja en Destreza para hurtos, pequeños mecanismos y cerraduras.", [V("atributo:des", "ventaja", "manos")]),
    tal("La dosis justa y necesaria", "Aprovechas hasta la última pieza: fabricas o arreglas con la mitad del material."),
    tal("La suerte le sonríe", "Una vez por sesión repites una prueba fallida.", usos={"max": 1, "reinicio": "sesion"}),
    tal("Maestro del disfraz", "Una vez por sesión te asignas un trasfondo temporal (no repetible).", usos={"max": 1, "reinicio": "sesion"}),
    tal("Meditación", "Recuperas 1 SAB temporal cada 4 horas de descanso."),
    tal("Pelea", "Ventaja en Fuerza para impactar cuerpo a cuerpo.", [V("ataque:cac", "ventaja")]),
    tal("Psicoanálisis", "Ventaja en Carisma para detectar mentiras, puntos débiles o intenciones.", [V("atributo:car", "ventaja", "calar a alguien")]),
    tal("Puntería", "Ventaja en Destreza en combate a distancia con armas de fuego.", [V("ataque:dis", "ventaja")]),
    tal("Subterfugio", "Sabes desaparecer: ventaja en DES para ocultarte, moverte sin ruido o no llamar la atención.", [V("atributo:des", "ventaja", "sigilo")]),
    tal("Viajero", "Has visto mundo: ventaja en INT sobre pueblos, lugares y costumbres lejanas.", [V("atributo:int", "ventaja", "culturas")]),
]

TABLAS = [
    {"nombre": "Reacción ante los Mitos", "formula": "1d6", "resultados": [[1, 2, "Paralizado 2 asaltos.", "paralizado-miedo"], [3, 5, "Huye lo más rápido posible.", "huida"],
                                                                         [6, 6, "Se lanza ciegamente contra el origen al menos 2 asaltos.", "furia-ciega"]]},
    {"nombre": "Marcas", "formula": "1d6", "resultados": [[1, 1, "Inseguridad: desventaja en CAR al relacionarse.", ""], [2, 2, "Amnesia: −2 INT permanente.", ""],
                                                        [3, 3, "Fobia: desventaja en todo ante su origen.", ""], [4, 4, "Indecisión: un 2 natural también es pifia.", ""],
                                                        [5, 5, "Pánico: desventaja en la iniciativa.", ""], [6, 6, "Pesadillas: 50% de no recuperar PV ni SAB al descansar.", ""]]},
]

RASGOS = [dict(nombre=f"Marca: {n}", tipo="marca", desc=d) for n, d in [
    ("Inseguridad", "Desventaja en Carisma al relacionarse con otras personas."), ("Amnesia", "Partes de tu memoria se han ido para siempre: −2 INT permanente."),
    ("Fobia", "Si lo que temes está cerca, todas tus pruebas van con desventaja."), ("Indecisión", "Un 2 natural en cualquier tirada también es pifia."),
    ("Pánico", "Desventaja en las tiradas de iniciativa."), ("Pesadillas", "50% de que un descanso prolongado no recupere PV ni Sabiduría.")]]

PODERES = [dict(nombre=n, tipo="hechizo", recurso="poder", coste=c, cordura={"dificultad": dc, "perdida": p}, desc=d) for n, c, dc, p, d in [
    ("Contactar con un primigenio", 3, 19, "1d6", "Abre un canal mental con una entidad de los Mitos. Lanzarlo exige prueba de salud mental."),
    ("Marchitar miembro", 2, 16, "1d4", "El objetivo pierde el uso de un miembro (CON para resistir)."),
    ("Signo de Voor", 1, 13, "1", "Protección menor contra criaturas de los Mitos."),
    ("Polvo de Ibn-Ghazi", 1, 13, "1", "Hace visible lo invisible durante unos asaltos."),
    ("Invocar sabueso interdimensional", 4, 19, "1d6", "Atrae a un sabueso a través de un ángulo agudo… sin garantía de controlarlo."),
    ("Dominar", 2, 16, "1d4", "Impone una orden sencilla; el objetivo resiste con SAB.")]]

EQUIPO = [
    arma("Puños / improvisada", "1d3"), arma("Navaja", "1d4"), arma("Porra", "1d4"), arma("Bastón con estoque", "1d6"),
    arma("Revólver", "1d6", "dis", alcance=15), arma("Pistola automática", "1d8", "dis", alcance=15), arma("Escopeta", "2d6", "dis", alcance=10),
    arma("Rifle", "2d6", "dis", alcance=60), arma("Subfusil Thompson", "1d10", "dis", alcance=30), arma("Dinamita", "3d6", "dis", arrojadiza=True, alcance=10),
    armadura("Abrigo grueso", 1, tipo="ligera"), armadura("Chaleco antibalas primitivo", 2, tipo="media"),
    equipo("Linterna", dadoUso="d8"), equipo("Botiquín", cura="1d4"), equipo("Cámara fotográfica"), equipo("Diario de investigación"), equipo("Lupa"),
    equipo("Ganzúas"), equipo("Necronomicón (copia incompleta)", notas="Leer un pasaje: salud mental 19+, 2 SAB permanentes"),
]

BESTIARIO = [pnj(n, nv, pv, nv, d, ataques, notas, mov=mov, cordura=cord) for n, nv, pv, d, ataques, mov, cord, notas in [
    ("Antiguo", 4, 18, 15, [A("Tentáculos", "1d8", notas="2 ataques")], 10, {"dificultad": 16, "perdida": "1d6"}, ""),
    ("Araña de Leng", 2, 13, 13, [A("Mordisco", "1d6", notas="veneno: CON 13+ o inmovilizado 2d4 asaltos")], 15, {"dificultad": 13, "perdida": "1d4"}, ""),
    ("Engendro de Cthulhu", 8, 36, 18, [A("Tentáculos", "2d10", notas="2 ataques; 1 SAB permanente por asalto apresado")], 10, {"dificultad": 19, "perdida": "1d10"}, ""),
    ("Gul", 1, 4, 11, [A("Mordisco", "1d6"), A("Garras", "1d4")], 15, {"dificultad": 13, "perdida": "1d4"}, "Inmune al veneno."),
    ("Hombre serpiente", 3, 13, 15, [A("Mordisco", "1d6")], 10, {"dificultad": 13, "perdida": "1d4"}, "Magia ilusoria para camuflar su apariencia."),
    ("Mi-go", 5, 22, 15, [A("Garras", "2d6"), A("Pistola de esporas", "1d6", notas="CON 16+ o dormido 2d6 asaltos")], 10, {"dificultad": 16, "perdida": "1d6"}, ""),
    ("Profundo", 3, 13, 14, [A("Garras", "1d6"), A("Tridente", "1d8")], 10, {"dificultad": 13, "perdida": "1d4"}, "Nada a gran velocidad."),
    ("Retoño de Shub-Niggurath", 6, 27, 16, [A("Apéndices tentaculares", "1d8", notas="4 ataques; FUE 13+ o apresado 1d8/asalto")], 10, {"dificultad": 19, "perdida": "1d6"}, ""),
    ("Sabueso interdimensional", 4, 18, 14, [A("Mordisco", "2d6+4")], 30, {"dificultad": 13, "perdida": "1d4"}, "Se materializa a través de ángulos de 120º o menos."),
    ("Shoggoth", 8, 36, 18, [A("Aplastamiento", "2d8", notas="2 ataques; CON 15+ o apresado 2d8/asalto")], 10, {"dificultad": 19, "perdida": "1d8"}, ""),
    ("Agente de la ley", 1, 4, 11, [A("Revólver", "1d6")], 10, None, ""),
    ("Asesino a sueldo", 3, 13, 13, [A("Pistola con silenciador", "1d8"), A("Rifle", "2d6")], 10, None, ""),
    ("Brujo", 6, 27, 10, [A("Arañazo", "1d4")], 10, None, "Hechizos de los Mitos."),
    ("Matón", 1, 4, 10, [A("Porra", "1d4")], 10, None, ""),
    ("Sectario", 0, 2, 10, [A("Puñal", "1d4")], 10, None, ""),
    ("Líder de la secta", 4, 18, 14, [A("Puñal ceremonial", "1d6")], 10, None, "Manipulación psicológica."),
    ("Cthulhu", 20, 200, 25, [A("Zarpazo", "muerte")], 30, {"dificultad": 22, "perdida": "1d10 + 4 permanentes"}, "Primigenio. Solo un 20 natural evita la pérdida de cordura."),
]]
