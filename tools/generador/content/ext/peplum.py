"""Vieja Escuela Péplum · contenido expandido."""
from ..common import tal, V, equipo
from ..peplum import P

ASE = "Péplum: El asesino"
PRO = "Péplum: El protector"
ATQ = "Guía de ataques especiales (Péplum)"

CLASES = [
    dict(nombre="Asesino", eje="clase", rama="Heros Habilis", dg="d6", fuente=ASE, armas="Armas y protecciones ligeras; ni casco ni escudo.",
         talentosIniciales=["Discreción profesional", "Letalidad"], talentosLista=["Diestro con X", "Ligero de cascos", "Lucha sucia", "Sutileza"], eleccion=1,
         desc="Profesional del homicidio formado en Persia, en Judea o en la calle; casi siempre trabaja por oro.", prog=P("Habilis")),
    dict(nombre="Protector", eje="clase", rama="Heros Fortis", dg="d8", fuente=PRO, armas="Cualquier arma o protección.",
         talentosIniciales=["Firmeza", "Guardaespaldas"], talentosLista=["Curtido en la batalla", "Tanque andante", "Temible", "Suspicacias"], eleccion=1,
         desc="Escolta de élite, de la Guardia Pretoriana o de cualquier corte del mundo antiguo.", prog=P("Fortis")),
]

TALENTOS = [
    tal("Discreción profesional", "Con protección ligera o ninguna y sin sobrecarga, ventaja en Subterfugio o DES para las artes del oficio: sigilo, disfraz, esconder armas, envenenar una copa…", [V("habilidad:subterfugio", "ventaja", "oficio de asesino"), V("atributo:des", "ventaja", "oficio de asesino")], origen="Asesino", fuente=ASE),
    tal("Letalidad", "En el daño directo de un arma, cada dado que saque su máximo se vuelve a tirar y se suma, hasta tantas veces como tu nivel. No se aplica a venenos ni magia.", origen="Asesino", fuente=ASE),
    tal("Guardaespaldas", "Al escoltar das protección igual a tu INS base +1 y solo sufres −1 a ATQ y DEF. Si te interpones ante un ataque, el atacante no gana ventaja contra ti.", origen="Protector", fuente=PRO),
    tal("Tanque andante", "La FUE mínima y los penalizadores de tus protecciones bajan 2, y puedes usar CON en lugar de FUE como requisito. Con armadura y escudo medios o pesados, +1 DEF.", origen="Protector", fuente=PRO),
]


REGLAS = [
    ("Escoltar", PRO,
     "<p>Al inicio de tu turno, como acción gratuita, declaras que proteges a alguien cercano: gana +1 a la DEF (y a Instintos contra trampas, accidentes o emboscadas) y tú sufres −2 a ATQ y DEF. "
     "Varias escoltas se suman hasta +6, y sus escudos le cubren de proyectiles (hasta +4). Si os separáis demasiado, se pierde.</p>"
     "<p>Gastando 1 PEP te interpones ante un ataque declarado contra tu protegido: lo recibes tú, con ventaja para el atacante, que ya no puede cambiar de acción.</p>"),
    ("Derribos, aturdimientos y desarmes", ATQ,
     "<p><strong>Derribo</strong>: Instintos de FUE contra 11 + mod. FUE + ATQ del atacante. Si fallas caes (1d3 extra según el suelo) y quedas con desventaja en ataques y movimiento; te atacan con ventaja. "
     "Levantarse gasta el movimiento y provoca ataque de oportunidad, salvo que lo hagas con una prueba de DES (si fallas, pierdes la segunda acción; con pifia, el ataque de oportunidad va con ventaja).</p>"
     "<p><strong>Aturdimiento</strong>: Instintos de CON contra 11 + mod. FUE + ATQ del atacante. Aturdido, desventaja en todo salvo CON y te atacan con ventaja; al inicio de cada asalto repites la tirada (con ventaja si renuncias a actuar).</p>"
     "<p><strong>Desarme</strong>: Instintos de DES contra 11 + ATQ + mod. FUE o DES del atacante. Desarmado peleas a mano limpia con −2 DEF frente a enemigos armados.</p>"),
]

BAR = "Péplum: El bardo"
LEG = "Péplum: El legionario"
HEC = "Péplum: El hechicero"
ESP = "Péplum: El espartano"
BRB = "Péplum: Bárbaros"
REG = "Péplum: Reglas adicionales"

