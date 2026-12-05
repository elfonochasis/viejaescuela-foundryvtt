"""Vieja Escuela (revisada) · contenido expandido.
Resúmenes propios de suplementos de la comunidad: cada entrada indica su fuente en «fuente»."""
from ..common import tal, V, prog_tabla, arma, armadura, equipo, pnj, A

ADV = "Advanced Vieja Escuela 2ª ed."
CAT = "Catálogo de razas"
P = ["atq", "pod", "ins"]
M = {6: "talento", 11: "trasfondo"}

def _p(filas):
    return prog_tabla(P, filas, M)

CLASES = [
    dict(nombre="Clérigo", eje="clase", dg="d6", fuente=ADV, armas="Solo armas contundentes; cualquier armadura.",
         talentosIniciales=["Canalizar milagros", "Leer runas"],
         desc="Guerreros de fe enviados por su iglesia a predicar con la palabra y, si hace falta, con la maza. A nivel 6 obtienen Espíritu inquebrantable.",
         prog=_p([(0,1,0),(0,2,1),(0,4,2),(1,5,3),(1,7,4),(2,8,5),(2,10,6),(3,12,7),(3,14,8),(4,15,9),(4,17,10),(5,19,10),(5,20,10),(6,22,10)])),
    dict(nombre="Druida", eje="clase", dg="d6", fuente=ADV, armas="Cualquier arma; solo armaduras ligeras.",
         talentosIniciales=["Transformación", "Guardabosques"],
         desc="Han fundido cuerpo y espíritu con el bosque y toman forma animal. A nivel 6 obtienen Dominio animal.",
         prog=_p([(0,0,1),(0,0,2),(1,0,3),(1,1,4),(2,1,5),(2,2,6),(3,3,7),(4,4,8),(5,5,9),(6,6,10),(6,7,10),(7,8,11),(7,9,11),(7,10,11)])),
    dict(nombre="Bardo", eje="clase", dg="d6", fuente=ADV, armas="Armas y armaduras ligeras; sin escudo.",
         talentosIniciales=["Leer lenguas", "Zalamero"],
         desc="Trotamundos que persiguen la canción de su vida. A nivel 6 obtienen Sensibilidad mágica (poder limitado).",
         prog=_p([(0,0,0),(0,0,1),(0,0,1),(1,0,2),(1,1,2),(1,1,3),(2,2,4),(2,2,5),(3,3,6),(3,4,7),(4,5,8),(4,5,9),(5,6,10),(6,6,10)])),
    dict(nombre="Paladín", eje="clase", dg="d8", fuente=ADV, armas="Cualquier arma y armadura.",
         talentosIniciales=["Imposición de manos", "Detectar el mal"],
         desc="Campeones de la ley y la justicia, consagrados a ser escudo de los débiles. A nivel 6 obtienen Aura divina.",
         prog=_p([(1,1,0),(1,2,1),(2,3,2),(2,4,2),(3,5,2),(4,6,3),(5,7,3),(6,8,4),(7,9,5),(7,10,6),(8,10,7),(9,10,8),(9,10,9),(9,10,10)])),
    dict(nombre="Bárbaro", eje="clase", dg="d8", fuente=ADV, armas="Cualquier arma y escudo; armaduras ligeras o intermedias.",
         talentosIniciales=["Furia", "Defensa sin armadura"],
         desc="Hijos de pueblos donde manda el más fuerte, guiados por el instinto y la ira. A nivel 6 obtienen Ataque adicional.",
         prog=_p([(1,0,0),(2,0,0),(3,0,0),(4,0,0),(5,0,1),(6,0,1),(7,0,2),(8,0,2),(8,0,3),(8,0,3),(9,0,4),(9,0,4),(10,0,5),(10,0,5)])),
    dict(nombre="Monje", eje="clase", dg="d6", fuente=ADV, armas="Armas ligeras (dagas, espadas cortas, bastones, lanzas); sin armadura.",
         talentosIniciales=["Defensa sin armadura", "Artes marciales"],
         desc="Ascetas que han templado cuerpo y mente para pelear con las manos desnudas. A nivel 6 obtienen Desviar proyectiles.",
         prog=_p([(0,0,1),(1,0,1),(2,0,2),(2,1,3),(3,1,4),(4,1,5),(4,2,6),(5,2,7),(5,3,8),(6,3,9),(6,4,10),(7,4,10),(7,5,11),(8,6,11)])),
    dict(nombre="Nigromante", eje="clase", dg="d4", fuente=ADV, armas="Solo armas ligeras (dagas, espadas cortas, bastones); cualquier armadura.",
         talentosIniciales=["Resucitar muertos", "Intimidación"],
         desc="Hechiceros obsesionados con lo que hay tras la muerte, que se rodean de cadáveres obedientes. A nivel 6 obtienen Sensibilidad mágica.",
         prog=_p([(0,1,0),(0,2,1),(0,3,2),(1,4,3),(1,5,4),(2,6,5),(2,7,6),(3,8,7),(3,9,8),(3,10,9),(4,11,10),(4,12,10),(4,13,10),(5,14,10)])),
    dict(nombre="Ladrón", eje="clase", dg="d6", fuente=ADV, armas="Solo armas y armaduras ligeras.",
         talentosIniciales=["Dedos ágiles", "Escurridizo"],
         desc="Gente de las sombras que roba o mata por encargo, con su propio código. A nivel 6 obtienen Lucha con X.",
         prog=_p([(0,0,0),(1,0,1),(1,0,2),(1,0,3),(2,0,4),(2,0,5),(3,0,6),(4,0,7),(5,0,8),(5,0,9),(6,0,10),(7,0,11),(7,0,11),(8,0,11)])),
    # --- Razas de Advanced ---
    dict(nombre="Gnomo", eje="raza", mov=9, fuente=ADV, talentosIniciales=["Infravisión", "Don de lenguas"], desc="Narigudos, longevos y gruñones, con debilidad por la magia arcana. MOV 9."),
    dict(nombre="Ninfa", eje="raza", mov=12, fuente=ADV, talentosIniciales=["Zalamero", "Vista aguda"], desc="Guardianas del bosque de piel verdosa y rasgos animales; seducen para proteger su hogar. MOV 12."),
    dict(nombre="Semiorco", eje="raza", mov=12, fuente=ADV, talentosIniciales=["Ímpetu emprendedor", "Agresivo"], desc="Corpulentos y de colmillos marcados, mirados con recelo pero asentados en todas partes. MOV 12."),
    dict(nombre="Semielfo", eje="raza", mov=12, fuente=ADV, talentosIniciales=["Ímpetu emprendedor", "Vista aguda"], desc="Bellos y más robustos que los elfos, aceptados en casi todos sitios salvo entre sus parientes élficos. MOV 12."),
    dict(nombre="Dragarum", eje="raza", mov=12, fuente=ADV, talentosIniciales=["Regeneración", "Intimidación"], desc="Descendientes de dragones nacidos de un pacto nigromántico; orgullosos y rechazados. MOV 12."),
    dict(nombre="Trol", eje="raza", mov=12, fuente=ADV, talentosIniciales=["Regeneración", "Odio a la luz solar"], desc="Orejudos y dentudos, de piel verde o azul, organizados en tribus y dados a la brujería. MOV 12."),
    dict(nombre="Nebulis", eje="raza", mov=12, fuente=ADV, talentosIniciales=["Afín a la piedra", "Adaptable"], desc="Náufragos de otro mundo de piel grisácea y barba de tentáculos; gente afable y devota. MOV 12."),
    dict(nombre="Demónico", eje="raza", mov=12, fuente=ADV, talentosIniciales=["Infravisión", "Resistencia infernal"], desc="Llevan en la sangre un antiguo pacto infernal y cargan con el desprecio ajeno. MOV 12."),
    # --- Catálogo de razas ---
    dict(nombre="Cabrónido", eje="raza", mov=12, fuente=CAT, talentosIniciales=["Naturaleza caprina", "Embestida"], desc="Humanoides con cabeza de cabra y pezuñas; imprevisibles y dados a las cabriolas. MOV 12."),
    dict(nombre="Gakeshy", eje="raza", mov=12, fuente=CAT, talentosIniciales=["Curandero innato", "Gran memoria"], desc="Grandes, longevos y con cabeza de elefante; sabios, magos y sanadores. MOV 12."),
    dict(nombre="Hapypo", eje="raza", mov=12, fuente=CAT, talentosIniciales=["Paz acuática", "Cuerpo voluminoso"], desc="Hipopótamos humanoides de dos metros, tranquilos hasta que estallan. MOV 12."),
    dict(nombre="Komodoro", eje="raza", mov=12, fuente=CAT, talentosIniciales=["Orientación en la oscuridad", "Saliva virulenta"], desc="Lagartos escamosos, nadadores y trepadores, fanfarrones y amantes del sol. MOV 12."),
    dict(nombre="Kongo", eje="raza", mov=12, fuente=CAT, talentosIniciales=["Destreza simiesca", "Furia simiesca"], desc="Grandes simios territoriales que defienden a su grupo con ferocidad. MOV 12."),
    dict(nombre="Man'pache", eje="raza", mov=12, fuente=CAT, talentosIniciales=["Astucia animal", "Infravisión"], desc="Pequeños mapaches antropomorfos, independientes y expertos en librarse de trampas. MOV 12."),
    dict(nombre="Minotauro", eje="raza", mov=12, fuente=CAT, talentosIniciales=["Tozudez", "Embestida"], desc="Fieros y honorables, desconfían de casi todos salvo de los enanos. MOV 12."),
    dict(nombre="Neko", eje="raza", mov=12, fuente=CAT, talentosIniciales=["Más vidas que un gato", "Movimiento felino"], desc="Gentes felinas, nocturnas y urbanas, cariñosas o ariscas según el momento. MOV 12."),
    dict(nombre="Pátido", eje="raza", mov=9, fuente=CAT, talentosIniciales=["Acuático", "Valiente"], desc="Fruto de un hechizo fallido sobre medianos: pequeños, parlanchines e irascibles. MOV 9."),
    dict(nombre="Pueblo de la Fosa", eje="raza", mov=12, fuente=CAT, talentosIniciales=["Maridaje sepulcral", "No es serio este cementerio"], desc="No-muertos cosidos con restos de humanoide y animal. MOV entre 8 y 15 según la mezcla."),
    dict(nombre="Rátido", eje="raza", mov=12, fuente=CAT, talentosIniciales=["Escurridizo", "Resistencia portentosa"], desc="Hombres rata de vida corta, valientes y con una sociedad más refinada de lo que aparenta. MOV 12."),
    dict(nombre="Salamandrino", eje="raza", mov=9, fuente=CAT, talentosIniciales=["Piel resbaladiza", "Regeneración anfibia"], desc="Anfibios de piel húmeda capaces de recuperar miembros perdidos. MOV 9."),
    dict(nombre="Shempa", eje="raza", mov=12, fuente=CAT, talentosIniciales=["Destreza simiesca", "Astucia animal"], desc="Simios parecidos a chimpancés, nerviosos y desconfiados por pura supervivencia. MOV 12."),
    dict(nombre="Teckélido", eje="raza", mov=12, fuente=CAT, talentosIniciales=["Contorsionista", "Mirada embaucadora"], desc="Caniformes alargados de gran carisma, solicitados como diplomáticos. MOV 12 (24 a cuatro patas)."),
    dict(nombre="Tengu", eje="raza", mov=12, fuente=CAT, talentosIniciales=["Telepatía", "Volar"], desc="Hombres cuervo con brazos y alas plegadas, discretos entre humanos. MOV 12."),
    dict(nombre="Trikuano", eje="raza", mov=9, fuente=CAT, talentosIniciales=["Olfato agudo", "Bola de púas"], desc="Erizos bípedos tímidos y curiosos que se hacen bola ante el peligro. MOV 9."),
]

