# Viejo Saurio: ambientación de la Forja para Vieja Escuela.
# Edad de piedra salvaje y casi sin palabras: humanos y bestias gigantes, fuego recién domado
# y un vínculo entre una persona y su bestia. Inspiración de género (supervivencia prehistórica
# pulp); todo el texto, los nombres y los números son originales.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "generador"))
from content.common import *  # noqa: F401,F403

FUENTE = "Viejo Saurio (Forja)"

AMB = {
    "id": "saurio", "nombre": "Viejo Saurio", "corto": "Viejo Saurio", "genero": "Supervivencia prehistórica salvaje", "tema": "rupestre",
    "version": "1.0.0", "licencia": "OGL 1.0a (reglas de Vieja Escuela) · contenido original de la Forja",
    "descripcion": "Antes de las palabras hubo colmillos. Una persona y una bestia que no deberían entenderse cruzan un mundo de lagartos del tamaño de montañas, "
                   "fuego recién robado al rayo y tribus que no conocen la piedad.",
    # Tema propio (styles/temas/rupestre.css); la Forja solo cambia los iconos de las pestañas
    "aspecto": {"iconos": {k: f"systems/vieja-escuela-ve/icons/saurio/ui/{k}.svg" for k in
                           ("ficha", "talentos", "equipo", "secuelas", "progresion", "bio", "efectos", "perfil", "objetos", "notas")}},
    "emblema": "systems/vieja-escuela-ve/icons/emblemas/saurio.svg",
    "terminos": {"critico": "¡Gran caza!", "pifia": "Mal agüero", "poderes": "Ritos", "dj": "Narrador", "djLargo": "Narrador de hogueras", "pj": "Salvaje", "pjs": "Salvajes", "grupo": "Partida", "moneda": "colmillos",
                 "nivel": "nivel", "asalto": "asalto", "asaltos": "asaltos", "turno": "turno",
                 "rotuloPx": "Hazañas"},
    "atributos": {"metodo": "3d6x7", "tabla": MOD_CLASICA},
    # Los seis ámbitos de siempre (percepción, trato, maña, saber, sigilo y supervivencia) con nombre de la edad de piedra
    "habilidades": {"lista": [
        H("alerta", "Instinto", "Notar el peligro, oír, oler y ver lo escondido, registrar una cueva, evitar emboscadas"),
        H("comunicacion", "Clan", "Hacerse entender sin palabras, convencer, intimidar, engañar, trocar con otras tribus y calmar animales"),
        H("manipulacion", "Maña", "Tallar sílex y hueso, nudos y trampas, curtir pieles, desmontar o forzar lo que otros construyeron, hurtar"),
        H("erudicion", "Memoria", "Cantos y leyendas, plantas, remedios y venenos, augurios, reconocer bestias y costumbres de otros clanes"),
        H("subterfugio", "Sombra", "Moverse sin ruido, esconderse, camuflarse con barro, robar sin ser visto, tender una emboscada"),
        H("supervivencia", "Monte", "Rastrear y cazar, encontrar agua, comida y refugio, hacer fuego, orientarse, aguantar el clima")],
        "puntos": "4", "maxCreacion": 1, "max": 10, "porNivel": 2},
    "dificultad": {"base": 11, "escala": [["Arriesgada, o con prisas", 11], ["Peligrosa, o con presión", 14], ["Temeraria, con una bestia encima", 17], ["Solo la contarían los cantos", 20]]},
    "ejes": [{"key": "linaje", "label": "Linaje"}, {"key": "clase", "label": "Senda", "principal": True}],
    "progresion": {"campos": [{"key": "atq", "label": "Ataque", "abbr": "ATQ"}, {"key": "ins", "label": "Instintos", "abbr": "INS"},
                              {"key": "ali", "label": "Aliento", "abbr": "ALI"}]},
    "reglas": {"pvInicial": "dgMax+con", "pvSubida": "dg", "defensa": {"modo": "mod", "base": 10}, "objetivoAtaque": "def",
               "atq": True, "ins": True, "mov": 12, "px": "10", "carga": "@atributos.fue.valor", "iniciativa": "des", "critico": 20, "nivelMax": 10,
               "descansoPV": "max(1,@nivel+@mods.con)", "vendas": "1d4", "muerteAsaltos": 6,
               "notaNiveles": "+1 a un atributo en los niveles 4 y 8. Talento nuevo en los niveles 3, 6 y 9. Trasfondo nuevo en los niveles 5 y 10."},
    "destacado": "furia",
    "subsistemas": {"entorno": ["Hambre", "Sed", "Frío", "Calor", "Noche sin fuego"], "dadoUso": True, "bestiaCompanera": True, "criaturasEnormes": True, "grupo": {"tipo": "clan", "recurso": "Fuego del clan", "abbr": "FUE", "baseNombre": "Cueva", "relleno": "sesion"}, "trasfondosNombrados": ["Tótem", "Cicatriz", "Lo que temo"]},
    "recursos": [
        {"key": "furia", "label": "Furia", "abbr": "FUR", "max": "1+floor(@nivel/3)", "reinicio": "descanso", "uso": "ventaja", "barra": False,
         "nota": "Gasta 1 para tener ventaja en una tirada de ataque, de FUE o contra el miedo. Se recupera al descansar."},
        {"key": "aliento", "label": "Aliento", "abbr": "ALI", "max": "@prog.ali + @mods.sab", "reinicio": "dia", "uso": "gasto", "barra": True, "soloSi": "prog.ali",
         "nota": "Lo que cuesta pedir un favor a los espíritus del humo. Se recupera al amanecer."}],
    "cordura": {"modo": "sab", "perdida": "1d4", "permanente": 6},
    "estados": ["incapacitado", "inconsciente", "derribado", "aturdido", "apresado", "sangrando", "envenenado", "cegado", "miedo", "furia-ciega",
                "sobrecargado", "guardia-abierta", "infectado"],
    "dinero": {"modo": "monedas", "formula": "2d6", "moneda": "colmillos", "divisas": "Trueque: 1 colmillo vale una comida; una piel buena, 5; un huevo de saurio, 10 o más"},
    "pnj": {"generador": {"atq": "@n", "ins": "@n", "pv": "@nd8", "def": "11"}},
}

# ---------------------------------------------------------------- Progresión
# (atq, ins, ali) por nivel 1-10
FUERTE = [(1, 0, 0), (1, 1, 0), (2, 1, 0), (2, 1, 0), (3, 2, 0), (3, 2, 0), (4, 2, 0), (4, 3, 0), (5, 3, 0), (6, 3, 0)]
MEDIA = [(0, 1, 0), (1, 1, 0), (1, 2, 0), (2, 2, 0), (2, 3, 0), (3, 3, 0), (3, 3, 0), (3, 4, 0), (4, 4, 0), (4, 5, 0)]
HUMO = [(0, 1, 2), (0, 2, 3), (1, 2, 4), (1, 3, 5), (1, 3, 6), (2, 4, 7), (2, 4, 8), (2, 5, 9), (3, 5, 10), (3, 6, 11)]
MARCAS = {3: "talento", 4: "atributo", 5: "trasfondo", 6: "talento", 8: "atributo", 9: "talento", 10: "trasfondo"}
def P(tabla): return prog_tabla(["atq", "ins", "ali"], tabla, MARCAS)