CLASES += [
    dict(nombre="Bardo", eje="clase", rama="Heros Felix", dg="d4", fuente=BAR, armas="Solo cascos parciales; armas ligeras cuerpo a cuerpo, hondas y arcos cortos.",
         talentosIniciales=["Inspirar", "Orador"], talentosLista=["Bardo de batalla", "Ligero de cascos", "Música divina", "Suspicacias"], eleccion=1,
         desc="Aedo griego, bardo celta, cronista ilustrado o embaucador de lengua dulce.", prog=P("Felix")),
    dict(nombre="Legionario", eje="clase", rama="Heros Fortis", dg="d8", fuente=LEG, armas="Cualquier arma o protección.",
         talentosIniciales=["Firmeza", "Instrucción legionaria"], talentosLista=["Curtido en la batalla", "Tanque andante", "Temible", "Toma y daca"], eleccion=1,
         desc="Infantería pesada de disciplina férrea que conquista territorios y construye calzadas, puentes y fuertes.", prog=P("Fortis")),
    dict(nombre="Hechicero", eje="clase", rama="Heros Felix", dg="d4", fuente=HEC, armas="Sin protecciones; bastones, dagas y hondas.",
         talentosIniciales=["Escuela mágica", "Esencia interna"], talentosLista=["Artefacto divino", "Compañero de aventuras", "Orador", "Suspicacias"], eleccion=1,
         desc="Su poder nace de sí mismo, no de los dioses: magia verdadera, solo para ambientaciones fantásticas.", prog=P("Felix")),
    dict(nombre="Espartano", eje="clase", rama="Heros Fortis", dg="d8", fuente=ESP, armas="Cualquier arma o protección.",
         talentosIniciales=["Coraje", "Instrucción espartana"], talentosLista=["Adrenalina curativa", "Curtido en la batalla", "Defensa hoplita", "Ira desatada"], eleccion=1,
         desc="Entrenado desde niño para la guerra: vuelve con tu escudo o sobre él.", prog=P("Fortis")),
    dict(nombre="Guerrero salvaje", eje="clase", rama="Heros Fortis", dg="d8", fuente=BRB, armas="Cualquier arma o protección.",
         talentosIniciales=["Coraje innato", "Instrucción de X"], talentosLista=["Pertrechado para la guerra", "Más que piel", "Destructor", "Furia salvaje"], eleccion=1,
         desc="Guerrero bárbaro de métodos primitivos y eficaces, amante del cuerpo a cuerpo.", prog=P("Fortis")),
    dict(nombre="Escaramuzador", eje="clase", rama="Heros Habilis", dg="d6", fuente=BRB, armas="Hasta protecciones ligeras; cualquier arma.",
         talentosIniciales=["Diestro con X", "Ligero de cascos"], talentosLista=["Coraje innato", "Lucha sucia", "Vínculo salvaje con X", "Más que piel"], eleccion=1,
         desc="Bárbaro táctico que busca la ventaja con astucia más que con músculo.", prog=P("Habilis")),
    dict(nombre="Druida", eje="clase", rama="Heros Felix", dg="d4", fuente=BRB, armas="Sin protecciones; bastones, dagas y hondas.",
         talentosIniciales=["Fe", "Trucos naturales"], talentosLista=["Druida de batalla", "Favor de X", "Orador", "Vínculo salvaje con X"], eleccion=1,
         desc="Místico ligado a los dioses y fuerzas de la naturaleza; sabio, mago o guerrero según la tribu.", prog=P("Felix")),
]