TALENTOS = [
    # --- Advanced: clases ---
    tal("Canalizar milagros", "En cada nivel pactas con el DJ dos milagros nuevos, igual que un hechicero da forma a un conjuro. Cada milagro se invoca una vez al día; puedes repetir uno para tenerlo dos veces.", origen="Clérigo", fuente=ADV),
    tal("Leer runas", "Invocas milagros escritos en pergaminos si tienes el nivel que piden.", origen="Clérigo", fuente=ADV),
    tal("Espíritu inquebrantable", "Tu fe te escuda del horror: ventaja en las tiradas de SAB para no perder salud mental.", [V("instintos:sab", "ventaja", "salud mental")], origen="Clérigo (nivel 6)", fuente=ADV),
    tal("Transformación", "Por 1 POD adoptas una forma animal pactada con el DJ durante 1d6 asaltos; cada POD extra alarga 1d6 asaltos.", origen="Druida", fuente=ADV, coste={"recurso": "pod", "cantidad": 1}),
    tal("Guardabosques", "En Supervivencia tiras siempre 2d20 y te quedas el mayor.", [V("habilidad:supervivencia", "ventaja")], origen="Druida", fuente=ADV),
    tal("Dominio animal", "Hablas con los animales y los entiendes; además ganas una segunda forma animal.", origen="Druida (nivel 6)", fuente=ADV),
    tal("Leer lenguas", "De tanto escuchar en tus viajes, descifras escritos en idiomas que nunca estudiaste.", origen="Bardo", fuente=ADV),
    tal("Zalamero", "Tras una tirada de CAR con éxito, tu interlocutor te toma por amigo salvo que supere Instintos.", origen="Bardo / Ninfa", fuente=ADV),
    tal("Imposición de manos", "Cada día repartes 3d6 PV de curación con las manos, en los grupos de dados que quieras.", origen="Paladín", fuente=ADV, usos={"max": 1, "reinicio": "dia"}),
    tal("Detectar el mal", "Tres veces al día percibes el mal a 10 m; el DJ decide qué cuenta como tal.", origen="Paladín", fuente=ADV, usos={"max": 3, "reinicio": "dia"}),
    tal("Aura divina", "Lo que el DJ considere malvado te ataca con desventaja, y tú tienes ventaja en Instintos contra sus ataques y conjuros.", [V("instintos:*", "ventaja", "contra criaturas malvadas")], origen="Paladín (nivel 6)", fuente=ADV),
    tal("Furia", "Sin armadura, entras en furia un minuto: ventaja en todo lo que dependa de la fuerza, ataques cuerpo a cuerpo incluidos. Al terminar caes inconsciente salvo que pases un turno sin atacar.", [V("ataque:cac", "ventaja", "en furia"), V("atributo:fue", "ventaja", "en furia")], origen="Bárbaro", fuente=ADV),
    tal("Defensa sin armadura", "Sin armadura sumas tu modificador de CON a la Defensa (el escudo sigue valiendo).", origen="Bárbaro / Monje", fuente=ADV),
    tal("Ataque adicional", "Atacas dos veces en tu turno.", origen="Bárbaro (nivel 6)", fuente=ADV),
    tal("Artes marciales", "Desarmado sumas DES al ataque y a la Defensa, y puedes usar DES en lugar de FUE para el daño.", origen="Monje", fuente=ADV, sutileza=True),
    tal("Desviar proyectiles", "Reduces el daño de un impacto a distancia en 1d2 + DES + nivel − 5.", origen="Monje (nivel 6)", fuente=ADV),
    tal("Resucitar muertos", "Cada día levantas tantos esqueletos (PV 4, arma 1d6, DEF 11) o zombis (PV 6, garras 2d4, DEF 9) como la mitad de tu nivel, redondeando hacia arriba. Son inmunes a efectos mentales y, si caen, no hay más hasta el día siguiente.", origen="Nigromante", fuente=ADV),
    tal("Intimidación", "Tras una tirada de CAR con éxito, tu víctima se acobarda salvo que supere Instintos.", origen="Nigromante / Dragarum", fuente=ADV),
    tal("Sensibilidad mágica", "Tienes reserva de POD y la gastas para lanzar conjuros; también usas pergaminos de tu nivel, varitas y cetros.", origen="Bardo / Nigromante (nivel 6)", fuente=ADV),
    tal("Dedos ágiles", "Ventaja en Manipulación para cerraduras, hurtos y trabajos de precisión.", [V("habilidad:manipulacion", "ventaja", "precisión")], origen="Ladrón", fuente=ADV),
    tal("Escurridizo", "Ventaja en Subterfugio para moverte sin ruido.", [V("habilidad:subterfugio", "ventaja", "moverse en silencio")], origen="Ladrón / Rátido", fuente=ADV),
    tal("Lucha con X", "Elige un tipo de arma que permita tu clase: con ella +1 a atacar y dañar.", [V("ataque:*", "+1", "arma elegida"), V("dano:*", "+1", "arma elegida")], origen="Ladrón (nivel 6)", fuente=ADV),
    # --- Advanced: razas y glosario ---
    tal("Don de lenguas", "Hablas común, gnomo y la lengua de los bichos de madriguera, más dos idiomas por cada punto positivo de modificador de INT.", origen="Gnomo", fuente=ADV),
    tal("Agresivo", "Cuando ya has herido a un rival, le atacas con +1.", [V("ataque:*", "+1", "rival ya herido")], origen="Semiorco", fuente=ADV),
    tal("Regeneración", "Cada día de reposo recuperas 5 PV por nivel.", origen="Dragarum / Trol", fuente=ADV),
    tal("Odio a la luz solar", "A plena luz del día −1 a todas tus tiradas; en la oscuridad, +1.", [V("prueba:*", "-1", "a pleno sol"), V("prueba:*", "+1", "en la oscuridad")], origen="Trol", fuente=ADV),
    tal("Resistencia infernal", "+2 a Instintos contra fuego, lava y quemaduras.", [V("instintos:*", "+2", "fuego o calor")], origen="Demónico", fuente=ADV),
    tal("Aliento interminable", "Aguantas la respiración indefinidamente mientras no estés incapacitado.", fuente=ADV),
    tal("Ambidiestro", "Peleas con un arma en cada mano y atacas dos veces por asalto.", fuente=ADV, anulaDosArmas=True),
    tal("Expulsar muertos", "Ahuyentas muertos vivientes de tu nivel o menos, hasta tu nivel + 1 de ellos.", fuente=ADV),
    tal("Mula de carga", "Cargas el doble de lo normal y mueves pesos grandes sin esfuerzo aparente.", fuente=ADV, carga="*2"),
    tal("Oído agudo", "Ventaja en Alerta para oír.", [V("habilidad:alerta", "ventaja", "oído")], fuente=ADV),
    tal("Portador de la luz", "Emites una luz que alumbra hasta 30 m.", fuente=ADV),
    tal("Sueño ligero", "Con 4 horas de sueño descansas como otros con 8.", fuente=ADV),
    # --- Catálogo de razas ---
    tal("Naturaleza caprina", "Ventaja al correr y saltar; en tiempos de hambre comes casi cualquier cosa.", [V("atributo:des", "ventaja", "correr o saltar"), V("atributo:fue", "ventaja", "saltar")], origen="Cabrónido", fuente=CAT),
    tal("Embestida", "Puedes atacar con los cuernos en vez de con un arma: 1d6, o 1d6+2 si cargas.", origen="Cabrónido / Minotauro", fuente=CAT),
    tal("Curandero innato", "+2 a los PV que recuperan tus vendas, y ventaja en Erudición para identificar venenos y enfermedades.", [V("habilidad:erudicion", "ventaja", "venenos y enfermedades")], origen="Gakeshy", fuente=CAT),
    tal("Gran memoria", "Ventaja en Erudición.", [V("habilidad:erudicion", "ventaja")], origen="Gakeshy", fuente=CAT),
    tal("Paz acuática", "Una vez al día, si pasas un turno (10 min) sumergido, recuperas 1d3 PV.", origen="Hapypo", fuente=CAT, usos={"max": 1, "reinicio": "dia"}),
    tal("Cuerpo voluminoso", "+1 PV en cada nivel.", origen="Hapypo", fuente=CAT, pvExtraNivel=1),
    tal("Orientación en la oscuridad", "Tu olfato te guía a oscuras sin penalización, aunque no distingues detalles.", origen="Komodoro", fuente=CAT),
    tal("Saliva virulenta", "Quien toque tu saliva (escupitajo o mordisco de 1d4) supera Instintos de CON 12 o queda paralizado un asalto. El escupitajo cuenta como ataque a distancia.", origen="Komodoro", fuente=CAT),
    tal("Destreza simiesca", "Ventaja en FUE y DES para trepar o moverte colgado.", [V("atributo:fue", "ventaja", "trepar"), V("atributo:des", "ventaja", "trepar")], origen="Kongo / Shempa", fuente=CAT),
    tal("Furia simiesca", "Si te amenazan a ti o a los tuyos, mientras haya enemigos a la vista +1 a atacar y dañar y −2 DEF.", [V("ataque:*", "+1", "en furia"), V("dano:*", "+1", "en furia")], origen="Kongo", fuente=CAT),
    tal("Astucia animal", "Ventaja en Instintos de DES para esquivar trampas.", [V("instintos:des", "ventaja", "trampas")], origen="Man'pache / Shempa", fuente=CAT),
    tal("Tozudez", "Ventaja en FUE para esfuerzos largos: cavar, sostener, derribar puertas, apartar escombros.", [V("atributo:fue", "ventaja", "esfuerzo sostenido")], origen="Minotauro", fuente=CAT),
    tal("Más vidas que un gato", "Ventaja en el Instintos para estabilizarte cuando caes por debajo de 0 PV.", [V("instintos:con", "ventaja", "estabilizarse")], origen="Neko", fuente=CAT),
    tal("Movimiento felino", "Ventaja en Subterfugio para ocultarte o moverte sin ser visto.", [V("habilidad:subterfugio", "ventaja", "sigilo")], origen="Neko", fuente=CAT),
    tal("Acuático", "Nadas y cruzas pantanos a velocidad normal, y aguantas la respiración el doble que un humano.", origen="Pátido", fuente=CAT),
    tal("Valiente", "El miedo no te afecta.", origen="Pátido", fuente=CAT),
    tal("Maridaje sepulcral", "Tira 1d4 para tu parte humanoide (elfo, enano, humano, mediano: tomas un talento suyo) y 1d8 para la animal: doméstico (+1 CAR, −1 INS), granja (+1 CON, −1 INS), carnívoro (+1 ATQ, −1 DEF), herbívoro (+1 INS, −1 INT), insecto (+2 INT, −2 CAR), marino (MOV ×2 nadando), exótico (a tu gusto) o ave (+1 SAB, −1 CON).", origen="Pueblo de la Fosa", fuente=CAT),
    tal("No es serio este cementerio", "Tira 1d4 para un ataque especial (frío 1, fuego 1d2, tóxico 1d3, emocional 1d4) y 1d4 para una ventaja por sesión (Alerta, Subterfugio, Supervivencia o Manipulación).", origen="Pueblo de la Fosa", fuente=CAT, usos={"max": 1, "reinicio": "sesion"}),
    tal("Resistencia portentosa", "Ventaja en Instintos contra venenos y enfermedades.", [V("instintos:con", "ventaja", "venenos y enfermedades")], origen="Rátido", fuente=CAT),
    tal("Piel resbaladiza", "Sin armadura o con armadura ligera, +1 DEF y ventaja en Instintos de FUE para zafarte de presas.", [V("instintos:fue", "ventaja", "presas y agarres")], origen="Salamandrino", fuente=CAT),
    tal("Regeneración anfibia", "Tras un combate en el que no caíste, recuperas 1d4 PV; los miembros perdidos vuelven a crecer poco a poco.", origen="Salamandrino", fuente=CAT),
    tal("Contorsionista", "Te mueves a velocidad normal por túneles y huecos estrechos.", origen="Teckélido", fuente=CAT),
    tal("Mirada embaucadora", "Ventaja en Comunicación cuando tratas con humanos.", [V("habilidad:comunicacion", "ventaja", "con humanos")], origen="Teckélido", fuente=CAT),
    tal("Telepatía", "Hablas mentalmente con otros de tu raza a 10 m.", origen="Tengu", fuente=CAT),
    tal("Volar", "Vuelas a tu movimiento normal si no vas sobrecargado ni con armadura intermedia o pesada.", origen="Tengu", fuente=CAT),
    tal("Olfato agudo", "Ventaja en Alerta por el olfato: hueles criaturas lejanas, fuegos y agua.", [V("habilidad:alerta", "ventaja", "olfato")], origen="Trikuano", fuente=CAT),
    tal("Bola de púas", "Te enroscas: quien te ataque lo hace con desventaja, pero tú no puedes atacar.", origen="Trikuano", fuente=CAT),
]