CLASES = [
    # Linajes
    dict(nombre="Gente de hueso ancho", eje="linaje", talentosIniciales=["Hueso ancho"],
         desc="Bajos, anchos y de cejas pesadas. Aguantan el frío y los golpes como la roca, y nadie los ha visto rendirse."),
    dict(nombre="Gente de paso largo", eje="linaje", talentosIniciales=["Paso largo"],
         desc="Altos y fibrosos, caminan sin descanso de un horizonte a otro. Inventan herramientas nuevas cada invierno."),
    dict(nombre="Gente del árbol", eje="linaje", talentosIniciales=["Hijo del árbol"],
         desc="Pequeños y silenciosos, viven en las copas de la selva profunda. Nadie trepa ni se esconde como ellos."),
    # Sendas
    dict(nombre="Bruto", eje="clase", dg="d10", armas="Cualquier arma y protección.", dinero="2d6",
         talentosIniciales=["Sangre caliente", "Brazo de roca"], talentosLista=["Golpe que derriba", "Rugido", "Abrazo de oso", "Incansable", "Cicatrices"], eleccion=1,
         equipoInicial="Gran hacha de piedra o maza de hueso de saurio, pieles curtidas, carne ahumada.",
         desc="Fuerza pura. El primero en cargar y el último en caer; donde otros ven una bestia demasiado grande, el Bruto ve un reto.", prog=P(FUERTE)),
    dict(nombre="Cazadora", eje="clase", dg="d8", armas="Cualquier arma; protecciones ligeras o medias.", dinero="2d6",
         talentosIniciales=["Brazo lanzador", "Rastro de sangre"], talentosLista=["Disparo al ojo", "Paciencia del acecho", "Golpe de gracia", "Despiece", "Cicatrices"], eleccion=1,
         equipoInicial="Tres lanzas de sílex o propulsor con dardos, cuchillo de sílex, pieles curtidas, odre de agua.",
         desc="Vive de lo que mata y mata lo que necesita. Lanzas, dardos y la paciencia de esperar al viento bueno.", prog=P(FUERTE)),
    dict(nombre="Batidor", eje="clase", dg="d6", armas="Armas ligeras y a distancia; protecciones ligeras.", dinero="2d6",
         talentosIniciales=["Pasos de humo", "Lector de huellas"], talentosLista=["Emboscada", "Trepador", "Ojos de noche", "Trampero", "Escurridizo"], eleccion=1,
         equipoInicial="Honda o boleadoras, cuchillo de sílex, cuerda de tripa, haz de antorchas.",
         desc="Explora por delante de la partida, encuentra el agua y el paso entre las montañas, y vuelve antes de que nadie note que se fue.", prog=P(MEDIA)),
    dict(nombre="Hablahumos", eje="clase", dg="d6", armas="Garrotes, cuchillos y cerbatanas; sin protecciones medias ni pesadas.", dinero="2d6",
         talentosIniciales=["Ritos del humo", "Cataplasma"], talentosLista=["Visión del humo", "Pintura de guerra", "Amigo de los espíritus", "Curandera", "Mal de ojo"], eleccion=1,
         equipoInicial="Garrote o cerbatana, brasa en cuerno, tres cataplasmas de musgo, pintura de ocre.",
         desc="Habla con lo que no se ve: el humo, los huesos, los muertos de la tribu. Cura, maldice y sabe qué setas no hay que comer.", prog=P(HUMO)),
    dict(nombre="Amigo de bestias", eje="clase", dg="d8", armas="Cualquier arma; protecciones ligeras o medias.", dinero="2d6",
         talentosIniciales=["Vínculo salvaje", "Lengua de las bestias"], talentosLista=["Jinete", "Ataque a dúo", "Guardián feroz", "Lazo de sangre", "Llamada"], eleccion=1,
         equipoInicial="Lanza de sílex, pieles curtidas, silbato de hueso, carne ahumada (para la bestia).",
         desc="Donde todos ven un monstruo, ve a alguien que también está solo. Su bestia compañera lucha, caza y duerme a su lado.", prog=P(MEDIA)),
]

