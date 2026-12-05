from .common import *

AMB = {
    "id": "ciudad", "nombre": "Vieja Ciudad", "corto": "Vieja Ciudad", "genero": "Fantasía urbana noir", "tema": "ciudad",
    "licencia": "OGL 1.0a",
    "terminos": {"dj": "DJ", "djLargo": "Director de Juego", "pj": "Personaje", "pjs": "Personajes", "grupo": "Alianza", "moneda": "$", "asalto": "asalto (3 s)"},
    "atributos": {"metodo": "4d6dlx6", "tabla": MOD_AMPLIA},
    "habilidades": {"lista": [
        H("ratero", "Ratero", "Mercado negro, esconder cosas, dedos rápidos"), H("politico", "Político", "Seducir, engañar, sacar información"),
        H("manitas", "Manitas", "Montar, reparar y operar máquinas"), H("ciudadano", "Ciudadano", "Moverse por las calles: zonas, comercios, rutas y volante"),
        H("ocultista", "Ocultista", "Saber esotérico y olfato para lo sobrenatural"), H("veterano", "Veterano", "Vida a la intemperie, fuera del asfalto")],
        "puntos": "6", "maxCreacion": 2, "max": 10, "porNivel": 2},
    "dificultad": {"base": 11, "escala": DIFICULTAD_CLASICA, "exitoParcial": True},
    "ejes": [{"key": "esencia", "label": "Esencia", "principal": True, "nota": "Lo que eres"}, {"key": "mascara", "label": "Máscara", "nota": "Quién finges ser"}],
    "progresion": {"campos": [{"key": "atq", "label": "Ataque", "abbr": "ATQ"}, {"key": "ins", "label": "Instintos", "abbr": "INS"},
                              {"key": "def", "label": "Defensa", "abbr": "DEF"}, {"key": "pod", "label": "Poder máximo", "abbr": "POD"},
                              {"key": "fmag", "label": "Fuerza mágica", "abbr": "F.MÁG", "tipo": "dado"}]},
    "reglas": {"pvInicial": "pvBase+con", "pvSubida": "eje", "defensa": {"modo": "mod", "base": 10}, "objetivoAtaque": "def",
               "atq": True, "ins": True, "mov": 10, "px": "7+@nivel", "iniciativa": "1d20+des", "critico": 20, "nivelMax": 10,
               "descansoPV": "@nivel", "muerteAsaltos": 10, "selectorFuego": True, "encasquillar": 1, "dadoMunicion": True,
               "notaNiveles": "Nuevo poder a niveles 4 y 8. Nuevo trasfondo a niveles 6 y 10. Aumento de PV de la Máscara a 3, 5, 7 y 9."},
    "recursos": [{"key": "pod", "label": "Poder", "abbr": "POD", "max": "@prog.pod", "reinicio": "nunca", "uso": "gasto", "barra": True,
                  "nota": "Cada Esencia recupera POD a su manera: sangre, tótem, canalización o pactos."}],
    "cordura": {"modo": "sab", "perdida": "1d6", "permanente": 6, "danoMental": True},
    "estados": ["incapacitado", "guardia-abierta", "encasquillado", "sangrando", "abstinencia", "transformado", "cobertura-parcial", "aturdido"],
    "subsistemas": {"grupo": {"tipo": "alianza", "recurso": "Puntos de Alianza", "abbr": "PA"}, "selectorFuego": True, "dadoMunicion": True, "poderesNegociados": True},
    "dinero": {"modo": "monedas", "formula": "2d8*100", "moneda": "$"},
    "pnj": {"generador": {"atq": "@n", "ins": "@n", "pv": "6+2*@n", "def": "10+@n"}},
}

