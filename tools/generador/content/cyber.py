from .common import *

AMB = {
    "id": "cyber", "nombre": "Vieja Escuela: Cyberpunk", "corto": "Cyberpunk", "genero": "Cyberpunk", "tema": "cyber",
    "licencia": "OGL 1.0a",
    "terminos": {"dj": "Arquitecto", "djLargo": "Arquitecto", "pj": "Runner", "pjs": "Runners", "grupo": "Equipo", "moneda": "bityens", "asalto": "asalto (3 s)"},
    "atributos": {"metodo": "3d6x7", "tabla": MOD_AMPLIA},
    "habilidades": {"lista": [
        H("corporate", "Corporate", "Reputación corporativa, contactos y equipo legal"), H("cyber", "Cyber", "Informática, programación, datos, la Red"),
        H("hardware", "Hardware", "Pilotar, explosivos, armería, mecánica, implantes, cerraduras"), H("punk", "Punk", "Mercado negro, bandas, bajos fondos"),
        H("savage", "Savage", "Supervivencia fuera de la ciudad, caza, rastreo, escalada"), H("urban", "Urban", "La jungla de asfalto: quién es quién")],
        "puntos": "6", "maxCreacion": 2, "max": 10, "porNivel": 2},
    "dificultad": {"base": 11, "escala": DIFICULTAD_CLASICA},
    "ejes": [{"key": "clase", "label": "Clase", "principal": True}],
    "progresion": {"campos": [{"key": "atq", "label": "Ataque", "abbr": "ATQ"}, {"key": "ins", "label": "Instintos", "abbr": "INS"}]},
    "reglas": {"pvInicial": "dgMax+con", "pvSubida": "dg", "defensa": {"modo": "mod", "base": 10}, "objetivoAtaque": "def",
               "atq": True, "ins": True, "mov": 10, "px": "10", "pxTaraInexperiencia": 2, "iniciativa": "1d20+des", "critico": 20, "nivelMax": 10,
               "descansoPV": "@nivel", "muerteAsaltos": 10, "selectorFuego": True, "encasquillar": 1, "implantesMax": 4,
               "notaNiveles": "Nuevo talento a niveles 4 y 8. Nuevo trasfondo a niveles 6 y 10."},
    "recursos": [
        {"key": "alma", "label": "Alma", "abbr": "ALMA", "max": "4", "reinicio": "nunca", "uso": "contador", "barra": False, "calculado": "alma",
         "nota": "4 menos un punto por implante instalado. No se recupera."},
        {"key": "powerups", "label": "PowerUps", "abbr": "POW", "max": "@recursos.alma.valor", "reinicio": "sesion", "uso": "ventaja", "barra": True,
         "nota": "Gasta 1 para tirar con ventaja, anular una desventaja propia, causar desventaja a un oponente o activar talentos."}],
    "cordura": {"modo": "sab", "perdida": "1d6", "permanente": 6},
    "estados": ["incapacitado", "guardia-abierta", "encasquillado", "colocado", "abstinencia", "hielo-negro", "implante-averiado", "cobertura-parcial"],
    "subsistemas": {"implantes": True, "taras": ["Falta de creatividad", "Falta de empatía", "Inexperiencia", "Pérdida de recuerdos"],
                    "selectorFuego": True, "hacking": True, "drogas": True},
    "dinero": {"modo": "monedas", "formula": "500+4d6*100", "moneda": "bityens"},
    "pnj": {"generador": {"atq": "@n", "ins": "@n", "pv": "@nd8", "def": "10+@n"}},
}

