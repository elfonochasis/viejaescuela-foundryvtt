# Viejo Misterio — Vieja Escuela en el siglo XIX: investigación de lo sobrenatural y criaturas del folclore.
# Contenido original de la Forja. Se inspira en el género (horror folclórico, gótico decimonónico, cazadores de lo oculto)
# y en el folclore europeo e ibérico de dominio público, sin copiar textos ni mecánicas de ninguna obra.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "generador"))
from content.common import tal, arma, armadura, equipo, pnj, A, H, V, prog_tabla, MOD_CLASICA

FUENTE = "Viejo Misterio (Forja)"

AMB = {
    "id": "misterio", "nombre": "Viejo Misterio", "corto": "Viejo Misterio", "genero": "Horror folclórico decimonónico", "tema": "misterio",
    "version": "1.0.0", "licencia": "OGL 1.0a (reglas de Vieja Escuela) · contenido original de la Forja",
    "descripcion": "1879. El ferrocarril llega a valles donde todavía se deja leche en la ventana para los trasgos. Los socios de la Linterna, una sociedad "
                   "discreta de estudiosos, médicos y gente con un pasado que no cuentan, acuden allí donde la ciencia no tiene respuesta: "
                   "investigan, descubren qué hay detrás y deciden si hay que expulsarlo, apaciguarlo o dejarlo en paz.",
    "emblema": "systems/vieja-escuela-ve/icons/emblemas/misterio.svg",
    "aspecto": {"iconos": {k: f"systems/vieja-escuela-ve/icons/misterio/ui/{k}.svg" for k in
                           ("ficha", "talentos", "equipo", "secuelas", "progresion", "bio", "efectos", "perfil", "objetos", "notas")}},
    "terminos": {"critico": "¡Revelación!", "pifia": "Mal presagio", "poderes": "Ritos", "dj": "Archivero", "djLargo": "Archivero de la Linterna", "pj": "Socio", "pjs": "Socios", "grupo": "Linterna", "moneda": "pesetas",
                 "nivel": "nivel", "asalto": "asalto", "asaltos": "asaltos", "turno": "turno", "rotuloPx": "Casos"},
    "atributos": {"metodo": "3d6x7", "tabla": MOD_CLASICA},
    # Los seis ámbitos de siempre con el vocabulario de la investigación decimonónica
    "habilidades": {"lista": [
        H("alerta", "Observación", "Encontrar pistas y huellas, registrar una estancia, oír pasos en el desván, notar que algo os vigila, ver que alguien miente"),
        H("comunicacion", "Sociedad", "Interrogar a testigos, sonsacar al párroco, mentir, convencer, moverse en salones y en tabernas, conseguir rumores"),
        H("manipulacion", "Oficio", "Forzar cerraduras, química y fotografía, mecanismos y relojería, desactivar trampas, falsificar, hurtar"),
        H("erudicion", "Saber", "Folclore y leyendas, historia, latín y lenguas muertas, medicina, ciencias, bibliotecas, archivos parroquiales"),
        H("subterfugio", "Sigilo", "Seguir a alguien sin ser visto, esconderse, entrar donde no se debe, disfrazarse, pasar desapercibido"),
        H("supervivencia", "Intemperie", "Orientarse en el monte y en la niebla, rastrear, montar a caballo, aguantar frío y lluvia, leer el tiempo y los animales")],
        "puntos": "4", "maxCreacion": 1, "max": 10, "porNivel": 2},
    "dificultad": {"base": 11, "escala": [["Con calma y buena luz", 11], ["Con prisa, de noche o bajo presión", 14], ["Frente a lo que no debería existir", 17],
                                          ["Más allá de lo humano", 20]]},
    "ejes": [{"key": "procedencia", "label": "Pasado"}, {"key": "clase", "label": "Oficio", "principal": True}],
    "progresion": {"campos": [{"key": "atq", "label": "Ataque", "abbr": "ATQ"}, {"key": "ins", "label": "Instintos", "abbr": "INS"},
                              {"key": "vol", "label": "Voluntad", "abbr": "VOL"}]},
    "reglas": {"pvInicial": "dgMax+con", "pvSubida": "dg", "defensa": {"modo": "mod", "base": 10}, "objetivoAtaque": "def",
               "atq": True, "ins": True, "mov": 10, "px": "10", "carga": "@atributos.fue.valor", "iniciativa": "1d20+des", "critico": 20, "nivelMax": 10,
               "ventajaExtrema": True, "descansoPV": "@nivel", "pxSesion": "1-3", "vendas": "1d4", "muerteAsaltos": 6, "coberturaParcial": 4,
               "notaNiveles": "+1 a un atributo en los niveles 4 y 8. Talento nuevo en los niveles 3, 6 y 9. Trasfondo nuevo en los niveles 5 y 10."},
    "destacado": "vision",
    "subsistemas": {"debilidades": True, "grupo": {"tipo": "sociedad", "recurso": "Prestigio de la Linterna", "abbr": "PRE", "baseNombre": "Sede", "relleno": "manual"}, "trasfondosNombrados": ["Lo que vi", "Mi secreto", "Por qué sigo"]},
    "recursos": [
        {"key": "vision", "label": "Visión", "abbr": "VIS", "max": "1+floor(@nivel/3)", "reinicio": "sesion", "uso": "gasto", "barra": False,
         "nota": "Gasta 1 para que el Archivero te diga algo cierto sobre lo sobrenatural que tienes delante (qué es, qué quiere o qué lo daña) "
                 "o para repetir una prueba de horror. Se recupera al empezar cada sesión."},
        {"key": "voluntad", "label": "Voluntad", "abbr": "VOL", "max": "@prog.vol + @mods.sab", "reinicio": "descanso", "uso": "gasto", "barra": True, "soloSi": "prog.vol",
         "nota": "La fuerza que el Ocultista pone en sus ritos. Se recupera con un descanso largo."}],
    # Horror clásico: SAB contra la dificultad de la criatura; un 6 en la pérdida deja una marca permanente
    "cordura": {"modo": "sab", "perdida": "1d6", "permanente": 6},
    "estados": ["incapacitado", "estabilizado", "herido", "aturdido", "derribado", "sorprendido", "cobertura-parcial", "apuntando", "sangrando",
                "envenenado", "hechizado", "miedo", "paralizado-miedo", "huida", "cegado", "controlado-mental", "ebrio", "sobrecargado"],
    "dinero": {"modo": "monedas", "formula": "3d6*10", "moneda": "pesetas",
               "divisas": "Una peseta son cuatro reales o cien céntimos. Un jornal ronda las dos pesetas; una noche de fonda, una; un billete de tren de primera, veinte."},
    "pnj": {"generador": {"atq": "@n", "ins": "@n", "pv": "@nd8", "def": "11"}},
}

# ---------------------------------------------------------------- Progresión
# (atq, ins, vol) por nivel 1-10
FUERTE = [(1, 0, 0), (1, 1, 0), (2, 1, 0), (2, 1, 0), (3, 2, 0), (3, 2, 0), (4, 2, 0), (4, 3, 0), (5, 3, 0), (6, 3, 0)]
MEDIA = [(0, 1, 0), (1, 1, 0), (1, 2, 0), (2, 2, 0), (2, 3, 0), (3, 3, 0), (3, 3, 0), (3, 4, 0), (4, 4, 0), (4, 5, 0)]
ERUDITA = [(0, 1, 0), (0, 2, 0), (1, 2, 0), (1, 3, 0), (1, 3, 0), (2, 4, 0), (2, 4, 0), (2, 5, 0), (3, 5, 0), (3, 6, 0)]
MISTICA = [(0, 1, 2), (0, 1, 2), (1, 2, 3), (1, 2, 3), (1, 3, 4), (2, 3, 4), (2, 3, 5), (2, 4, 5), (3, 4, 6), (3, 5, 6)]
MARCAS = {3: "talento", 4: "atributo", 5: "trasfondo", 6: "talento", 8: "atributo", 9: "talento", 10: "trasfondo"}
def P(tabla): return prog_tabla(["atq", "ins", "vol"], tabla, MARCAS)