def FM(*f): return f
ESENCIAS = [
    dict(nombre="Vampiro", eje="esencia", pvBase=8, simbolo="v",
         debilidad="La luz solar te daña (1d6/asalto); el fuego y los símbolos sagrados te repelen. Demasiado tiempo sin POD: desventaja en todo.",
         desc="Alimento: drenar a un mortal recupera 1d4 POD (1d6 si es sobrenatural) y da ventaja 1d4 turnos en tiradas de destreza o velocidad. Mordisco: arma natural (-2 a impactar, 1d6, 25% sangrado 1d4 PV durante 3 turnos).",
         prog=prog_tabla(["pod", "fmag"], [(1,"d4"),(2,"d4"),(3,"d4+1"),(5,"d6"),(7,"d6"),(8,"d6+1"),(10,"d8"),(11,"d8"),(12,"d8+1"),(15,"d10")], {4: "poder", 8: "poder"})),
    dict(nombre="Hombre lobo", eje="esencia", pvBase=10, simbolo="x",
         debilidad="La plata te hiere el doble, y un impacto brutal puede devolverte a forma humana.",
         desc="Transformación a voluntad: +2/ventaja en vista, oído y olfato; garras 1d4+FUE, dos ataques por asalto (el segundo a -2). Tótem (Zorro, Oso o Búho) que otorga POD si sigues sus designios.",
         prog=prog_tabla(["pod", "fmag"], [(1,"d4"),(1,"d4"),(2,"d4+1"),(3,"d4+1"),(4,"d6"),(5,"d6"),(7,"d6+1"),(9,"d6+1"),(10,"d8"),(11,"d8+1")])),
    dict(nombre="Mago", eje="esencia", pvBase=6, simbolo="o",
         debilidad="Adicto a la magia: cada 24 h, Ins (INT − POD actual) CD 11+ o desventaja en todo hasta descansar 8 horas.",
         desc="Canalización: Ins (INT − POD a canalizar) CD 11+; si fallas, un atributo al azar pierde 1d4 por POD. Cada 24 h ganas tantos POD como tu nivel. Kinetomancia: golpe mental 1d4+INT a 15 m (puedes usar Ocultista en lugar de ATQ).",
         prog=prog_tabla(["pod", "fmag"], [(2,"d6"),(3,"d6+1"),(5,"d6+1"),(7,"d8"),(9,"d8+1"),(11,"d8+1"),(13,"d10"),(15,"d10+1"),(18,"d12"),(21,"d12+1")])),
    dict(nombre="Hada", eje="esencia", pvBase=4, simbolo="d",
         debilidad="No puedes mentir y estás atada a tus pactos; te contagias de las emociones humanas; tienes un rasgo feérico difícil de ocultar.",
         desc="Pactos con entidades de la naturaleza que conceden POD a cambio de ofrendas. Glamour: ocultar objetos o rasgos (o a ti misma) con una tirada de Ocultista.",
         prog=prog_tabla(["pod", "fmag"], [(2,"d4+1"),(3,"d6"),(4,"d6+1"),(5,"d6+1"),(6,"d8"),(7,"d8+1"),(8,"d8+1"),(9,"d10"),(10,"d10+1"),(11,"d10+1")])),
]
M = {3: "pv", 5: "pv", 6: "trasfondo", 7: "pv", 9: "pv", 10: "trasfondo"}
MASCARAS = [
    dict(nombre="Torre", eje="mascara", pvNivel=4, simbolo="t", talentosIniciales=["Fuerza de flaqueza"],
         desc="Bomberos, policías, obreros, atletas: quien vive de su cuerpo. Aumento de PV +4.",
         prog=prog_tabla(["atq", "ins", "def"], [(1,0,0),(2,0,1),(2,1,2),(3,1,3),(3,2,4),(4,2,5),(4,3,5),(5,3,5),(6,3,5),(7,4,6)], M)),
    dict(nombre="Alfil", eje="mascara", pvNivel=2, simbolo="n", talentosIniciales=["Lo leí en un libro"],
         desc="Oficinistas, estudiantes, profesores, eruditos: quien vive de su mente. Aumento de PV +2.",
         prog=prog_tabla(["atq", "ins", "def"], [(0,1,-1),(1,2,0),(1,2,1),(2,3,1),(2,3,2),(3,4,2),(3,4,3),(4,5,3),(4,6,4),(5,7,4)], M)),
    dict(nombre="Caballo", eje="mascara", pvNivel=3, simbolo="j", talentosIniciales=["La herramienta adecuada"],
         desc="Médicos, ladrones, técnicos, músicos, artistas: quien vive de su destreza manual. Aumento de PV +3.",
         prog=prog_tabla(["atq", "ins", "def"], [(0,0,1),(1,0,1),(2,1,2),(3,1,2),(4,2,3),(5,2,3),(5,3,4),(5,3,4),(5,3,5),(5,4,5)], M)),
]
for m in MASCARAS:
    for r in m["prog"]:
        r["pvExtra"] = m["pvNivel"] if r["nivel"] in (3, 5, 7, 9) else 0
CLASES = ESENCIAS + MASCARAS