PODERES = []
EQUIPO = []
BESTIARIO = []
TABLAS = []
RASGOS = []
REGLAS = []  # (título, fuente, html)

TABLAS += [
    {"nombre": "Críticos alternativos", "formula": "1d20", "fuente": ADV, "resultados": [
        (1, 3, "Daño normal y el objetivo sale despedido 3 m.", ""),
        (4, 6, "Daño normal y el objetivo suelta el arma.", ""),
        (7, 8, "Daño normal; su escudo se parte (sin escudo, el brazo queda inútil).", ""),
        (9, 10, "Daño normal; su armadura pierde 1 punto de protección.", ""),
        (11, 12, "Daño máximo +1.", ""),
        (13, 14, "Daño máximo; su armadura pierde 2 puntos.", ""),
        (15, 16, "Daño máximo; el golpe lo deja impresionado: −2 a sus ataques contra ti.", ""),
        (17, 18, "Daño máximo; su armadura queda inservible.", ""),
        (19, 19, "Golpe en un punto vital: daño ×3.", ""),
        (20, 20, "Muerte instantánea. Contra criaturas enormes, daño ×3 y aturdida 3 asaltos.", "aturdido"),
    ]},
]

REGLAS += [
    ("Atributos por reparto", ADV, "<p>En lugar de tirar 3d6, reparte una serie fija: <strong>épica</strong> 18, 16, 14, 12, 10, 8 o <strong>realista</strong> 14, 13, 12, 11, 10, 8.</p>"),
    ("Flancos y espalda", ADV, "<p>Atacar a un enemigo trabado desde un lateral da +2 al ataque; por la espalda, +4.</p>"),
    ("Desgaste del equipo", ADV, "<p>Cuando el DJ lo pida, el jugador hace una prueba con el objeto. Cada fallo es una marca de desgaste; con tres, se rompe. Un herrero o un kit de reparación puede arreglarlo.</p>"),
    ("Coberturas", ADV, "<p><strong>Parcial</strong> (cajas, barriles): +4 DEF mientras sigas detrás. <strong>Total</strong>: ni disparas ni te disparan a través de ella.</p>"
        "<p><strong>Agacharse</strong>: convierte la parcial en total; puedes disparar el mismo turno con −2. Moverte agachado deja tu MOV en 6 (3 si eres pequeño). "
        "<strong>Saltar</strong> 3 m de lado: puedes disparar en el aire con −2 y acabas tumbado. <strong>Deslizarte</strong> tras una cobertura parcial también te deja en el suelo. "
        "<strong>Empujar</strong> a un enemigo (tirada contra su DEF) lo derriba, y gastará su siguiente acción en levantarse; mover una cobertura parcial exige una prueba y como mucho 3 m.</p>"),
    ("Ataque de oportunidad", ADV, "<p>Si un enemigo trabado contigo se aleja, puedes atacarle una vez fuera de tu turno (solo a uno, aunque huyan varios).</p>"),
]

