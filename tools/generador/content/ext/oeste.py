"""Vieja Escuela: Salvaje Oeste · contenido expandido."""
from ..common import tal, V, equipo, pnj, A
from ..oeste import P

SUP = "Salvaje Oeste: suplemento de clases y reglas opcionales"
ORT = "Cuatro nuevas clases para Salvaje Oeste (orthanc)"
SEL = "Sombras en la planicie"

CLASES = [
    dict(nombre="Médico", eje="clase", dg="d4", eleccion=2, fuente=SUP, talentosLista=["Conocimiento médico", "Enfermero", "Cuidados intensivos", "Un impulso más"],
         desc="Licenciado en una universidad del Este que se cansó de la rutina y probó suerte en la frontera.",
         prog=P((0,0),(0,1),(0,2),(1,3),(1,4),(2,5),(2,6),(3,7),(3,8),(4,9))),
    dict(nombre="Prostituta", eje="clase", dg="d4", eleccion=2, fuente=SUP, talentosLista=["Hermana de la noche", "Seducción", "Contactos de los bajos fondos", "Supervivencia nata"],
         desc="Viudas de guerra, huérfanas o extranjeras que sobreviven con ingenio y seducción, y a veces logran rehacer su vida.",
         prog=P((0,0),(0,1),(1,1),(1,2),(2,3),(2,4),(3,5),(3,6),(4,7),(5,8))),
    dict(nombre="Guerrero nativo", eje="clase", dg="d8", eleccion=2, fuente=SUP, talentosLista=["Resistencia espiritual", "Conexión con el tomahawk", "Emboscar", "Jinete de batalla"],
         desc="Uno de los últimos de su pueblo, guiado por su espíritu totémico en una guerra que no puede ganar.",
         prog=P((1,1),(2,2),(3,3),(4,4),(5,5),(6,6),(7,7),(8,8),(9,9),(10,10))),
    dict(nombre="Ranchero", eje="clase", dg="d8", eleccion=2, fuente=ORT, talentosLista=["Dueño del entorno", "Alguien se acerca", "Protector del rancho", "Una vida fatigosa"],
         desc="Ha sacado adelante reses en tierra yerma y defiende su rancho de cuatreros, del ferrocarril y de quien haga falta.",
         prog=P((1,1),(2,1),(3,2),(4,3),(5,4),(6,5),(6,6),(7,7),(7,8),(8,9))),
    dict(nombre="Periodista", eje="clase", dg="d4", eleccion=2, fuente=ORT, talentosLista=["Constante aprendizaje", "¿Me lo explica de nuevo?", "Educación previa", "Déjamelo a mí"],
         desc="Cronista de un diario del Este y novelista a ratos, biógrafo a sueldo de pistoleros y sheriffs.",
         prog=P((0,1),(0,2),(1,3),(1,4),(2,4),(2,5),(3,5),(3,6),(4,7),(5,8))),
    dict(nombre="Barbero", eje="clase", dg="d6", eleccion=2, fuente=ORT, talentosLista=["Y procura no moverte", "Abriendo en canal", "Aparta de ahí", "Te debo la vida"],
         desc="Afeita, sangra, saca muelas y extrae balas; curioso por la medicina de los nativos.",
         prog=P((0,1),(1,1),(1,2),(1,3),(2,3),(3,4),(4,4),(5,5),(5,6),(6,7))),
    dict(nombre="Minero", eje="clase", dg="d8", eleccion=2, fuente=ORT, talentosLista=["Éste es un buen lugar", "Persona de mundo", "Peligros del terreno", "Volando esa veta"],
         desc="Buscador nómada de oro, plata o carbón, cada vez más arrinconado por las grandes compañías.",
         prog=P((0,2),(0,3),(1,4),(2,5),(3,6),(4,7),(5,8),(5,9),(6,10),(6,11))),
    dict(nombre="Místico", eje="clase", dg="d6", eleccion=2, fuente=SEL, talentosLista=["Ojos de fuego", "El revólver del ahorcado", "Tejiendo la realidad", "El que susurra a los muertos"],
         desc="Vudú, chamanismo o viejos tomos: cabalga entre el mundo de los vivos y el otro. Si queréis hechiceros, dadle además la progresión de POD del Hechicero de Vieja Escuela.",
         prog=P((1,1),(2,1),(2,2),(3,3),(3,4),(3,5),(4,6),(4,7),(4,8),(5,9))),
]

