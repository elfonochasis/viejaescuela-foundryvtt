# Viejo Conflicto — Vieja Escuela en la Segunda Guerra Mundial (1939-1945).
# Contenido original de la Forja: un pelotón pequeño en misiones tras las líneas o en el frente.
# Se inspira en el género (cine bélico, juegos OSR de comandos) sin copiar textos de ninguna obra.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "generador"))
from content.common import tal, arma, armadura, equipo, pnj, A, H, V, prog_tabla, MOD_CLASICA

FUENTE = "Viejo Conflicto (Forja)"

AMB = {
    "id": "conflicto", "nombre": "Viejo Conflicto", "corto": "Viejo Conflicto", "genero": "Segunda Guerra Mundial", "tema": "conflicto",
    "version": "1.0.0", "licencia": "OGL 1.0a (reglas de Vieja Escuela) · contenido original de la Forja",
    "descripcion": "1944. Un pelotón pequeño, mal dormido y peor alimentado, recibe una misión que nadie más quiere: volar un puente, rescatar a un piloto, "
                   "aguantar un cruce hasta que llegue el relevo. Barro, metralla y compañeros que valen más que cualquier medalla.",
    "emblema": "systems/vieja-escuela/icons/emblemas/conflicto.svg",
    "aspecto": {"iconos": {k: f"systems/vieja-escuela/icons/conflicto/ui/{k}.svg" for k in
                           ("ficha", "talentos", "equipo", "secuelas", "progresion", "bio", "efectos", "perfil", "objetos", "notas")}},
    "terminos": {"critico": "¡En el blanco!", "pifia": "¡Fubar!", "poderes": "Órdenes", "dj": "Mando", "djLargo": "Oficial al mando", "pj": "Soldado", "pjs": "Soldados", "grupo": "Pelotón", "moneda": "cigarrillos",
                 "nivel": "nivel", "asalto": "asalto", "asaltos": "asaltos", "turno": "turno", "rotuloPx": "Servicio"},
    "atributos": {"metodo": "3d6x7", "tabla": MOD_CLASICA},
    # Los seis ámbitos de siempre con el vocabulario del frente
    "habilidades": {"lista": [
        H("alerta", "Vigilancia", "Ver al francotirador, oír el motor que se acerca, notar una mina o un cable trampa, registrar un edificio, evitar emboscadas"),
        H("comunicacion", "Trato", "Convencer, mentir, intimidar, interrogar, negociar con civiles y partisanos, chapurrear idiomas, levantar la moral"),
        H("manipulacion", "Mecánica", "Reparar armas, motores y radios, desactivar o colocar explosivos, forzar cerraduras, sabotear, hurtar"),
        H("erudicion", "Instrucción", "Leer mapas y claves, reconocer unidades, vehículos y aviones, primeros auxilios, historia, idiomas aprendidos"),
        H("subterfugio", "Infiltración", "Moverse sin ser visto, camuflarse, cruzar las líneas de noche, disfrazarse, falsificar documentos"),
        H("supervivencia", "Campaña", "Orientarse, cavar una trinchera, aguantar frío y barro, conseguir comida, rastrear, leer el terreno y el tiempo")],
        "puntos": "4", "maxCreacion": 1, "max": 10, "porNivel": 2},
    "dificultad": {"base": 11, "escala": [["Con tiempo y a cubierto", 11], ["Bajo fuego o con prisas", 14], ["Con todo en contra", 17], ["Para una medalla póstuma", 20]]},
    "ejes": [{"key": "procedencia", "label": "Procedencia"}, {"key": "clase", "label": "Especialidad", "principal": True}],
    "progresion": {"campos": [{"key": "atq", "label": "Ataque", "abbr": "ATQ"}, {"key": "ins", "label": "Instintos", "abbr": "INS"},
                              {"key": "ord", "label": "Órdenes", "abbr": "ORD"}]},
    "reglas": {"pvInicial": "dgMax+con", "pvSubida": "dg", "defensa": {"modo": "mod", "base": 10}, "objetivoAtaque": "def",
               "atq": True, "ins": True, "mov": 10, "px": "10", "carga": "@atributos.fue.valor", "iniciativa": "1d20+des", "critico": 20, "nivelMax": 10,
               "ventajaExtrema": True, "descansoPV": "@nivel", "vendas": "1d4", "muerteAsaltos": 6,
               "selectorFuego": True, "dadoMunicion": True, "encasquillar": 1, "coberturaParcial": 4, "carreraDefensa": 2, "criticoDano": "maxx2",
               "notaNiveles": "+1 a un atributo en los niveles 4 y 8. Talento nuevo en los niveles 3, 6 y 9. Trasfondo nuevo en los niveles 5 y 10."},
    "destacado": "agallas",
    "subsistemas": {"grupo": {"tipo": "peloton", "recurso": "Moral del pelotón", "abbr": "MOR", "baseNombre": "Puesto de mando", "relleno": "manual"}, "trasfondosNombrados": ["Unidad", "Carta de casa", "Lo que me llevo de la guerra"], "selectorFuego": True, "dadoMunicion": True, "coberturas": True},
    "recursos": [
        {"key": "agallas", "label": "Agallas", "abbr": "AGA", "max": "1+floor(@nivel/3)", "reinicio": "sesion", "uso": "repetir", "barra": False,
         "nota": "Gasta 1 para repetir una tirada tuya. Se recupera al empezar cada sesión."},
        {"key": "ordenes", "label": "Órdenes", "abbr": "ORD", "max": "@prog.ord + @mods.car", "reinicio": "descanso", "uso": "gasto", "barra": True, "soloSi": "prog.ord",
         "nota": "Lo que cuesta dar una orden que el pelotón cumple sin rechistar. Se recupera al descansar."}],
    # Estrés de combate: SAB contra la dificultad y estados de nerviosismo, pánico, bloqueo o shock
    "cordura": {"modo": "zombi", "perdida": "1d6", "permanente": 5},
    "estados": ["en-carrera", "incapacitado", "herido", "aturdido", "derribado", "sorprendido", "cobertura-parcial", "apuntando", "encasquillado", "sangrando",
                "nerviosismo-ligero", "nerviosismo-fuerte", "panico", "bloqueo", "shock", "sobrecargado"],
    "dinero": {"modo": "monedas", "formula": "2d6*5", "moneda": "cigarrillos",
               "divisas": "En el frente el dinero vale poco: se paga con tabaco, chocolate, medias de nailon, latas de carne y favores"},
    "pnj": {"generador": {"atq": "@n", "ins": "@n", "pv": "@nd8", "def": "11"}},
}

# ---------------------------------------------------------------- Progresión
# (atq, ins, ord) por nivel 1-10
FUERTE = [(1, 0, 0), (1, 1, 0), (2, 1, 0), (2, 1, 0), (3, 2, 0), (3, 2, 0), (4, 2, 0), (4, 3, 0), (5, 3, 0), (6, 3, 0)]
MEDIA = [(0, 1, 0), (1, 1, 0), (1, 2, 0), (2, 2, 0), (2, 3, 0), (3, 3, 0), (3, 3, 0), (3, 4, 0), (4, 4, 0), (4, 5, 0)]
MANDO = [(0, 1, 1), (1, 1, 2), (1, 2, 2), (2, 2, 3), (2, 3, 3), (3, 3, 4), (3, 3, 4), (3, 4, 5), (4, 4, 5), (4, 5, 6)]
MARCAS = {3: "talento", 4: "atributo", 5: "trasfondo", 6: "talento", 8: "atributo", 9: "talento", 10: "trasfondo"}
def P(tabla): return prog_tabla(["atq", "ins", "ord"], tabla, MARCAS)