TALENTOS = [
    # Linajes
    tal("Hueso ancho", "+1 PV por nivel. Ventaja en pruebas de CON contra el frío, el hambre y el agotamiento.", [V("atributo:con", "ventaja", "frío, hambre o agotamiento")],
        pvExtraNivel=1, restriccion="Gente de hueso ancho"),
    tal("Paso largo", "+2 al movimiento. Ventaja en Monte para orientarse y en pruebas de CON para marchas largas.", [V("habilidad:supervivencia", "ventaja", "orientarse")],
        efectos=[["system.bonos.mov", 2]], restriccion="Gente de paso largo"),
    tal("Hijo del árbol", "+1 a la DEF si no llevas protección media ni pesada. Ventaja en Sombra y para trepar.", [V("habilidad:subterfugio", "ventaja", "esconderse o trepar")],
        efectos=[["system.bonos.def", 1]], restriccion="Gente del árbol"),
    # Bruto
    tal("Sangre caliente", "Cuando gastas Furia en un ataque cuerpo a cuerpo, además de la ventaja sumas +2 al daño. Mientras te quede Furia, ignoras el estado Miedo.",
        [V("ataque:cac", "+2 daño", "si gastas Furia")], restriccion="Bruto"),
    tal("Brazo de roca", "+1 al daño cuerpo a cuerpo y con armas arrojadizas.", [V("dano:cac", "+1")], efectos=[["system.bonos.danoCac", 1]], restriccion="Bruto"),
    tal("Golpe que derriba", "Si impactas cuerpo a cuerpo y superas la DEF por 5 o más, el objetivo de tu tamaño o algo mayor cae derribado.", restriccion="Bruto"),
    tal("Rugido", "Una vez por combate, como acción: las criaturas de nivel menor que el tuyo que te oigan hacen una prueba de INS contra 10 + tu nivel o huyen un asalto.",
        usos={"max": 1, "reinicio": "descanso"}, restriccion="Bruto"),
    tal("Abrazo de oso", "Ventaja para apresar. Una criatura apresada por ti sufre 1d6 de daño al principio de tu turno.", [V("atributo:fue", "ventaja", "apresar")], restriccion="Bruto"),
    tal("Incansable", "Una vez por día, cuando caerías a 0 PV, te quedas a 1.", salvavidas=True, usos={"max": 1, "reinicio": "dia"}, restriccion="Bruto"),
    # Cazadora
    tal("Brazo lanzador", "+1 al ataque con armas arrojadizas y propulsores; su alcance aumenta a la mitad.", [V("ataque:dis", "+1")], efectos=[["system.bonos.atqDis", 1]], restriccion="Cazadora"),
    tal("Rastro de sangre", "Ventaja para rastrear a una criatura que hayas herido. Contra ella, +1 al daño hasta el final de la escena.", [V("habilidad:supervivencia", "ventaja", "rastrear presa herida")],
        restriccion="Cazadora"),
    tal("Disparo al ojo", "Una vez por combate, declara el ataque antes de tirar: si impactas, el objetivo queda cegado un asalto.", usos={"max": 1, "reinicio": "descanso"}, restriccion="Cazadora"),
    tal("Paciencia del acecho", "Si no te mueves en tu turno, tu siguiente ataque a distancia tiene ventaja.", [V("ataque:dis", "ventaja", "sin moverte")], restriccion="Cazadora"),
    tal("Golpe de gracia", "Contra criaturas derribadas, apresadas o a la mitad de sus PV o menos, tu crítico es con 19-20.", critico=19, restriccion="Cazadora"),
    tal("Despiece", "Tras una caza, obtienes el doble de comida y un trofeo extra (piel, colmillo o hueso) de la presa.", restriccion="Cazadora"),
    # Batidor
    tal("Pasos de humo", "Ventaja en Sombra. Si atacas sin ser visto, +1d6 al daño.", [V("habilidad:subterfugio", "ventaja"), V("dano:*", "+1d6", "sin ser visto")], restriccion="Batidor"),
    tal("Lector de huellas", "Ventaja para rastrear y para saber qué criatura pasó, cuántas eran y hace cuánto.", [V("habilidad:supervivencia", "ventaja", "rastrear")], restriccion="Batidor"),
    tal("Emboscada", "En el primer asalto de un combate, si la partida no fue sorprendida, tienes ventaja en el ataque y el objetivo no puede reaccionar contra ti.", restriccion="Batidor"),
    tal("Trepador", "Trepas a tu movimiento normal y nunca caes de un árbol o pared por un fallo en la prueba, salvo pifia.", restriccion="Batidor"),
    tal("Ojos de noche", "Ves con la luz de la luna y las estrellas como si fuera el atardecer.", restriccion="Batidor"),
    tal("Trampero", "En una hora preparas un foso, un lazo o una red. La primera criatura que cae queda apresada (o sufre 2d6 de daño en un foso con estacas).", restriccion="Batidor"),
    tal("Escurridizo", "+1 a la DEF contra criaturas más grandes que tú. Salir de su alcance no te expone a ataques.", restriccion="Batidor"),
    # Hablahumos
    tal("Ritos del humo", "Puedes pedir favores a los espíritus (Poderes y magia) gastando Aliento. Necesitas humo: una brasa, una hoguera o una antorcha a mano.", restriccion="Hablahumos"),
    tal("Cataplasma", "Con un descanso breve y musgo, raíces o grasa, una criatura recupera 1d6 + tu nivel PV. Cada criatura solo puede beneficiarse una vez al día.", restriccion="Hablahumos"),
    tal("Visión del humo", "Una vez al día, mirando el humo, haz una pregunta al Narrador sobre un peligro cercano; responde con una imagen sincera, aunque breve.",
        usos={"max": 1, "reinicio": "dia"}, restriccion="Hablahumos"),
    tal("Pintura de guerra", "Antes de un combate pintas a hasta tantos aliados como tu nivel: ventaja en su primera prueba contra el miedo o el Pavor de la escena.", restriccion="Hablahumos"),
    tal("Amigo de los espíritus", "+2 al Aliento máximo.", restriccion="Hablahumos"),
    tal("Curandera", "Tus cataplasmas y el rito Cerrar heridas curan 2 PV más; detienes la hemorragia y el veneno con una prueba de Memoria.", restriccion="Hablahumos"),
    tal("Mal de ojo", "Una vez al día, señalas a una criatura: desventaja en su siguiente tirada.", usos={"max": 1, "reinicio": "dia"}, restriccion="Hablahumos"),
    # Amigo de bestias
    tal("Vínculo salvaje", "Tienes una bestia compañera (elige una del Bestiario, sección Compañeras). Usa tu nivel como el suyo, actúa en tu turno y entiende órdenes simples. "
        "Si cae a 0 PV no muere salvo golpe de gracia: se recupera contigo al descansar.", restriccion="Amigo de bestias"),
    tal("Lengua de las bestias", "Ventaja en Clan para calmar, asustar o leer las intenciones de cualquier animal.", [V("habilidad:comunicacion", "ventaja", "con animales")], restriccion="Amigo de bestias"),
    tal("Jinete", "Puedes montar a tu compañera si es al menos de tu tamaño: moveos juntos a su movimiento y atacad los dos en el mismo turno.", restriccion="Amigo de bestias"),
    tal("Ataque a dúo", "Cuando tú y tu compañera impactáis al mismo objetivo en el mismo asalto, sumad +1d6 al último daño.", restriccion="Amigo de bestias"),
    tal("Guardián feroz", "Tu compañera gana +2 a la DEF mientras esté a tu lado y +1 al ataque contra quien te haya herido.", restriccion="Amigo de bestias"),
    tal("Lazo de sangre", "Como reacción, puedes recibir tú el daño que iba a sufrir tu compañera (o al revés).", restriccion="Amigo de bestias"),
    tal("Llamada", "Con el silbato o un grito, tu compañera acude desde cualquier lugar a menos de un día de camino; llega en 1d6 asaltos si está cerca.", restriccion="Amigo de bestias"),
    # Comunes
    tal("Cicatrices", "+3 PV máximos y +1 a la DEF contra el primer ataque de cada combate.", pvExtraInicial="3", comun=True),
    tal("Ojo para el fuego", "Enciendes fuego en un asalto aunque llueva. Tus antorchas duran el doble (tira su dado de uso una vez de cada dos).", comun=True),
    tal("Corredor", "+2 al movimiento y ventaja en pruebas para huir o perseguir.", efectos=[["system.bonos.mov", 2]], comun=True),
    tal("Sílex afilado", "Elige un arma: +1 al ataque con ella.", [V("ataque:*", "+1", "con el arma elegida")], comun=True),
    tal("Corazón de piedra", "Ventaja en las pruebas de Pavor ante criaturas gigantes.", [V("cordura", "ventaja", "criaturas gigantes")], comun=True),
]