def P(*f): return prog_tabla(["atq", "ins"], f, {4: "talento", 6: "trasfondo", 8: "talento", 10: "trasfondo"})
CLASES = [
    dict(nombre="Backup", eje="clase", dg="d8", armas="Cualquier arma y protección.", talentosIniciales=["Lucha con X", "Sexto sentido"],
         equipoInicial="500 + 4d6×100 bityens, o: subfusil, 3 cargadores, chaleco antibalas, ropa paramilitar y 1d6×100; o pistola con láser, 3 cargadores, katana, ropa blindada y 1d6×100.",
         desc="Guardaespaldas, militares, artistas marciales, cazarrecompensas, matones. (Puede elegir Músculos de acero en lugar de Lucha con X.)",
         prog=P((0,1),(1,2),(1,3),(2,4),(2,5),(3,6),(4,7),(5,8),(6,9),(7,10))),
    dict(nombre="Data", eje="clase", dg="d4", armas="Cualquier arma y protección ligera.", talentosIniciales=["Mente férrea", "Plugin"],
         equipoInicial="Pistola, 3 cargadores, ropa urbana, monopatín y 4d6×100; o terminal Ryotatsu Neo-2054, traje y 4d6×100.",
         desc="Hackers que se cuelan en los sistemas por la Red.", prog=P((0,0),(0,1),(0,2),(1,3),(1,4),(2,5),(2,6),(3,7),(3,8),(3,9))),
    dict(nombre="Link", eje="clase", dg="d6", armas="Cualquier arma y protección ligera.", talentosIniciales=["Red de contactos", "Pico de oro"],
         equipoInicial="Pistola, 2 cargadores, maletín Security 3, traje de ejecutivo y 2d6×100; o revólver, bate, chaleco, chupa y 3d6×100.",
         desc="Sobreviven por su labia, sus contactos o los secretos ajenos.", prog=P((0,0),(0,1),(1,2),(1,3),(2,4),(2,5),(3,6),(3,7),(4,8),(5,9))),
    dict(nombre="Microchip", eje="clase", dg="d6", armas="Cualquier arma y protección de clase media.", talentosIniciales=["Biomecánica", "Manitas"],
         equipoInicial="Pistola, chaleco, mono, kit de herramientas, llave electrónica y 2d6×100; o visión mejorada, kit de vehículos, Medpack, casco y 1d6×100.",
         desc="Ingenieros, técnicos en cibernética, biotecnología o robótica.", prog=P((0,0),(0,1),(1,2),(1,3),(2,4),(2,5),(3,6),(3,7),(4,8),(5,9))),
]

POW = lambda: {"recurso": "powerups", "cantidad": 1}
TALENTOS = [
    tal("Afortunado", "Al inicio de cada sesión gasta 1 PowerUp y tira 3d20: anota los dos mayores y sustituye con ellos tiradas durante la sesión (una vez cada uno).", coste=POW(), manoDelMuerto=True),
    tal("Ataque certero", "Tus ataques son críticos con 19-20.", critico=19),
    tal("Biomecánica", "Puedes instalarte un implante adicional sin coste de Alma (máximo 5 implantes).", implanteGratis=1),
    tal("Buena reputación", "Una vez por sesión, ventaja en una prueba de comunicación; gastando 1 PowerUp evitas un conflicto armado o social.", usos={"max": 1, "reinicio": "sesion"}, coste=POW()),
    tal("Coraje", "+2 a la tirada de Sabiduría para no verte afectado por la escena.", [V("cordura", "+2")]),
    tal("Elegante", "Te mueves como pez en el agua entre la élite: ventaja en Comunicación en fiestas y eventos de alto nivel.", [V("atributo:car", "ventaja", "jet-set")]),
    tal("Empatía mecánica", "Sin penalización por desconocer una máquina; con 1 PowerUp ganas competencia en ella.", coste=POW()),
    tal("Ímpetu emprendedor", "Ganas un trasfondo adicional."),
    tal("Lucha con X", "Elige un arma cuerpo a cuerpo o de fuego: +1 al ataque y daño; anula la desventaja por usar dos de ese tipo.",
        [V("ataque:*", "+1", "arma elegida"), V("dano:*", "+1", "arma elegida")]),
    tal("Músculos de acero", "Convierte la desventaja del fuego automático en -2 y +1 al daño cuerpo a cuerpo.", [V("dano:cac", "+1")], fuegoAutomatico=-2),
    tal("Manitas", "+2 a las pruebas de Hardware. En reparaciones de implantes, 1 PowerUp repara directamente el daño.", [V("habilidad:hardware", "+2")], coste=POW()),
    tal("Mente férrea", "Interrogarte, intimidarte, convencerte o confundirte se hace con desventaja. 1 PowerUp ignora el primer ataque de un Hielo Negro.", coste=POW()),
    tal("Pico de oro", "Convencer: CAR con ventaja. En el ámbito corporativo, 1 PowerUp da un éxito directo. Incompatible con la tara Falta de empatía.", [V("atributo:car", "ventaja", "convencer")], coste=POW()),
    tal("Plugin", "Llegas con el acceso preparado: tu primera prueba de Cyber en cada nodo va con ventaja.", [V("habilidad:cyber", "ventaja", "primera conexión a un nodo")]),
    tal("Red de contactos", "CD 15 en Urban, Punk o Corporate: encuentras un contacto. Con 1 PowerUp, éxito automático.", coste=POW()),
    tal("Sentido agudo", "Elige un sentido: ventaja en Instintos o Sabiduría cuando sea el principal.", [V("instintos:*", "ventaja", "sentido elegido")]),
    tal("Sexto sentido", "Con 1 PowerUp el Arquitecto confirma tus sospechas de peligro (sin detalles). No con Alma 0.", coste=POW()),
]