CLASES = [
    # Procedencias
    dict(nombre="Recluta", eje="procedencia", talentosIniciales=["Suerte del novato"],
         desc="Hace un año trabajaba en una fábrica, una granja o un banco. Lo ha aprendido todo en marcha y todavía no sabe que es valiente."),
    dict(nombre="Veterano", eje="procedencia", talentosIniciales=["Ya he visto esto"],
         desc="Lleva desde el principio: arenas, nieve, playas. Duerme en cualquier parte y no hace amigos nuevos con facilidad."),
    dict(nombre="Paracaidista", eje="procedencia", talentosIniciales=["Caído del cielo"],
         desc="Voluntario de una unidad aerotransportada. Saltó de noche sobre un país que no conocía y aprendió a pelear rodeado."),
    dict(nombre="Partisano", eje="procedencia", talentosIniciales=["Esta es mi tierra"],
         desc="No lleva uniforme: es de aquí. Conoce los caminos, a los vecinos y lo que le ocurre a quien colabora con el ocupante."),
    # Especialidades
    dict(nombre="Fusilero", eje="clase", dg="d10", armas="Todas las armas y protecciones.", dinero="2d6*5",
         talentosIniciales=["Fuego y movimiento", "Bayoneta calada"], talentosLista=["Granadero", "Tenaz", "Asalto", "Cuerpo a tierra", "Puntería de galería"], eleccion=1,
         equipoInicial="Fusil semiautomático o de cerrojo, bayoneta, casco y equipo de combate, dos granadas, ración de campaña, cantimplora.",
         desc="La columna vertebral del pelotón. Avanza cuando hay que avanzar, aguanta cuando hay que aguantar y siempre tiene una granada de más.", prog=P(FUERTE)),
    dict(nombre="Ametrallador", eje="clase", dg="d10", armas="Todas las armas y protecciones.", dinero="2d6*5",
         talentosIniciales=["Fuego de supresión", "Mula de carga"], talentosLista=["Ráfagas controladas", "Nido", "Cambio de cañón", "Barrido", "Aguante"], eleccion=1,
         equipoInicial="Fusil automático o ametralladora ligera, pistola, casco y equipo de combate, cajas de munición, cantimplora.",
         desc="Carga con el arma más pesada y el blanco más buscado. Mientras su ametralladora habla, el enemigo agacha la cabeza.", prog=P(FUERTE)),
    dict(nombre="Tirador", eje="clase", dg="d8", armas="Todas las armas; protecciones ligeras o medias.", dinero="2d6*5",
         talentosIniciales=["Ojo de halcón", "Disparo certero"], talentosLista=["Camuflaje", "Paciencia", "Contratirador", "Disparo incapacitante", "Recarga a ciegas"], eleccion=1,
         equipoInicial="Fusil de precisión con mira, pistola, red de camuflaje, prismáticos, ración de campaña.",
         desc="Pasa horas inmóvil entre ruinas o ramas, esperando un solo disparo. Elige a quién quita del tablero.", prog=P(FUERTE)),
    dict(nombre="Sanitario", eje="clase", dg="d8", armas="Pistolas, carabinas y subfusiles; protecciones ligeras o medias.", dinero="2d6*5",
         talentosIniciales=["Bajo el fuego", "Primeros auxilios"], talentosLista=["Triaje", "Morfina", "Cirujano de campaña", "Brazalete", "Ángel del pelotón"], eleccion=1,
         equipoInicial="Carabina o pistola, botiquín de campaña, vendas, tres ampollas de morfina, casco y equipo de combate.",
         desc="Corre hacia los gritos cuando todos corren a cubrirse. Lo que lleva en la bolsa decide quién vuelve a casa.", prog=P(MEDIA)),
    dict(nombre="Zapador", eje="clase", dg="d8", armas="Todas las armas; protecciones ligeras o medias.", dinero="2d6*5",
         talentosIniciales=["Demoliciones", "Manos de mecánico"], talentosLista=["Minas y trampas", "Detector", "Bazuquero", "Lanzallamas", "Puentes y alambradas"], eleccion=1,
         equipoInicial="Carabina o subfusil, dos cargas de demolición, cizalla, herramientas, casco y equipo de combate.",
         desc="Vuela puentes, abre alambradas, levanta minas y hace que los tanques se detengan. Huele a gasolina y a pólvora.", prog=P(MEDIA)),
    dict(nombre="Oficial", eje="clase", dg="d8", armas="Pistolas, carabinas y subfusiles; protecciones ligeras o medias.", dinero="3d6*5",
         talentosIniciales=["Al mando", "Mapa en la cabeza"], talentosLista=["Llamar a la artillería", "Arenga", "Táctica", "Radio", "Con el ejemplo"], eleccion=1,
         equipoInicial="Subfusil o pistola, mapas y brújula, prismáticos, silbato, radio portátil.",
         desc="Recibe órdenes imposibles y las convierte en un plan. Da órdenes (Poderes) gastando Órdenes, y responde por cada nombre de la lista.", prog=P(MANDO)),
]