TALENTOS = [
    tal("Conocimiento médico", "Ventaja al identificar enfermedades, heridas y venenos.", [V("habilidad:erudicion", "ventaja", "diagnóstico")], origen="Médico", fuente=SUP),
    tal("Enfermero", "Puedes poner vendas tres veces al día en lugar de una.", origen="Médico", fuente=SUP),
    tal("Cuidados intensivos", "Si velas al grupo toda la noche, tras 8 horas tira 2d10, quédate el mayor y cada paciente recupera ese valor más su nivel.", origen="Médico", fuente=SUP),
    tal("Un impulso más", "Una vez al día, con INT 11, pones en pie a un compañero inconsciente en plena refriega con 1d6 PV.", origen="Médico", fuente=SUP, usos={"max": 1, "reinicio": "dia"}),
    tal("Hermana de la noche", "Ventaja en Subterfugio para moverte en silencio u ocultarte; +1d6 al daño contra un blanco desprevenido.", [V("habilidad:subterfugio", "ventaja", "sigilo"), V("dano:*", "+1d6", "desprevenido")], origen="Prostituta", fuente=SUP),
    tal("Seducción", "Ventaja en Comunicación cuando convences a base de encanto y atracción.", [V("habilidad:comunicacion", "ventaja", "seducción")], origen="Prostituta", fuente=SUP),
    tal("Contactos de los bajos fondos", "Ventaja para moverte por ambientes turbios; con 14 o más consigues además un contacto en ellos.", origen="Prostituta", fuente=SUP),
    tal("Supervivencia nata", "+1 a atacar y dañar con armas improvisadas.", [V("ataque:*", "+1", "arma improvisada"), V("dano:*", "+1", "arma improvisada")], origen="Prostituta", fuente=SUP),
    tal("Resistencia espiritual", "Una vez por sesión, un impacto que no sea masivo (dinamita y similares no cuentan) te hace solo 1 PV.", origen="Guerrero nativo", fuente=SUP, usos={"max": 1, "reinicio": "sesion"}),
    tal("Conexión con el tomahawk", "+1 a atacar y dañar con tomahawk.", [V("ataque:*", "+1", "tomahawk"), V("dano:*", "+1", "tomahawk")], origen="Guerrero nativo", fuente=SUP),
    tal("Emboscar", "Ventaja en Subterfugio para el sigilo; +1d6 al daño contra un blanco desprevenido.", [V("habilidad:subterfugio", "ventaja", "sigilo"), V("dano:*", "+1d6", "desprevenido")], origen="Guerrero nativo", fuente=SUP),
    tal("Jinete de batalla", "Ventaja en todo lo que tenga que ver con el caballo: cabalgar, atacar montado, saltar a la silla…", [V("prueba:*", "ventaja", "a caballo")], origen="Guerrero nativo", fuente=SUP),
    tal("Dueño del entorno", "Ventaja en Supervivencia en tierras áridas.", [V("habilidad:supervivencia", "ventaja", "terreno árido")], origen="Ranchero", fuente=ORT),
    tal("Alguien se acerca", "Ventaja en Alerta para ver.", [V("habilidad:alerta", "ventaja", "vista")], origen="Ranchero", fuente=ORT),
    tal("Protector del rancho", "+1 al atacar con rifles.", [V("ataque:dis", "+1", "rifle")], origen="Ranchero", fuente=ORT),
    tal("Una vida fatigosa", "+1 PV al crear el personaje.", origen="Ranchero", fuente=ORT, pvExtraInicial="1"),
    tal("Constante aprendizaje", "+1 PX al terminar cada aventura.", origen="Periodista", fuente=ORT),
    tal("¿Me lo explica de nuevo?", "Ventaja en Comunicación.", [V("habilidad:comunicacion", "ventaja")], origen="Periodista", fuente=ORT),
    tal("Educación previa", "Ventaja en Erudición.", [V("habilidad:erudicion", "ventaja")], origen="Periodista", fuente=ORT),
    tal("Déjamelo a mí", "Ventaja en las pruebas de CAR.", [V("atributo:car", "ventaja")], origen="Periodista", fuente=ORT),
    tal("Y procura no moverte", "Tus vendas curan 1d6 en lugar de 1d4.", origen="Barbero", fuente=ORT),
    tal("Abriendo en canal", "+1 al atacar con cuchillos.", [V("ataque:cac", "+1", "cuchillo")], origen="Barbero", fuente=ORT),
    tal("Aparta de ahí", "Ventaja en Manipulación.", [V("habilidad:manipulacion", "ventaja")], origen="Barbero", fuente=ORT),
    tal("Te debo la vida", "Salvaste a alguien influyente (bandido, sheriff, jefe nativo…) y te debe un favor.", origen="Barbero", fuente=ORT),
    tal("Éste es un buen lugar", "Ventaja en Erudición sobre minerales y terreno.", [V("habilidad:erudicion", "ventaja", "minerales y terreno")], origen="Minero", fuente=ORT),
    tal("Persona de mundo", "Empiezas con dos objetos más de equipo.", origen="Minero", fuente=ORT),
    tal("Peligros del terreno", "+1 a Instintos de FUE y CON.", [V("instintos:fue", "+1"), V("instintos:con", "+1")], origen="Minero", fuente=ORT),
    tal("Volando esa veta", "+1 al atacar con dinamita.", [V("ataque:dis", "+1", "dinamita")], origen="Minero", fuente=ORT),
    tal("Ojos de fuego", "Dos veces al día, durante una hora, ves en la oscuridad con los ojos al rojo; quien intimides con ellos supera SAB 12 o queda atemorizado.", origen="Místico", fuente=SEL, usos={"max": 2, "reinicio": "dia"}),
    tal("El revólver del ahorcado", "Revólver maldito (1d8) que en tus manos nunca se vacía ni se traba, y que en otras no dispara. Tras herir a alguien, los disparos siguientes contra él van con ventaja.", origen="Místico", fuente=SEL),
    tal("Tejiendo la realidad", "Dos veces al día, tras la tirada de cualquiera, conviertes un éxito en crítico o en fallo, o un fallo en pifia o en éxito.", origen="Místico", fuente=SEL, usos={"max": 2, "reinicio": "dia"}),
    tal("El que susurra a los muertos", "En la primera hora tras la medianoche puedes meditar para hablar con los espíritus del lugar; su actitud la decide el DJ.", origen="Místico", fuente=SEL),
]