TALENTOS += [
    tal("Inspirar", "Cantando (acción gratuita) o tocando un instrumento (ambas manos y tu acción) das a los aliados que te oigan +1 a ATQ, DEF o INS mientras sigas; prueba de CAR o Manipulación contra 11 (+2 con instrumento). Cada PEP extra, hasta tres, suma +1 a un rasgo. Cantando puedes atacar con −2. Si te golpean o te molestan, repites la prueba.", origen="Bardo", fuente=BAR),
    tal("Bardo de batalla", "Puedes usar cualquier arma o protección; +1 permanente a ATQ e INS, +2 PV por nivel y, a nivel 3, +1 DEF.", origen="Bardo", fuente=BAR, efectos=[["system.bonos.atq", 1], ["system.bonos.ins", 1]], pvExtraNivel=2),
    tal("Música divina", "Obtienes un prodigio musical a nivel 1, 3 y 5 (hablar con animales, aterrorizar, música sanadora…). Siempre con instrumento; se resisten contra 11 + CAR + tu nivel.", origen="Bardo", fuente=BAR),
    tal("Instrucción legionaria", "+1 a atacar y dañar con armas de la legión (gladio, pugio, pilum) y +2 o ventaja en tareas legionarias (calzadas, puentes, máquinas). Siempre tienes a mano el útil de campaña que haga falta. En formación cerrada +1 DEF por compañero en cada flanco (máx. +2) y testudo con cobertura +4. Con el estandarte a la vista, +2 a moral y +1 a atacar. Tu otro trasfondo solo da +2, nunca ventaja.", [V("ataque:*", "+1", "armas legionarias"), V("dano:*", "+1", "armas legionarias")], origen="Legionario", fuente=LEG),
    tal("Toma y daca", "Si haces un contragolpe con ventaja gastando PEP y aciertas, recuperas el PEP.", origen="Legionario", fuente=LEG),
    tal("Escuela mágica", "Dominas una esfera de la magia (nigromancia, ilusión, fuego, sanación…) y puedes proponer cualquier prodigio dentro de ella; el DJ fija efecto y coste en PEP. Los trucos menores son gratis. Puedes volver a tomarlo para otra esfera.", origen="Hechicero", fuente=HEC),
    tal("Esencia interna", "Percibes la magia en seres y objetos, y ganas 2 PEP máximos por nivel.", origen="Hechicero", fuente=HEC, pepExtra=2),
    tal("Coraje", "Por 1 PEP, como acción gratuita, activas Firmeza o Temible hasta el final de la escena; por 2 PEP, ambos.", origen="Espartano", fuente=ESP),
    tal("Instrucción espartana", "Tu único trasfondo útil es el de guerrero espartano: +2 o ventaja en labores militares y +1 a atacar y dañar con lanza, espada corta y escudo. Entre espartanos aplicas Defensa coordinada; los escudos medios o pesados te piden 2 menos de FUE, penalizan 1 menos y dan +1 DEF; al acertar con arma y escudo atacas además con el escudo; y empiezas cada combate con 1 PEP temporal.", origen="Espartano", fuente=ESP),
    tal("Adrenalina curativa", "Una vez por combate, gastando tu movimiento o ataque y 1 PEP, ganas tantos d8 de PV temporales como tu nivel (sin superar el máximo), que se pierden al acabar.", origen="Espartano", fuente=ESP),
    tal("Defensa coordinada", "Espalda con espalda con otro que tenga este talento, +1 DEF cuerpo a cuerpo y a distancia.", origen="Espartano", fuente=ESP),
    tal("Defensa hoplita", "Con escudo o arma de asta, por 1 PEP haces una parada extraordinaria ante un golpe cuerpo a cuerpo que no sea por sorpresa. Si el arma o escudo aguanta, recuperas el PEP (una vez por asalto). Un arma media se rompe con 7 de daño; una pesada, con 9.", origen="Espartano", fuente=ESP),
    tal("Ira desatada", "En un golpe brutal, gasta 1 PEP antes del daño para doblarlo. «¡Esto es Esparta!» opcional.", origen="Espartano", fuente=ESP),
    tal("Coraje innato", "+2 a las pruebas contra la desmoralización y −2 a quien intente resistirse a tus intimidaciones.", origen="Bárbaros", fuente=BRB),
    tal("Destructor", "+2 al daño con armas pesadas o a dos manos.", [V("dano:cac", "+2", "arma pesada o a dos manos")], origen="Bárbaros", fuente=BRB),
    tal("Druida de batalla", "Cualquier arma o protección; +1 permanente a ATQ e INS, +2 PV por nivel y +1 DEF a nivel 3.", origen="Druida", fuente=BRB, efectos=[["system.bonos.atq", 1], ["system.bonos.ins", 1]], pvExtraNivel=2),
    tal("Furia salvaje", "Por 1 PEP al inicio del asalto: inmune a efectos psicológicos, al dolor y al frío; −2 DEF, +2 a ATQ, a FUE, a CON y al daño de fuerza, y ganas Ataque encadenado. Si pifias golpeas a un aliado cercano salvo que alguien gaste 1 PEP. Entre 0 y −9 PV sigues en pie superando CON 11 − PV negativos cada asalto. Para salir, SAB 11 o 1 PEP.", origen="Bárbaros", fuente=BRB),
    tal("Más que piel", "Tu piel curtida o tatuada reduce en 2 el daño de cada golpe.", origen="Bárbaros", fuente=BRB, reduccionDano="2"),
    tal("Trucos naturales", "Eliges una especialización natural (la magia de las bestias, de los árboles, del clima…) y puedes improvisar prodigios dentro de ella pagando los PEP que fije el DJ. Puedes volver a tomarlo para otra especialización.", origen="Druida", fuente=BRB),
    tal("Vínculo salvaje con X", "Elige un entorno (bosque, desierto, montaña, tundra…). Allí ventaja en Alerta, Supervivencia, Erudición, Subterfugio e Instintos contra accidentes y trampas; en lugares parecidos, +2. Gastando PEP puedes pedir ayuda a la naturaleza (+2).", origen="Bárbaros", fuente=BRB),
]