TALENTOS = [
    # Procedencias
    tal("Suerte del novato", "+1 a tus Agallas máximas. Una vez por sesión, cuando caerías a 0 PV, una bala se queda en el casco o en el libro del bolsillo: te quedas a 1.",
        salvavidas=True, usos={"max": 1, "reinicio": "sesion"}, restriccion="Recluta"),
    tal("Ya he visto esto", "Ventaja en las pruebas de estrés de combate. Te despiertas al primer ruido y nunca te sorprenden mientras duermes.", [V("cordura", "ventaja")], restriccion="Veterano"),
    tal("Caído del cielo", "+2 a la iniciativa. Ventaja para saltar, caer bien y orientarte en terreno desconocido de noche.", [V("iniciativa", "+2"), V("habilidad:supervivencia", "ventaja", "orientarse de noche")],
        restriccion="Paracaidista"),
    tal("Esta es mi tierra", "Ventaja en Infiltración y en Trato con civiles de tu región. Siempre conoces a alguien que conoce a alguien.", [V("habilidad:subterfugio", "ventaja"), V("habilidad:comunicacion", "ventaja", "civiles de la zona")],
        restriccion="Partisano"),
    # Fusilero
    tal("Fuego y movimiento", "Si disparas y después te mueves a cubierto en el mismo turno, quienes te ataquen hasta tu próximo turno lo hacen con desventaja.", restriccion="Fusilero"),
    tal("Bayoneta calada", "+1 al ataque y al daño cuerpo a cuerpo. Con la bayoneta montada, atacas antes que quien cargue contra ti.", [V("ataque:cac", "+1"), V("dano:cac", "+1")],
        efectos=[["system.bonos.danoCac", 1]], restriccion="Fusilero"),
    tal("Granadero", "Tus granadas alcanzan el doble de distancia y quien quede en el área sufre desventaja en la prueba de DES para reducir el daño.", restriccion="Fusilero"),
    tal("Tenaz", "+1 PV por nivel. Ignoras el estado Herido mientras te quede al menos 1 PV.", pvExtraNivel=1, restriccion="Fusilero"),
    tal("Asalto", "Cuando cargas contra una posición enemiga, tu primer ataque cuerpo a cuerpo tiene ventaja y, si impacta, el objetivo queda derribado.", restriccion="Fusilero"),
    tal("Cuerpo a tierra", "Como reacción ante una explosión o una ráfaga, te tiras al suelo: el daño que sufras se reduce a la mitad y quedas derribado.", mitadDano=True, restriccion="Fusilero"),
    tal("Puntería de galería", "+1 al ataque a distancia con fusiles y carabinas.", [V("ataque:dis", "+1")], efectos=[["system.bonos.atqDis", 1]], restriccion="Fusilero"),
    # Ametrallador
    tal("Fuego de supresión", "En lugar de atacar, barres una zona de 10 m con una ráfaga (baja el dado de munición): cada enemigo en ella hace una prueba de INS contra 10 + tu nivel o "
        "no puede atacar ni moverse salvo para ponerse a cubierto hasta tu próximo turno. Los que fallan por 5 o más sufren el daño del modo TT.", restriccion="Ametrallador"),
    tal("Mula de carga", "Las armas pesadas y su munición no cuentan para tu carga ni te quitan movimiento.", restriccion="Ametrallador"),
    tal("Ráfagas controladas", "El fuego automático no te da desventaja.", fuegoAutomatico=0, restriccion="Ametrallador"),
    tal("Nido", "Si no te mueves en tu turno y estás tumbado o apoyado, tienes cobertura parcial y +1 al ataque con armas automáticas.", [V("ataque:dis", "+1", "sin moverte")], restriccion="Ametrallador"),
    tal("Cambio de cañón", "Tus armas nunca se encasquillan por sobrecalentamiento y desencasquillarlas no te cuesta la acción.", restriccion="Ametrallador"),
    tal("Barrido", "Con fuego automático puedes repartir el daño entre dos objetivos que estén a menos de 5 m entre sí.", restriccion="Ametrallador"),
    tal("Aguante", "+3 PV máximos. Ventaja en pruebas de CON para marchar cargado o sin dormir.", [V("atributo:con", "ventaja", "marchas o fatiga")], pvExtraInicial="3", restriccion="Ametrallador"),
    # Tirador
    tal("Ojo de halcón", "+1 al ataque a distancia. Apuntar te da ventaja aunque te hayas movido la mitad de tu movimiento.", [V("ataque:dis", "+1")], efectos=[["system.bonos.atqDis", 1]], restriccion="Tirador"),
    tal("Disparo certero", "Con armas a distancia, tu crítico es con 19-20.", critico=19, restriccion="Tirador"),
    tal("Camuflaje", "Con unos minutos de preparación, quien te busque tiene desventaja en Vigilancia. Tu primer disparo no revela tu posición.", [V("habilidad:subterfugio", "ventaja", "camuflado")],
        restriccion="Tirador"),
    tal("Paciencia", "Si pasas un asalto entero apuntando, tu siguiente disparo suma +1d6 al daño.", restriccion="Tirador"),
    tal("Contratirador", "Ventaja para localizar francotiradores y armas pesadas enemigas, y en tus ataques contra ellos.", [V("habilidad:alerta", "ventaja", "francotiradores")], restriccion="Tirador"),
    tal("Disparo incapacitante", "Declara antes de tirar: si impactas, en lugar de daño completo haces la mitad y el objetivo suelta el arma o no puede moverse un asalto.", restriccion="Tirador"),
    tal("Recarga a ciegas", "Recargar no te cuesta acción una vez por combate y tu dado de munición nunca baja con un 2 (solo con 1).", restriccion="Tirador"),
    # Sanitario
    tal("Bajo el fuego", "Como acción y gastando un uso del botiquín, un aliado a tu alcance recupera 1d6 + tu nivel PV, aunque estéis bajo fuego. Estabilizas a un agonizante sin tirar.",
        restriccion="Sanitario"),
    tal("Primeros auxilios", "Ventaja en Instrucción para tratar heridas, enfermedades y venenos. Tus vendas curan el doble.", [V("habilidad:erudicion", "ventaja", "medicina")], restriccion="Sanitario"),
    tal("Triaje", "Al empezar un combate, eliges a un aliado: la primera vez que caiga a 0 PV, queda a 1.", restriccion="Sanitario"),
    tal("Morfina", "Con una ampolla, el herido recupera 2d4 PV extra y no sufre estrés por dolor durante la escena. Sabes dosificarla: no hay riesgo de sobredosis.", restriccion="Sanitario"),
    tal("Cirujano de campaña", "Durante un descanso, cada aliado al que atiendas recupera el doble de PV.", restriccion="Sanitario"),
    tal("Brazalete", "Mientras no ataques, los enemigos con algo de decencia dudan: el primer ataque contra ti en cada combate tiene desventaja.", restriccion="Sanitario"),
    tal("Ángel del pelotón", "Una vez por combate puedes moverte el doble para llegar hasta un herido y actuar sobre él en el mismo turno.", restriccion="Sanitario"),
    # Zapador
    tal("Demoliciones", "Tus cargas, minas y granadas hacen +1d6 de daño. Colocar una carga te lleva un asalto en lugar de un minuto.", [V("dano:*", "+1d6", "explosivos")], restriccion="Zapador"),
    tal("Manos de mecánico", "Ventaja en Mecánica. Desencasquillas un arma o pones en marcha un motor sin gastar la acción.", [V("habilidad:manipulacion", "ventaja")], restriccion="Zapador"),
    tal("Minas y trampas", "En un minuto colocas una mina o un cable trampa: 3d6 al primero que la active (DES contra 14 para la mitad). Ventaja para detectarlas.", restriccion="Zapador"),
    tal("Detector", "Con un detector o una bayoneta, cruzas un campo de minas con el pelotón a la mitad de velocidad sin activar ninguna.", restriccion="Zapador"),
    tal("Bazuquero", "+2 al ataque con lanzacohetes y recargarlos no te cuesta acción si un compañero te ayuda.", restriccion="Zapador"),
    tal("Lanzallamas", "Sabes manejar el lanzallamas sin riesgo: su depósito no estalla con un crítico contra ti y tu cono mide 15 m.", restriccion="Zapador"),
    tal("Puentes y alambradas", "En la mitad de tiempo abres una alambrada, tiendes una pasarela o fortificas una posición (cobertura parcial para el pelotón).", restriccion="Zapador"),
    # Oficial
    tal("Al mando", "Puedes dar órdenes (Poderes y magia) gastando Órdenes. Necesitas que el pelotón te vea u oiga.", restriccion="Oficial"),
    tal("Mapa en la cabeza", "Ventaja en Instrucción para leer mapas, recordar el terreno y prever por dónde vendrá el enemigo. El pelotón no puede ser sorprendido si tú estás de guardia.",
        [V("habilidad:erudicion", "ventaja", "mapas y terreno")], restriccion="Oficial"),
    tal("Llamar a la artillería", "Con una radio, una vez al día marcas un punto que veas: 1d4 asaltos después cae una salva (4d6 en 10 m, DES contra 14 para la mitad).",
        usos={"max": 1, "reinicio": "dia"}, restriccion="Oficial"),
    tal("Arenga", "Una vez por combate, como acción: los aliados que te oigan recuperan 1d6 PV y se libran de Nerviosismo.", usos={"max": 1, "reinicio": "descanso"}, restriccion="Oficial"),
    tal("Táctica", "+2 a tus Órdenes máximas.", restriccion="Oficial"),
    tal("Radio", "Ventaja en Mecánica con radios y en Trato para pedir apoyo, suministros o evacuación.", [V("habilidad:comunicacion", "ventaja", "por radio")], restriccion="Oficial"),
    tal("Con el ejemplo", "Si eres el primero en avanzar en un asalto, los aliados que te sigan tienen ventaja en su primer ataque.", restriccion="Oficial"),
    # Comunes
    tal("Curtido", "+3 PV máximos.", pvExtraInicial="3", comun=True),
    tal("Nervios de acero", "Ventaja en pruebas de estrés de combate provocadas por explosiones y fuego enemigo.", [V("cordura", "ventaja", "explosiones")], comun=True),
    tal("Corredor", "+2 al movimiento. En carrera, tu bonificación a la DEF es +3.", efectos=[["system.bonos.mov", 2]], comun=True),
    tal("Arma favorita", "Elige un arma: +1 al ataque con ella.", [V("ataque:*", "+1", "con el arma elegida")], comun=True),
    tal("Políglota", "Hablas con soltura dos idiomas más y entiendes lo básico de los de los países vecinos.", comun=True),
    tal("Buscavidas", "Ventaja en Trato para trapichear. Empiezas cada misión con 2d6 cigarrillos extra y algo que no deberías tener.", [V("habilidad:comunicacion", "ventaja", "trueque")], comun=True),
]