CLASES = [
    # Pasados: lo que te llevó a la Linterna
    dict(nombre="Superviviente", eje="procedencia", talentosIniciales=["Lo vi de niño"],
         desc="De pequeño viste algo en el bosque, en el pozo o junto a tu cama. Nadie te creyó. Has pasado la vida buscando la prueba de que no estabas loco."),
    dict(nombre="Heredero maldito", eje="procedencia", talentosIniciales=["Sangre maldita"],
         desc="Tu familia carga con una maldición antigua: un pacto, un crimen, una promesa rota. Te protege y te persigue a partes iguales."),
    dict(nombre="Desterrado", eje="procedencia", talentosIniciales=["Otro nombre, otra vida"],
         desc="Huyes de un escándalo, de una deuda o de un crimen que quizá cometiste. La Linterna no hace preguntas, y tú tampoco."),
    dict(nombre="Iluminado", eje="procedencia", talentosIniciales=["Los ojos abiertos"],
         desc="Tras unas fiebres o un accidente empezaste a ver lo que los demás no ven. Los médicos lo llamaron alucinación; la Linterna lo llama don."),
    # Oficios
    dict(nombre="Detective", eje="clase", dg="d8", armas="Armas ligeras y de fuego; protecciones ligeras o medias.", dinero="3d6*10",
         talentosIniciales=["Ojo para el detalle", "Deducción"], talentosLista=["Interrogatorio", "Disfraz", "Contactos en la policía", "Sombra", "Tirador de salón"], eleccion=1,
         equipoInicial="Revólver o bastón de estoque, lupa, cuaderno, linterna sorda, ganzúas, gabán.",
         desc="Antiguo inspector, agente privado o simplemente alguien que no soporta un misterio sin resolver. Ve lo que otros pasan por alto y une los hilos.", prog=P(MEDIA)),
    dict(nombre="Erudito", eje="clase", dg="d6", armas="Armas ligeras; protecciones ligeras.", dinero="3d6*10",
         talentosIniciales=["Folclorista", "Biblioteca andante"], talentosLista=["Lenguas muertas", "Naturalista", "Corresponsal", "Teoría sobre todo", "Archivo de la Linterna"], eleccion=1,
         equipoInicial="Navaja o bastón, libro de folclore anotado, cuaderno y pluma, lupa, quinqué, carta de presentación de una academia.",
         desc="Catedrático sin cátedra, coleccionista de leyendas o naturalista. Sabe qué cuentan las abuelas de cada valle y por qué casi siempre tienen razón.", prog=P(ERUDITA)),
    dict(nombre="Médico", eje="clase", dg="d8", armas="Armas ligeras y de fuego; protecciones ligeras o medias.", dinero="4d6*10",
         talentosIniciales=["Medicina", "Sangre fría"], talentosLista=["Cirujano", "Láudano", "Autopsia", "Mal de ojo y fiebres", "Médico de pueblo"], eleccion=1,
         equipoInicial="Derringer o revólver, maletín de médico, vendas, láudano, sales aromáticas, gabán.",
         desc="La ciencia es su fe, hasta que deja de bastar. Cura, examina cadáveres y es la persona más difícil de engañar con un truco barato.", prog=P(MEDIA)),
    dict(nombre="Ocultista", eje="clase", dg="d6", armas="Armas ligeras; protecciones ligeras.", dinero="3d6*10",
         talentosIniciales=["Iniciado", "Sexto sentido"], talentosLista=["Círculo firme", "Médium", "Talismanes", "Pacto menor", "Grimorio"], eleccion=1,
         equipoInicial="Navaja o daga ritual, tiza y sal, velas, grimorio manuscrito, espejo de bolsillo, péndulo.",
         desc="Espiritista, cartomántica, curandera o mago de salón que descubrió que algunos ritos funcionan. Realiza ritos (Poderes) gastando Voluntad.", prog=P(MISTICA)),
    dict(nombre="Cazador", eje="clase", dg="d10", armas="Todas las armas y protecciones.", dinero="2d6*10",
         talentosIniciales=["Rastreador", "Golpe certero"], talentosLista=["Trampero", "Jinete", "Duro de pelar", "Escopetero", "Conoce a la bestia"], eleccion=1,
         equipoInicial="Escopeta de dos cañones o rifle, cuchillo de monte, abrigo de cuero, cuerda, trampa de cepo, perro (opcional).",
         desc="Guarda forestal, alimañero, militar licenciado o cazador de lobos. Se mueve por el monte como en su casa y es quien se pone delante cuando algo sale de la niebla.", prog=P(FUERTE)),
    dict(nombre="Clérigo", eje="clase", dg="d8", armas="Armas ligeras y contundentes; protecciones ligeras o medias.", dinero="2d6*10",
         talentosIniciales=["Fe que protege", "Consuelo"], talentosLista=["Exorcista", "Agua bendita", "Confesor", "Campanas", "Mártir"], eleccion=1,
         equipoInicial="Bastón o garrote, crucifijo de plata, agua bendita, breviario, rosario, sotana o hábito.",
         desc="Cura rural, monja enfermera o exseminarista. Cree en lo que combate, y lo que combate le cree a él. Su fe es un escudo, no siempre un arma.", prog=P(MEDIA)),
]