PODERES = [
    dict(nombre=n, tipo="rito", recurso="aliento", coste=c, dano=d, curacion=cur, desc=txt)
    for n, c, d, cur, txt in [
        ("Humo cegador", 1, "", False, "Una nube espesa de 6 m llena el lugar durante tres asaltos: ataques a distancia a través de ella con desventaja; quienes estén dentro, cegados."),
        ("Cerrar heridas", 1, "1d6+@nivel", True, "Tocas a una criatura y recupera 1d6 + tu nivel PV. Detiene la hemorragia."),
        ("Canto del miedo", 2, "", False, "Las criaturas que te oigan y sean de nivel menor que el tuyo hacen una prueba de INS contra 10 + tu nivel o quedan con Miedo hasta que acabe la escena."),
        ("Espíritu del lobo", 1, "", False, "Un aliado gana ventaja en sus ataques durante tres asaltos."),
        ("Piel de corteza", 1, "", False, "Un aliado gana +2 a la DEF hasta el final de la escena."),
        ("Sueño de piedra", 2, "", False, "Una criatura de nivel igual o menor que el tuyo que falle una prueba de INS contra 10 + tu nivel cae dormida 1d6 asaltos o hasta recibir daño."),
        ("Fuego vivo", 2, "2d6", False, "Lanzas una lengua de fuego desde tu brasa a una criatura a 10 m. Prueba de ataque con SAB contra su DEF. Las bestias que no sean grandes huyen un asalto."),
        ("Hablar con huesos", 1, "", False, "Haces tres preguntas al espíritu que habita unos restos. Responde como lo haría en vida, sin mentir."),
        ("Voz de las bestias", 1, "", False, "Durante una escena entiendes a los animales y ellos a ti, aunque eso no los vuelve amables."),
        ("Llamar a la tormenta", 4, "3d6", False, "Solo a partir del nivel 5. Un rayo cae sobre una criatura al aire libre: 3d6 de daño (la mitad si supera una prueba de INS contra 10 + tu nivel)."),
    ]
]

EQUIPO = [
    # Armas
    arma("Cuchillo de sílex", "1d4", arrojadiza=True, alcance=6, precio="1", notas="Ligero. Se puede lanzar."),
    arma("Garrote", "1d6", precio="0", notas="Una rama gruesa con un nudo. Nadie se queda sin uno."),
    arma("Lanza de sílex", "1d6", arrojadiza=True, alcance=10, precio="2", notas="Se puede lanzar. Contra una criatura que carga hacia ti, si atacas primero, +2 al daño."),
    arma("Lanza larga de caza", "1d8", manos=2, precio="4", notas="A dos manos. Alcanza a 3 m: atacas antes a quien se acerca sin armas largas."),
    arma("Hacha de mano", "1d6", arrojadiza=True, alcance=6, precio="3", notas="Sílex atado a un mango corto."),
    arma("Gran hacha de piedra", "1d8+1", manos=2, precio="6", notas="A dos manos. Pesada y brutal."),
    arma("Maza de hueso de saurio", "1d10", manos=2, precio="8", notas="A dos manos. El fémur de algo enorme. −1 a la iniciativa."),
    arma("Mandíbula dentada", "1d6", precio="5", critico=19, notas="Una mandíbula de raptor con mango. Crítico con 19-20."),
    arma("Honda", "1d4", "dis", alcance=20, precio="1", notas="Las piedras no se agotan."),
    arma("Boleadoras", "1d4", "dis", alcance=15, precio="2", notas="Si impactas superando la DEF por 5 o más, el objetivo (de tu tamaño o menor) cae derribado."),
    arma("Propulsor y dardos", "1d6", "dis", alcance=30, dadoMunicion="d8", precio="4", notas="Lanzadardos de madera. Dado de munición d8."),
    arma("Arco tosco", "1d6", "dis", alcance=40, dadoMunicion="d6", precio="8", notas="Un invento nuevo y raro. Dado de munición d6."),
    arma("Cerbatana", "1d2", "dis", alcance=10, dadoMunicion="d6", precio="3", notas="Con dardo envenenado: prueba de CON contra 12 o 1d6 de daño más y Envenenado."),
    arma("Antorcha", "1d4", precio="0", notas="+1d4 de daño por fuego a criaturas sin pelo ni escamas gruesas. Las bestias que no sean grandes dudan: desventaja en su primer ataque contra quien la empuña."),
    # Protecciones
    armadura("Pieles curtidas", 1, tipo="ligera", precio="3"),
    armadura("Pieles gruesas de mamut", 2, tipo="media", precio="8", movMax=10),
    armadura("Peto de hueso trenzado", 2, tipo="media", precio="10"),
    armadura("Coraza de escamas de saurio", 3, tipo="pesada", precio="25", movMax=9),
    armadura("Escudo de caparazón", 1, tipo="escudo", precio="5"),
    # Objetos
    equipo("Haz de antorchas", "1", dadoUso="d6", notas="Seis horas de luz en un buen haz. Tira el dado de uso cada hora."),
    equipo("Brasa en cuerno", "4", dadoUso="d8", notas="Un cuerno hueco con brasas vivas y musgo: llevar el fuego de una hoguera a otra. Tira el dado de uso cada día."),
    equipo("Pedernal y yesca", "2", notas="Encender fuego lleva un turno de exploración (o un asalto con el talento Ojo para el fuego)."),
    equipo("Carne ahumada", "1", dadoUso="d6", notas="Raciones para varios días. Tira el dado de uso cada día que comas de ella."),
    equipo("Odre de agua", "1", dadoUso="d6", notas="Tira el dado de uso cada día de marcha sin agua cerca."),
    equipo("Cuerda de tripa", "2", notas="15 m de cuerda trenzada."),
    equipo("Red de fibras", "3", notas="Lanzada (alcance 6): una criatura de tu tamaño o menor queda apresada si falla una prueba de DES contra 12."),
    equipo("Cataplasma de musgo", "2", cura="1d4", usos=3, notas="Cura 1d4 PV y detiene la hemorragia. Tres usos."),
    equipo("Raíz amarga", "2", usos=2, notas="Masticada, da ventaja contra un veneno durante una hora. Dos usos."),
    equipo("Pintura de ocre", "1", usos=3, notas="Pintura de guerra: ventaja en una prueba de miedo o Pavor. Tres usos."),
    equipo("Silbato de hueso", "1", notas="Se oye a un kilómetro. Las bestias compañeras lo reconocen."),
    equipo("Bolsa de piel", "1", notas="Lleva hasta 5 bultos de cosas pequeñas."),
    equipo("Tambor de piel", "3", notas="Ventaja en Clan para reunir, asustar o dar órdenes a distancia."),
    equipo("Huevo de saurio", "10", notas="Alimento para una partida entera o un trueque excelente. Su madre lo buscará."),
    equipo("Colmillo de tirano", "20", notas="Trofeo. Quien lo lleva tiene ventaja para impresionar o intimidar a otras tribus."),
    equipo("Grasa para el frío", "2", dadoUso="d6", notas="Untada en la piel, ventaja contra el frío durante un día."),
]