PODERES = [
    dict(nombre=n, tipo="orden", recurso="ordenes", coste=c, dano=d, curacion=cur, desc=txt)
    for n, c, d, cur, txt in [
        ("¡Adelante!", 1, "", False, "Un aliado que te oiga se mueve ya hasta su movimiento completo sin provocar ataques, aunque no sea su turno."),
        ("¡Cubridme!", 1, "", False, "Hasta tu próximo turno, los ataques contra un aliado que se mueve tienen desventaja: el resto del pelotón lo cubre."),
        ("¡Fuego a discreción!", 2, "", False, "Todos los aliados que te oigan tienen +1 al ataque durante un asalto."),
        ("¡Cuerpo a tierra!", 1, "", False, "Como reacción ante una explosión o una ráfaga: los aliados que te oigan sufren la mitad del daño y quedan derribados."),
        ("Flanqueo", 2, "", False, "Un aliado se mueve hasta su movimiento y su siguiente ataque contra un enemigo a cubierto ignora la cobertura."),
        ("Repliegue ordenado", 2, "", False, "El pelotón se retira hasta su movimiento sin que nadie provoque ataques; el enemigo no puede perseguiros durante un asalto."),
        ("¡Aguantad!", 1, "", False, "Un aliado que acabe de fallar una prueba de estrés la repite con ventaja."),
        ("Bengala y coordenadas", 3, "4d6", False, "Solo a partir del nivel 5 y con radio. Marcas un punto con una bengala: al final del asalto cae fuego de mortero (4d6 en 10 m, DES contra 14 para la mitad)."),
    ]
]

EQUIPO = [
    # Armas cuerpo a cuerpo
    arma("Cuchillo de trinchera", "1d4", precio="5", notas="Hoja corta con puño de nudillos. Silencioso."),
    arma("Pala de trinchera", "1d6", precio="3", notas="Para cavar y para lo demás. Afilada por el borde."),
    arma("Bayoneta calada", "1d6", precio="5", notas="Montada en un fusil: atacas antes que quien cargue contra ti."),
    # Armas de fuego (TT: tiro a tiro · RF: ráfaga corta, −2 y dos tiradas de munición · FA: automático, desventaja y baja el dado de munición)
    arma("Pistola semiautomática", "1d6", "dis", modos={"TT": "1d6"}, alcance=15, cargador=8, dadoMunicion="d8", precio="25",
         notas="M1911, P38, Tokarev… Arma de oficiales, tanquistas y paracaidistas."),
    arma("Revólver de servicio", "1d8", "dis", modos={"TT": "1d8"}, alcance=15, cargador=6, dadoMunicion="d6", precio="20", notas="Webley, Nagant… Fiable con barro y con nieve."),
    arma("Fusil de cerrojo", "1d10", "dis", modos={"TT": "1d10"}, alcance=120, cargador=5, dadoMunicion="d8", manos=2, precio="40",
         notas="Lee-Enfield, Kar98k, Mosin-Nagant, Arisaka. Preciso y duro de matar."),
    arma("Fusil semiautomático", "1d10", "dis", modos={"TT": "1d10", "RF": "2d10"}, alcance=100, cargador=8, dadoMunicion="d8", manos=2, precio="60",
         notas="M1 Garand y similares. El modo RF son dos disparos seguidos."),
    arma("Carabina ligera", "1d8", "dis", modos={"TT": "1d8", "RF": "2d8"}, alcance=60, cargador=15, dadoMunicion="d8", precio="45",
         notas="Carabina M1 y similares. Ligera: no cuenta para la carga."),
    arma("Subfusil", "1d8", "dis", modos={"TT": "1d8", "RF": "2d8", "FA": "3d8"}, alcance=40, cargador=30, dadoMunicion="d10", precio="70",
         notas="Thompson, MP 40, Sten, PPSh. Mortal en las calles y en los bosques."),
    arma("Fusil automático", "1d10", "dis", modos={"TT": "1d10", "RF": "2d10", "FA": "3d10"}, alcance=100, cargador=20, dadoMunicion="d8", manos=2, precio="90",
         notas="BAR y similares. Pesado: −1 al movimiento si no tienes Mula de carga."),
    arma("Ametralladora ligera", "1d10", "dis", modos={"TT": "1d10", "RF": "2d10", "FA": "4d10"}, alcance=150, cargador=50, dadoMunicion="d10", manos=2, trabado=1, precio="120",
         notas="Bren, MG 34, MG 42, DP-28. Con bípode y tumbado, el fuego automático no tiene desventaja. −2 al movimiento si no tienes Mula de carga."),
    arma("Fusil de precisión", "1d12", "dis", modos={"TT": "1d12"}, alcance=300, cargador=5, dadoMunicion="d6", manos=2, bonoAtq=1, precio="100",
         notas="Fusil de cerrojo seleccionado con mira telescópica. +1 al ataque; apuntar con él da ventaja extrema si el tirador no se ha movido."),
    arma("Escopeta de trinchera", "2d6", "dis", modos={"TT": "2d6"}, alcance=15, cargador=5, dadoMunicion="d6", manos=2, precio="50",
         notas="A menos de 3 m, +1d6 al daño. A más de 10 m, la mitad."),
    arma("Granada de fragmentación", "3d6", "dis", arrojadiza=True, alcance=20, precio="10",
         notas="Un solo uso. Área de 5 m: quien supere DES contra 13 sufre la mitad. Con un 1 natural rebota y cae a 1d6 m de quien la lanza."),
    arma("Lanzacohetes", "4d6", "dis", modos={"TT": "4d6"}, alcance=60, cargador=1, recarga=True, manos=2, precio="150",
         notas="Bazuca, Panzerfaust, PIAT. Antitanque: daña blindados. Contra infantería, área de 3 m. Recargar ocupa un asalto."),
    arma("Lanzallamas", "3d6", "dis", modos={"TT": "3d6"}, alcance=15, dadoMunicion="d4", manos=2, precio="150",
         notas="Cono de 10 m: todos los alcanzados, DES contra 13 para la mitad; arden 1d6 por asalto hasta apagarse. Si el portador recibe un crítico, el depósito puede estallar (3d6 a su alrededor)."),
    # Protecciones (solo una a la vez: el casco va incluido)
    armadura("Casco y equipo de combate", 1, tipo="ligera", precio="10"),
    armadura("Casco y chaleco antimetralla", 2, tipo="media", precio="40"),
    armadura("Peto de trinchera y casco", 3, tipo="pesada", movMax=8, sobrecarga=True, precio="60"),
    # Equipo
    equipo("Botiquín de campaña", "30", dadoUso="d8", cura="1d6", notas="Sulfamidas, vendas, torniquete y tijeras. Cada uso cura 1d6 PV (el Sanitario suma su nivel)."),
    equipo("Vendas", "3", usos=5, cura="1d4", notas="Un paquete de vendas individuales."),
    equipo("Ampolla de morfina", "10", usos=1, cura="1d4", notas="Recupera 1d4 PV y quita el dolor una escena. Sin un Sanitario, desventaja en INT y DES durante una hora."),
    equipo("Ración de campaña", "2", dadoUso="d6", notas="Latas, galletas, café soluble y chocolate amargo."),
    equipo("Cantimplora", "2", dadoUso="d6", notas="Con pastillas potabilizadoras."),
    equipo("Cajetilla de cigarrillos", "20", usos=20, notas="La moneda del frente. También sirve para calmar los nervios: fumar uno da ventaja en la siguiente prueba de estrés."),
    equipo("Linterna de ángulo", "5", dadoUso="d8", notas="Con filtros de colores para señales."),
    equipo("Prismáticos", "15", notas="Ventaja en Vigilancia a larga distancia."),
    equipo("Mapa y brújula", "5", notas="Ventaja para orientarse si se sabe leer un mapa militar."),
    equipo("Radio portátil", "60", dadoUso="d6", notas="Walkie-talkie de unos 2 km de alcance. El dado de uso son las baterías."),
    equipo("Radio de campaña", "120", dadoUso="d8", notas="A la espalda: 15 km de alcance, permite pedir apoyo. Cuenta como 3 bultos."),
    equipo("Máscara antigás", "8", notas="Inmune al humo y a los gases mientras dure el filtro."),
    equipo("Cizalla", "6", notas="Corta alambradas y candados en un asalto."),
    equipo("Cuerda y garfio", "4", notas="15 m de cuerda de escalada."),
    equipo("Carga de demolición", "25", usos=1, notas="4d6 a estructuras y vehículos en contacto (puentes, vías, blindados). Temporizador de 1 a 10 minutos o detonador de cable."),
    equipo("Mina antipersona", "15", usos=1, notas="3d6 al primero que la pise (DES contra 14 para la mitad)."),
    equipo("Granada de humo", "5", usos=1, notas="Cortina de 10 m durante 3 asaltos: nadie ve a través; ataques a distancia con desventaja."),
    equipo("Pistola de bengalas", "10", usos=3, notas="Ilumina 50 m durante 2 asaltos o señala una posición a la artillería."),
    equipo("Documentos falsos", "30", notas="Ventaja en Trato para pasar un control, mientras nadie llame a la oficina que los firmó."),
]