TALENTOS = [
    # Pasados
    tal("Lo vi de niño", "Elige un tipo de criatura (lobos y bestias, ánimas, brujas, gigantes…): tienes ventaja en las pruebas de horror que provoque y +1 al ataque contra ella.",
        [V("cordura", "ventaja", "el tipo de criatura elegido")], restriccion="Superviviente"),
    tal("Sangre maldita", "Una vez por sesión, la maldición de tu familia te salva: anulas un impacto de una criatura sobrenatural. A cambio, el Archivero introduce una complicación ligada a tu linaje.",
        usos={"max": 1, "reinicio": "sesion"}, restriccion="Heredero maldito"),
    tal("Otro nombre, otra vida", "Ventaja en Sigilo para disfrazarte y en Sociedad para mentir sobre quién eres. En cada ciudad conoces a alguien de los bajos fondos.",
        [V("habilidad:subterfugio", "ventaja", "disfraz"), V("habilidad:comunicacion", "ventaja", "mentir")], restriccion="Desterrado"),
    tal("Los ojos abiertos", "+1 a tu Visión máxima. Ves a las criaturas invisibles o disfrazadas si superas una prueba de SAB contra su dificultad de horror.", restriccion="Iluminado"),
    # Detective
    tal("Ojo para el detalle", "Ventaja en Observación para registrar un lugar o examinar un objeto. El Archivero te da siempre una pista extra en una escena del crimen.",
        [V("habilidad:alerta", "ventaja", "registrar")], restriccion="Detective"),
    tal("Deducción", "Una vez por sesión, tras reunir al menos tres pistas, puedes preguntar al Archivero si tu teoría es correcta: debe responder sí, no o «en parte».",
        usos={"max": 1, "reinicio": "sesion"}, restriccion="Detective"),
    tal("Interrogatorio", "Ventaja en Sociedad para sonsacar o intimidar. Sabes cuándo alguien te miente, aunque no sepas sobre qué.", [V("habilidad:comunicacion", "ventaja", "interrogar")],
        restriccion="Detective"),
    tal("Disfraz", "En diez minutos te haces pasar por otra persona de tu edad aproximada: quien no te conozca necesita Observación contra 15 para notarlo.", restriccion="Detective"),
    tal("Contactos en la policía", "En cualquier ciudad con comisaría consigues informes, expedientes o que hagan la vista gorda una vez por caso.", restriccion="Detective"),
    tal("Sombra", "Ventaja en Sigilo para seguir a alguien por la ciudad. Nunca te pierdes en calles ni en multitudes.", [V("habilidad:subterfugio", "ventaja", "seguir")], restriccion="Detective"),
    tal("Tirador de salón", "+1 al ataque y al daño con pistolas y revólveres.", [V("ataque:dis", "+1")], efectos=[["system.bonos.atqDis", 1]], restriccion="Detective"),
    # Erudito
    tal("Folclorista", "Ventaja en Saber sobre leyendas, criaturas y costumbres. Con una prueba de Saber contra la dificultad de horror de una criatura, recuerdas su debilidad.",
        [V("habilidad:erudicion", "ventaja", "folclore")], restriccion="Erudito"),
    tal("Biblioteca andante", "Una vez por sesión, sabes algo útil de cualquier tema: una fecha, una genealogía, un símbolo. Si no tiene sentido que lo sepas, conoces a quien lo sabe.",
        usos={"max": 1, "reinicio": "sesion"}, restriccion="Erudito"),
    tal("Lenguas muertas", "Lees latín, griego, árabe antiguo y las escrituras de los ritos. Descifrar un texto te lleva la mitad de tiempo.", restriccion="Erudito"),
    tal("Naturalista", "Ventaja en Intemperie para identificar animales, plantas y rastros. Distingues una huella de lobo de la de algo que solo lo parece.",
        [V("habilidad:supervivencia", "ventaja", "rastros")], restriccion="Erudito"),
    tal("Corresponsal", "Mantienes correspondencia con estudiosos de media Europa: con un telegrama y un día de espera, obtienes ventaja en una prueba de Saber.", restriccion="Erudito"),
    tal("Teoría sobre todo", "Cuando un aliado falla una prueba de Saber u Observación en tu presencia, puedes gastar tu reacción para que la repita.", restriccion="Erudito"),
    tal("Archivo de la Linterna", "Conoces los expedientes de la sociedad: una vez por caso, el Archivero te revela un caso antiguo parecido al actual y cómo acabó.", restriccion="Erudito"),
    # Médico
    tal("Medicina", "Con el maletín, curas 1d6 + tu nivel PV a un herido (una vez por herido y escena). Estabilizas a un agonizante sin tirar.", restriccion="Médico"),
    tal("Sangre fría", "Ventaja en las pruebas de horror causadas por cadáveres, heridas y sangre. Tus manos no tiemblan nunca.", [V("cordura", "ventaja", "cadáveres y heridas")],
        restriccion="Médico"),
    tal("Cirujano", "Durante un descanso, cada aliado al que atiendas recupera el doble de PV. Puedes tratar secuelas físicas.", restriccion="Médico"),
    tal("Láudano", "Una dosis bien medida calma a un aliado: recupera 1d6 puntos de SAB perdidos por el horror de esta escena (no los permanentes).", restriccion="Médico"),
    tal("Autopsia", "Examinando un cadáver durante una hora descubres la causa de la muerte, la hora aproximada y si hubo algo «no natural».", restriccion="Médico"),
    tal("Mal de ojo y fiebres", "Ventaja en Saber para diagnosticar maldiciones, posesiones y venenos y distinguirlos de enfermedades corrientes.", [V("habilidad:erudicion", "ventaja", "diagnóstico")],
        restriccion="Médico"),
    tal("Médico de pueblo", "En cualquier aldea alguien te debe un favor: alojamiento, un caballo o la verdad sobre lo que pasó.", restriccion="Médico"),
    # Ocultista
    tal("Iniciado", "Realizas ritos (Poderes) gastando Voluntad. Necesitas hablar en voz alta y tener las manos libres.", restriccion="Ocultista"),
    tal("Sexto sentido", "Notas la presencia de lo sobrenatural a unos 30 m: un escalofrío, un olor, una vela que tiembla. Nunca te sorprenden criaturas sobrenaturales.", restriccion="Ocultista"),
    tal("Círculo firme", "Tus ritos de protección duran el doble y las criaturas tienen desventaja para romperlos.", restriccion="Ocultista"),
    tal("Médium", "Una vez por sesión, un espíritu te habla a través de un sueño, un espejo o una tabla: responde con sinceridad a una pregunta sobre su muerte.",
        usos={"max": 1, "reinicio": "sesion"}, restriccion="Ocultista"),
    tal("Talismanes", "Durante un descanso preparas 1d3 talismanes: quien lleve uno tiene ventaja en una prueba de horror o de resistencia contra un hechizo.", restriccion="Ocultista"),
    tal("Pacto menor", "+2 a tu Voluntad máxima. Algo, en alguna parte, sabe tu nombre y algún día pedirá un favor.", restriccion="Ocultista"),
    tal("Grimorio", "Aprendes un rito más. Con una hora de estudio puedes cambiar uno de tus ritos por otro que hayas visto escrito.", restriccion="Ocultista"),
    # Cazador
    tal("Rastreador", "Ventaja en Intemperie para seguir rastros, cazar y orientarte. El grupo no se pierde si tú vas delante.", [V("habilidad:supervivencia", "ventaja")], restriccion="Cazador"),
    tal("Golpe certero", "+1 al ataque con cualquier arma. Contra bestias, +1 al daño.", [V("ataque:*", "+1")], efectos=[["system.bonos.atqCac", 1], ["system.bonos.atqDis", 1]],
        restriccion="Cazador"),
    tal("Trampero", "En diez minutos colocas una trampa: la primera criatura que la active sufre 2d6 y queda atrapada (FUE contra 14 para soltarse).", restriccion="Cazador"),
    tal("Jinete", "Ventaja para montar y luchar a caballo. Tu montura no se espanta ante lo sobrenatural.", [V("atributo:des", "ventaja", "a caballo")], restriccion="Cazador"),
    tal("Duro de pelar", "+1 PV por nivel. Ignoras el estado Herido mientras te quede al menos 1 PV.", pvExtraNivel=1, restriccion="Cazador"),
    tal("Escopetero", "Con escopeta, a menos de 5 m, sumas +1d6 al daño y recargar los dos cañones no te cuesta la acción una vez por combate.", restriccion="Cazador"),
    tal("Conoce a la bestia", "Cuando una criatura te hiere, al final del combate sabes una de sus debilidades o costumbres.", restriccion="Cazador"),
    # Clérigo
    tal("Fe que protege", "Como acción, alzas un símbolo sagrado: las criaturas impías que te vean tienen desventaja en sus ataques contra ti y contra quien tengas al lado hasta tu próximo turno.",
        restriccion="Clérigo"),
    tal("Consuelo", "Una vez por escena, con unas palabras, un aliado recupera 1d6 PV o repite una prueba de horror fallida.", usos={"max": 1, "reinicio": "escena"}, restriccion="Clérigo"),
    tal("Exorcista", "En un ritual de diez minutos, una criatura que posea a alguien prueba SAB contra 10 + tu nivel: si falla, abandona el cuerpo.", restriccion="Clérigo"),
    tal("Agua bendita", "Tus frascos de agua bendita hacen 2d6 a las criaturas impías y cuentan como su debilidad. Puedes bendecir 1d4 frascos al día.", restriccion="Clérigo"),
    tal("Confesor", "Ventaja en Sociedad para que alguien te confíe un secreto o un pecado. La gente sencilla te habla con franqueza.", [V("habilidad:comunicacion", "ventaja", "confesiones")],
        restriccion="Clérigo"),
    tal("Campanas", "Tocando las campanas de una iglesia alejas tormentas, nieblas y criaturas del aire durante una hora en un kilómetro a la redonda.", restriccion="Clérigo"),
    tal("Mártir", "Una vez por sesión, como reacción, recibes tú el daño que iba a sufrir un aliado a tu alcance.", usos={"max": 1, "reinicio": "sesion"}, restriccion="Clérigo"),
    # Comunes
    tal("Curtido", "+3 PV máximos.", pvExtraInicial="3", comun=True),
    tal("Temple", "Ventaja en las pruebas de horror.", [V("cordura", "ventaja")], comun=True),
    tal("Políglota", "Hablas con soltura dos idiomas más (francés, inglés, alemán, portugués, euskera, gallego…).", comun=True),
    tal("Arma favorita", "Elige un arma: +1 al ataque con ella.", [V("ataque:*", "+1", "con el arma elegida")], comun=True),
    tal("Bolsillos hondos", "Tu familia o un mecenas te mantiene: empiezas cada caso con 3d6 × 10 pesetas extra.", comun=True),
    tal("Corazón valiente", "Una vez por sesión, cuando caerías en Miedo o Pánico, no lo haces: actúas con normalidad.", usos={"max": 1, "reinicio": "sesion"}, comun=True),
]