EQUIPO = [
    equipo("Crucifijo del padre Anselmo", "", fuente=SEL, notas="Los zombis ignoran a quien lo lleva al cuello… hasta que les ataca."),
    equipo("Muñeco de rayas", "", fuente=SEL, notas="Escribe un nombre entre sus rayas y brota un pensamiento al azar de esa persona. Si abusas, calla durante horas, días o meses."),
    equipo("Reloj de la Parca", "", fuente=SEL, notas="Parado hasta que faltan 12 horas para la muerte de su dueño; al completar la vuelta, la muerte llega y el reloj desaparece."),
    equipo("Yembé del dulce sueño", "", fuente=SEL, notas="Su sonido duerme a todos a 20 m mientras siga tocando; solo despiertan si se les hiere. Hay que taparse los oídos antes de la primera nota."),
    equipo("Cabellera de Chester McGrade", "", fuente=SEL, notas="Quien la lleve puesta no pierde ninguna mano de cartas. Ganar siempre suele acabar con un balazo."),
]

def _b(n, niv, ini, ataques, de, pv, notas=""):
    return pnj(n, nivel=niv, iniciativa=ini, atq=niv, def_=de, pv=pv, ataques=ataques, notas=f"<p>{notas}</p>" if notas else "", fuente=SEL)