# Bestiario: nivel N ≈ un Salvaje de nivel N. ATQ = N; PV ≈ Nd8; DEF 11-17 según cuero y tamaño.
# Ajustado con tools/saurio/simular.py (ver docs/viejo-saurio-balance.md).
BESTIARIO = [
    # Pequeños y manadas
    pnj("Enjambre de compsos", 1, 7, 1, 12, [A("Mordiscos", "1d4", notas="Enjambre: ataca a todos los adyacentes")], mov=14,
        notas="Una marea de lagartos del tamaño de gallinas. Mitad de daño de armas que no sean de área o fuego; se dispersa a la mitad de PV."),
    pnj("Carroñero alado", 1, 6, 1, 13, [A("Picotazo", "1d6")], mov=18, notas="Pterosaurio pequeño que sigue a los cazadores para robarles. Vuela. Huye a la mitad de PV."),
    pnj("Rapaz de los juncos", 2, 9, 2, 14, [A("Garra", "1d6"), A("Mordisco", "1d3")], mov=16,
        notas="Cazador del tamaño de un niño, siempre en grupo. Ventaja al atacar si otro rapaz está junto a su presa."),
    pnj("Lobo terrible", 2, 10, 2, 13, [A("Mordisco", "1d6", notas="Derriba si supera la DEF por 5")], mov=15, notas="Manadas de seis a diez. Huyen si cae el jefe de la manada."),
    pnj("Murciélago sanguino", 2, 8, 2, 14, [A("Mordisco", "1d6", notas="Sangrando")], mov=18, notas="Del tamaño de un perro, cazan en nubes en las cuevas. Vuela. Odia el fuego: desventaja contra quien lleve antorcha."),
    pnj("Simio de la niebla", 2, 10, 2, 12, [A("Garrote", "1d6"), A("Piedra lanzada", "1d4")], mov=12,
        notas="Casi humanos, cubiertos de pelo gris; roban crías y fuego. Lanzan piedras desde los árboles."),
    pnj("Infectado de la fiebre verde", 2, 11, 2, 11, [A("Arañazo", "1d6", notas="CON contra 12 o Infectado")], mov=10,
        notas="Simios o humanos con los ojos verdes y espuma en la boca. No sienten dolor: no huyen nunca. El fuego los hace retroceder."),
    # Medianos
    pnj("Serpiente del río", 3, 13, 3, 13, [A("Mordisco", "1d8", notas="y apresa"), A("Constricción", "1d6", notas="solo a quien tenga apresado")], mov=12,
        notas="Seis metros de músculo bajo el agua turbia. Arrastra a su presa al fondo."),
    pnj("Cazador de la tribu rival", 1, 6, 1, 12, [A("Lanza de sílex", "1d6")], mov=12, notas="Va en partidas de cuatro a ocho. Huyen si cae la mitad."),
    pnj("Guerrero veterano del clan", 3, 15, 3, 13, [A("Gran hacha de piedra", "1d8+1")], mov=12, notas="Cubierto de cicatrices y pintura roja. Lucha hasta el final si su jefe mira."),
    pnj("Hablahumos enemigo", 4, 16, 4, 12, [A("Dardo envenenado", "1d6", notas="CON contra 12 o 1d6 más y Envenenado"), A("Maldición", "—", notas="INS contra 14 o Aturdido un asalto")], mov=12,
        notas="Usa los ritos Humo cegador, Canto del miedo y Fuego vivo (2d6), una vez cada uno por combate."),
    pnj("Garra de hoz", 4, 18, 4, 14, [A("Garra de hoz", "1d6+1"), A("Mordisco", "1d4")], mov=16,
        notas="Raptor del tamaño de un caballo, con una garra curva en cada pata. Salta sobre su presa: ventaja en el primer ataque si carga."),
    pnj("Terror del cielo", 4, 18, 4, 13, [A("Picotazo", "1d8", notas="Si impacta a una criatura pequeña o mediana, puede llevársela volando")], mov=20,
        notas="Pterosaurio enorme. Vuela; ataca en picado desde el sol (desventaja para verlo venir)."),
    pnj("Tigre de colmillos de sable", 5, 22, 5, 14, [A("Zarpazo", "1d4"), A("Mordisco", "1d8", notas="Crítico con 19-20")], mov=15,
        notas="Acecha durante horas. Si sorprende, su primer mordisco tiene ventaja."),
    pnj("Oso cavernario", 5, 24, 5, 13, [A("Zarpazo", "1d6"), A("Zarpazo", "1d6")], mov=12, notas="Defiende su cueva hasta la muerte. Si impacta con los dos zarpazos, apresa."),
    pnj("Jefe de guerra", 5, 22, 5, 14, [A("Maza de hueso de saurio", "1d8+1")], mov=12,
        notas="Una vez por combate, su grito da +1 al ataque a todos los suyos durante tres asaltos. Si cae, sus guerreros hacen prueba de moral."),
    pnj("Joven tirano", 5, 22, 5, 14, [A("Mordisco", "1d10+1")], mov=16, notas="Aún no ha crecido del todo, y ya mata a todo lo que se mueve. Pavor: SAB contra 12 (1d2)."),
    # Grandes
    pnj("Cocodrilo titán", 6, 29, 6, 16, [A("Mordisco", "2d6", notas="Apresa y arrastra al agua")], mov=10,
        notas="Doce metros de escamas que esperan en los vados. Pavor: SAB contra 13 (1d3). Bajo el agua, ventaja en sus ataques."),
    pnj("Acorazado de cola de maza", 6, 30, 6, 17, [A("Coletazo", "2d6", notas="INS contra 13 o Aturdido")], mov=8,
        notas="Herbívoro acorazado; no ataca si no lo provocan. Su vientre es su única zona blanda (+2 al daño si alguien está derribado bajo él)."),
    pnj("Cornudo de tres cuernos", 7, 33, 7, 15, [A("Embestida", "2d6", notas="Derriba"), A("Pisotón", "1d6")], mov=12,
        notas="Territorial y rápido para su tamaño. Carga en línea recta: todos los que estén en su camino hacen una prueba de DES contra 14 o reciben la embestida. Pavor: SAB contra 13 (1d3)."),
    pnj("Mamut lanudo", 8, 38, 8, 14, [A("Colmillos", "2d6"), A("Pisotón", "1d8")], mov=12,
        notas="Las manadas protegen a sus crías. Cazarlo alimenta a una tribu un invierno entero. Pavor: SAB contra 13 (1d3)."),
    pnj("Rey tirano", 9, 44, 9, 15, [A("Mordisco", "2d8", notas="Apresa"), A("Pisotón", "1d8")], mov=16,
        notas="El señor de la llanura. Rugido (una vez por combate): todos los que lo oigan hacen una prueba de Pavor contra 15 (1d4). Mientras tiene a alguien apresado, solo pisotea."),
    pnj("Cuello largo", 10, 46, 10, 13, [A("Pisotón", "2d6", notas="Todos los adyacentes"), A("Coletazo", "1d10", notas="Derriba")], mov=10,
        notas="Una montaña que camina. Pacífico salvo si la manada se asusta: entonces es una estampida. Pavor: SAB contra 14 (1d4)."),
    pnj("Coloso de ceniza", 12, 60, 12, 17, [A("Mordisco ardiente", "3d8", notas="Fuego"), A("Coletazo", "2d10", notas="Todos los adyacentes, derriba")], mov=14,
        notas="Un saurio negro que duerme dentro del volcán y despierta cuando la montaña tiembla. Inmune al fuego. Pavor: SAB contra 16 (1d6). Leyenda, no un encuentro."),
    # Compañeras (para el talento Vínculo salvaje: usan el nivel del Amigo de bestias)
    pnj("Compañera: cría de tirano", 1, 10, 1, 13, [A("Mordisco", "1d8")], mov=14,
        notas="Bestia compañera. Sube de nivel con su Amigo de bestias: +1 ATQ y +5 PV por nivel; a nivel 5 su mordisco pasa a 2d6 y puede llevar jinete. Pavor para quien no la conozca."),
    pnj("Compañera: rapaz domado", 1, 8, 1, 14, [A("Garra", "1d6")], mov=16,
        notas="Bestia compañera. Sube de nivel con su Amigo de bestias: +1 ATQ y +4 PV por nivel; a nivel 4 gana un segundo ataque (Mordisco 1d4). Rastrea por el olor con ventaja."),
    pnj("Compañera: lobo de la tribu", 1, 8, 1, 13, [A("Mordisco", "1d6", notas="Derriba si supera la DEF por 5")], mov=15,
        notas="Bestia compañera. Sube de nivel con su Amigo de bestias: +1 ATQ y +4 PV por nivel. Avisa siempre de las emboscadas: la partida no puede ser sorprendida."),
    pnj("Compañera: cornudo joven", 1, 12, 1, 14, [A("Embestida", "1d6", notas="Derriba")], mov=12,
        notas="Bestia compañera. Sube de nivel con su Amigo de bestias: +1 ATQ y +6 PV por nivel; a nivel 4 su embestida pasa a 1d10 y puede llevar jinete."),
]