# ---------------------------------------------------------------- Ritos del Ocultista (Poderes con Voluntad)
PODERES = [
    dict(nombre=n, tipo="rito", recurso="voluntad", coste=c, dano=d, curacion=cur, desc=txt)
    for n, c, d, cur, txt in [
        ("Círculo de sal", 1, "", False, "Trazas un círculo de hasta 3 m: ninguna criatura sobrenatural puede cruzarlo ni atacar a través de él mientras nadie de dentro ataque o lo rompa. Dura una hora."),
        ("Ver lo oculto", 1, "", False, "Durante una escena ves criaturas invisibles, ilusiones, rastros de magia y la verdadera forma de quien se disfraza."),
        ("Fuego fatuo", 1, "2d6", False, "Lanzas una llama azulada a 20 m: 2d6 de daño (DES contra 10 + tu nivel para la mitad). Contra ánimas y espíritus cuenta como su debilidad."),
        ("Hablar con los muertos", 2, "", False, "Un cadáver o un ánima responde a tres preguntas. No miente, pero solo sabe lo que sabía en vida."),
        ("Ataduras", 2, "", False, "Una criatura sobrenatural a la vista prueba INS contra 10 + tu nivel o queda inmóvil 1d4 asaltos. Puede repetir la prueba al final de cada turno."),
        ("Sellar el umbral", 2, "", False, "Sellas una puerta, ventana o chimenea hasta el amanecer: lo sobrenatural no puede cruzarla sin invitación."),
        ("Sueño profético", 1, "", False, "Durante un descanso sueñas con el caso: el Archivero te muestra una imagen verdadera, aunque confusa, de algo que ya ocurrió o va a ocurrir."),
        ("Nombre verdadero", 3, "", False, "Si conoces el nombre de una criatura y lo pronuncias, pierde su resistencia (los ataques le hacen daño completo) durante la escena."),
        ("Destierro", 3, "", False, "Solo a partir del nivel 5. Una criatura sobrenatural de nivel igual o menor que el tuyo prueba SAB contra 10 + tu nivel: si falla, vuelve al lugar del que vino durante un año y un día."),
    ]
]

EQUIPO = [
    # Armas cuerpo a cuerpo
    arma("Navaja", "1d4", precio="3", notas="Cabe en cualquier bolsillo. Fácil de ocultar."),
    arma("Bastón de estoque", "1d6", precio="40", notas="Un bastón elegante con una hoja escondida. Quien no lo sepa no lo considera un arma."),
    arma("Cuchillo de monte", "1d6", precio="8", notas="Para desollar, cortar ramas y lo que haga falta."),
    arma("Garrote", "1d6", precio="1", notas="Una cachiporra, un bastón de pastor o una pata de silla."),
    arma("Sable", "1d8", precio="60", notas="De caballería o de oficial, recuerdo de alguna guerra."),
    arma("Hacha de leñador", "1d10", manos=2, precio="12", notas="Pesada y brutal. Corta puertas y lo que haya detrás."),
    arma("Estaca de fresno", "1d4", precio="1", notas="Contra un vampiro indefenso o derribado, un crítico en el corazón lo paraliza hasta que se la saquen."),
    # Armas de fuego
    arma("Derringer", "1d6", "dis", alcance=6, cargador=2, recarga=True, precio="30", notas="Pistola de dos cañones, del tamaño de una mano. Cabe en un manguito o en una liga."),
    arma("Revólver", "1d8", "dis", alcance=20, cargador=6, precio="80", notas="Lefaucheux, Smith & Wesson o similar. Recargar los seis tiros ocupa un asalto."),
    arma("Escopeta de dos cañones", "2d6", "dis", alcance=15, cargador=2, manos=2, precio="90", notas="A menos de 3 m, +1d6 al daño; a más de 10 m, la mitad. Puede cargarse con sal o con plata."),
    arma("Rifle de palanca", "1d10", "dis", alcance=100, cargador=10, manos=2, precio="150", notas="Fiable, preciso y de importación. Recargarlo entero ocupa dos asaltos."),
    arma("Carabina de cazador", "1d10", "dis", alcance=120, cargador=1, recarga=True, manos=2, bonoAtq=1, precio="70", notas="Un solo tiro, pero muy preciso: +1 al ataque."),
    arma("Ballesta", "1d8", "dis", alcance=40, cargador=1, recarga=True, manos=2, precio="50", notas="Silenciosa. Admite virotes de plata o de madera de fresno."),
    arma("Frasco de agua bendita", "1d6", "dis", arrojadiza=True, alcance=10, precio="2", notas="Un solo uso. Solo daña a criaturas impías (vampiros, demonios, brujas que han hecho un pacto), y cuenta como su debilidad."),
    # Protecciones
    armadura("Gabán de paño grueso", 1, tipo="ligera", precio="30"),
    armadura("Abrigo de cuero curtido", 1, tipo="ligera", precio="45"),
    armadura("Chaleco de malla bajo la levita", 2, tipo="media", precio="180"),
    # Equipo de investigación y protección
    equipo("Linterna sorda", "8", dadoUso="d8", notas="Con postigo para tapar la luz. El dado de uso es el aceite."),
    equipo("Quinqué", "4", dadoUso="d6", notas="Ilumina una habitación entera."),
    equipo("Lupa y frascos de muestras", "10", notas="Ventaja en Observación para examinar pistas pequeñas."),
    equipo("Cuaderno y lápiz", "1", notas="Para apuntar nombres, fechas y lo que no se debe olvidar."),
    equipo("Ganzúas", "15", notas="Ventaja en Oficio para abrir cerraduras corrientes."),
    equipo("Cámara fotográfica de placas", "250", usos=6, notas="Seis placas. Lo que el ojo no ve, a veces lo recoge la placa: el Archivero decide qué aparece al revelarla."),
    equipo("Maletín de médico", "60", dadoUso="d8", cura="1d6", notas="Instrumental, vendas, fenol y frascos. Cada uso cura 1d6 PV (el Médico suma su nivel)."),
    equipo("Vendas", "2", usos=5, cura="1d4", notas="Un rollo de vendas limpias."),
    equipo("Láudano", "6", usos=3, notas="Calma el dolor: +1d4 PV y ventaja en la siguiente prueba de horror. Más de una dosis al día: desventaja en INT y DES hasta dormir."),
    equipo("Sales aromáticas", "3", usos=3, notas="Despiertan a quien se ha desmayado o salen del Miedo en el acto."),
    equipo("Crucifijo de plata", "40", notas="Ante criaturas impías, ventaja en las pruebas de horror. Cuenta como plata."),
    equipo("Saquito de sal", "1", usos=5, notas="Una raya de sal en un umbral detiene a ánimas y trasgos durante una noche."),
    equipo("Clavos de hierro frío", "1", usos=6, notas="El hierro forjado en frío quema a duendes, hadas y encantadas. Clavado en el marco de la puerta, no pasan."),
    equipo("Ramillete de ruda y espino", "1", usos=3, notas="Ahuyenta a brujas y al mal de ojo: quien lo lleve tiene ventaja contra sus hechizos."),
    equipo("Espejo de bolsillo", "3", notas="Muestra la verdadera cara de quien se disfraza con magia; los vampiros no se reflejan."),
    equipo("Campanilla de plata", "20", notas="Su tañido aleja a las ánimas: no pueden acercarse a menos de 3 m de quien la toca (ocupa la acción)."),
    equipo("Balas de plata", "60", usos=6, notas="Seis balas para revólver, rifle o escopeta. Cuentan como plata."),
    equipo("Libro de folclore anotado", "25", notas="Ventaja en Saber para identificar una criatura si se dispone de una hora de lectura."),
    equipo("Catalejo", "20", notas="Ventaja en Observación a larga distancia."),
    equipo("Cuerda de cáñamo", "2", notas="15 m."),
    equipo("Billete de tren de primera", "20", usos=1, notas="Un trayecto de un día. En tercera cuesta la cuarta parte, y se nota."),
]