RASGOS = [dict(nombre=n, tipo="tara", desc=d) for n, d in [
    ("Falta de creatividad", "Desventaja en Hardware y Sabiduría para crear algo desde cero, y en pruebas de INT."),
    ("Falta de empatía", "Comunicación, relaciones sociales y CAR con desventaja; pierdes los talentos de tipo social."),
    ("Inexperiencia", "Dobla el coste de PX para subir de nivel."),
    ("Pérdida de recuerdos", "Desventaja en pruebas intelectuales, de conocimiento o de SAB.")]]

def imp(n, precio, desc, alma=1, **k): return dict(nombre=n, precio=precio, desc=desc, alma=alma, **k)
IMPLANTES = [
    imp("Amplificador sensorial Nevsko", "3.000", "+2 a las tiradas de percepción."),
    imp("AutoRCP", "8.000", "Masaje cardiaco automático: hasta media hora (en vez de 10 asaltos) para reanimar sin daño neurológico."),
    imp("Bladetech™ / Hoja implantada", "2.500", "Hoja retráctil indetectable: 1d6 + FUE.", arma="1d6"),
    imp("Brazos reforzados", "5.000", "+2 al daño cuerpo a cuerpo, anula la desventaja del fuego automático y ventaja en pruebas de FUE con los brazos.", efectos=[["system.bonos.danoCac", 2]]),
    imp("Camuflaje óptico Khameleon Pro™", "8.000", "+4 a las pruebas de ocultación."),
    imp("Chip emocional Soong", "20.000", "Anula una Tara sintética 1 hora al día.", alma=0),
    imp("CogniPort™", "2.000", "Inserta una CogniCard: su conocimiento suma hasta +10 a la tirada."),
    imp("CogniPort™ Dual", "4.000", "Admite dos CogniCards simultáneas."),
    imp("Doppelgänger", "3.000", "Ilusión de cualquier rostro escaneado: ventaja en CAR para camuflaje y disfraz."),
    imp("Esqueleto sintético", "10.000", "+2 a la DEF y el Dado de Aguante sube un paso.", efectos=[["system.bonos.def", 2]]),
    imp("Filtros nasales Sauerstoff K76", "2.000", "Ventaja en CON para resistir gases."),
    imp("HoloBloqueadores", "2.000", "Emborronan tu cara ante cualquier sistema óptico."),
    imp("Implante de memoria Starcom K35", "1.000/10 TB", "Almacén de datos encriptado (CD 20 para acceder)."),
    imp("Implante de monitorización", "2.000", "Tiradas de mantenimiento de implantes con ventaja.", alma=0),
    imp("Implante neuronal Tanaka™", "1.000 + 500/ranura", "Conexión a la Red: +2 a Cyber al infiltrarte; 1-5 ranuras de programa."),
    imp("Modulador de voz", "3.000", "Imita cualquier voz o sonido escuchado."),
    imp("Ojos protésicos", "2.500", "Infrarrojos, calor corporal y zoom: +2 a INS con la vista. Sin coste de Alma si ya tienes Visión mejorada."),
    imp("Piernas sintéticas Bolt Physics", "4.500", "MOV 15; +2 al daño con las piernas y ventaja en FUE con ellas.", efectos=[["system.bonos.mov", 5]]),
    imp("Potenciador de reflejos ReflexImpulse™", "5.000", "+2 a la iniciativa.", efectos=[["system.bonos.iniciativa", 2]]),
    imp("Sistema de radiofrecuencia", "—", "Comunicación y escucha de frecuencias de seguridad (CD 16)."),
    imp("Visión mejorada", "—", "Visión nocturna y ampliada."),
]