TALENTOS = [
    tal("Fuerza de flaqueza", "Una vez por sesión, ventaja en una tirada que implique fuerza física.", usos={"max": 1, "reinicio": "sesion"}, restriccion="Torre"),
    tal("Lo leí en un libro", "Una vez por sesión, afirma que conoces un dato útil para la escena y explica de dónde lo sacaste.", usos={"max": 1, "reinicio": "sesion"}, restriccion="Alfil"),
    tal("La herramienta adecuada", "Una vez por sesión puedes justificar que llevas la herramienta adecuada para la situación.", usos={"max": 1, "reinicio": "sesion"}, restriccion="Caballo"),
    tal("Tótem: el Zorro", "Astucia antes que fuerza: ganas 1 POD cada vez que, en vez de atacar, te procuras una ventaja en la pelea.", restriccion="Hombre lobo"),
    tal("Tótem: el Oso", "Ganas 1 POD cada vez que entras a pelear con las manos desnudas.", restriccion="Hombre lobo"),
    tal("Tótem: el Búho", "Obtén 1 POD siempre que aproveches el sigilo para asestar un golpe mortífero.", restriccion="Hombre lobo"),
]

ESC = {"o": "Mago", "d": "Hada", "v": "Vampiro", "x": "Hombre lobo"}
def pod(nombre, letras, desc):
    return dict(nombre=nombre, tipo="poder", recurso="pod", coste=1, esencias=", ".join(ESC[c] for c in letras), escala="fmag",
                desc=desc + " El DJ fija el coste en POD y los efectos; el daño o curación se tira con tu F. Mág.")
PODERES = [
    pod("Adivinación", "odvx", "Predicción de hechos futuros; los más avanzados anticipan la trayectoria de las balas."),
    pod("Aeromancia", "ov", "Controlar el aire y la electricidad para obtener ventajas o atacar."),
    pod("Biomancia", "odx", "Magia de la vida: curación y control de seres vivos menores, sobre todo plantas."),
    pod("Celeridad", "dvx", "Mejora agilidad y reflejos; acelera el organismo para expulsar toxinas o sanar."),
    pod("Chamanismo", "x", "Comunión con los espíritus animales: hablarles, darles órdenes u obtener sus rasgos."),
    pod("Conjuración", "ox", "Crear objetos simples con materia ectoplásmica."),
    pod("Ectomancia", "ox", "Contactar con espíritus y traer porciones del más allá."),
    pod("Entropomancia", "vd", "Malocchio: enfocar la buena o mala suerte, maldiciones, alterar probabilidades."),
    pod("Hidromancia", "od", "Controlar el agua en sus estados: barreras y proyectiles helados."),
    pod("Ilusionismo", "od", "Ilusiones visuales, olfativas o táctiles, en un objetivo o en una zona."),
    pod("Invocación", "odvx", "Atraer, atar y controlar seres de otros planos (djinns, elementales, familiares). POD invertido = nivel del ser."),
    pod("Litomancia", "ox", "Alterar y controlar la piedra y ciertos niveles de gravedad."),
    pod("Magia ignota", "odvx", "Hechizos más allá de toda barrera conocida: trastornos físicos y mentales. Tabú."),
    pod("Magia rúnica", "odvx", "Imbuir objetos de metales o maderas especiales con runas de usos limitados."),
    pod("Necromancia", "ov", "Alterar el equilibrio entre vida y muerte: esqueletos, zombis, transferir esencia vital."),
    pod("Piromancia", "o", "Generar y controlar el fuego elemental; alterar fuentes de luz."),
    pod("Potencia", "vdx", "Aumentar la fuerza física para golpes letales y endurecer la piel como armadura natural."),
    pod("Psicomancia", "odvx", "Telequinesis, telepatía, alterar recuerdos, dominar voluntades."),
    pod("Taumaturgia", "odvx", "Rituales de enorme poder que requieren lugar, tiempo y materiales costosos."),
    pod("Translocación", "ox", "Abrir portales a dimensiones cercanas, normalmente las tierras del sueño."),
]