MAG = "Tomo de magia"
POL = "¡Pólvora!"
TRA = "10 trampas para Vieja Escuela"

REGLAS += [
    ("Magia por colores", MAG, "<p>Los conjuros siguen naciendo de un nombre y de la negociación con el DJ (orientación: 1 POD por cada d6 de daño o curación, o por cada nivel afectado). Se clasifican en tres colores:</p>"
        "<ul><li><strong>Blanca</strong>: proteger, sanar, detectar y conocer.</li><li><strong>Gris</strong>: alterar objetos y mentes y convocar elementos.</li>"
        "<li><strong>Negra</strong>: nigromancia e invocaciones de más allá.</li></ul>"
        "<p><strong>Trucos</strong>: efectos menores sin coste si el DJ lo acepta. <strong>Resistir</strong>: Instintos contra 10 + nivel del lanzador. Recuperar POD exige 8 horas de descanso.</p>"),
    ("Corrupción por magia negra", MAG, "<p>Tras cada conjuro de magia negra, prueba de SAB. Si fallas pierdes tantos puntos temporales de SAB como el nivel del conjuro; con un 1 natural, uno de ellos es permanente. "
        "Se recupera 1 punto por día de descanso completo o con un conjuro de restauración. Con SAB 2 el hechicero enloquece sin remedio.</p>"),
    ("Armas de pólvora", POL, "<p>Las armas de fuego ignoran la armadura y el escudo del blanco (a criaturas con caparazón natural aplica −2 DEF si dudas). "
        "Con 1 o 2 natural se encasquillan: el tirador pierde tantos asaltos como su recarga. Más allá del alcance se dispara con desventaja, y nunca a más del doble. "
        "La lluvia y la humedad pueden inutilizarlas. Pistola y arcabuz sirven de porra (1d4); el mosquete, de bastón (1d6).</p>"
        "<p>Equivalencias modernas: sable = espada larga; ropera = espada corta; alabarda = mandoble; brigantina = anillos; coraza = mallas.</p>"),
]