# ---------------------------------------------------------------- Bestiario
# ATQ = nivel; PV ≈ nivel × 4,5; DEF 11-15 (17-20 los blindados). Ataques: alternativas, no todos en el mismo turno.
BESTIARIO = [
    pnj("Centinela", 1, 6, 1, 11, [A("Fusil de cerrojo", "1d10")], mov=10, notas="Aburrido, con frío y con ganas de que acabe el turno. Si ve algo raro, primero grita y después dispara."),
    pnj("Soldado de infantería", 2, 9, 2, 12, [A("Fusil de cerrojo", "1d10"), A("Granada", "3d6", notas="Una vez por combate; área de 5 m")], mov=10,
        notas="Bien entrenado y en grupos de cuatro a ocho. Busca cobertura antes de disparar."),
    pnj("Guardia de retaguardia", 2, 11, 2, 12, [A("Pistola", "1d8"), A("Porra", "1d4")], mov=10, notas="Policía militar, guardia de almacén o de estación. Pide papeles, desconfía de todo."),
    pnj("Perro de guerra", 2, 11, 2, 13, [A("Mordisco", "1d6+1", notas="Derriba con un 6")], mov=16,
        notas="Huele a quien se esconde: ventaja para encontrar a gente oculta. Huye si su guía cae."),
    pnj("Ametrallador enemigo", 3, 13, 3, 13, [A("Ametralladora (ráfaga)", "2d10", notas="Supresión: 10 m, INS contra 13 o no puede atacar")], mov=8,
        notas="En un nido con sacos terreros: cobertura parcial (ya incluida en su DEF). Atacarlo de flanco o con granadas quita esa ventaja."),
    pnj("Suboficial", 3, 12, 3, 12, [A("Subfusil (ráfaga)", "2d8"), A("Granada", "3d6", notas="Una vez por combate; área de 5 m")], mov=10,
        notas="Mientras siga en pie, sus soldados repiten las pruebas de estrés fallidas."),
    pnj("Francotirador", 4, 16, 4, 15, [A("Fusil con mira", "1d12+1", notas="Crítico con 19-20")], mov=8,
        notas="Camuflado: hace falta Vigilancia contra 15 para localizarlo. Cambia de posición después de cada baja."),
    pnj("Granadero de asalto", 4, 16, 4, 13, [A("Subfusil (ráfaga)", "2d8"), A("Granada", "3d6", notas="Una vez por combate; área de 5 m")], mov=12,
        notas="Tropa de choque: avanza deprisa y lanza granadas antes de entrar en una casa."),
    pnj("Motocicleta con sidecar", 4, 15, 4, 13, [A("Ametralladora (ráfaga)", "2d10")], mov=30,
        notas="Dos tripulantes: el piloto y el ametrallador. Si cae el piloto, la moto vuelca (2d6 a ambos)."),
    pnj("Oficial enemigo", 5, 24, 5, 14, [A("Subfusil (ráfaga)", "2d8"), A("Pistola", "1d8")], mov=10,
        notas="Sus soldados a la vista tienen +1 al ataque. Si cae, haz una prueba de moral (2d6: 7 o menos, se retiran)."),
    pnj("Dotación de mortero", 5, 20, 5, 12, [A("Mortero", "2d6+1", notas="Área de 5 m, fuego indirecto a 50-500 m"), A("Fusil", "1d10")], mov=8,
        notas="Tres servidores. No puede disparar a menos de 50 m. Con un observador que os vea, su primer disparo tiene ventaja."),
    pnj("Soldado con lanzallamas", 5, 18, 5, 12, [A("Lanzallamas", "3d6", notas="Cono de 10 m; arde 1d6 por asalto")], mov=8,
        notas="Un crítico contra él hace estallar el depósito: 3d6 a todo lo que esté a 5 m.", cordura={"dificultad": 12, "perdida": "1d3"}),
    pnj("Comando enemigo", 6, 32, 6, 15, [A("Subfusil (automático)", "3d8"), A("Cuchillo de combate", "1d6+1")], mov=12,
        notas="Infiltrador experto: ventaja en Infiltración y en el primer asalto si os sorprende."),
    pnj("Semioruga blindado", 7, 36, 7, 17, [A("Ametralladora (automático)", "3d10")], mov=24,
        notas="Blindado: solo le dañan armas antitanque, explosivos y los críticos. Lleva hasta diez soldados de infantería.",
        cordura={"dificultad": 11, "perdida": "1d3"}),
    pnj("Tanque ligero", 8, 44, 8, 18, [A("Cañón", "4d8", notas="Área de 5 m"), A("Ametralladora coaxial (ráfaga)", "2d10")], mov=20,
        notas="Blindado: solo le dañan armas antitanque, explosivos y los críticos. Ciego por detrás: quien llegue a su espalda sin ser visto puede colocar una carga.",
        cordura={"dificultad": 13, "perdida": "1d4"}),
    pnj("Caza en vuelo rasante", 9, 40, 9, 18, [A("Ametrallamiento", "4d10", notas="Una pasada en línea de 30 m: todos los alcanzados, DES contra 14 para la mitad")], mov=120,
        notas="Una pasada cada 1d4 asaltos. Solo le afectan armas automáticas y fusiles (a la mitad) o la antiaérea. Cuerpo a tierra reduce el daño a la mitad.",
        cordura={"dificultad": 13, "perdida": "1d4"}),
    pnj("Tanque pesado", 12, 90, 12, 20, [A("Cañón pesado", "6d8", notas="Área de 5 m"), A("Ametralladora (automático)", "3d10")], mov=16,
        notas="Una fortaleza con orugas. No es un combate: es un problema que se resuelve con minas, con artillería, con astucia… o huyendo. "
              "Blindado: solo le dañan armas antitanque y explosivos.", cordura={"dificultad": 15, "perdida": "1d6"}),
    # Aliados
    pnj("Aliado: partisano local", 2, 9, 2, 12, [A("Fusil de cerrojo", "1d10"), A("Cuchillo", "1d4")], mov=10,
        notas="Guía, contacto y combatiente. Conoce cada sendero; ventaja en Infiltración y Campaña en su región."),
    pnj("Aliado: soldado del pelotón vecino", 2, 11, 2, 12, [A("Fusil semiautomático", "1d10")], mov=10,
        notas="Un refuerzo prestado. Hace lo que se le ordena, pero no se juega la vida por desconocidos."),
    pnj("Aliado: perro mensajero", 1, 6, 1, 13, [A("Mordisco", "1d4")], mov=18,
        notas="Lleva mensajes entre posiciones a cualquier distancia que conozca. Avisa de intrusos con un gruñido."),
]