def _sus(n, precio, efecto, sec, pel):
    return equipo(n, precio, fuente=BRB, usos=1, notas=f"{efecto} Efecto secundario: {sec} Peligrosidad: {pel}.")

EQUIPO = [
    _sus("Vigor del oso", "5 m.o.", "+2 temporal a FUE y CON durante 8 horas.", "4 horas con −2 a FUE y CON.", "+2"),
    _sus("Ungüento curativo", "2 m.o.", "Tras el descanso diario, el paciente recupera 2 PV extra.", "ninguno.", "nula"),
    _sus("Sangre de los dioses", "10 m.o.", "8 horas inmune al estado dolido; por 1 PEP ignoras el daño de un ataque (decide antes de tirar).", "desventaja en trabajos manuales finos mientras dura.", "+3"),
    _sus("Brebaje valeroso", "2 m.o.", "Ventaja en moral durante 8 horas.", "4 horas con desventaja en moral.", "+1"),
    _sus("Los ojos del lobo", "5 m.o.", "Ves perfectamente de noche y en penumbra.", "al día siguiente, −2 a Alerta visual y a disparar con luz de día.", "+1"),
    _sus("Espíritu del águila", "5 m.o.", "+2 a Alerta y SAB visuales y a disparar durante 8 horas.", "4 horas con −2 a lo mismo.", "+1"),
    _sus("Pinturas de protección", "5 m.o.", "Ritual de una hora y Supervivencia 11 (+2 a chamanes y druidas): +2 DEF durante 8 horas sin más armadura que una liviana.", "ninguno.", "nula"),
]

RASGOS = [dict(nombre=n, tipo="rasgo", desc=d, fuente=BRB) for n, d in [
    ("Bebedor de brebajes (virtud, −1)", "Ventaja para resistir los efectos de encadenar o mezclar drogas."),
    ("Bestia social (0)", "+2 en el trato con animales y con quien tenga este rasgo; −2 con el resto."),
    ("Fuerza bruta (virtud, −1)", "Por 1 PEP ventaja en FUE, pero en Manipulación y destreza manual pifias con 1 o 2."),
    ("Hedor bestial (defecto, +1)", "Desventaja en pruebas sociales con quien no esté acostumbrado a tu olor."),
    ("Secreto del acero (virtud, −1)", "Con tu tipo de arma favorito, las pifias al atacar deben confirmarse con otra tirada."),
    ("Superstición ancestral (defecto, +1)", "Desventaja en moral en lugares malditos, cementerios, túmulos o pirámides."),
    ("Tecnológicamente atrasado (defecto, +1)", "−2 a usar herramientas y técnicas «modernas»: ganzúas, mapas, carros…"),
]]