# Horror: prueba de SAB al verlas por primera vez (dificultad, pérdida)
HORROR = {"Infectado de la fiebre verde": (11, "1d3"), "Hablahumos enemigo": (11, "1d3"), "Joven tirano": (11, "1d3"), "Cocodrilo titán": (12, "1d4"),
          "Rey tirano": (14, "1d4"), "Cuello largo": (12, "1d3"), "Coloso de ceniza": (17, "1d6")}
for _b in BESTIARIO:
    if _b["nombre"] in HORROR:
        _b["cordura"] = {"dificultad": HORROR[_b["nombre"]][0], "perdida": HORROR[_b["nombre"]][1]}

TABLAS = [
    {"nombre": "Encuentros en la llanura", "formula": "1d12", "resultados": [
        [1, 1, "Rastro fresco de un Rey tirano: huellas del tamaño de una persona.", ""], [2, 2, "Manada de Cuellos largos pastando; un paso en falso y estampida.", ""],
        [3, 3, "1d6+2 Rapaces de los juncos acechando a una presa herida.", ""], [4, 4, "Una partida de 1d6+3 Cazadores de una tribu rival.", ""],
        [5, 5, "Un Cornudo de tres cuernos con su cría. No le gusta que la miren.", ""], [6, 6, "Carroñeros alados sobre un cadáver: carne, si no llega nadie más.", ""],
        [7, 7, "Manada de mamuts camino del río.", ""], [8, 8, "Un Joven tirano que todavía no sabe cazar bien… y lo está aprendiendo con vosotros.", ""],
        [9, 9, "Un Terror del cielo traza círculos sobre la partida.", ""], [10, 10, "Lobos terribles (2d4) siguen a la partida a distancia.", ""],
        [11, 11, "Un huevo de saurio abandonado… ¿o no?", ""], [12, 12, "Humo en el horizonte: una tribu, un incendio o un volcán despertando.", ""]]},
    {"nombre": "Encuentros en la selva", "formula": "1d12", "resultados": [
        [1, 1, "Enjambre de compsos atraído por la sangre.", ""], [2, 2, "Simios de la niebla (1d6+1) que quieren vuestro fuego.", ""],
        [3, 3, "Serpiente del río bajo un tronco caído que hace de puente.", ""], [4, 4, "Garra de hoz siguiendo a la partida desde los helechos.", ""],
        [5, 5, "Un poblado de la Gente del árbol: os observan desde las copas.", ""], [6, 6, "Setas brillantes: comida, veneno o visiones (Memoria contra 14).", ""],
        [7, 7, "Tigre de colmillos de sable al acecho junto a una charca.", ""], [8, 8, "Infectados de la fiebre verde (1d4+1) entre los árboles.", ""],
        [9, 9, "Murciélagos sanguinos en una cueva que parecía un buen refugio.", ""], [10, 10, "Un Hablahumos enemigo y sus guerreros celebran un rito.", ""],
        [11, 11, "Un Oso cavernario defiende su madriguera.", ""], [12, 12, "Ruinas de piedra que nadie de vuestra tribu sabe quién levantó.", ""]]},
    {"nombre": "Peligros del camino", "formula": "1d8", "resultados": [
        [1, 1, "Tormenta de rayos: hay que buscar refugio o arriesgarse a que el fuego del cielo caiga cerca.", ""],
        [2, 2, "Estampida: prueba de DES contra 14 o 2d6 de daño.", ""], [3, 3, "Temblor de tierra: el camino se abre y algo despierta.", ""],
        [4, 4, "Río crecido: cruzar exige FUE contra 14 o perder un objeto.", ""], [5, 5, "Niebla espesa durante un día: desventaja en Instinto y Monte.", ""],
        [6, 6, "Frío repentino: CON contra 12 o un nivel de agotamiento (desventaja en todo hasta descansar al calor).", ""],
        [7, 7, "Fiebre: alguien de la partida enferma (CON contra 12 o 1d4 de daño cada día hasta curarse).", ""], [8, 8, "Hambre: los animales han huido; tirad el dado de uso de la comida dos veces.", ""]]},
    {"nombre": "Reacción de las bestias", "formula": "2d6", "resultados": [
        [2, 3, "Ataca sin dudar.", ""], [4, 6, "Hostil: amenaza, rodea y ataca si alguien se acerca o muestra debilidad.", ""],
        [7, 9, "Indecisa: observa. Comida, fuego o una retirada lenta pueden evitar la pelea.", ""], [10, 11, "Indiferente: sigue a lo suyo.", ""],
        [12, 12, "Curiosa: se acerca. Un Amigo de bestias tendría su oportunidad.", ""]]},
    {"nombre": "Botín de la presa", "formula": "1d8", "resultados": [
        [1, 2, "Carne para 1d6 días (dado de uso d6 de carne ahumada si se ahúma).", ""], [3, 4, "Una piel buena (5 colmillos de trueque).", ""],
        [5, 5, "Huesos largos para armas o una maza de hueso.", ""], [6, 6, "Grasa para el frío (dado de uso d6).", ""],
        [7, 7, "Colmillos y garras: 1d6 colmillos de trueque.", ""], [8, 8, "Un trofeo memorable (ventaja para impresionar a otra tribu).", ""]]},
    {"nombre": "Augurios del humo", "formula": "1d6", "resultados": [
        [1, 1, "Humo negro que baja: mal día para cazar.", ""], [2, 2, "Humo que se parte en dos: la partida se separará.", ""],
        [3, 3, "Humo que dibuja un ala: algo vigila desde arriba.", ""], [4, 4, "Humo recto hacia el cielo: los espíritus están de vuestro lado (1 Furia extra hoy).", ""],
        [5, 5, "Humo que huele a carne: hay presa cerca.", ""], [6, 6, "Humo rojo: sangre antes del anochecer.", ""]]},
]