# ---------------------------------------------------------------- Tablas
TABLAS = [
    {"nombre": "Encuentros en patrulla", "formula": "1d12", "resultados": [
        [1, 1, "Nada… salvo un silencio que no os gusta nada.", ""], [2, 2, "Civiles huyendo con un carro; alguno sabe algo útil.", ""],
        [3, 3, "Una patrulla enemiga de 1d4+2 soldados de infantería, sin haberos visto.", ""], [4, 4, "Un perro de guerra y su guía rastreando la zona.", ""],
        [5, 5, "Campo de minas sin señalizar (Vigilancia contra 14 para notarlo).", ""], [6, 6, "Un francotirador en el campanario del pueblo.", ""],
        [7, 7, "Un herido de vuestro bando, perdido y con fiebre.", ""], [8, 8, "Una motocicleta con sidecar se acerca por la carretera.", ""],
        [9, 9, "Un nido de ametralladora cubre el único paso.", ""], [10, 10, "Partisanos que os confunden con el enemigo.", ""],
        [11, 11, "Un semioruga con un pelotón entero se detiene a repostar.", ""], [12, 12, "Ruido de orugas: un tanque ligero y su escolta de infantería.", ""]]},
    {"nombre": "Complicaciones de la misión", "formula": "1d10", "resultados": [
        [1, 1, "La información era falsa: el objetivo está en otro sitio.", ""], [2, 2, "Se acerca una tormenta: visibilidad casi nula durante 1d6 horas.", ""],
        [3, 3, "La radio se estropea (Mecánica contra 14 para arreglarla).", ""], [4, 4, "Un compañero cae enfermo: fiebre, desventaja en CON.", ""],
        [5, 5, "El enemigo ha reforzado la zona: un oficial y 1d4 soldados más.", ""], [6, 6, "Civiles en el objetivo: hay que sacarlos antes.", ""],
        [7, 7, "Fuego amigo: vuestra artillería empieza a caer cerca.", ""], [8, 8, "Un traidor ha vendido vuestra posición.", ""],
        [9, 9, "Puente volado: hay que dar un rodeo de un día.", ""], [10, 10, "Os ordenan por radio un cambio de objetivo urgente.", ""]]},
    {"nombre": "Lo que se encuentra al registrar", "formula": "1d10", "resultados": [
        [1, 1, "1d6 latas de comida y una botella de vino.", ""], [2, 2, "Un mapa con posiciones marcadas.", ""], [3, 3, "Munición para restaurar un dado de munición.", ""],
        [4, 4, "Una granada de fragmentación.", ""], [5, 5, "Un botiquín a medias (dado de uso d4).", ""], [6, 6, "Cartas de casa de un soldado enemigo.", ""],
        [7, 7, "2d6 × 5 cigarrillos.", ""], [8, 8, "Unos prismáticos o una linterna.", ""], [9, 9, "Libro de claves de radio: muy valioso para el mando.", ""],
        [10, 10, "Un arma automática en buen estado.", ""]]},
    {"nombre": "Moral enemiga", "formula": "2d6", "resultados": [
        [2, 4, "Se rinden o huyen en desbandada.", ""], [5, 7, "Se retiran ordenadamente buscando refuerzos.", ""],
        [8, 10, "Aguantan en su posición.", ""], [11, 12, "Contraatacan con todo lo que tienen.", ""]]},
    {"nombre": "Tras el combate", "formula": "1d8", "resultados": [
        [1, 1, "Silencio. Alguien enciende un cigarrillo con las manos temblando.", ""], [2, 2, "Un prisionero herido pide agua.", ""],
        [3, 3, "Llega la radio: hay que moverse ya.", ""], [4, 4, "Aparece un civil que lo ha visto todo.", ""],
        [5, 5, "Un compañero encuentra una foto de familia en el enemigo caído.", ""], [6, 6, "Ruido de motores lejanos: el enemigo viene a ver qué ha pasado.", ""],
        [7, 7, "Botín: tirad en «Lo que se encuentra al registrar».", ""], [8, 8, "Calma suficiente para un descanso breve.", ""]]},
    {"nombre": "Generador de misiones", "formula": "1d8", "resultados": [
        [1, 1, "Volar un puente antes de que crucen los tanques.", ""], [2, 2, "Rescatar a un piloto derribado tras las líneas.", ""],
        [3, 3, "Capturar a un oficial con documentos.", ""], [4, 4, "Aguantar un cruce de caminos hasta el relevo.", ""],
        [5, 5, "Sabotear una estación de radar o de radio.", ""], [6, 6, "Escoltar a un científico o a un agente hasta la costa.", ""],
        [7, 7, "Encontrar a una patrulla desaparecida.", ""], [8, 8, "Contactar con la resistencia y armarla antes del desembarco.", ""]]},
]