TABLAS = [
    {"nombre": "Trasfondos bárbaros", "formula": "1d100", "fuente": BRB, "resultados": [
        (1, 4, "Agricultor o recolector", ""), (5, 10, "Pastor", ""), (11, 14, "Marinero", ""), (15, 17, "Herrero", ""), (18, 19, "Cocinero", ""),
        (20, 21, "Albañil", ""), (22, 25, "Leñador", ""), (26, 30, "Pescador", ""), (31, 32, "Mercader (especifica)", ""), (33, 36, "Carpintero", ""),
        (37, 42, "Curtidor o sastre", ""), (43, 48, "Minero", ""), (49, 60, "Cazador", ""), (61, 63, "Guardia", ""), (64, 69, "Domador de animales (especifica)", ""),
        (70, 71, "Zapatero", ""), (72, 73, "Alfarero", ""), (74, 79, "Sacerdote o chamán", ""), (80, 81, "Criminal (especifica)", ""), (82, 85, "Ermitaño", ""),
        (86, 92, "Cazador de cabezas", ""), (93, 94, "Curandero", ""), (95, 96, "Orfebre", ""), (97, 97, "Prostituto", ""), (98, 99, "Artista (especifica)", ""),
        (100, 100, "Caudillo o líder de tribu", "")]},
    {"nombre": "Intoxicación por sustancias", "formula": "1d20", "fuente": BRB, "resultados": [
        (1, 5, "1d6 de daño no letal.", ""), (6, 10, "2d6 de daño no letal.", ""), (11, 15, "2d6 de daño letal.", ""),
        (16, 19, "2d6 de daño letal y una secuela permanente a elección del DJ.", ""), (20, 30, "Muerte súbita.", "")]},
]

REGLAS += [
    ("Sustancias bárbaras", BRB, "<p>Cada dosis de una sustancia con peligrosidad pide Instintos de CON contra 11 (+2 por cada sustancia combinada, aplicando la peligrosidad más alta). Si fallas, tira 1d20 en la tabla de intoxicación sumando la peligrosidad. Enlazar dosis retrasa los efectos secundarios, pero no los evita.</p>"),
    ("Reglas adicionales de combate", REG,
     "<ul><li><strong>Contragolpe defensivo</strong>: +3 DEF hasta tu siguiente asalto; solo puedes contragolpear a quien falle contra ti.</li>"
     "<li><strong>Daño letal obvio</strong>: un golpe en la cabeza es letal desde 5 (7 con casco parcial, 11 con completo); en el cuerpo, desde 7 (8 liviana, 9 ligera, 10 media, 11 pesada).</li>"
     "<li><strong>Brazo útil</strong>: con un brazo libre, una vez por asalto +1 a atacar o +1 DEF contra un ataque, pero hasta tu siguiente turno el rango de crítico contra ti crece en uno (o +2 al daño). En forcejeos y equilibrio, 1 PEP da +2 (+3 con ambos brazos).</li>"
     "<li><strong>Crítico ajustado</strong>: si solo un 20 alcanza la dificultad, confirma el crítico con otro d20 limpio.</li>"
     "<li><strong>Medir el daño</strong>: superando la dificultad por 5 (armas no letales) o por 10 (letales), o con crítico, eliges cuánto daño haces.</li>"
     "<li><strong>Muerte por daño masivo</strong>: un golpe de 8 o más que sea la mitad de tus PV máximos o más exige Instintos de CON contra 11 + el exceso sobre esa mitad (con ventaja si no era letal) o mueres en el acto.</li>"
     "<li><strong>Excepciones a la indefensión leve</strong>: talentos de agilidad, DES 16+ o trasfondos de púgil o acróbata, sin protección media o pesada.</li></ul>"),
    ("Umbral de resistencia de las armas", REG,
     "<p>Cada arma tiene un umbral (UdR): si fallas un ataque con un natural dentro de él, el arma queda <strong>quebrada</strong> (mitad de daño, −3 al ataque, mitad de alcance); si vuelve a pasar, <strong>destruida</strong>. Repararla cuesta un 40 % de su precio. "
     "Cada crítico enemigo resta 1 a la DEF de tu escudo y luego de tu armadura; a 0 se destruyen (reparar: 60 %).</p>"
     "<p>UdR 1-2: daga, cestus, pugio, espada corta, honda, arco corto. 1-3: porra, hacha de mano, maza, arco largo, jabalina. 1-4: bastón, lanzas, picas, espada larga, grandes armas.</p>"),
    ("Personajes multiclase", REG,
     "<p>Elige dos clases y toma un único talento de cada una (fijo u optativo). La primera es la principal: decide la rama y los avances. El DA es la media de ambos (d8 y d6 dan d6+1). A nivel 3 eliges talento solo de la principal. "
     "Los talentos «de batalla» no valen si la principal es Fortis, y los beneficios repetidos no se suman: se aplica el mejor.</p>"),
]