# ---------------------------------------------------------------- Bestiario
# ATQ = nivel; PV ≈ nivel × 4,5; DEF 11-16. Ataques: alternativas, no todos en el mismo turno.
# «Resistencia»: sin su debilidad, la criatura sufre la mitad del daño. Encontrarla es el corazón del caso.
RES = " Resistencia: sin su debilidad, sufre la mitad del daño."
BESTIARIO = [
    # Gente
    pnj("Sectario", 1, 6, 1, 11, [A("Puñal", "1d4"), A("Antorcha", "1d4", notas="Prende fuego con un 4")], mov=10,
        notas="Vecino de día, encapuchado de noche. Obedece a su maestre por miedo o por fe; si este cae, la mitad huye."),
    pnj("Matón de taberna", 1, 8, 1, 11, [A("Garrote", "1d6")], mov=10, notas="Le han pagado para que no hagáis preguntas. Se rinde en cuanto ve sangre propia."),
    pnj("Guardia de caminos", 2, 10, 2, 13, [A("Carabina", "1d10"), A("Sable", "1d8")], mov=10,
        notas="Patrulla en pareja. Pide papeles, desconfía de los forasteros y no cree en fantasmas… hasta que ve uno."),
    pnj("Sacamantecas", 3, 15, 3, 12, [A("Cuchillo de carnicero", "1d8+1")], mov=10,
        notas="Un vendedor ambulante amable con los niños. Mata para vender la grasa humana como ungüento milagroso. No tiene nada de sobrenatural, y eso es lo peor.",
        cordura={"dificultad": 12, "perdida": "1d4"}),
    pnj("Aristócrata ocultista", 6, 36, 6, 15, [A("Bastón de estoque", "2d6+1"), A("Revólver", "1d8"), A("Maldición", "2d6", notas="Una vez por combate: SAB contra 14 para la mitad")], mov=10,
        notas="Mecenas, coleccionista y, en secreto, quien abre las puertas que deberían seguir cerradas. Siempre tiene criados, sectarios o algo peor a su lado."),
    # Bestias y duendes
    pnj("Lobo hambriento", 1, 7, 1, 12, [A("Mordisco", "1d6", notas="Derriba con un 6")], mov=16,
        notas="Bajan de la sierra en los inviernos duros. En manada, rodean a la presa más débil."),
    pnj("Trasgo", 1, 5, 1, 14, [A("Pellizco y zancadilla", "1d4", notas="Con un 4, el objetivo queda derribado")], mov=12,
        notas="Duende doméstico, cojo y burlón: esconde cosas, rompe vajillas y no deja dormir. Debilidad: no resiste una tarea imposible (recoger un puñado de linaza derramada, "
              "blanquear lana negra); si se le pide, se marcha avergonzado." + RES, cordura={"dificultad": 10, "perdida": "1d2"}),
    pnj("Perro negro", 2, 10, 2, 13, [A("Mordisco", "1d6+1")], mov=16,
        notas="Aparece en los cruces de caminos y sigue a quien va a morir pronto. Sus ojos son brasas. Debilidad: no puede cruzar agua corriente y huye del fuego." + RES,
        cordura={"dificultad": 12, "perdida": "1d4"}),
    pnj("Ánima en pena", 2, 10, 2, 13, [A("Toque helado", "1d6", notas="Ignora la armadura")], mov=10,
        notas="Alguien que murió con una promesa sin cumplir. Atraviesa paredes y apaga las velas. Debilidad: el hierro, la sal y el fuego la dañan; cumplir su promesa la libera para siempre." + RES,
        cordura={"dificultad": 12, "perdida": "1d4"}),
    pnj("Lamia", 3, 15, 3, 13, [A("Garras de ave", "1d6+1"), A("Canto", "—", notas="SAB contra 13 o queda hechizado y camina hacia el agua")], mov=12,
        notas="Mujer hermosa con patas de ave que peina su cabello junto a ríos y fuentes. Debilidad: su peine de oro; quien se lo robe puede exigirle lo que quiera." + RES,
        cordura={"dificultad": 12, "perdida": "1d4"}),
    pnj("Meiga", 4, 19, 4, 13, [A("Mal de ojo", "1d8", notas="Ignora la armadura; a 20 m"), A("Uñas", "1d4")], mov=10,
        notas="Curandera que eligió el otro camino. Seca el ganado, enferma a los niños y sabe quién viene antes de que llame. Debilidad: la ruda, el hierro y la sal; "
              "si se rompe el muñeco o el objeto con que hechiza, pierde su poder sobre la víctima." + RES, cordura={"dificultad": 13, "perdida": "1d4"}),
    pnj("Moura encantada", 4, 18, 4, 13, [A("Abrazo del agua", "1d8", notas="Arrastra al estanque: FUE contra 13 para soltarse"), A("Hechizo de oro", "—", notas="SAB contra 13 o queda hechizado")], mov=10,
        notas="Guardiana de un tesoro bajo un castro o una fuente, atada por un encantamiento antiguo. No siempre es enemiga. Debilidad: la noche de San Juan puede romperse su "
              "encantamiento, si alguien acepta su ofrecimiento sin mirar atrás." + RES, cordura={"dificultad": 12, "perdida": "1d4"}),
    pnj("Lobisome", 5, 24, 5, 14, [A("Mordisco", "1d10"), A("Zarpazo", "1d8")], mov=16,
        notas="Un vecino maldito que, las noches de luna, se convierte en lobo. De día no recuerda nada. Debilidad: la plata; y si se le hace sangrar, la maldición se rompe hasta la "
              "luna siguiente." + RES, cordura={"dificultad": 14, "perdida": "1d6"}),
    pnj("Autómata del relojero", 5, 23, 5, 15, [A("Puño de latón", "1d10"), A("Abrazo", "1d6", notas="Queda apresado: FUE contra 15")], mov=8,
        notas="Una maravilla de engranajes con la cara de porcelana de una niña. Su creador le dio cuerda… y algo más. Debilidad: la llave de cuerda de su espalda (Oficio contra 15 "
              "para detenerlo si se está a su lado)." + RES, cordura={"dificultad": 13, "perdida": "1d4"}),
    # Horrores mayores
    pnj("Resucitado del anatomista", 6, 40, 6, 13, [A("Puños", "2d8+2"), A("Lanzar", "1d8", notas="Arroja al objetivo 1d6 m: queda derribado")], mov=10,
        notas="Cosido con trozos de ajusticiados y devuelto a la vida con electricidad. Está solo y furioso. Debilidad: el fuego le da pánico y le hace daño completo." + RES,
        cordura={"dificultad": 14, "perdida": "1d6"}),
    pnj("Señor de la noche", 6, 36, 6, 15, [A("Zarpa de sombra", "2d8", notas="Ignora la armadura")], mov=14,
        notas="Espíritu que reclama la noche para sí y castiga a quien sale de casa después de oscurecer. Debilidad: la luz bendita de una vela o un quinqué consagrado; "
              "al amanecer se desvanece." + RES, cordura={"dificultad": 14, "perdida": "1d6"}),
    pnj("Ojáncano", 7, 48, 7, 14, [A("Garrote de roble", "3d6+3"), A("Roca", "2d6", notas="A 30 m; área de 3 m")], mov=12,
        notas="Gigante de un solo ojo, barba roja y dientes dobles. Arranca árboles, roba ganado y odia todo lo bueno. Debilidad: entre su barba roja crece un único pelo blanco; "
              "si se lo arrancan, muere." + RES, cordura={"dificultad": 14, "perdida": "1d6"}),
    pnj("Nubero", 7, 42, 7, 15, [A("Rayo", "3d8", notas="A 50 m; DES contra 14 para la mitad"), A("Granizo", "1d8", notas="Área de 10 m")], mov=20,
        notas="Señor de las tormentas, vestido de pieles y con un sombrero enorme. Arruina cosechas por capricho o por venganza. Debilidad: las campanas de una iglesia lo alejan; "
              "si se le ofrece refugio, a veces devuelve el favor." + RES, cordura={"dificultad": 14, "perdida": "1d6"}),
    pnj("Santa Compaña", 8, 44, 8, 15, [A("Frío de la muerte", "2d10", notas="Ignora la armadura"), A("La vela", "—", notas="Quien acepte la vela que le ofrecen queda obligado a guiar la procesión")], mov=10,
        notas="Procesión de ánimas que recorre los caminos a medianoche anunciando una muerte. Se huele a cera antes de verla. Debilidad: trazar un círculo en el suelo y quedarse dentro, "
              "o tumbarse boca abajo y no mirar; nunca hay que aceptar la vela." + RES, cordura={"dificultad": 15, "perdida": "1d8"}),
    pnj("Basajaun", 8, 52, 8, 14, [A("Garrotazo", "3d8"), A("Grito del bosque", "—", notas="SAB contra 15 o huye un asalto")], mov=14,
        notas="Señor del bosque, enorme y velludo, protector de los rebaños y enemigo de quien tala sin permiso. No es malvado: casi siempre conviene hablar con él. "
              "Debilidad: respeta las ofrendas y la palabra dada; quien rompe su promesa pierde su protección." + RES, cordura={"dificultad": 13, "perdida": "1d6"}),
    pnj("Vampiro", 9, 42, 9, 16, [A("Mordisco", "1d10", notas="Recupera tantos PV como daño causa"), A("Garras", "1d8+2"), A("Mirada", "—", notas="SAB contra 15 o queda controlado un asalto")], mov=14,
        notas="Un noble antiguo que llegó en tren con un baúl de tierra de su patria. Educado, paciente y hambriento. Debilidad: la luz del sol lo destruye; la estaca lo paraliza; "
              "el ajo y los símbolos sagrados lo mantienen a raya." + RES, cordura={"dificultad": 15, "perdida": "1d8"}),
    pnj("Cuélebre", 11, 60, 11, 17, [A("Mordisco", "3d8"), A("Coletazo", "2d10", notas="Área de 5 m: DES contra 15 para la mitad")], mov=16,
        notas="Serpiente alada de escamas impenetrables que guarda un tesoro en una cueva y exige ganado (y algo peor) a los valles. No es un combate: es una leyenda. "
              "Debilidad: la noche de San Juan duerme y sus escamas se ablandan; también se cuenta que murió uno tras tragar pan relleno de alfileres." + RES,
        cordura={"dificultad": 16, "perdida": "1d8"}),
    # Aliados
    pnj("Aliado: anjana", 2, 10, 2, 13, [A("Bastón de espino", "1d4")], mov=12,
        notas="Hada buena de las fuentes, con trenzas largas y bastón de espino. Una vez al día cura 1d8 PV a quien lo merezca y guía a los perdidos."),
    pnj("Aliado: sabueso de la Linterna", 1, 7, 1, 13, [A("Mordisco", "1d6")], mov=16,
        notas="Gruñe ante lo sobrenatural antes que nadie: ventaja para detectar criaturas ocultas cerca de él."),
    pnj("Aliado: criado de confianza", 1, 6, 1, 10, [A("Atizador", "1d4")], mov=10,
        notas="Mayordomo, cochero o ama de llaves de la sede. Sabe guardar un secreto, cargar un baúl y fingir que no ha visto nada."),
]