# ---------------------------------------------------------------- Reglas (diario de referencia)
REGLAS = [
    ('Moral del pelotón', FUENTE,
     '<p>El pelotón comparte su <strong>Moral</strong> (hoja de grupo): empieza con un punto por soldado. Se gasta 1 para ignorar una prueba de estrés de todo el grupo o para que un compañero repita una tirada mientras otro le cubre. Baja un punto cuando cae un compañero y sube uno con correo de casa, un permiso o una victoria clara.</p>'),
    ("Cobertura y fuego", FUENTE,
     "<p><strong>Cobertura parcial</strong> (un muro bajo, un tronco, una esquina): +4 a la DEF contra ataques a distancia. <strong>Cobertura total</strong>: no se puede atacar a quien la tiene "
     "salvo con explosivos o fuego indirecto. <strong>En carrera</strong>: +2 a la DEF ese asalto. <strong>Apuntar</strong> (renunciar al movimiento) da ventaja.</p>"
     "<p>En Foundry, los estados <em>Cobertura parcial</em> y <em>En carrera</em> suman su DEF solos (la carrera dura hasta tu siguiente turno), y un crítico ofrece el daño <strong>máximo ×2</strong>: las balas matan.</p>"),
    ("Selector de fuego y munición", FUENTE,
     "<p><strong>TT</strong>: un disparo. <strong>RF</strong>: ráfaga corta, −2 al ataque, más daño y se tira dos veces el dado de munición. <strong>FA</strong>: fuego automático, desventaja "
     "(salvo talento o bípode), mucho daño y el dado de munición baja un escalón directamente.</p>"
     "<p>Tras cada disparo se tira el <strong>dado de munición</strong>: con 1-2 baja un escalón (d10 → d8 → d6 → d4 → vacío). Recargar un cargador lleno es una acción. Con un 1 natural en el ataque, el arma se encasquilla.</p>"),
    ("Supresión", FUENTE,
     "<p>Cualquier arma automática puede hacer <strong>fuego de supresión</strong> en lugar de atacar: baja el dado de munición y cada enemigo en una zona de 10 m hace una prueba de INS contra 10 + nivel del tirador "
     "o no puede atacar ni moverse salvo para cubrirse hasta el siguiente turno del tirador. El Ametrallador lo hace mejor (talento).</p>"),
    ("Granadas y explosivos", FUENTE,
     "<p>Las explosiones afectan a un área (normalmente 5 m). Cada criatura en ella prueba DES contra 13: si la supera, sufre la mitad. <strong>Cuerpo a tierra</strong> (reacción) reduce el daño a la mitad a cambio de quedar derribado.</p>"
     "<p>Las cargas de demolición hacen 4d6 a estructuras y vehículos; un puente pequeño aguanta unos 20 puntos; uno de piedra, el doble.</p>"),
    ("Blindados", FUENTE,
     "<p>Semiorugas y tanques solo sufren daño por armas antitanque, explosivos y críticos. Las armas ligeras no los dañan, pero sí pueden obligar a la tripulación a cerrar escotillas (desventaja en sus ataques). "
     "Atacar por la espalda o desde arriba, o un crítico con un lanzacohetes, inmoviliza las orugas.</p>"
     "<p>Un tanque no es un enemigo más: es un obstáculo. Minas, artillería, un puente volado o simplemente esconderse son soluciones tan buenas como pelear.</p>"),
    ("Estrés de combate", FUENTE,
     "<p>Bombardeos, compañeros caídos, un tanque que surge de la niebla: el Mando pide una <strong>prueba de estrés</strong> (SAB contra la dificultad indicada). Si se falla, se sufre la pérdida indicada "
     "y, según cuánto, se pasa a <strong>Nerviosismo ligero</strong>, <strong>Nerviosismo fuerte</strong>, <strong>Pánico</strong>, <strong>Bloqueo</strong> o <strong>Shock</strong> (estados de la ficha). "
     "Un cigarrillo, una orden del Oficial o una Arenga ayudan a recuperarse.</p>"),
    ("Heridas y evacuación", FUENTE,
     "<p>A 0 PV se cae agonizando: sin atención, se muere al cabo de 6 asaltos. Un Sanitario estabiliza sin tirar; cualquiera puede intentarlo con Instrucción contra 14. "
     "Quien cae y se recupera queda <strong>Herido</strong> hasta un descanso largo. Las heridas graves se arrastran: el Mando puede pedir una secuela (pestaña Secuelas).</p>"),
    ("Misiones y servicio", FUENTE,
     "<p>Cada misión tiene un <strong>objetivo</strong>, un <strong>plazo</strong> y una <strong>complicación</strong> (tablas). Los PX se llaman <em>Servicio</em>: se ganan por cumplir objetivos, por sacar a todos con vida "
     "y por las buenas ideas, no por cada enemigo abatido.</p>"),
    ("Balance del bestiario", FUENTE,
     "<p>Un encuentro <strong>justo</strong> para cuatro soldados de nivel N son unos cuatro enemigos de nivel N, o dos de nivel N+2. Un enemigo solo de nivel N+2 a N+5 es un encuentro duro. "
     "Los blindados y el caza no se miden así: son obstáculos que exigen armas antitanque o un plan. Las cifras se comprobaron con simulaciones (tools/conflicto/simular.py).</p>"),
]