EQUIPO = [
    arma("Navaja", "1d4"), arma("Bate", "1d6"), arma("Katana", "1d8"), arma("Ninjatō", "1d6"), arma("Bate de aluminio", "1d8"),
    arma("Pistola", "1d6", "dis", modos={"TT": "1d6"}, alcance=30, cargador=15),
    arma("Pistola semiautomática", "1d6", "dis", modos={"TT": "1d6"}, alcance=30, cargador=15),
    arma("Revólver", "1d10", "dis", modos={"TT": "1d10"}, alcance=25, cargador=6),
    arma("Subfusil", "1d6", "dis", modos={"TT": "1d6", "RF": "3d4", "FA": "5d4"}, alcance=40, cargador=30),
    arma("Fusil de asalto", "1d8", "dis", modos={"TT": "1d8", "RF": "3d6", "FA": "5d6"}, alcance=100, cargador=30),
    arma("Escopeta", "2d6", "dis", modos={"TT": "2d6"}, alcance=15, cargador=8),
    arma("Granada de fragmentación", "3d6", "dis", arrojadiza=True, alcance=15),
    armadura("Ropa blindada", 2, tipo="ligera"), armadura("Chaleco antibalas", 4, tipo="media"), armadura("Ropas de polímero flexible", 3, tipo="ligera"),
    armadura("Esqueleto sintético externo", 5, tipo="pesada"), armadura("Casco", 1, tipo="casco"),
    equipo("Medpack", cura="1d6", dadoUso="d6"), equipo("Terminal de hacking Ryotatsu Neo-2054"), equipo("Kit de herramientas"), equipo("Llave electrónica"),
    equipo("Monopatín"), equipo("Maletín Security 3"), equipo("Puntero láser", notas="+1 al ataque"), equipo("Cargador", dadoUso="d8"),
    equipo("Nirvana (droga)"), equipo("Blue Sky (droga)"),
]

BESTIARIO = [pnj(n, None, pv, atq, d, [], notas) for n, pv, atq, d, notas in [
    ("Acompañante de lujo", 8, 0, 10, "Pico de oro, Elegante."), ("Agente corporativo / espía", 12, 3, 13, "Ataque certero. Ojos protésicos. Subfusil (1d6, 3d4, 5d4)."),
    ("Asesino a sueldo", 10, 3, 12, "Lucha con 2 pistolas. ReflexImpulse™, Sistema de puntería."), ("Borg", 12, 2, 14, "Más máquina que persona: extremidades y esqueleto sintéticos, ojos artificiales."),
    ("Rastreador cibernético", 10, 2, 11, "Sentido agudo (olfato). Ojos protésicos, ReflexImpulse™, piernas sintéticas."),
    ("Dron", 12, 1, 14, "Vuela a gran velocidad (MOV 20). Sistema de puntería inteligente."),
    ("Ejecutor corporativo", 15, 2, 16, "Músculos de acero. Esqueleto sintético externo. Manos (1d4+2)."),
    ("Pandillero", 6, 0, 9, "Bate (1d6) o navaja (1d4)."), ("Guardaespaldas / agente del gobierno", 10, 1, 12, "Revólver gran calibre. Ropa blindada."),
    ("Hacker", 9, 0, 9, "Plugin. Implante neuronal y Starcom K35."), ("Mercenario", 11, 2, 18, "Lucha con fusil de asalto, músculos de acero. Sistema de puntería."),
    ("Ninja", 10, 2, 13, "Lucha con ninjatō. Ninjatō (1d6) y shurikens."), ("Operativo de fuerzas especiales", 15, 3, 16, "Músculos de acero, sexto sentido. Subfusil con láser. Chaleco."),
    ("Matón de la banda", 8, 1, 10, "Bate (1d6) o navaja (1d4)."), ("Periodista entrometido", 5, -1, 12, "Sabe hablar y a quién llamar. Lleva pistola y una cámara diminuta."),
    ("Policía / guarda de seguridad", 9, 1, 14, "Pistola semiautomática. Chaleco."), ("Sintético", 12, 2, 14, "Músculos de acero. Esqueleto sintético."),
    ("Yakuza / mafioso", 11, 1, 12, "Lucha con subfusil. Bladetech™ y ReflexImpulse™."), ("Yonki", 7, -2, 8, "2 dosis de Nirvana y Blue Sky."),
    ("Matón del Clúster", 11, 0, 14, "ReflexImpulse™. Bate de aluminio (1d8)."), ("Samurái", 14, 1, 19, "Bladetech™ y esqueleto sintético. Subfusil. Polímero flexible."),
    ("Mercenario Nodachi", 14, 2, 18, "Camuflaje óptico, sistema de puntería, piernas sintéticas. Subfusil.")]]