REGLAS = [
    ('El fuego del clan', FUENTE,
     '<p>El grupo comparte el <strong>Fuego del clan</strong> (hoja de grupo): empieza con un punto por miembro. Se gasta 1 para que cualquiera repita una tirada en la que todo el clan se juega algo, o para que un miembro caído se levante con 1 PV. Al cerrar cada sesión, el fuego se aviva de nuevo: vuelve a un punto por miembro.</p>'),
    ("Fuego y sílex", FUENTE, "<p>El fuego es la mayor riqueza de la partida. Una brasa viva en un cuerno permite encender una hoguera en un turno; con pedernal y yesca hace falta un turno de exploración y no funciona bajo la lluvia.</p>"
     "<p>Las bestias que no sean grandes respetan el fuego: desventaja en su primer ataque contra quien empuñe una antorcha. Las criaturas grandes solo se enfurecen.</p>"),
    ("Hambre, sed y frío", FUENTE, "<p>La comida, el agua, las antorchas y la grasa usan <strong>dados de uso</strong>: tira el dado cuando se consuma (cada día o cada hora); con 1 o 2, baja un paso (d8 → d6 → d4). Con 1 o 2 en un d4, se acaba.</p>"
     "<p>Un día sin comer o sin agua: prueba de CON contra 12 o desventaja en todo hasta comer y descansar. Dos días seguidos: 1d4 de daño por día.</p>"),
    ("Trueque", FUENTE, "<p>No hay monedas. Los precios están en <strong>colmillos</strong>, una medida de valor para comparar: una comida vale 1, una buena piel 5, un huevo de saurio 10 y un colmillo de tirano 20. Cada tribu valora las cosas a su manera.</p>"),
    ("La bestia compañera", FUENTE, "<p>El talento <em>Vínculo salvaje</em> da al Amigo de bestias una compañera del Bestiario (sección Compañeras). Usa el nivel de su Amigo de bestias y sube con él según su nota.</p>"
     "<p>Actúa en el turno de su Amigo de bestias, entiende órdenes simples (ataca, quieto, ven, busca) y nunca abandona a su Amigo salvo que este caiga. Si llega a 0 PV queda fuera de combate, no muerta, salvo que alguien la remate.</p>"
     "<p>Otros Salvajes pueden ganarse a una bestia con tiempo, comida y una prueba de Clan contra 14 + su nivel, pero sin las ventajas del talento.</p>"),
    ("Pavor ante lo gigante", FUENTE, "<p>Las criaturas con <em>Pavor</em> en su nota piden una prueba de SAB la primera vez que se las ve de cerca. Si se falla, se pierde la SAB indicada (temporal) y se sufre Miedo un asalto. Con un 6 en el dado de pérdida, 1 punto es permanente.</p>"),
    ("Criaturas enormes", FUENTE, "<p>Los ataques marcados como «todos los adyacentes» golpean a cada criatura junto a la bestia con una sola tirada. Contra una criatura enorme, trepar por su lomo (DES contra 14) permite atacar con ventaja a su cuello o sus ojos.</p>"),
    ("Cazar y despiezar", FUENTE, "<p>Una caza con éxito da comida y materiales: tira en la tabla <em>Botín de la presa</em>. Las criaturas grandes dan el doble; las enormes, para toda una tribu.</p>"),
    ("Balance del bestiario", FUENTE, "<p>Un encuentro <strong>estándar</strong> para cuatro Salvajes de nivel N son unas cuatro criaturas de nivel N, o dos de nivel N+2. Una criatura sola de nivel N+2 a N+5 es un encuentro <strong>de jefe</strong>: la partida suele ganar, pero alguien puede caer.</p>"
     "<p>Las cifras se han ajustado con simulaciones de miles de combates; el informe completo está en el repositorio del sistema.</p>"),
]

# Iconos de game-icons.net por nombre (se tintan con la paleta de Viejo Saurio)
ICONOS = {
    "Gente de hueso ancho": "delapouite/caveman", "Gente de paso largo": "lorc/run", "Gente del árbol": "delapouite/vines",
    "Bruto": "delapouite/bone-mace", "Cazadora": "lorc/thrown-spear", "Batidor": "delapouite/velociraptor-tracks", "Hablahumos": "delapouite/fire-shrine",
    "Amigo de bestias": "lorc/dinosaur-rex",
    "Cuchillo de sílex": "delapouite/bone-knife", "Garrote": "delapouite/wood-club", "Lanza de sílex": "lorc/stone-spear", "Lanza larga de caza": "lorc/barbed-spear",
    "Hacha de mano": "lorc/stone-axe", "Gran hacha de piedra": "lorc/stone-axe", "Maza de hueso de saurio": "delapouite/bone-mace", "Mandíbula dentada": "lorc/jawbone",
    "Honda": "delapouite/sling", "Boleadoras": "delapouite/hunting-bolas", "Propulsor y dardos": "delapouite/spear-feather", "Arco tosco": "delapouite/bow-arrow",
    "Cerbatana": "lorc/dripping-stone", "Antorcha": "delapouite/primitive-torch",
    "Pieles curtidas": "delapouite/animal-hide", "Pieles gruesas de mamut": "delapouite/fur-shirt", "Peto de hueso trenzado": "delapouite/tribal-gear",
    "Coraza de escamas de saurio": "delapouite/stegosaurus-scales", "Escudo de caparazón": "delapouite/tribal-shield",
    "Haz de antorchas": "delapouite/primitive-torch", "Brasa en cuerno": "lorc/small-fire", "Pedernal y yesca": "delapouite/flint-spark", "Carne ahumada": "lorc/meat",
    "Odre de agua": "delapouite/waterskin", "Cuerda de tripa": "delapouite/rope-coil", "Red de fibras": "delapouite/bug-net", "Cataplasma de musgo": "delapouite/herbs-bundle",
    "Raíz amarga": "delapouite/oak-leaf", "Pintura de ocre": "delapouite/paint-brush", "Silbato de hueso": "delapouite/primitive-necklace", "Bolsa de piel": "delapouite/shoulder-bag",
    "Tambor de piel": "delapouite/drum", "Huevo de saurio": "lorc/dinosaur-egg", "Colmillo de tirano": "lorc/fangs-circle", "Grasa para el frío": "lorc/fire-bowl",
    "Enjambre de compsos": "delapouite/ninja-velociraptor", "Carroñero alado": "delapouite/pterodactylus", "Rapaz de los juncos": "delapouite/velociraptor",
    "Lobo terrible": "lorc/wolf-head", "Murciélago sanguino": "delapouite/swamp-bat", "Simio de la niebla": "delapouite/gorilla",
    "Infectado de la fiebre verde": "lorc/infested-mass", "Serpiente del río": "delapouite/sand-snake", "Cazador de la tribu rival": "lorc/thrown-spear",
    "Guerrero veterano del clan": "delapouite/caveman", "Hablahumos enemigo": "delapouite/skull-staff", "Garra de hoz": "delapouite/velociraptor",
    "Terror del cielo": "delapouite/pterodactylus", "Tigre de colmillos de sable": "delapouite/saber-toothed-cat-head", "Oso cavernario": "delapouite/bear-head",
    "Jefe de guerra": "lorc/tribal-mask", "Joven tirano": "lorc/dinosaur-rex", "Cocodrilo titán": "lorc/croc-jaws",
    "Acorazado de cola de maza": "delapouite/stegosaurus-scales", "Cornudo de tres cuernos": "delapouite/triceratops-head", "Mamut lanudo": "delapouite/mammoth",
    "Rey tirano": "delapouite/t-rex-skull", "Cuello largo": "delapouite/sauropod-head", "Coloso de ceniza": "delapouite/smoking-volcano",
    "Compañera: cría de tirano": "lorc/dinosaur-rex", "Compañera: rapaz domado": "delapouite/velociraptor", "Compañera: lobo de la tribu": "lorc/wolf-howl",
    "Compañera: cornudo joven": "delapouite/triceratops-head",
}
ICONOS_PESTANA = {"ficha": "lorc/hand", "talentos": "lorc/claw-slashes", "equipo": "lorc/stone-axe", "secuelas": "lorc/scar-wound",
                  "progresion": "lorc/footprint", "bio": "delapouite/paint-brush", "efectos": "lorc/spiral-bloom", "perfil": "lorc/fangs-circle",
                  "objetos": "delapouite/shoulder-bag", "notas": "delapouite/cave-entrance"}