# ---------------------------------------------------------------- Diario explicativo (Forja → Diario)
AMB["diario"] = {"titulo": "Guía del pelotón", "reglas": True, "paginas": [
    {"titulo": "Bienvenida: un pelotón, una misión", "html":
     "<p>En <strong>Viejo Conflicto</strong> interpretáis a un pequeño grupo de soldados o resistentes durante la Segunda Guerra Mundial. No sois generales ni héroes de cartel: "
     "sois cuatro o cinco personas que tienen que cumplir una misión concreta y volver con vida.</p>"
     "<p>La guerra es el escenario, no el tema. El tema sois vosotros: lo que hacéis por el compañero de al lado, lo que estáis dispuestos a sacrificar y lo que no.</p>"
     "<h2>Antes de empezar</h2><ul><li><strong>Hablad de los límites.</strong> La guerra real fue atroz. No hace falta representar atrocidades para tener una partida intensa: acordad qué queda fuera de la mesa.</li>"
     "<li><strong>Los enemigos son personas.</strong> El juego se refiere a ellos como «el enemigo» de forma genérica. Evitad la simbología de los regímenes de la época.</li>"
     "<li><strong>Respeto histórico.</strong> Se puede jugar en escenarios reales o inventados; en ambos casos, la ficción no justifica ni embellece lo que ocurrió.</li></ul>"},
    {"titulo": "Cómo es una misión", "html":
     "<ol><li><strong>Órdenes.</strong> El Mando presenta el objetivo, el plazo y lo que se sabe (y lo que no). El Oficial decide el plan, pero todos opinan.</li>"
     "<li><strong>Infiltración.</strong> Llegar al objetivo: patrullas, controles, minas, civiles. Tirad en <em>Encuentros en patrulla</em>.</li>"
     "<li><strong>Contacto.</strong> El combate es rápido y letal. Buscad cobertura, usad el selector de fuego, coordinad las órdenes. Una granada bien puesta vale más que cien balas.</li>"
     "<li><strong>Complicación.</strong> Algo sale mal (tabla). Siempre.</li>"
     "<li><strong>Extracción.</strong> Volver es la mitad de la misión. Los heridos pesan; la munición se acaba.</li></ol>"
     "<p>Entre misiones, el pelotón descansa, recupera Agallas, se cura y gana <em>Servicio</em> (experiencia).</p>"},
    {"titulo": "Especialidades y procedencias", "html":
     "<p>Cada soldado tiene una <strong>procedencia</strong> (Recluta, Veterano, Paracaidista o Partisano) y una <strong>especialidad</strong>:</p><ul>"
     "<li><strong>Fusilero:</strong> el que avanza, aguanta y lanza granadas.</li>"
     "<li><strong>Ametrallador:</strong> fuego automático y supresión; el enemigo agacha la cabeza.</li>"
     "<li><strong>Tirador:</strong> un disparo, una baja. Elige los objetivos importantes.</li>"
     "<li><strong>Sanitario:</strong> cura bajo el fuego y saca a la gente del agujero.</li>"
     "<li><strong>Zapador:</strong> explosivos, minas, mecánica y lanzacohetes contra blindados.</li>"
     "<li><strong>Oficial:</strong> da órdenes (Poderes) que mueven al pelotón como un solo cuerpo.</li></ul>"
     "<p>Un pelotón equilibrado tiene a alguien que cure, a alguien que pueda con un blindado y a alguien que mantenga la cabeza fría.</p>"},
    {"titulo": "Consejos para el Mando", "html":
     "<ul><li><strong>Fuego enemigo, no dados al azar.</strong> Describe de dónde vienen los disparos: así los jugadores pueden buscar cobertura o flanquear.</li>"
     "<li><strong>La moral decide.</strong> Pocos enemigos luchan hasta el último hombre: usa la tabla de moral cuando caiga el oficial o la mitad del grupo.</li>"
     "<li><strong>Los blindados son puzles.</strong> Avisa con el ruido de orugas; deja que planeen. Un tanque contra un pelotón sin armas antitanque debería ser una huida, no una masacre.</li>"
     "<li><strong>Escala con cabeza.</strong> Cuatro enemigos del nivel del pelotón son un combate duro pero justo (cifras comprobadas por simulación).</li>"
     "<li><strong>Silencio entre tiros.</strong> Las mejores escenas suelen ser las de después: la carta sin enviar, el prisionero, la decisión difícil.</li></ul>"},
]}

# ---------------------------------------------------------------- Iconos (game-icons.net)
ICONOS = {
    "Recluta": "delapouite/backpack", "Veterano": "delapouite/star-medal", "Paracaidista": "lorc/parachute", "Partisano": "delapouite/billed-cap",
    "Fusilero": "skoll/winchester-rifle", "Ametrallador": "skoll/machine-gun", "Tirador": "badges/crosshair", "Sanitario": "sbed/medical-pack", "Zapador": "delapouite/dynamite",
    "Oficial": "delapouite/captain-hat-profile",
    "Cuchillo de trinchera": "skoll/trench-knife", "Pala de trinchera": "skoll/trench-spade", "Bayoneta calada": "lorc/bowie-knife",
    "Pistola semiautomática": "skoll/colt-m1911", "Revólver de servicio": "delapouite/revolver", "Fusil de cerrojo": "skoll/winchester-rifle", "Fusil semiautomático": "skoll/winchester-rifle",
    "Carabina ligera": "delapouite/gun-stock", "Subfusil": "skoll/m3-grease-gun", "Fusil automático": "skoll/thompson-m1928", "Ametralladora ligera": "skoll/machine-gun",
    "Fusil de precisión": "lorc/arrow-scope", "Escopeta de trinchera": "delapouite/sawed-off-shotgun", "Granada de fragmentación": "lorc/grenade",
    "Lanzacohetes": "delapouite/missile-launcher", "Lanzallamas": "delapouite/flamethrower",
    "Casco y equipo de combate": "skoll/brodie-helmet", "Casco y chaleco antimetralla": "skoll/trench-body-armor", "Peto de trinchera y casco": "skoll/trench-body-armor",
    "Botiquín de campaña": "delapouite/first-aid-kit", "Vendas": "lorc/bandage-roll", "Ampolla de morfina": "lorc/syringe", "Ración de campaña": "delapouite/canned-fish",
    "Cantimplora": "delapouite/water-flask", "Cajetilla de cigarrillos": "delapouite/cigarette", "Linterna de ángulo": "delapouite/flashlight", "Prismáticos": "delapouite/binoculars",
    "Mapa y brújula": "lorc/treasure-map", "Radio portátil": "delapouite/walkie-talkie", "Radio de campaña": "delapouite/pocket-radio", "Máscara antigás": "lorc/gas-mask",
    "Cizalla": "lorc/barbed-wire", "Cuerda y garfio": "delapouite/rope-coil", "Carga de demolición": "delapouite/time-dynamite", "Mina antipersona": "lorc/land-mine",
    "Granada de humo": "darkzaitzev/smoke-bomb", "Pistola de bengalas": "lorc/cross-flare", "Documentos falsos": "delapouite/id-card",
    "Centinela": "lorc/helmet-head-shot", "Soldado de infantería": "skoll/brodie-helmet", "Guardia de retaguardia": "delapouite/police-officer-head",
    "Perro de guerra": "delapouite/sniffing-dog", "Ametrallador enemigo": "skoll/machine-gun", "Suboficial": "delapouite/whistle", "Francotirador": "lorc/arrow-scope",
    "Granadero de asalto": "skoll/stick-grenade", "Motocicleta con sidecar": "delapouite/scooter", "Oficial enemigo": "delapouite/captain-hat-profile",
    "Dotación de mortero": "delapouite/mortar", "Soldado con lanzallamas": "delapouite/flamethrower-soldier", "Comando enemigo": "skoll/trench-knife",
    "Semioruga blindado": "skoll/tank-tread", "Tanque ligero": "lorc/tank", "Caza en vuelo rasante": "delapouite/jet-fighter", "Tanque pesado": "lorc/battle-tank",
    "Aliado: partisano local": "delapouite/billed-cap", "Aliado: soldado del pelotón vecino": "skoll/brodie-helmet", "Aliado: perro mensajero": "delapouite/sitting-dog",
    "Encuentros en patrulla": "lorc/boot-prints", "Complicaciones de la misión": "lorc/hazard-sign", "Lo que se encuentra al registrar": "sbed/ammo-box",
    "Moral enemiga": "delapouite/flag-objective", "Tras el combate": "delapouite/cigarette", "Generador de misiones": "lorc/treasure-map",
}
ICONOS_PESTANA = {"ficha": "delapouite/id-card", "talentos": "delapouite/star-medal", "equipo": "delapouite/backpack", "secuelas": "lorc/bandaged",
                  "progresion": "delapouite/ribbon-medal", "bio": "delapouite/love-letter", "efectos": "lorc/spiky-explosion", "perfil": "lorc/helmet-head-shot",
                  "objetos": "sbed/ammo-box", "notas": "lorc/envelope"}
ICONO_TALENTO = "delapouite/star-medal"
ICONO_RITO = "delapouite/whistle"
ICONO_TABLA = "lorc/treasure-map"

PAQUETE = {"carpeta": "viejo-conflicto", "iconos": "conflicto", "paleta": ("#2f3a24", "#e9dfc6"), "emblema": ("skoll/brodie-helmet", .78)}