# La debilidad pasa a sus campos propios: el motor aplica la resistencia (mitad del daño) salvo con el botón «Debilidad»
for _b in BESTIARIO:
    if RES in _b["notas"]:
        _b["resistente"] = True
        _b["debilidad"] = _b["notas"].split("Debilidad: ", 1)[1].replace(RES, "").strip().rstrip(".") if "Debilidad: " in _b["notas"] else ""

# ---------------------------------------------------------------- Tablas
TABLAS = [
    {"nombre": "Encargos para la Linterna", "formula": "1d10", "resultados": [
        [1, 1, "Un párroco escribe: los niños del pueblo dicen que una señora peina su pelo en la fuente.", ""],
        [2, 2, "Desaparece ganado en un valle de montaña; los pastores hablan de un gigante.", ""],
        [3, 3, "Una familia noble pide discreción: su heredero no se refleja en los espejos.", ""],
        [4, 4, "En la línea de ferrocarril en construcción, los obreros se niegan a seguir excavando.", ""],
        [5, 5, "Un relojero ha muerto y su taller hace ruido por las noches.", ""],
        [6, 6, "Granizadas solo sobre las tierras de una viuda; los vecinos la acusan de bruja.", ""],
        [7, 7, "Un médico rural escribe sobre una fiebre que solo ataca a quien sale de noche.", ""],
        [8, 8, "Una carta sin remite: «Esta noche pasarán por delante de vuestra casa con velas».", ""],
        [9, 9, "Un miembro de la Linterna no ha vuelto de un caso; su último telegrama está incompleto.", ""],
        [10, 10, "El cadáver de un ajusticiado ha desaparecido de la facultad de Medicina.", ""]]},
    {"nombre": "Pistas en la escena", "formula": "1d10", "resultados": [
        [1, 1, "Huellas que empiezan en mitad de un campo y no van a ninguna parte.", ""], [2, 2, "Olor a cera, a azufre o a tierra mojada sin motivo.", ""],
        [3, 3, "Un objeto fuera de lugar: un peine de oro, una herradura, un muñeco de trapo.", ""], [4, 4, "Los animales se niegan a entrar.", ""],
        [5, 5, "Una página arrancada de un libro parroquial.", ""], [6, 6, "Marcas de arañazos a una altura imposible.", ""],
        [7, 7, "Un testigo que miente para proteger a alguien.", ""], [8, 8, "Sal derramada a lo largo del umbral, como si alguien quisiera impedir el paso.", ""],
        [9, 9, "Una fotografía en la que aparece alguien que no estaba.", ""], [10, 10, "La pista falsa perfecta: alguien quiere que culpéis a otro.", ""]]},
    {"nombre": "Señales de lo sobrenatural", "formula": "1d12", "resultados": [
        [1, 1, "Las velas se apagan todas a la vez.", ""], [2, 2, "Un frío repentino; el aliento se ve en el aire.", ""], [3, 3, "Los relojes se paran a la misma hora.", ""],
        [4, 4, "Un perro aúlla y otros le contestan desde muy lejos.", ""], [5, 5, "La leche se corta y el pan no sube.", ""], [6, 6, "Niebla que avanza contra el viento.", ""],
        [7, 7, "Alguien canta en el río, aunque no hay nadie.", ""], [8, 8, "Los espejos se empañan desde dentro.", ""], [9, 9, "Pasos en el desván de una casa sin desván.", ""],
        [10, 10, "Las campanas suenan solas a medianoche.", ""], [11, 11, "Un cuervo se posa en la ventana y no se va.", ""], [12, 12, "Todos los presentes sueñan lo mismo esa noche.", ""]]},
    {"nombre": "Rumores de la posada", "formula": "1d10", "resultados": [
        [1, 1, "«El molinero no es de aquí; llegó la misma semana que empezaron las desgracias.»", ""], [2, 2, "«A la vieja del monte no se la ve nunca de día.»", ""],
        [3, 3, "«En el castro hay un tesoro, y quien lo busca no vuelve.»", ""], [4, 4, "«El señorito de la casona compra muñecas y relojes en la capital.»", ""],
        [5, 5, "«Esto ya pasó cuando mi abuelo era mozo, y acabó cuando quemaron la ermita.»", ""], [6, 6, "«El cura sabe más de lo que dice.»", ""],
        [7, 7, "«Los forasteros que preguntan acaban marchándose de noche… o no marchándose.»", ""], [8, 8, "«La muerta del cementerio nuevo tenía una deuda pendiente.»", ""],
        [9, 9, "«Hay quien ha visto un perro negro en el cruce de los Tres Robles.»", ""], [10, 10, "Mentira interesada: el que lo cuenta tiene algo que ganar.", ""]]},
    {"nombre": "Reloj de la amenaza", "formula": "1d6", "resultados": [
        [1, 1, "La criatura se muestra: un testigo nuevo, aterrado, aporta una pista.", ""], [2, 2, "Una víctima más; el pueblo empieza a buscar culpables.", ""],
        [3, 3, "Alguien del pueblo os toma por responsables y avisa a la Guardia.", ""], [4, 4, "La criatura se fija en vosotros: os sigue, os visita en sueños.", ""],
        [5, 5, "Un aliado o un testigo clave desaparece.", ""], [6, 6, "Noche decisiva: si no actuáis ahora, la criatura consigue lo que quería.", ""]]},
    {"nombre": "Mejoras de la sede", "formula": "1d8", "resultados": [
        [1, 1, "Biblioteca: ventaja en Saber para investigar en la sede.", ""], [2, 2, "Laboratorio: se pueden analizar muestras y revelar fotografías.", ""],
        [3, 3, "Capilla: los ritos de protección hechos aquí duran una semana.", ""], [4, 4, "Enfermería: los heridos recuperan el doble de PV en la sede.", ""],
        [5, 5, "Armería: balas de plata y agua bendita a mitad de precio.", ""], [6, 6, "Telégrafo propio: noticias de cualquier capital en una hora.", ""],
        [7, 7, "Cochera y caballos: los viajes cortos no cuestan dinero ni tiempo extra.", ""], [8, 8, "Cripta sellada: un lugar seguro para guardar lo que no debe salir.", ""]]},
]