EQUIPO += [
    arma("Pistola de rueda", "1d8", "dis", alcance=20, precio="60 mo", recarga=True, fuente=POL, notas="Ignora armadura. Recarga 2 asaltos. Pifia con 1-2."),
    arma("Arcabuz de mecha", "1d8", "dis", alcance=30, precio="20 mo", recarga=True, manos=2, fuente=POL, notas="Ignora armadura. Recarga 3 asaltos. Pifia con 1-2."),
    arma("Mosquete de mecha", "1d8", "dis", alcance=50, precio="30 mo", recarga=True, manos=2, fuente=POL, notas="Ignora armadura. Recarga 3 asaltos. Pifia con 1-2."),
    arma("Mosquete de sílex", "1d8", "dis", alcance=60, precio="50 mo", recarga=True, manos=2, fuente=POL, notas="Ignora armadura. Recarga 2 asaltos. Pifia con 1-2."),
    equipo("Cargas de pólvora y bala (12)", "6 mp", fuente=POL, usos=12, notas="Munición para armas de pólvora."),
]

TABLAS += [
    {"nombre": "Trampas de mazmorra", "formula": "1d10", "fuente": TRA, "resultados": [
        (1, 1, "Losas falsas: el suelo cede sobre un foso de estacas. Detectar Alerta 13; evitar DES 11; 1d4.", ""),
        (2, 2, "Virotes desde los muros a mitad de pasillo. Detectar Alerta 15; evitar DES 14; 1d4+1.", ""),
        (3, 3, "Paredes que se cierran sobre un suelo resbaladizo. Huir DES 11; si resbalas, mueres aplastado.", ""),
        (4, 4, "Foso de brasas que hay que saltar con carrerilla. DES 12; 1d4 por turno sobre el fuego.", ""),
        (5, 5, "Cadáver con un ungüento envenenado en la mano. Detectar Supervivencia 13; CON 14; 1 PV por sala recorrida, hasta 1d6.", ""),
        (6, 6, "Hueco con palanca lleno de gusanos chupasangre. CON 14; 1d4 y CON 11 para no sufrir 1 más por la reacción.", ""),
        (7, 7, "Estatuas que tejen haces de luz y separan al grupo. Detectar Alerta 16; DES 15; 2d4+1.", ""),
        (8, 8, "Vapores casi invisibles que adormecen. Detectar Alerta 17; CON 12; desventaja el resto de la aventura (1d4 con pifia).", ""),
        (9, 9, "Esfera viscosa que persigue y corroe todo el metal. Detectar Alerta 14; huir DES 15; el metal queda inservible.", ""),
        (10, 10, "Cuchillas pendulares que se activan con el ruido. Detectar Alerta 11; DES 14; 2d6.", ""),
    ]},
]

MAE = "Mænica Maleficarum"

REGLAS += [
    ("Invocación de demonios", MAE,
     "<p>El ritual exige un lugar tranquilo, un octógono rúnico en el suelo y una hoguera de hierbas en su centro. El hechicero entra en trance y lanza <em>Invocar demonio</em>: "
     "2 POD por cada nivel del demonio más un sacrificio a la altura (un mantra o un ayuno para nivel 1; un animal raro para 2-4; sangre querida o una mutilación menor para 5-7; "
     "un templo profanado o una mutilación grave para 8 o más).</p>"
     "<p>Cada hora de búsqueda pide Instintos de SAB contra 10 + nivel del demonio; un fallo aborta el ritual. Al acabar, prueba de salud mental según el tiempo invertido: "
     "1 hora (11, solo demonios memorizados o de grimorio), 2 horas (14, talentos al azar), 3 horas (17, la mitad de los puntos los eliges tú) o 4 horas (20, eliges todos).</p>"
     "<p>El demonio aparece furioso dentro del octógono y no puede salir durante una hora salvo que se le permita. Tiene <strong>puntos de caos</strong> igual a tantos d8 como su nivel "
     "para comprar talentos demoníacos. Su nivel da su ATQ e INS, su DEF (10 + nivel) y sus dados de PV (d8 por nivel).</p>"
     "<p>Hay dos salidas: <strong>pactar</strong> (Comunicación contra 10 + nivel, tirada en secreto; cumplida la tarea vuelve a su plano) o <strong>atarlo</strong> a un objeto.</p>"),
    ("Demonios atados y memorizados", MAE,
     "<p><em>Atar demonio</em> cuesta 1 POD por nivel del demonio, que resiste con Instintos contra 10 + nivel del hechicero. El objeto debe llevar grabada la estrella de ocho puntas del caos; "
     "el demonio acude cuando su amo lo llama y algunos talentos funcionan sin que salga. Si el objeto se rompe, queda libre… y es vengativo.</p>"
     "<p>Controlar un demonio ajeno exige tener su objeto y una tirada de CAR contra 10 + nivel del demonio (más el nivel de su amo si no lo entregó por voluntad). Fallo: te ataca; pifia: además se libera. "
     "Nadie controla más demonios que su nivel + modificador de CAR.</p>"
     "<p>Todo demonio invocado queda <strong>memorizado</strong> (máximo nivel + mod. SAB): volver a invocarlo cuesta una hora, pero cada uno resta 1 CAR permanente. Los grimorios permiten traer sus demonios en una hora tras descifrarlos.</p>"),
]