EQUIPO = [
    arma("Shuriken", "1d3", "dis", alcance=10, categoria="Pequeña", precio="5 $", notas="Quien recibe el golpe supera CON 15 o se le cae el arma."),
    arma("Navaja", "1d4", categoria="Pequeña", precio="20 $"), arma("Bate", "1d6", categoria="Mediana", precio="30 $"),
    arma("Katana", "1d8", categoria="Mediana", precio="600 $"),
    arma("Pistola semiautomática", "1d6", "dis", modos={"TT": "1d6"}, alcance=30, cargador=15, dadoMunicion="d8", precio="400 $"),
    arma("Revólver gran calibre", "1d10", "dis", modos={"TT": "1d10"}, alcance=25, cargador=6, dadoMunicion="d6", precio="600 $"),
    arma("Subfusil", "1d6", "dis", modos={"TT": "1d6", "RF": "3d4", "FA": "5d4"}, alcance=40, cargador=30, dadoMunicion="d10", precio="1.500 $"),
    arma("Fusil de asalto", "1d8", "dis", modos={"TT": "1d8", "RF": "3d6", "FA": "5d6"}, alcance=100, cargador=30, dadoMunicion="d10", precio="2.500 $"),
    arma("Escopeta", "2d6", "dis", modos={"TT": "2d6"}, alcance=15, cargador=8, dadoMunicion="d6", precio="800 $"),
    armadura("Ropa blindada", 2, tipo="ligera", precio="800 $"), armadura("Chaleco antibalas", 4, tipo="media", precio="1.500 $"),
    equipo("Botiquín", cura="1d4", dadoUso="d6"), equipo("Linterna", dadoUso="d8"), equipo("Grimorio"), equipo("Tiza consagrada", dadoUso="d6"),
]

BESTIARIO = [pnj(n, None, pv, atq, d, [], notas) for n, pv, atq, d, notas in [
    ("Acompañante de lujo", 8, 0, 10, "Ventaja en interacciones sociales en reuniones y fiestas de la jet-set."),
    ("Agente corporativo / espía", 12, 3, 13, "Crítico 18-20. Subfusil. Ropa blindada."),
    ("Asesino a sueldo", 10, 3, 12, "+1 ATQ y daño con dos pistolas; ignora la desventaja del segundo ataque."),
    ("Fanático / sectario", 6, 0, 9, "Bate o navaja."), ("Ciudadano común", 5, 0, 8, "Navaja o pistola."),
    ("Pandillero / matón / motero", 8, 1, 10, "Bate o navaja."), ("Periodista entrometido", 5, -1, 12, "Pistola. Ropa blindada."),
    ("Guardaespaldas / agente del gobierno", 10, 1, 12, "Revólver de gran calibre. Ropa blindada."),
    ("Mercenario / soldado", 11, 2, 16, "+1 ATQ y daño con fusil de asalto; +1 daño desarmado."),
    ("Ninja", 10, 2, 13, "+1 ATQ y daño con katana. Katana y shurikens."),
    ("Operativo de fuerzas especiales", 15, 3, 16, "+1 daño desarmado. Subfusil y cuchillo."),
    ("Policía / guarda de seguridad", 9, 1, 14, "Pistola semiautomática. Chaleco antibalas."),
    ("Yakuza / mafioso", 11, 1, 12, "+1 ATQ y daño con subfusil."),
    ("Vampiro (neófito)", 12, 1, 13, "Potencia o Celeridad. F. Mág. 1d4, 1-2 POD."),
    ("Vampiro (veterano)", 16, 2, 15, "Potencia y Celeridad. F. Mág. 1d6, 2-3 POD."),
    ("Hombre lobo (cachorro)", 12, 2, 15, "Fuerza bestial. Fuerza Mágica 1d4+1, entre 1 y 3 POD."),
    ("Hombre lobo (guerrero)", 20, 3, 17, "Potencia y Conjuración o Chamanismo. F. Mág. 1d6, 2-3 POD."),
    ("Brujo / mago oscuro", 12, 1, 11, "Dos poderes de mago. F. Mág. 1d6-1d8, 2-5 POD."),
    ("Espectro", 7, 1, 14, "Inmune a ataques físicos; solo le daña la magia y armas encantadas. Psicomancia y Ectomancia. F. Mág. 1d6, 2 POD."),
    ("Nephilim", 12, 2, 14, "Graba runas de poder. Fuerza Mágica 1d4+1, 3 POD."), ("Lilim", 12, 1, 13, "Necromancia o Entropomancia. F. Mág. 1d6, 2 POD."),
    ("Hada (cortesana)", 8, 0, 10, "Ve el futuro y teje espejismos. Fuerza Mágica 1d6+1, 3 POD."), ("Hada (guerrera)", 17, 2, 14, "Potencia y Biomancia. F. Mág. 1d6, 2 POD."),
    ("Sectario de Pazuzu", 6, 1, 10, "Domina el fuego (Fuerza Mágica 1d4+1, 1 POD). Lleva una daga ritual.")]]