# ---------------------------------------------------------------- Reglas (diario de referencia)
REGLAS = [
    ('Prestigio de la Linterna', FUENTE,
     '<p>La sociedad tiene <strong>Prestigio</strong> (hoja de grupo): empieza con un punto por socio. Se gasta 1 para abrir una puerta que el dinero no abre (un archivo episcopal, la morgue de una ciudad, la casa de un ministro) o para que un aliado de la Linterna acuda en ayuda. Sube un punto por cada caso resuelto con discreción; baja si el caso acaba en escándalo.</p>'),
    ("Pistas y deducción", FUENTE,
     "<p>Cada caso tiene entre tres y seis <strong>pistas clave</strong>. Las pistas clave no se pierden por fallar una tirada: si los socios buscan en el sitio correcto, las encuentran. "
     "La prueba de habilidad decide <em>cuánto</em> descubren, cuánto tardan o qué precio pagan (ruido, tiempo, una sospecha).</p>"
     "<p>Cuando los socios reúnen pistas suficientes, el Archivero no les da la solución: les deja deducirla. El Detective puede preguntar si su teoría es correcta (talento Deducción).</p>"),
    ("La Visión", FUENTE,
     "<p>Todos los socios tienen <strong>Visión</strong>: la capacidad de ver lo que el resto del mundo se niega a ver. Gastando 1 punto, el Archivero responde con sinceridad a una pregunta sobre "
     "lo sobrenatural que tienes delante (¿qué es?, ¿qué quiere?, ¿qué lo daña?) o te permite repetir una prueba de horror. Se recupera al empezar cada sesión.</p>"),
    ("Debilidades y resistencia", FUENTE,
     "<p>Casi todas las criaturas tienen una <strong>debilidad</strong>: un material (plata, hierro frío, sal), un lugar (agua corriente, un umbral), un momento (el amanecer, la noche de San Juan) "
     "o una acción (cumplir una promesa, robar un peine, arrancar un pelo). Sin ella, la criatura tiene <strong>resistencia</strong>: sufre la mitad del daño.</p>"
     "<p>En Foundry, la ficha de cada criatura indica si es resistente y cuál es su debilidad, y el sistema reduce el daño a la mitad solo. Cuando los socios usan la debilidad, "
     "se aplica el daño con el botón <strong>Debilidad</strong> de la tarjeta de daño.</p>"
     "<p>Algunas debilidades no hieren: <em>resuelven</em>. Liberar al ánima, devolver el tesoro o hacer un pacto puede acabar el caso sin un solo disparo, y suele dar más Casos (experiencia).</p>"),
    ("Horror", FUENTE,
     "<p>Ver a una criatura por primera vez, encontrar un cadáver mutilado o presenciar lo imposible obliga a una <strong>prueba de horror</strong>: SAB contra la dificultad indicada. "
     "Si se falla, se pierde la cantidad de SAB indicada (temporalmente); un 6 en el dado de pérdida deja una marca permanente: un tic, una fobia, una pesadilla recurrente.</p>"
     "<p>Quien llega a 0 de SAB queda en <strong>Pánico</strong> hasta el final de la escena. El Médico (láudano), el Clérigo (consuelo) y un descanso devuelven la calma.</p>"),
    ("Ritos", FUENTE,
     "<p>Los ritos del Ocultista son Poderes que cuestan <strong>Voluntad</strong>. Hay que pronunciarlos en voz alta, con las manos libres y los componentes a mano (tiza, sal, velas). "
     "Un rito interrumpido por un golpe exige una prueba de SAB contra 10 + el daño o se pierde la Voluntad gastada.</p>"
     "<p>Cualquiera puede intentar un rito escrito en un grimorio con una prueba de Saber contra 17 y una hora de preparación, pagando el coste en PV en lugar de Voluntad.</p>"),
    ("Heridas, médicos y descanso", FUENTE,
     "<p>A 0 PV se cae agonizando: sin atención, se muere al cabo de 6 asaltos. El Médico estabiliza sin tirar; cualquiera puede intentarlo con Saber contra 14. "
     "Las heridas de criaturas sobrenaturales pueden dejar <strong>secuelas</strong> extrañas (pestaña Secuelas): una mordedura que duele con la luna llena, una mano siempre fría.</p>"),
    ("Estructura de un caso", FUENTE,
     "<ol><li><strong>El encargo</strong>: una carta, un telegrama, una visita a la sede.</li><li><strong>Preparativos</strong>: biblioteca, archivos, compras, el viaje en tren o diligencia.</li>"
     "<li><strong>Llegada</strong>: el pueblo, sus vecinos y sus mentiras. De día se investiga.</li><li><strong>La noche</strong>: lo sobrenatural se muestra. Avanza el reloj de la amenaza.</li>"
     "<li><strong>Enfrentamiento</strong>: expulsar, destruir, apaciguar o pactar.</li><li><strong>Epílogo</strong>: regreso a la sede, informe y Casos (experiencia).</li></ol>"
     "<p>Cada noche que los socios no resuelven el caso, el Archivero tira en <em>Reloj de la amenaza</em> (o avanza un paso).</p>"),
    ("La sede de la Linterna", FUENTE,
     "<p>Los socios comparten una <strong>sede</strong>: una casona heredada, un piso sobre una librería, un convento desamortizado. Al terminar cada caso resuelto, la Linterna puede añadir "
     "una mejora a la sede (tabla <em>Mejoras de la sede</em>, o elegida por el grupo). La sede es también el lugar donde se descansa de verdad: allí se recupera toda la SAB temporal.</p>"),
    ("Balance del bestiario", FUENTE,
     "<p>Un encuentro <strong>justo</strong> para cuatro socios de nivel N son unas cuatro criaturas de nivel N, o dos de nivel N+2, <em>si conocen su debilidad</em>. Sin ella, la resistencia "
     "las hace entre dos y cuatro niveles más peligrosas: investigar antes de pelear no es opcional. El Cuélebre no se mide así: es una leyenda que exige un plan. "
     "Las cifras se comprobaron con simulaciones (tools/misterio/simular.py).</p>"),
]