_DT = [  # (nombre, coste en puntos de caos, efecto)
    ("Adormecer", "3+", "Nube o música que duerme a quien esté dentro (Instintos CON). Radio 1 m por compra."),
    ("Aguijón", "4+", "Veneno mortal por aguijón o colmillos (Instintos CON)."),
    ("Alas de mosca", "7+", "Vuela 24 m por asalto por compra; puede llevar a alguien a mitad de velocidad."),
    ("Alas de murciélago", "5+", "Vuela 18 m; necesita lanzarse desde lo alto y puede llevar a una persona."),
    ("Arma", "3+", "Arma natural o artificial: +1d4 al daño por compra (o +20 m de alcance, o un arma más)."),
    ("Armadura", "2+", "+2 DEF por compra; pagando el doble, protege también al portador del objeto."),
    ("Boca", "3+", "Mordisco de 1d8; cada compra añade un ataque por asalto."),
    ("Cambio de dimensión", "20", "Viaja a tantos planos como su nivel y puede llevar a una persona (tabla de teletransporte)."),
    ("Cambio de forma", "8", "Imita la apariencia de cualquier ser u objeto, sin sus capacidades."),
    ("Camuflaje", "2+", "Se funde con el entorno: detectarlo va con desventaja. La segunda compra lo comparte con el portador."),
    ("Congelar", "3+", "Frío intenso en 5 m de radio por compra: 1d4 por turno (Instintos CON); el suelo resbala."),
    ("Control emocional", "3", "Impone una emoción a quien vea (Instintos SAB); se puede reintentar cada 5 minutos."),
    ("Curación", "5+", "En una hora cura 1d6 PV por compra… dejando cicatrices."),
    ("Dardos", "2+", "Lluvia de dardos a 5 m por compra: 1d4 en 1 m de radio (Instintos DES)."),
    ("Descarga eléctrica", "3+", "1d6 al que toca y 1d4 a quien esté en contacto con él (Instintos CON). Segunda compra: a 10 m."),
    ("Descomposición explosiva", "2+", "1d4 a un objetivo a la vista (Instintos CON); si muere, revienta haciendo 1d2 a 2 m."),
    ("Desconcertar", "3+", "Hedor o zumbido en 5 m de radio por compra: desventaja en todo (Instintos CAR)."),
    ("Deslumbrar", "2+", "Destello que ciega un turno por compra (Instintos DES)."),
    ("Empatía", "3", "Lee el estado emocional de su interlocutor y sabe si miente."),
    ("Fantasma", "6+", "Vuelve inmaterial a un voluntario cinco minutos por hora y compra; armas comunes no le dañan."),
    ("Habilidad usurpada", "2+", "2 puntos en una habilidad por compra; el portador puede usarlos si el DJ lo permite."),
    ("Movimiento de babosa", "2", "Se arrastra a media velocidad por cualquier superficie, dejando babas."),
    ("Niebla", "2+", "Nube opaca de 5 m de radio por compra: desventaja en todo dentro."),
    ("Nube de insectos", "2+", "Enjambre de 5 m de radio por compra: desventaja a quien esté dentro."),
    ("Ojos de mosca", "3", "Ventaja al buscar; quien intente sorprenderle lo hace con desventaja."),
    ("Pacto de salvaguarda", "X+", "Inmune a un tipo de daño (ácido 4, arrojadizas 5, filo 5, contundente 5, fuego 6, posesión 5, veneno 4…). Segunda compra: también el portador."),
    ("Parálisis", "3+", "Su toque paraliza (Instintos CON cada turno para liberarse). Segunda compra: a 10 m."),
    ("Patas de araña", "3", "Camina por paredes y techos a velocidad normal."),
    ("Plaga", "5+", "Enfermedad en 5 m por compra: 1d4 y −2 a todo; nueva tirada de CON cada día."),
    ("Posesión", "6+", "Posee a un ser inteligente que toque (Instintos SAB) un minuto por compra."),
    ("Quemadura", "3+", "Calor abrasador en 5 m por compra: 1d4 por turno (Instintos CON)."),
    ("Regeneración demoníaca", "4+", "Recupera 3 PV por asalto mientras tenga más de 0. Segunda compra: también el portador."),
    ("Retrocognición", "3+", "Ve lo ocurrido en el lugar: 8 años atrás por compra."),
    ("Saber", "5+", "Conocimiento enorme de una materia por compra."),
    ("Saltar", "2+", "4 m en largo y 2 m en alto por compra."),
    ("Sangre ácida", "2", "Quien lo hiere recibe 1d4 si no supera Instintos DES."),
    ("Sentido mejorado", "5+", "Un sentido agudísimo: +2, ventaja o éxito automático según el DJ."),
    ("Silencio", "3+", "Globo de silencio de 1 m a 30 m durante cinco minutos (cada compra amplía una de las tres cosas)."),
    ("Sombra", "3+", "Globo de oscuridad absoluta de 1 m a 30 m durante cinco minutos."),
    ("Sonar", "4+", "Percibe formas a oscuras a 10 m por compra."),
    ("Talento usurpado", "4", "Posee un talento del manual a elegir."),
    ("Tela de araña", "2+", "Red a 5 m por compra que atrapa (Instintos FUE)."),
    ("Telepatía demoníaca", "4+", "Habla mente a mente a 10 m por compra."),
    ("Telequinesia", "2+", "Mueve 5 kg a 10 m; cada compra suma 5 kg o 10 m."),
    ("Teletransporte", "10+", "Aparece donde quiera de su plano; cada compra extra lleva 50 kg (tabla de teletransporte)."),
    ("Tentáculo", "2+", "Agarra y causa 1d4 por asalto (Instintos FUE); un tentáculo por compra."),
    ("Transmutación", "7", "Convierte 5 kg de una sustancia en otra concreta (plomo en oro, carne en barro…)."),
    ("Trasfondo demoníaco", "3", "Un trasfondo que funciona como el de los PJ."),
    ("Vampirismo", "5+", "Cada golpe absorbe 1d4 puntos de un atributo o PV; se pierden a 1 por hora."),
    ("Vómito", "3", "Chorro ácido a 5 m: 1d6 (Instintos DES); puede corroer equipo."),
    ("Levitar", "2+", "Flota a 4 m por asalto y 1 m de altura por compra; también el portador."),
]
PODERES += [dict(nombre=n, tipo="demoníaco", fuente=MAE, desc=f"<p><strong>Talento demoníaco · {c} puntos de caos.</strong> {e}</p>") for n, c, e in _DT]
PODERES += [
    dict(nombre="Invocar demonio", tipo="hechizo", recurso="pod", coste=2, fuente=MAE, desc="<p>2 POD por nivel del demonio y un sacrificio adecuado. Ver la regla de invocación.</p>", escala="2 POD por nivel"),
    dict(nombre="Atar demonio", tipo="hechizo", recurso="pod", coste=1, fuente=MAE, desc="<p>1 POD por nivel del demonio; resiste con Instintos contra 10 + tu nivel. Lo vincula a un objeto marcado con la estrella del caos.</p>", escala="1 POD por nivel"),
]