BESTIARIO = [
    _b("Buitre asesino", 1, 10, [A("Picotazo", "1d4", 1)], 11, 4, "Carroñero: ataca con ventaja a quien haya perdido la mitad de sus PV."),
    _b("Demonio mayor", 6, 12, [A("Garras", "1d12", 6)], 14, 45, "Inmune al fuego."),
    _b("Demonio menor", 2, 13, [A("Garras", "1d8", 2)], 12, 12, "Inmune al fuego."),
    _b("Engendro tentacular", 4, 13, [A("Tentáculos", "1d6", 4)], 13, 30, "Si acierta puede apresar en lugar de dañar."),
    _b("Escorpión gigante", 3, 12, [A("Pinzas", "1d6+1", 3), A("Aguijón", "1d4", 3, "1/combate; +2d8 si falla Instintos CON 14")], 10, 15),
    _b("Fantasma de la planicie", 5, 9, [A("Sustraer vida", "1d3", 5, "por asalto mientras agarra")], 15, 25, "Solo se le puede herir mientras tiene agarrada a una víctima; si recibe un golpe, la suelta."),
    _b("Gusano de arena", 4, 10, [A("Mordisco", "1d8", 4)], 14, 16, "Con un crítico engulle a su presa, que solo sale si alguien le abre las tripas."),
    _b("Hombre lobo", 3, 12, [A("Mordisco", "1d8", 3), A("Garras", "1d6", 3)], 13, 18),
    _b("Murciélago gigante", 1, 11, [A("Mordisco", "1d4+1", 1)], 12, 6),
    _b("Sectario caníbal", 1, 10, [A("Porra", "1d6", 1)], 10, 4, "Golpea para dejar inconsciente y llevarse la comida a casa."),
    _b("Vampiro del desierto", 7, 14, [A("Revólver", "1d8", 3), A("Mordisco", "1d10", 7, "−1d3 CON, una vez por víctima")], 16, 35, "La luz del sol lo mata: solo actúa de noche."),
    _b("Zombi de la frontera", 2, 8, [A("Garras", "1d6", 2)], 11, 6, "Inmune a efectos mentales."),
]

PODERES, TABLAS, RASGOS = [], [], []

REGLAS = [
    ("Regla del dolor", SUP, "<p>Al recibir daño que te deje por debajo de la mitad de tus PV, tira 1d20 + INS + CON contra 12 o pierdes el turno; por debajo de un cuarto, contra 16.</p>"),
    ("Alcance de las armas", SUP, "<p>Óptimo (+0) / largo (−3) / fuera de alcance. Derringer y recortada 10 / 25 / 40 m; revólver 40 / 70 / 100 m; escopeta de postas 60 / 90 / 120 m; escopeta con bala 100 / 150 / 200 m; rifle 150 / 200 / 280 m; con mira telescópica 200 / 250 / 300 m.</p>"),
    ("Lo sobrenatural en la frontera", SEL, "<p>Los objetos mágicos los usa cualquiera, sin sintonizar, pero deben ser rarezas. La magia se limita a talentos y objetos; si se quieren conjuros, basta dar al Místico la progresión de POD del Hechicero.</p>"
        "<p>Semillas de aventura: un corcel infernal que enloquece a los caballos en el solsticio; una curandera de los pantanos que exige pruebas; una secta enmascarada en una mina de plata agotada; el espíritu de un sioux disecado que quiere volver a casa.</p>"),
]