ICONO_TALENTO = "lorc/claw-slashes"
ICONO_RITO = "lorc/fire-silhouette"
ICONO_TABLA = "delapouite/cave-entrance"

# Diario explicativo (Forja → Diario): páginas propias + guía de reglas generada por el sistema
AMB["diario"] = {"titulo": "Guía del Salvaje", "reglas": True, "paginas": [
    {"titulo": "Bienvenida: antes de las palabras", "html":
     "<p>En <strong>Viejo Saurio</strong> interpretáis a Salvajes: personas de un tiempo en el que el fuego es un secreto recién robado, el sílex es la mejor herramienta conocida y los lagartos gigantes todavía mandan sobre la tierra.</p>"
     "<p>No hay reinos, ni monedas, ni escritura. Hay hambre, frío, tribus rivales y bestias que pueden tragarse a un hombre entero. Ganar no es acumular tesoros: es <strong>volver vivos a la hoguera</strong>, con carne para el clan y una historia que pintar en la roca.</p>"
     "<h2>El tono</h2><ul><li><strong>Pocas palabras.</strong> Los Salvajes se entienden con gestos, gritos y miradas. Describid con los sentidos: olor a sangre, crujido de ramas, calor del lomo de una bestia.</li>"
     "<li><strong>La naturaleza no es justa.</strong> Un tirano no es un enemigo que haya que derrotar: es una tormenta con dientes. A veces lo listo es esconderse.</li>"
     "<li><strong>Confiar cuesta.</strong> Entre una persona y una bestia, o entre dos clanes, la confianza se gana con hechos, no con palabras.</li></ul>"},
    {"titulo": "Cómo es una partida", "html":
     "<p>Una sesión típica sigue este ciclo:</p><ol>"
     "<li><strong>Una necesidad.</strong> El clan pasa hambre, una manada se acerca, alguien ha robado el fuego, la fiebre verde se extiende.</li>"
     "<li><strong>El viaje.</strong> Llanura, selva o montaña. El Narrador tira en las tablas de encuentros y peligros; cada día cuesta comida y agua, y las antorchas se apagan (dado de uso).</li>"
     "<li><strong>El encuentro.</strong> Antes de pelear se tira la <em>reacción de las bestias</em>: muchas solo quieren que os vayáis. Huir, rodear o distraer son opciones tan válidas como luchar.</li>"
     "<li><strong>La caza o el botín.</strong> Despiezar una presa da carne, pieles, hueso y colmillos, que son la moneda del trueque.</li>"
     "<li><strong>La hoguera.</strong> Se descansa, se recupera Furia, se curan heridas y se cuenta lo vivido. Quien hizo algo memorable gana Hazañas.</li></ol>"
     "<h2>Lo que hay que vigilar</h2><p><strong>Fuego, comida y agua.</strong> Sin ellos llega el agotamiento antes que cualquier colmillo. El compendio de equipo tiene antorchas, carne ahumada y odres con dado de uso: cuando el dado saca 1-2, baja un escalón.</p>"},
    {"titulo": "Las sendas y la bestia compañera", "html":
     "<p>Cada Salvaje elige un <strong>linaje</strong> (de dónde viene su gente) y una <strong>senda</strong> (lo que hace por el clan):</p><ul>"
     "<li><strong>Bruto:</strong> el que se pone delante. Más vida, golpes que derriban y Furia para no caer.</li>"
     "<li><strong>Cazadora:</strong> lanzas, arcos y paciencia. Mata de lejos y lee las huellas.</li>"
     "<li><strong>Batidor:</strong> rápido y silencioso; golpea primero, desde la sombra.</li>"
     "<li><strong>Hablahumos:</strong> lee el humo y los sueños, cura y ejecuta ritos con su Aliento.</li>"
     "<li><strong>Amigo de bestias:</strong> comparte la vida con una bestia que crece con él.</li></ul>"
     "<p>La <strong>bestia compañera</strong> tiene su propia ficha en el bestiario (sección Compañeras). Actúa en el turno de su amigo, entiende órdenes sencillas y, si la tratan mal, puede marcharse.</p>"},
    {"titulo": "Consejos para el Narrador", "html":
     "<ul><li><strong>Anuncia el peligro.</strong> Las huellas, el silencio repentino de los pájaros o los huesos roídos avisan antes de que llegue lo grande.</li>"
     "<li><strong>Usa la tabla de reacción.</strong> Una bestia herida o con crías se comporta distinto que una saciada.</li>"
     "<li><strong>Escala con cabeza.</strong> Cuatro criaturas del nivel del grupo son un combate duro pero justo; una criatura de dos a cinco niveles más es un jefe. Las cifras están comprobadas por simulación (página «Balance del bestiario» en el diario de reglas).</li>"
     "<li><strong>El Coloso de ceniza no se vence.</strong> Es un desastre natural con patas: sirve para huir, no para luchar.</li>"
     "<li><strong>Premia las ideas.</strong> Una trampa de foso, una estampida provocada o el fuego bien usado deberían cambiar el combate más que un buen dado.</li></ul>"},
]}

PAQUETE = {"carpeta": "viejo-saurio", "iconos": "saurio", "paleta": ("#7a2416", "#f0dfbf"), "emblema": ("lorc/dinosaur-rex", .78)}