def _dem(nombre, nivel, desc, talentos):
    return pnj(nombre, nivel=nivel, pv=f"{nivel}d8", atq=nivel, def_=10 + nivel, fuente=MAE,
               ataques=[A("Ataque demoníaco", "1d6" if nivel < 4 else "1d8")],
               notas=f"<p>{desc}</p><p><strong>Talentos demoníacos:</strong> {talentos}.</p>")

BESTIARIO += [
    _dem("Goosky", 1, "Demonio rastreador del tamaño de un enano, cuya nariz es más grande que su cabeza. Lo husmea todo.", "Sentido mejorado ×2 (olfato)"),
    _dem("Shuulzine", 1, "Demonio pequeño y lampiño que se ata a ganzúas o guantes para trabajos de precisión.", "Talento usurpado (Dedos ágiles)"),
    _dem("Poztoti", 1, "Diablillo amarillento que suelta chispazos para provocar accidentes y reírse.", "Descarga eléctrica ×2, Habilidad usurpada (Subterfugio 2)"),
    _dem("Fulzkaik", 1, "Nube verdosa con forma humana que deja un hedor a ventosidad allá donde pasa.", "Desconcertar, Levitar"),
    _dem("Doctor Pelagrosk", 2, "Humanoide enfermizo cubierto de bubones que esparce plagas y, solo por interés, cura.", "Curación, Descomposición explosiva, Trasfondo (médico)"),
    _dem("Bollbok", 2, "Bola erizada de clavos que rueda contra sus enemigos; se ata a mazas y manguales.", "Arma, Armadura ×2"),
    _dem("Miauhzzz", 2, "Mezcla de gato y lagarto que siembra discordia y observa escondido. Se ata a colgantes.", "Camuflaje, Control emocional, Talento usurpado (Infravisión)"),
    _dem("Flathputop", 2, "Demonio del sueño invocado por demonólogos insomnes.", "Adormecer ×2, Sombra"),
    _dem("Momosky", 3, "Payaso maligno que posee a sus víctimas para sus espectáculos macabros.", "Habilidad usurpada (Comunicación 2), Trasfondo (payaso), Posesión"),
    _dem("Yiyaira", 3, "Demonio vegetal de aspecto inocente que duerme a sus presas para comérselas.", "Adormecer, Boca, Dardos (espinas), Saber (botánica)"),
    _dem("Chazzala", 3, "Cotilla infernal obsesionado con los secretos ajenos para soltarlos en el peor momento.", "Camuflaje, Retrocognición, Sentido mejorado (oído)"),
    _dem("Troskrotz", 3, "«Saco de moscas»: masa putrefacta con una gran boca y tentáculos.", "Boca, Nube de insectos, Tentáculo ×2, Regeneración demoníaca"),
    _dem("Joohglurph", 4, "Gelatina verdosa que se cuela por boca y nariz para asfixiar desde dentro.", "Movimiento de babosa, Parálisis, Vómito, Saltar ×2, Sangre ácida"),
    _dem("Lady Mugre", 4, "Dama demoníaca de lujo harapiento, con cuerpo de babosa bajo la falda, que esparce enfermedades.", "Desconcertar (hedor), Movimiento de babosa, Trasfondo (noble), Plaga ×2"),
    _dem("Escribirius", 5, "Viejo con rasgos de topo que posee libros y los vuelve enloquecedores.", "Arma ×2 (grimorio), Control emocional, Desconcertar, Habilidad usurpada (Erudición 2), Trasfondo (bibliotecario)"),
    _dem("Parcarius", 6, "El Hijo de la fría muerte: encapuchado y enmascarado, con brazos que se vuelven hojas venenosas.", "Aguijón, Arma ×2, Armadura, Congelar ×2, Fantasma, Pacto de salvaguarda (frío) ×2, Regeneración demoníaca"),
    _dem("Zulukrum", 7, "Silueta serpentina y borrosa ligada a desapariciones repentinas.", "Aguijón, Sombra, Teletransporte ×3"),
    _dem("Zulciniu", 8, "Hechicero de fuego que flota en un disco llameante; se ata a rubíes.", "Cambio de dimensión, Pacto de salvaguarda (fuego), Talentos usurpados (Sensibilidad mágica, Transferir esencia), Trasfondo (hechicero)"),
]

TABLAS += [
    {"nombre": "Teletransporte demoníaco", "formula": "1d20", "fuente": MAE, "resultados": [
        (1, 15, "Viaje sin incidentes.", ""),
        (16, 17, "Algo falla: la carga se daña o el pasajero sufre una deformación (−3 a un atributo y −2 CAR).", ""),
        (18, 18, "Algo falla de forma atroz: daños irreparables o deformaciones graves (−3 a tres atributos y −4 CAR).", ""),
        (19, 19, "El demonio llega, pero su carga o pasajero se pierde entre los planos.", ""),
        (20, 20, "Ni el demonio ni su carga vuelven a aparecer.", ""),
    ]},
]

MUS = "Aventuras e infortunios en Musgoseco"
_GUE = [(0,0,1),(1,0,2),(1,0,3),(2,0,4),(2,0,5),(3,0,6),(4,0,7),(5,0,8),(6,0,9),(7,0,10),(7,0,11),(8,0,11),(9,0,11),(9,0,11)]
_BRI = [(0,0,0),(0,0,1),(1,0,2),(1,0,3),(2,0,4),(2,0,5),(3,0,6),(3,0,7),(4,0,8),(5,0,9),(5,0,10),(6,0,11),(7,0,11),(7,0,11)]

CLASES += [
    dict(nombre="Columbina", eje="clase", dg="d8", fuente=MUS, armas="Cualquier arma y armadura.",
         talentosIniciales=["Imposición de manos", "Detectar el mal"],
         desc="Monjas guerreras que despertaron de una borrachera de días ante las puertas negras de su monasterio, con la misión de los Santos tatuada en la piel. Progresan como un guerrero; a nivel 6 obtienen Aura divina.",
         prog=_p(_GUE)),
    dict(nombre="Monje de Flamaeterna", eje="clase", dg="d6", fuente=MUS, armas="Cualquier armadura y escudo; solo armas de filo.",
         talentosIniciales=["Canalizar el fuego", "Conocimiento religioso"],
         desc="Último culto pagano tolerado: adoradores del fuego que combaten el mal de la montaña con armas en llamas. Progresan como un bribón; a nivel 6 obtienen Leer runas.",
         prog=_p(_BRI)),
]