# ---------------------------------------------------------------- Diario explicativo (Forja → Diario)
AMB["diario"] = {"titulo": "Guía de la Linterna", "reglas": True, "paginas": [
    {"titulo": "Bienvenida: la Linterna", "html":
     "<p>En <strong>Viejo Misterio</strong> interpretáis a los socios de la <strong>Linterna</strong>, una sociedad discreta fundada a mediados del siglo XIX por gente que había visto algo "
     "que no podía explicar. Sois detectives, médicos, eruditos, curas, cazadores y ocultistas, y cada uno ha llegado aquí arrastrando un pasado.</p>"
     "<p>Es la época del vapor, el telégrafo y la fotografía. La ciencia avanza y la gente de ciudad se ríe de las supersticiones del campo. Pero en los valles, los bosques y los "
     "barrios viejos, las criaturas de siempre siguen ahí, y no todas se resignan a desaparecer.</p>"
     "<h2>El tono</h2><ul><li><strong>Misterio antes que combate.</strong> La mayoría de los casos se ganan investigando. Un tiroteo contra lo que no conocéis suele acabar mal.</li>"
     "<li><strong>No todo monstruo es malvado.</strong> Muchas criaturas reaccionan a un agravio humano: un bosque talado, una promesa rota, un crimen escondido.</li>"
     "<li><strong>El horror está en los detalles.</strong> Una vela que se apaga, un niño que canta una canción que nadie le enseñó.</li></ul>"},
    {"titulo": "Cómo es un caso", "html":
     "<ol><li><strong>El encargo.</strong> Llega una carta a la sede. El Archivero presenta el problema y lo que se sabe.</li>"
     "<li><strong>Preparativos.</strong> Biblioteca, archivos, contactos y compras antes de partir. Una buena preparación da ventajas reales.</li>"
     "<li><strong>De día.</strong> Llegáis al lugar: interrogáis, registráis, desconfiáis. Cada pista clave acerca la verdad.</li>"
     "<li><strong>De noche.</strong> Lo sobrenatural se manifiesta. Cada noche sin resolver el caso avanza el <em>Reloj de la amenaza</em>.</li>"
     "<li><strong>Enfrentamiento.</strong> Con la debilidad descubierta, se puede destruir, expulsar, liberar o pactar.</li>"
     "<li><strong>Epílogo.</strong> Volvéis a la sede, escribís el informe y ganáis <em>Casos</em> (experiencia) y quizá una mejora para la sede.</li></ol>"},
    {"titulo": "Oficios, pasados y Visión", "html":
     "<p>Cada socio tiene un <strong>pasado</strong> (Superviviente, Heredero maldito, Desterrado o Iluminado) y un <strong>oficio</strong>:</p><ul>"
     "<li><strong>Detective:</strong> encuentra pistas, interroga y deduce.</li><li><strong>Erudito:</strong> sabe qué es cada criatura y qué la daña.</li>"
     "<li><strong>Médico:</strong> cura, examina cadáveres y calma el horror.</li><li><strong>Ocultista:</strong> realiza ritos con su Voluntad.</li>"
     "<li><strong>Cazador:</strong> rastrea, pone trampas y aguanta en primera línea.</li><li><strong>Clérigo:</strong> protege, consuela y expulsa lo impío.</li></ul>"
     "<p>Todos tenéis <strong>Visión</strong>: puntos que se gastan para que el Archivero os diga algo cierto sobre lo sobrenatural. Usadla cuando estéis atascados: para eso está.</p>"},
    {"titulo": "Consejos para el Archivero", "html":
     "<ul><li><strong>Empieza por el agravio.</strong> ¿Qué hicieron los humanos para despertar a la criatura? Esa respuesta es el corazón del caso.</li>"
     "<li><strong>Pistas clave sin tirada.</strong> Si los socios buscan donde deben, encuentran la pista; la tirada solo decide el precio.</li>"
     "<li><strong>Deja ver la debilidad.</strong> Siembra la debilidad en el folclore local, en un libro o en el testimonio de una abuela. Que pelear sin conocerla sea un error evidente.</li>"
     "<li><strong>El reloj corre.</strong> Cada noche de inacción, algo empeora. La presión es lo que hace que una investigación no se eternice.</li>"
     "<li><strong>Varias salidas.</strong> Destruir, expulsar, liberar o pactar: premia la que mejor encaje con lo descubierto, no la más violenta.</li></ul>"},
]}

# ---------------------------------------------------------------- Iconos (game-icons.net)
ICONOS = {
    "Superviviente": "lorc/candle-light", "Heredero maldito": "delapouite/family-tree", "Desterrado": "darkzaitzev/hooded-figure", "Iluminado": "delapouite/eye-target",
    "Detective": "lorc/magnifying-glass", "Erudito": "delapouite/book-pile", "Médico": "lorc/doctor-face", "Ocultista": "skoll/pentacle", "Cazador": "caro-asercion/french-horn",
    "Clérigo": "delapouite/crucifix",
    "Navaja": "skoll/switchblade", "Bastón de estoque": "lorc/sword-hilt", "Cuchillo de monte": "lorc/bowie-knife", "Garrote": "delapouite/wood-club", "Sable": "lorc/crossed-sabres",
    "Hacha de leñador": "lorc/axe-in-stump", "Estaca de fresno": "delapouite/heart-stake",
    "Derringer": "john-colburn/pistol-gun", "Revólver": "skoll/revolver", "Escopeta de dos cañones": "sbed/shotgun", "Rifle de palanca": "skoll/winchester-rifle",
    "Carabina de cazador": "sbed/rifle", "Ballesta": "carl-olsen/crossbow", "Frasco de agua bendita": "delapouite/holy-water",
    "Gabán de paño grueso": "delapouite/cape", "Abrigo de cuero curtido": "delapouite/leather-armor", "Chaleco de malla bajo la levita": "lorc/mail-shirt",
    "Linterna sorda": "delapouite/old-lantern", "Quinqué": "lorc/lantern-flame", "Lupa y frascos de muestras": "lorc/magnifying-glass", "Cuaderno y lápiz": "delapouite/notebook",
    "Ganzúas": "delapouite/lockpicks", "Cámara fotográfica de placas": "delapouite/photo-camera", "Maletín de médico": "delapouite/first-aid-kit", "Vendas": "lorc/bandage-roll",
    "Láudano": "lorc/potion-ball", "Sales aromáticas": "lorc/round-bottom-flask", "Crucifijo de plata": "delapouite/crucifix", "Saquito de sal": "lorc/salt-shaker",
    "Clavos de hierro frío": "delapouite/horseshoe", "Ramillete de ruda y espino": "delapouite/herbs-bundle", "Espejo de bolsillo": "lorc/mirror-mirror",
    "Campanilla de plata": "lorc/ringing-bell", "Balas de plata": "delapouite/silver-bullet", "Libro de folclore anotado": "delapouite/secret-book", "Catalejo": "lorc/spyglass",
    "Cuerda de cáñamo": "delapouite/rope-coil", "Billete de tren de primera": "delapouite/ticket",
    "Sectario": "darkzaitzev/hooded-assassin", "Matón de taberna": "delapouite/brass-knuckles", "Guardia de caminos": "delapouite/guards", "Sacamantecas": "lorc/meat-cleaver",
    "Aristócrata ocultista": "lorc/top-hat", "Lobo hambriento": "lorc/wolf-head", "Trasgo": "caro-asercion/goblin", "Perro negro": "lorc/hound", "Ánima en pena": "lorc/ghost",
    "Lamia": "lorc/harpy", "Meiga": "cathelineau/witch-face", "Moura encantada": "delapouite/mermaid", "Lobisome": "lorc/werewolf", "Autómata del relojero": "lorc/clockwork",
    "Resucitado del anatomista": "lorc/frankenstein-creature", "Señor de la noche": "lorc/shadow-follower", "Ojáncano": "lorc/cyclops", "Nubero": "lorc/heavy-lightning",
    "Santa Compaña": "lorc/candle-skull", "Basajaun": "cathelineau/tree-face", "Vampiro": "delapouite/vampire-dracula", "Cuélebre": "lorc/sea-serpent",
    "Aliado: anjana": "lorc/fairy", "Aliado: sabueso de la Linterna": "delapouite/sitting-dog", "Aliado: criado de confianza": "delapouite/house-keys",
    "Encargos para la Linterna": "lorc/envelope", "Pistas en la escena": "lorc/magnifying-glass", "Señales de lo sobrenatural": "lorc/candle-flame",
    "Rumores de la posada": "lorc/beer-stein", "Reloj de la amenaza": "skoll/pocket-watch", "Mejoras de la sede": "delapouite/house",
}
ICONOS_PESTANA = {"ficha": "lorc/top-hat", "talentos": "delapouite/eye-target", "equipo": "delapouite/old-lantern", "secuelas": "lorc/bandage-roll",
                  "progresion": "skoll/pocket-watch", "bio": "lorc/quill-ink", "efectos": "lorc/candle-flame", "perfil": "lorc/magnifying-glass",
                  "objetos": "delapouite/secret-book", "notas": "lorc/envelope"}
ICONO_TALENTO = "delapouite/eye-target"
ICONO_RITO = "skoll/pentacle"
ICONO_TABLA = "lorc/scroll-unfurled"

PAQUETE = {"carpeta": "viejo-misterio", "iconos": "misterio", "paleta": ("#2a1f2b", "#e8dcc4"), "emblema": ("delapouite/old-lantern", .78)}