TALENTOS += [
    tal("Canalizar el fuego", "En cada nivel pactas con el DJ dos milagros del dios Fuego; cada uno se invoca una vez al día y puedes repetirlos en la lista.", origen="Monje de Flamaeterna", fuente=MUS),
    tal("Conocimiento religioso", "Ventaja en Erudición sobre ritos paganos y profanos.", [V("habilidad:erudicion", "ventaja", "ritos religiosos")], origen="Monje de Flamaeterna", fuente=MUS),
    tal("Antiguo portador de la runa", "Te borraron la Runa de la Vergüenza en la Plaza de la Condenación: el pueblo te aclama y puedes ingresar en los Hostiarius. Pacta con el DJ un beneficio social acorde.", origen="Nivel 6 en Musgoseco", fuente=MUS),
    tal("Lingotazo sagrado", "Tantas veces al día como tu nivel, un trago del pellejo del monasterio (Instintos CON 14 o 17). Si lo superas: Flamaeterna dobla los dados de un milagro u omite su sacrificio; Columbina gana ventaja en su siguiente acción, Ataques múltiples hasta el final del combate o suma su nivel a la Imposición de manos.", origen="Columbina / Monje de Flamaeterna", fuente=MUS, usos={"max": 1, "reinicio": "dia"}),
]

REGLAS += [
    ("La Runa de la Vergüenza", MUS,
     "<p>En Musgoseco los crímenes graves (brujería, robo de ganado, tortilla sin cebolla…) se pagan en la Plaza de la Condenación: hoguera, hacha o <strong>trabajos a la comunidad</strong>. "
     "Quien elige lo último recibe la Runa tatuada y queda obligado a limpiar mazmorras. Paga un 50 % más en las tabernas y entrega el 20 % de cada botín a los Hostiarius.</p>"
     "<ul><li><strong>Grupo cercano</strong>: al empezar cada mazmorra, 10 % de cruzarse con otra cuadrilla; 1d20 da su actitud (1 hostil, 10 neutral, 20 pesadamente servicial).</li>"
     "<li><strong>Fin de misión</strong>: si se completa, +1 PX a cada miembro además de lo normal.</li>"
     "<li><strong>Fin de la runa</strong>: a nivel 6 se borra en público y se gana el talento Antiguo portador de la runa.</li></ul>"),
    ("Borracheras", MUS,
     "<p>Evitar la intoxicación exige Instintos de CON (11 o 14 con cerveza y vino, 14 o 17 con licores, según raza y trasfondo). Borracho: desventaja en Alerta, Manipulación e Instintos de DES y SAB durante 4 horas. "
     "Los pellejos admiten hasta 5 tragos de licor, pagando cada uno.</p>"),
    ("Híbridos", MUS,
     "<p>Elige una raza humanoide del manual y una del Catálogo de razas y toma un talento de cada una, o juega directamente una raza del catálogo. Se desaconsejan híbridos con menos de un 40 % humanoide.</p>"),
]

def _beb(n, precio, efecto):
    return equipo(n, precio, fuente=MUS, notas=efecto, usos=1)

EQUIPO += [
    _beb("Cerveza de trigo de Castroburdo", "1 mp", "+1 a Comunicación mientras te dura la pinta."),
    _beb("Turbia de Aldeanubosa", "2 mc", "El doble de fuerte: resistir la borrachera va con desventaja."),
    _beb("Tostada de Campollano", "3 mc", "Cada barril sabe distinto (1d4: ácida, amarga, dulce o agria)."),
    _beb("Negra de Puertoscuro", "1 mc", "Cada pinta suma un 10 % de quedarte cegado hasta dormir la mona."),
    _beb("Cerveza de manteca de las Serranías", "1 mp", "Caliente y grasienta: +1 a Supervivencia contra el frío durante 4 horas."),
    _beb("Clara de Fuenterrubiales", "5 mc", "Si no está bien fría, 50 % de diarrea durante 8 horas."),
    _beb("Espumoso de Frizada", "12 mc", "Cada botella suma un 30 % de jaqueca: desventaja en Erudición hasta dormir."),
    _beb("Blanco de Aesmorga", "25 mc", "+1 a Comunicación con idiomas y lenguas durante 4 horas."),
    _beb("Rosado de Valfresco", "2 mp", "+1 POD ese día; cada botella extra, −1 a lanzar hechizos."),
    _beb("Dulce de Lussía", "10 mc", "Cada botella, 50 % de soltar un secreto en voz alta."),
    _beb("Turbio de Bramantes", "15 mc", "+1 a Instintos contra el miedo 4 horas; cada botella extra, −1 a Alerta."),
    _beb("Tinto de Bravidos", "18 mc", "+1 a Instintos de DES durante 8 horas."),
    _beb("Ron especiado de Puertocálido", "3 mp", "+1 a Instintos de CAR 4 horas. Si te emborrachas, efectos embarazosos."),
    _beb("Whisky de las Tierras Altas", "4 mp", "+1 a Instintos de CON 4 horas. Borracho: 20 % de moverte sin rumbo."),
    _beb("Coñac de los Altoburgos", "5 mp", "+1 a Instintos de INT 4 horas. Borracho: te quedas absorto y mudo."),
    _beb("Aguardiente de Barrancos", "2 mp", "+1 a Instintos de FUE 4 horas. Borracho: aliento que da desventaja en Comunicación."),
    _beb("Vodka de Estepahelada", "2 mp", "+1 a Instintos de SAB 4 horas. Borracho: 25 % de ponerte a cantar (fallas Alerta y Subterfugio)."),
    _beb("Ginebra de Aguanegada", "3 mp", "+1 a Instintos de DES 4 horas. Borracho: sarpullido y último en la iniciativa."),
    _beb("Tequila de Secarral", "3 mp", "+1 a Supervivencia 4 horas. Borracho: alucinaciones."),
    _beb("Sake de las Tierras del Este", "3 mp", "+1 a Alerta 4 horas. Borracho: la resaca dura 6 horas."),
    _beb("Hidromiel seco de Entrerríos", "2 mp", "+1 a Manipulación 4 horas. Borracho: vas a gatas, MOV a la mitad."),
    _beb("Fermentado de raíces de Bosqueoscuro", "4 mp", "+1 a Subterfugio 4 horas. Borracho: 25 % de insultar (fallas Comunicación y Manipulación)."),
    _beb("Licor de guindillas de Flamaeterna", "5 mp", "+1 a Erudición 4 horas. Borracho: 10 % de escupir fuego (1d4) al hablar."),
    _beb("Licor de café de las Columbinas", "2 mp", "+1 a Comunicación 4 horas. Borracho: no descansas esa noche."),
]

BESTIARIO += [
    pnj("Ak'ta, el que asola el rebaño", nivel=6, def_=16, atq=6, iniciativa=14, fuente=MUS,
        ataques=[A("Garras", "1d8"), A("Salto y garras", "1d10", notas="Instintos DES 11 para evitarlo"), A("Golpe de cordero", "1d6", notas="a todos los que le rodean")],
        notas="<p>Híbrido de hombre y oveja que masacra rebaños y pastores. Su aparición pide prueba de salud mental; la estampida, Instintos DES 11 cada asalto (1d6 y derribo). "
              "El fuego tiene un 50 % de prenderle la lana. Quien agite su cencerro y supere Comunicación 14 se convierte en su líder de manada. Huye al quedar con un tercio de sus PV.</p>"),
    pnj("Kobold de Bravidos", nivel=1, def_=11, atq=0, fuente=MUS, ataques=[A("Palo o piedra", "1d4")], notas="<p>Pequeños, rencorosos y hartos de ser el juguete de las fiestas del pueblo.</p>"),
]
