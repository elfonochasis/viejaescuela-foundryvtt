# Viejo Comando — Vieja Escuela en el cine de acción: mercenarios veteranos, operadores de fuerzas especiales y unidades de asalto.
# Contenido original de la Forja. Se inspira en el género (películas de acción de los 80 y 90, equipos de mercenarios,
# comandos y unidades tácticas) sin copiar textos, personajes ni frases de ninguna obra.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "generador"))
from content.common import tal, arma, armadura, equipo, pnj, A, H, V, prog_tabla, MOD_CLASICA

FUENTE = "Viejo Comando (Forja)"

AMB = {
    "id": "comando", "nombre": "Viejo Comando", "corto": "Viejo Comando", "genero": "Acción de los 80 y 90", "tema": "comando",
    "version": "1.0.0", "licencia": "OGL 1.0a (reglas de Vieja Escuela) · contenido original de la Forja",
    "descripcion": "Nadie los llama hasta que ya no queda nadie más. Un equipo de veteranos, demasiado mayores para esto y demasiado buenos para retirarse, "
                   "acepta los trabajos que los gobiernos niegan haber encargado: rescates imposibles, dictadores con un helicóptero de más y "
                   "cárteles que creían estar a salvo en la selva. Explosiones, frases lapidarias y un plan que nunca sale como estaba previsto.",
    "emblema": "systems/vieja-escuela/icons/emblemas/comando.svg",
    "aspecto": {"iconos": {k: f"systems/vieja-escuela/icons/comando/ui/{k}.svg" for k in
                           ("ficha", "talentos", "equipo", "secuelas", "progresion", "bio", "efectos", "perfil", "objetos", "notas")}},
    "terminos": {"critico": "¡Boom!", "pifia": "¡Corten!", "poderes": "Intrusiones", "dj": "Director", "djLargo": "Director de la película", "pj": "Operador", "pjs": "Operadores", "grupo": "Equipo",
                 "moneda": "dólares", "nivel": "nivel", "asalto": "asalto", "asaltos": "asaltos", "turno": "turno", "rotuloPx": "Misiones"},
    "atributos": {"metodo": "4d6dlx6", "tabla": MOD_CLASICA},
    # Los seis ámbitos de siempre con el vocabulario de una operación
    "habilidades": {"lista": [
        H("alerta", "Radar", "Oler una emboscada, ver el reflejo de una mira, contar guardias, leer una sala de un vistazo, notar que te siguen"),
        H("comunicacion", "Labia", "Negociar el precio, intimidar, interrogar, mentir con cara de póquer, conseguir un contacto o un favor, regatear con traficantes"),
        H("manipulacion", "Cacharreo", "Forzar cerraduras y alarmas, reparar motores y armas, puentear un coche, montar o desactivar explosivos, electrónica"),
        H("erudicion", "Inteligencia", "Planos y mapas, idiomas, informes y expedientes, química, saber de armas y vehículos, primeros auxilios, investigar al objetivo"),
        H("subterfugio", "Encubierto", "Entrar sin que te vean, camuflarse, seguir a alguien, disfrazarse, falsificar papeles, pasar una frontera"),
        H("supervivencia", "Terreno", "Selva, desierto, nieve y alcantarillas, orientarse, rastrear, saltar en paracaídas, bucear, aguantar sin dormir ni comer")],
        "puntos": "4", "maxCreacion": 1, "max": 10, "porNivel": 2},
    "dificultad": {"base": 11, "escala": [["Pan comido", 11], ["Con el reloj en contra", 14], ["Solo en las películas", 17], ["Ni en las películas", 20]]},
    "ejes": [{"key": "procedencia", "label": "Origen"}, {"key": "clase", "label": "Especialidad", "principal": True}],
    "progresion": {"campos": [{"key": "atq", "label": "Ataque", "abbr": "ATQ"}, {"key": "ins", "label": "Instintos", "abbr": "INS"},
                              {"key": "red", "label": "Red", "abbr": "RED"}]},
    "reglas": {"pvInicial": "dgMax+con", "pvSubida": "dg+con", "defensa": {"modo": "mod", "base": 10}, "objetivoAtaque": "def",
               "atq": True, "ins": True, "mov": 10, "px": "10", "carga": "@atributos.fue.valor", "iniciativa": "1d20+des", "critico": 20, "nivelMax": 10,
               "ventajaExtrema": True, "descansoPV": "@nivel", "vendas": "1d4", "muerteAsaltos": 6,
               "selectorFuego": True, "dadoMunicion": True, "coberturaParcial": 4, "carreraDefensa": 2,
               "notaNiveles": "+1 a un atributo en los niveles 4 y 8. Talento nuevo en los niveles 3, 6 y 9. Trasfondo nuevo en los niveles 5 y 10."},
    "destacado": "adrenalina",
    "subsistemas": {"grupo": {"tipo": "equipo", "recurso": "Favores", "abbr": "FAV", "baseNombre": "Piso franco", "relleno": "manual"}, "trasfondosNombrados": ["Indicativo", "La misión que salió mal", "A quién le debo", "Lema"], "selectorFuego": True, "dadoMunicion": True, "coberturas": True},
    "recursos": [
        {"key": "adrenalina", "label": "Adrenalina", "abbr": "ADR", "max": "1+floor(@nivel/2)", "reinicio": "sesion", "uso": "gasto", "barra": False,
         "nota": "Gasta 1 para repetir una tirada, para hacer una acción más este asalto o para quedarte a 1 PV en vez de caer. "
                 "Recuperas 1 al derribar a un enemigo importante con una frase lapidaria (una vez por escena) y todos al empezar cada sesión."},
        {"key": "bateria", "label": "Batería", "abbr": "BAT", "max": "@prog.red + @mods.int", "reinicio": "descanso", "uso": "gasto", "barra": True, "soloSi": "prog.red",
         "nota": "La carga del equipo del Técnico: cada intrusión gasta Batería. Se recupera al descansar con un enchufe cerca."}],
    "cordura": {"modo": "ninguno"},
    "estados": ["en-carrera", "incapacitado", "estabilizado", "herido", "aturdido", "derribado", "sorprendido", "cobertura-parcial", "apuntando", "sangrando",
                "cegado", "envenenado", "sobrecargado"],
    "dinero": {"modo": "monedas", "formula": "3d6*100", "moneda": "dólares",
               "divisas": "Se cobra la mitad por adelantado y la otra mitad, si se vuelve. Un fusil de asalto en el mercado negro ronda los 800 $; un helicóptero alquilado sin preguntas, 20 000."},
    "pnj": {"generador": {"atq": "@n", "ins": "@n", "pv": "@nd8", "def": "11"}},
}

# ---------------------------------------------------------------- Progresión
# (atq, ins, red) por nivel 1-10
FUERTE = [(1, 0, 0), (1, 1, 0), (2, 1, 0), (2, 1, 0), (3, 2, 0), (3, 2, 0), (4, 2, 0), (4, 3, 0), (5, 3, 0), (6, 3, 0)]
MEDIA = [(0, 1, 0), (1, 1, 0), (1, 2, 0), (2, 2, 0), (2, 3, 0), (3, 3, 0), (3, 3, 0), (3, 4, 0), (4, 4, 0), (4, 5, 0)]
TECNICA = [(0, 1, 2), (0, 1, 2), (1, 2, 3), (1, 2, 3), (1, 3, 4), (2, 3, 4), (2, 3, 5), (2, 4, 5), (3, 4, 6), (3, 5, 6)]
MARCAS = {3: "talento", 4: "atributo", 5: "trasfondo", 6: "talento", 8: "atributo", 9: "talento", 10: "trasfondo"}
def P(tabla): return prog_tabla(["atq", "ins", "red"], tabla, MARCAS)

CLASES = [
    # Orígenes
    dict(nombre="Fuerzas especiales", eje="procedencia", talentosIniciales=["Entrenado para lo peor"],
         desc="Selección brutal, años de despliegues que no salen en las noticias y una medalla que no puedes enseñar. Te licenciaron, o te fuiste antes de que lo hicieran."),
    dict(nombre="Unidad de asalto", eje="procedencia", talentosIniciales=["Entrada dinámica"],
         desc="Antiguo agente de una unidad policial de intervención: rehenes, atrincherados y puertas que se abren a patadas. Sabes trabajar en equipo y en espacios cerrados."),
    dict(nombre="Mercenario", eje="procedencia", talentosIniciales=["Todo tiene un precio"],
         desc="Has peleado en guerras de otros por dinero de otros. No crees en banderas, sí en contratos, y conoces a un traficante en cada puerto."),
    dict(nombre="Exagente", eje="procedencia", talentosIniciales=["Viejos contactos"],
         desc="Trabajaste para una agencia de tres letras hasta que te tocó ser el cabo suelto. Sabes dónde están enterrados los secretos porque ayudaste a cavar."),
    # Especialidades
    dict(nombre="Asaltante", eje="clase", dg="d10", armas="Todas las armas y protecciones.", dinero="3d6*100",
         talentosIniciales=["Punta de lanza", "Rodar a cubierto"], talentosLista=["Ráfagas controladas", "Dos pistolas", "Granadero", "Cuchillo entre los dientes", "Ni un rasguño"], eleccion=1,
         equipoInicial="Fusil de asalto, pistola 9 mm, cuchillo de combate, chaleco antibalas, tres cargadores, dos granadas de fragmentación, radio.",
         desc="El primero en entrar y el último en salir. Se mueve entre coberturas como si bailara y tiene un don para estar donde caen las balas… y salir ileso.", prog=P(FUERTE)),
    dict(nombre="Pesado", eje="clase", dg="d10", armas="Todas las armas y protecciones.", dinero="2d6*100",
         talentosIniciales=["Supresión", "Muro de carne"], talentosLista=["Ráfagas controladas", "Lo levanto todo", "Puñetazo de camión", "Ni me ha dolido", "Cinta sin fin"], eleccion=1,
         equipoInicial="Ametralladora ligera, revólver de gran calibre, cuchillo, chaleco antibalas, dos cintas de munición, puro.",
         desc="Un armario con botas que lleva la ametralladora que los demás no pueden levantar. Cuando dispara, el mundo agacha la cabeza.", prog=P(FUERTE)),
    dict(nombre="Tirador", eje="clase", dg="d8", armas="Armas ligeras y de fuego; protecciones ligeras o medias.", dinero="3d6*100",
         talentosIniciales=["Ojo de halcón", "Disparo preciso"], talentosLista=["Un disparo, una baja", "Camuflaje", "Observador", "Contratirador", "Disparo imposible"], eleccion=1,
         equipoInicial="Fusil de francotirador con mira, pistola 9 mm, cuchillo, chaleco ligero, traje de camuflaje, prismáticos.",
         desc="Paciencia, viento, distancia. Puede pasarse un día entero quieto para un solo disparo, y ese disparo cambia la misión.", prog=P(MEDIA)),
    dict(nombre="Artificiero", eje="clase", dg="d8", armas="Armas ligeras y de fuego; protecciones ligeras o medias.", dinero="3d6*100",
         talentosIniciales=["Demoliciones", "Sangre fría"], talentosLista=["Trampas", "Brecha", "Mecha corta", "Siempre llevo algo", "Lanzagranadas"], eleccion=1,
         equipoInicial="Escopeta de combate o subfusil, pistola, chaleco antibalas, tres cargas de C4 con detonadores, granadas de humo, alicates.",
         desc="Hace que las cosas exploten cuando debe y no explotan cuando no debe. Los demás aprenden pronto a no tocar sus mochilas.", prog=P(MEDIA)),
    dict(nombre="Técnico", eje="clase", dg="d6", armas="Armas ligeras; protecciones ligeras.", dinero="4d6*100",
         talentosIniciales=["Intrusión", "Manitas"], talentosLista=["Dron", "Rastreo", "Falsificador", "Inhibidor", "Siempre conectado"], eleccion=1,
         equipoInicial="Subfusil compacto o pistola, portátil reforzado, kit de herramientas, ganzúas electrónicas, radio táctica, chaleco ligero.",
         desc="Entra en sistemas, cámaras y cuentas bancarias como otros entran en un bar. Hace intrusiones (Poderes) gastando Batería.", prog=P(TECNICA)),
    dict(nombre="Sanitario", eje="clase", dg="d8", armas="Armas ligeras y de fuego; protecciones ligeras o medias.", dinero="3d6*100",
         talentosIniciales=["Médico de combate", "Chute de adrenalina"], talentosLista=["Cirugía de campaña", "Estimulantes", "Sacar del fuego", "Toxicología", "Médico sin fronteras"], eleccion=1,
         equipoInicial="Subfusil o fusil de asalto, pistola, chaleco antibalas, botiquín de combate, estimulantes, bridas.",
         desc="Remienda al equipo bajo el fuego con una mano y dispara con la otra. Sin él, la mitad de las misiones habrían acabado en el primer acto.", prog=P(MEDIA)),
]

TALENTOS = [
    # Orígenes
    tal("Entrenado para lo peor", "Ventaja en Terreno en selva, desierto, montaña o nieve. No te sorprenden en una emboscada al aire libre.",
        [V("habilidad:supervivencia", "ventaja", "entornos hostiles")], restriccion="Fuerzas especiales"),
    tal("Entrada dinámica", "En el primer asalto de un combate en interiores tienes +2 a la iniciativa y ventaja en tu primer ataque.", restriccion="Unidad de asalto"),
    tal("Todo tiene un precio", "Ventaja en Labia para negociar pagos, sobornar o comprar en el mercado negro. Empiezas con el doble de dinero.",
        [V("habilidad:comunicacion", "ventaja", "negociar")], restriccion="Mercenario"),
    tal("Viejos contactos", "Una vez por misión, un antiguo contacto te consigue información, documentos falsos, un vehículo o una salida.",
        usos={"max": 1, "reinicio": "aventura"}, restriccion="Exagente"),
    # Asaltante
    tal("Punta de lanza", "+1 al ataque con fusiles de asalto, subfusiles y pistolas.", [V("ataque:dis", "+1")], efectos=[["system.bonos.atqDis", 1]], restriccion="Asaltante"),
    tal("Rodar a cubierto", "Una vez por escena, como reacción a un disparo contra ti, te lanzas a una cobertura cercana: el ataque tiene desventaja y quedas a cubierto.",
        usos={"max": 1, "reinicio": "escena"}, restriccion="Asaltante"),
    tal("Ráfagas controladas", "El fuego automático no te da desventaja.", fuegoAutomatico=0, restriccion="Asaltante o Pesado"),
    tal("Dos pistolas", "Con una pistola en cada mano haces un ataque extra con la segunda cada asalto, con −2 a ambos.", restriccion="Asaltante"),
    tal("Granadero", "Tus granadas alcanzan el doble de distancia y quien las sufre tiene desventaja en la prueba para reducir el daño.", restriccion="Asaltante"),
    tal("Cuchillo entre los dientes", "+1 al ataque y al daño cuerpo a cuerpo. Atacar a un enemigo sorprendido con un cuchillo es un crítico automático.",
        [V("ataque:cac", "+1")], efectos=[["system.bonos.atqCac", 1], ["system.bonos.danoCac", 1]], restriccion="Asaltante"),
    tal("Ni un rasguño", "+1 a la DEF mientras lleves protección ligera o media.", efectos=[["system.bonos.def", 1]], restriccion="Asaltante"),
    # Pesado
    tal("Supresión", "En lugar de atacar, barres una zona de 10 m (baja el dado de munición): cada enemigo en ella prueba INS contra 10 + tu nivel o no puede atacar hasta su próximo turno.",
        restriccion="Pesado"),
    tal("Muro de carne", "+1 PV por nivel. Ignoras la penalización de carga de las armas pesadas.", pvExtraNivel=1, restriccion="Pesado"),
    tal("Lo levanto todo", "Ventaja en FUE para levantar, empujar o romper. Puedes disparar armas pesadas sin apoyo y en movimiento.", [V("atributo:fue", "ventaja")], restriccion="Pesado"),
    tal("Puñetazo de camión", "Tus puñetazos hacen 1d8 y derriban al objetivo si fallas por 5 o más su prueba de FUE.", restriccion="Pesado"),
    tal("Ni me ha dolido", "Una vez por escena, reduces a la mitad el daño de un impacto.", usos={"max": 1, "reinicio": "escena"}, restriccion="Pesado"),
    tal("Cinta sin fin", "El dado de munición de tu ametralladora solo baja con un 1.", restriccion="Pesado"),
    # Tirador
    tal("Ojo de halcón", "+1 al ataque a distancia. Apuntar te da ventaja aunque te hayas movido la mitad de tu movimiento.", [V("ataque:dis", "+1")],
        efectos=[["system.bonos.atqDis", 1]], restriccion="Tirador"),
    tal("Disparo preciso", "Con un fusil y tras apuntar, haces crítico con 19-20.", critico=19, restriccion="Tirador"),
    tal("Un disparo, una baja", "Si no te has movido este asalto, +1d6 al daño con fusiles.", restriccion="Tirador"),
    tal("Camuflaje", "Ventaja en Encubierto para ocultarte en el terreno. Tras disparar, los enemigos necesitan Radar contra 15 para localizarte.",
        [V("habilidad:subterfugio", "ventaja", "ocultarse")], restriccion="Tirador"),
    tal("Observador", "Desde tu posición, los aliados que puedas avisar por radio tienen +1 al ataque contra enemigos que tú veas.", restriccion="Tirador"),
    tal("Contratirador", "Ventaja en los ataques contra francotiradores y tiradores a más de 50 m.", restriccion="Tirador"),
    tal("Disparo imposible", "Una vez por sesión: un disparo a través de una rendija, de un rebote o a más del doble del alcance impacta automáticamente.", usos={"max": 1, "reinicio": "sesion"},
        restriccion="Tirador"),
    # Artificiero
    tal("Demoliciones", "Colocas y desactivas explosivos sin tirada si tienes tiempo; con prisa, ventaja en Cacharreo. Tus cargas hacen +1d6.", [V("habilidad:manipulacion", "ventaja", "explosivos")],
        restriccion="Artificiero"),
    tal("Sangre fría", "Ventaja en las pruebas para mantener la calma: desactivar con el reloj en marcha, que te apunten a la cabeza, negociar con un loco.", restriccion="Artificiero"),
    tal("Trampas", "En un minuto montas una trampa explosiva o de alambre: 3d6 a quien la active (DES contra 14 para la mitad).", restriccion="Artificiero"),
    tal("Brecha", "Abres un boquete en una pared, puerta o suelo en un asalto. Los que estén al otro lado quedan aturdidos un asalto.", restriccion="Artificiero"),
    tal("Mecha corta", "Lanzas o colocas explosivos como acción adicional una vez por combate.", restriccion="Artificiero"),
    tal("Siempre llevo algo", "Una vez por sesión, sacas de la mochila justo el explosivo, cable o herramienta que hacía falta.", usos={"max": 1, "reinicio": "sesion"}, restriccion="Artificiero"),
    tal("Lanzagranadas", "+1 al ataque con lanzagranadas y lanzacohetes; las explosiones que provocas alcanzan 2 m más.", restriccion="Artificiero"),
    # Técnico
    tal("Intrusión", "Haces intrusiones (Poderes) gastando Batería. Necesitas tu portátil o un dispositivo conectado a menos de 50 m del objetivo.", restriccion="Técnico"),
    tal("Manitas", "Ventaja en Cacharreo con electrónica, alarmas y vehículos. Arrancas cualquier coche en un asalto.", [V("habilidad:manipulacion", "ventaja", "electrónica")], restriccion="Técnico"),
    tal("Dron", "Tienes un dron de reconocimiento: ves lo que ve en 500 m. Una vez por combate, marca a un enemigo: los aliados tienen +1 al ataque contra él.", restriccion="Técnico"),
    tal("Rastreo", "Con una hora de conexión encuentras a una persona por su teléfono, sus tarjetas o sus cámaras: el Director te da su última posición conocida.", restriccion="Técnico"),
    tal("Falsificador", "Creas documentos, credenciales y pases convincentes en una hora: quien los revise necesita Inteligencia contra 16.", restriccion="Técnico"),
    tal("Inhibidor", "Como acción, cortas las comunicaciones enemigas en 100 m durante 1d4 asaltos: no pueden pedir refuerzos ni coordinarse.", restriccion="Técnico"),
    tal("Siempre conectado", "+2 a tu Batería máxima. Recuperas 1 de Batería al final de cada combate.", restriccion="Técnico"),
    # Sanitario
    tal("Médico de combate", "Con el botiquín, curas 1d6 + tu nivel PV a un herido (una vez por herido y escena). Estabilizas sin tirar.", restriccion="Sanitario"),
    tal("Chute de adrenalina", "Una vez por escena, como acción, un aliado a tu alcance recupera 1 de Adrenalina.", usos={"max": 1, "reinicio": "escena"}, restriccion="Sanitario"),
    tal("Cirugía de campaña", "Durante un descanso, cada aliado que atiendas recupera el doble de PV. Puedes tratar secuelas físicas.", restriccion="Sanitario"),
    tal("Estimulantes", "Una inyección da a un aliado ventaja en su siguiente ataque o prueba física, y +1d6 PV temporales.", restriccion="Sanitario"),
    tal("Sacar del fuego", "Puedes arrastrar a un aliado caído tu movimiento completo sin provocar ataques y dejarlo a cubierto.", restriccion="Sanitario"),
    tal("Toxicología", "Ventaja en Inteligencia para identificar drogas, venenos y gases, y para preparar antídotos.", [V("habilidad:erudicion", "ventaja", "venenos")], restriccion="Sanitario"),
    tal("Médico sin fronteras", "En cualquier país hay un hospital, una clínica o una ONG que te debe un favor: suministros, cama o información.", restriccion="Sanitario"),
    # Comunes
    tal("Curtido", "+3 PV máximos.", pvExtraInicial="3", comun=True),
    tal("Frase lapidaria", "Cuando recuperas Adrenalina por una frase lapidaria, recuperas 2 en vez de 1.", comun=True),
    tal("Arma favorita", "Elige un arma concreta: +1 al ataque con ella.", [V("ataque:*", "+1", "con el arma elegida")], comun=True),
    tal("Volante", "Ventaja en DES para conducir y pilotar en persecuciones. Sabes llevar coches, motos, lanchas y avionetas.", [V("atributo:des", "ventaja", "conducir")], comun=True),
    tal("Políglota", "Hablas con soltura dos idiomas más.", comun=True),
    tal("Corredor", "+2 al movimiento. En carrera, tu bonificación a la DEF es +3.", efectos=[["system.bonos.mov", 2]], comun=True),
]

# ---------------------------------------------------------------- Intrusiones del Técnico (Poderes con Batería)
PODERES = [
    dict(nombre=n, tipo="intrusion", recurso="bateria", coste=c, dano=d, curacion=cur, desc=txt)
    for n, c, d, cur, txt in [
        ("Cámaras en bucle", 1, "", False, "Las cámaras de un edificio emiten una imagen grabada durante diez minutos. Nadie en la sala de control nota nada salvo con Radar contra 16."),
        ("Puertas abiertas", 1, "", False, "Abres o bloqueas una puerta, ascensor o barrera electrónica a la vista o en un plano del edificio."),
        ("Apagón", 1, "", False, "Cortas la luz de una zona durante 1d4 asaltos: los enemigos sin visión nocturna tienen desventaja y quedan sorprendidos si no lo esperaban."),
        ("Rastrear la llamada", 1, "", False, "Localizas el origen de una llamada o un mensaje en curso con un margen de una manzana."),
        ("Torreta amiga", 2, "", False, "Tomas el control de una torreta, un dron o un sistema de defensa durante un combate: ataca a quien tú digas con ATQ igual a tu nivel."),
        ("Cortocircuito", 2, "2d6", False, "Haces estallar un equipo electrónico, un panel o un vehículo parado: 2d6 de daño a quien esté al lado (DES contra 10 + tu nivel para la mitad)."),
        ("Silencio de radio", 2, "", False, "Las comunicaciones enemigas en un kilómetro dejan de funcionar durante diez minutos."),
        ("Identidad nueva", 2, "", False, "Creas o borras a una persona en las bases de datos de una ciudad: antecedentes, pasaporte, cuenta corriente. Aguanta una semana."),
        ("Satélite", 3, "", False, "Solo a partir del nivel 5. Una imagen en directo de cualquier punto del planeta durante una escena: posiciones enemigas, vehículos, calor corporal."),
    ]
]

EQUIPO = [
    # Cuerpo a cuerpo
    arma("Cuchillo de combate", "1d4", precio="60", notas="Silencioso. Se puede lanzar a 10 m."),
    arma("Puños americanos", "1d4", precio="20", notas="Los puñetazos hacen daño de arma."),
    arma("Machete", "1d8", precio="40", notas="Para abrir camino en la selva y para lo demás."),
    arma("Tomahawk", "1d6", arrojadiza=True, alcance=10, precio="80", notas="Hacha táctica ligera. Se lanza sin penalización."),
    # Pistolas y subfusiles
    arma("Pistola 9 mm", "1d6", "dis", modos={"TT": "1d6"}, alcance=20, cargador=15, dadoMunicion="d10", precio="400", notas="Fiable y con un cargador generoso."),
    arma("Pistola de gran calibre", "1d8", "dis", modos={"TT": "1d8"}, alcance=20, cargador=7, dadoMunicion="d6", precio="900", notas="Enorme, ruidosa y muy convincente."),
    arma("Revólver de gran calibre", "1d10", "dis", modos={"TT": "1d10"}, alcance=25, cargador=6, dadoMunicion="d6", precio="700", notas="Seis tiros. No se encasquilla nunca."),
    arma("Subfusil", "1d8", "dis", modos={"TT": "1d8", "RF": "2d8", "FA": "3d8"}, alcance=40, cargador=30, dadoMunicion="d10", precio="1200",
         notas="Compacto, para interiores y vehículos. Admite silenciador."),
    # Fusiles
    arma("Fusil de asalto", "1d10", "dis", modos={"TT": "1d10", "RF": "2d10", "FA": "3d10"}, alcance=100, cargador=30, dadoMunicion="d10", manos=2, precio="1500",
         notas="El arma de todo el mundo. Admite lanzagranadas bajo el cañón."),
    arma("Escopeta de combate", "2d6", "dis", modos={"TT": "2d6"}, alcance=15, cargador=8, dadoMunicion="d6", manos=2, precio="800",
         notas="A menos de 3 m, +1d6 al daño. Abre puertas por las bisagras."),
    arma("Fusil de francotirador", "1d12", "dis", modos={"TT": "1d12"}, alcance=600, cargador=5, dadoMunicion="d6", manos=2, bonoAtq=1, precio="4000",
         notas="Con mira telescópica: +1 al ataque. Sin apuntar, desventaja a menos de 10 m."),
    arma("Ametralladora ligera", "1d10", "dis", modos={"TT": "1d10", "RF": "2d10", "FA": "4d10"}, alcance=150, cargador=100, dadoMunicion="d10", manos=2, precio="5000",
         notas="Pesada (cuenta como dos objetos). Sin apoyo ni el talento «Lo levanto todo», desventaja en movimiento."),
    arma("Arco compuesto", "1d8", "dis", modos={"TT": "1d8"}, alcance=60, dadoMunicion="d8", manos=2, precio="600", notas="Silencioso. Admite flechas explosivas (ver equipo)."),
    # Explosivos
    arma("Granada de fragmentación", "3d6", "dis", arrojadiza=True, alcance=20, precio="150", notas="Un solo uso. Área de 5 m: DES contra 13 para la mitad."),
    arma("Lanzagranadas", "3d6", "dis", modos={"TT": "3d6"}, alcance=150, cargador=1, recarga=True, manos=2, precio="3000", notas="Área de 5 m: DES contra 13 para la mitad."),
    arma("Lanzacohetes", "4d8", "dis", modos={"TT": "4d8"}, alcance=200, cargador=1, recarga=True, manos=2, precio="6000",
         notas="Daña vehículos y helicópteros. Área de 5 m. Un solo cohete por carga; nadie puede estar detrás del tubo."),
    # Protecciones
    armadura("Chaleco ligero", 1, tipo="ligera", precio="500"),
    armadura("Chaleco antibalas", 2, tipo="media", precio="1500"),
    armadura("Equipo de asalto pesado", 3, tipo="pesada", precio="5000"),
    # Equipo
    equipo("Botiquín de combate", "300", dadoUso="d8", cura="1d6", notas="Vendas hemostáticas, torniquetes, morfina. Cada uso cura 1d6 PV (el Sanitario suma su nivel)."),
    equipo("Estimulantes", "200", usos=3, notas="Una dosis: ventaja en la siguiente prueba física y +1d6 PV temporales. Más de dos al día: desventaja en todo hasta dormir."),
    equipo("Cargador de repuesto", "60", usos=1, notas="Devuelve a d10 el dado de munición de un arma. Recargar ocupa la acción."),
    equipo("Carga de C4", "500", usos=1, notas="4d6 en 5 m. Con detonador remoto o temporizador. El Artificiero suma +1d6."),
    equipo("Granada aturdidora", "100", usos=1, notas="Quien esté en 5 m prueba CON contra 14 o queda cegado y aturdido un asalto. No hace daño."),
    equipo("Granada de humo", "50", usos=1, notas="Nube de 10 m durante tres asaltos: nadie ve a través."),
    equipo("Flechas explosivas", "300", usos=3, notas="Para el arco compuesto: 3d6 en 3 m."),
    equipo("Silenciador", "300", notas="Para pistolas y subfusiles: el disparo no se oye a más de 20 m."),
    equipo("Gafas de visión nocturna", "1500", notas="Ignoras la penalización por oscuridad. Una luz fuerte te ciega un asalto."),
    equipo("Radio táctica", "250", notas="Alcance de 5 km. Todo el equipo sabe dónde está cada uno."),
    equipo("Prismáticos", "150", notas="Ventaja en Radar a larga distancia."),
    equipo("Portátil reforzado", "3000", notas="Resiste golpes, agua y desiertos. Necesario para las intrusiones."),
    equipo("Ganzúas electrónicas", "800", notas="Ventaja en Cacharreo contra cerraduras y alarmas electrónicas."),
    equipo("Cuerda y arnés con gancho", "200", notas="40 m de cuerda, mosquetones y un gancho lanzable. Ventaja para trepar o descolgarse."),
    equipo("Paracaídas", "1200", usos=1, notas="Salto desde un avión o un helicóptero. Aterrizar en un punto concreto: Terreno contra 14."),
    equipo("Equipo de buceo", "900", dadoUso="d6", notas="Una hora de aire por dado de uso."),
    equipo("Bridas", "10", usos=10, notas="Atan a un prisionero: FUE contra 16 para soltarse."),
    equipo("Traje de camuflaje", "300", notas="Ventaja en Encubierto en el terreno para el que se hizo (selva, nieve, desierto, ciudad)."),
    equipo("Puro", "15", usos=1, notas="Se enciende después de la victoria. Sin efecto en las reglas, pero muy importante."),
]

# ---------------------------------------------------------------- Bestiario
# Ver docs/viejo-comando.md: valores de partida con la calculadora de la Forja (module/config/equilibrio.mjs), ajustados
# con tools/comando/simular.py. «Carne de cañón»: pocos PV, caen al primer impacto. «Jefe»: ataca dos veces por turno.
JEFE = " Jefe: ataca dos veces por turno."
BESTIARIO = [
    # Carne de cañón
    pnj("Esbirro armado", 1, 5, 1, 11, [A("Pistola", "1d6")], mov=10,
        notas="Carne de cañón: gafas de sol, camisa de flores y muy mala puntería. Aparecen de cuatro en cuatro y caen al primer impacto."),
    pnj("Guardia de seguridad", 1, 6, 1, 12, [A("Pistola", "1d6"), A("Porra", "1d4")], mov=10,
        notas="Le pagan poco y lo sabe. Si se le da una excusa para no enterarse, la acepta."),
    pnj("Pistolero del cártel", 1, 7, 1, 11, [A("Subfusil (ráfaga)", "1d8+1")], mov=10,
        notas="Dispara mucho y apunta poco. Si muere el jefe del grupo, el resto huye."),
    pnj("Perro de ataque", 2, 10, 2, 13, [A("Mordisco", "1d6+1", notas="Derriba con un 6")], mov=16,
        notas="Entrenado para morder y no soltar. Ladra antes de atacar: Radar contra 12 para que no os sorprenda."),
    pnj("Miliciano", 2, 11, 2, 12, [A("Fusil de asalto", "1d10"), A("Granada", "3d6", notas="Una vez por combate; área de 5 m")], mov=10,
        notas="Soldado de un ejército privado o de un general sin escrúpulos. Pelea mejor en grupo y con cobertura."),
    # Profesionales
    pnj("Guardaespaldas", 3, 15, 3, 13, [A("Pistola de gran calibre", "1d8+1"), A("Puñetazo", "1d6")], mov=10,
        notas="Traje oscuro, pinganillo y cero sentido del humor. Se interpone entre el jefe y el peligro: una vez por combate, recibe un impacto dirigido a su protegido."),
    pnj("Sicario en moto", 3, 14, 3, 13, [A("Subfusil (ráfaga)", "2d8")], mov=30,
        notas="Ataca de pasada y desaparece entre el tráfico. Derribarlo de la moto (crítico o 8+ de daño) lo deja en el suelo."),
    pnj("Francotirador enemigo", 4, 17, 4, 15, [A("Fusil con mira", "1d12+1", notas="Crítico con 19-20")], mov=8,
        notas="Desde una azotea o una colina. Hasta que dispara, Radar contra 16 para localizarlo."),
    pnj("Mercenario rival", 4, 18, 4, 14, [A("Fusil de asalto", "1d10+1"), A("Granada", "3d6", notas="Una vez por combate; área de 5 m")], mov=10,
        notas="Igual que vosotros, pero trabaja para el otro bando. Quizá compartisteis trinchera alguna vez."),
    pnj("Asesina de las sombras", 5, 30, 5, 17, [A("Espada corta", "2d6+2"), A("Estrellas arrojadizas", "1d6", notas="Dos objetivos")], mov=14,
        notas="Entra por el techo, pelea con acrobacias y desaparece en una nube de humo. Una vez por combate, se esfuma y reaparece donde quiere."),
    pnj("Todoterreno artillado", 5, 24, 5, 14, [A("Ametralladora montada (ráfaga)", "2d10")], mov=30,
        notas="Una camioneta con una ametralladora en la caja y dos tiradores. Destruir el vehículo (a 0 PV) deja a los ocupantes a pie y derribados."),
    pnj("Gigantón", 6, 56, 6, 14, [A("Puñetazo", "3d8"), A("Lanzar", "1d10", notas="Arroja al objetivo 1d6 m: queda derribado")], mov=10,
        notas="El matón favorito del villano: dos metros, ningún cuello, risa de trueno. Le gusta pelear a puñetazos aunque tenga un arma a mano."),
    pnj("Comando de élite enemigo", 6, 32, 6, 15, [A("Fusil de asalto (automático)", "3d10"), A("Granada", "3d6", notas="Una vez por combate; área de 5 m")], mov=12,
        notas="Gafas de visión nocturna, comunicaciones y entrenamiento de verdad. Siempre en parejas, siempre flanqueando."),
    pnj("Lancha patrullera", 6, 44, 6, 15, [A("Ametralladora (automático)", "3d10"), A("Lanzagranadas", "3d6", notas="Área de 5 m")], mov=40,
        notas="Patrulla el río o la costa con cuatro tripulantes. A 0 PV se hunde o se estrella contra la orilla."),
    pnj("Helicóptero artillado", 9, 50, 9, 17, [A("Cañón rotativo", "4d10", notas="Una pasada en línea de 30 m: todos los alcanzados, DES contra 14 para la mitad"),
                                                   A("Cohetes", "4d8", notas="Área de 5 m")], mov=120,
        notas="Obstáculo: solo le dañan los lanzacohetes, los explosivos y las armas pesadas (las demás armas no le hacen nada). Su llegada es una complicación, no un combate."),
    # Jefes
    pnj("Exagente traidor", 5, 115, 5, 16, [A("Pistola de gran calibre", "2d6+2"), A("Cuchillo de combate", "1d6")], mov=12,
        notas="Era uno de los vuestros, o lo sigue siendo en los papeles. Conoce vuestro manual y siempre tiene un plan B, un rehén o una bomba." + JEFE),
    pnj("Jefe del cártel", 7, 120, 7, 16, [A("Fusil de asalto chapado en oro (ráfaga)", "2d10+2"), A("Granada", "3d6", notas="Una vez por combate; área de 5 m")], mov=10,
        notas="Mansión en la selva, tigre en el jardín y un ejército de esbirros. Prefiere ver pelear a los demás, hasta que se le acaban." + JEFE),
    pnj("General renegado", 9, 110, 9, 17, [A("Fusil de asalto (automático)", "3d10"), A("Pistola", "1d8+2")], mov=10,
        notas="Gobierna una isla, una provincia o un país pequeño desde un búnker. Tiene un helicóptero, un tanque y ningún escrúpulo." + JEFE),
    # Aliados
    pnj("Aliado: piloto sin miedo", 2, 10, 2, 12, [A("Pistola", "1d6")], mov=10,
        notas="Vuela lo que haga falta, donde haga falta, aunque le disparen. Cobra el doble por los aterrizajes en caliente."),
    pnj("Aliado: informante local", 1, 6, 1, 11, [A("Navaja", "1d4")], mov=10,
        notas="Conoce a todo el mundo en la ciudad. Vende información a cualquiera, así que conviene pagarle bien."),
    pnj("Aliado: perro del equipo", 2, 10, 2, 13, [A("Mordisco", "1d6+1")], mov=16,
        notas="Huele explosivos y enemigos ocultos: ventaja en Radar para detectarlos cerca de él."),
]

# ---------------------------------------------------------------- Tablas
TABLAS = [
    {"nombre": "El encargo", "formula": "1d10", "resultados": [
        [1, 1, "Rescatar a un periodista retenido por una milicia en la selva.", ""], [2, 2, "Recuperar un maletín robado antes de que lo vendan en una subasta.", ""],
        [3, 3, "Sacar de una cárcel militar a un antiguo compañero del equipo.", ""], [4, 4, "Proteger a un testigo durante 48 horas en una ciudad tomada por el cártel.", ""],
        [5, 5, "Volar el laboratorio de un traficante en una isla privada.", ""], [6, 6, "Escoltar un convoy humanitario por territorio de nadie.", ""],
        [7, 7, "Liberar a los rehenes de un rascacielos en Nochebuena.", ""], [8, 8, "Encontrar al científico que desapareció con una fórmula peligrosa.", ""],
        [9, 9, "Derrocar a un dictador antes de las elecciones que va a robar.", ""], [10, 10, "Un trabajo fácil y bien pagado. Demasiado fácil.", ""]]},
    {"nombre": "Complicación en plena misión", "formula": "1d10", "resultados": [
        [1, 1, "Llegan refuerzos enemigos antes de lo previsto.", ""], [2, 2, "El cliente os ha mentido sobre el objetivo.", ""],
        [3, 3, "Un helicóptero aparece en el peor momento.", ""], [4, 4, "Se acaba la munición, o el combustible, o ambos.", ""],
        [5, 5, "Un civil inocente se mete en medio.", ""], [6, 6, "El rehén no quiere que lo rescaten.", ""],
        [7, 7, "Alguien del equipo tiene una deuda con el villano.", ""], [8, 8, "La salida está bloqueada: hay que improvisar otra.", ""],
        [9, 9, "Cuenta atrás: algo va a explotar en diez minutos.", ""], [10, 10, "Doble traición: os han vendido.", ""]]},
    {"nombre": "Escenario de la acción", "formula": "1d10", "resultados": [
        [1, 1, "Selva espesa con un río lleno de cocodrilos.", ""], [2, 2, "Rascacielos a medio construir.", ""], [3, 3, "Refinería en el desierto.", ""],
        [4, 4, "Puerto de contenedores de noche y con lluvia.", ""], [5, 5, "Tren de mercancías en marcha.", ""], [6, 6, "Mansión con piscina, tigre y búnker.", ""],
        [7, 7, "Base militar abandonada en la nieve.", ""], [8, 8, "Mercado abarrotado en una ciudad junto al mar.", ""],
        [9, 9, "Plataforma petrolífera en plena tormenta.", ""], [10, 10, "Aeropuerto con un avión a punto de despegar.", ""]]},
    {"nombre": "Persecución", "formula": "1d8", "resultados": [
        [1, 1, "Un camión se cruza: DES contra 14 o choque (2d6).", ""], [2, 2, "Puesto de fruta: atravesarlo cuesta un asalto y ninguna dignidad.", ""],
        [3, 3, "Un puente levadizo empieza a subir.", ""], [4, 4, "Los perseguidores abren fuego desde la ventanilla.", ""],
        [5, 5, "Atajo por un callejón demasiado estrecho.", ""], [6, 6, "Un helicóptero se une a la persecución.", ""],
        [7, 7, "Rampa improvisada: salto espectacular (DES contra 15).", ""], [8, 8, "Se acaba la gasolina en el peor sitio posible.", ""]]},
    {"nombre": "El villano", "formula": "1d8", "resultados": [
        [1, 1, "Quiere vengarse de uno de vosotros por algo que pasó hace años.", ""], [2, 2, "Vende armas a ambos bandos de una guerra.", ""],
        [3, 3, "Ha robado un arma que no debería existir.", ""], [4, 4, "Controla la droga, la policía y el alcalde de una ciudad.", ""],
        [5, 5, "Fue vuestro instructor y os conoce mejor que nadie.", ""], [6, 6, "Quiere el dinero de un rescate millonario.", ""],
        [7, 7, "Planea un golpe de Estado con un ejército privado.", ""], [8, 8, "Es el cliente que os contrató.", ""]]},
    {"nombre": "Frase lapidaria (inspiración)", "formula": "1d10", "resultados": [
        [1, 1, "«Se acabó el recreo.»", ""], [2, 2, "«Ahora sí que estás despedido.»", ""], [3, 3, "«Te dije que no tocaras el cable rojo.»", ""],
        [4, 4, "«Bienvenido a la jubilación anticipada.»", ""], [5, 5, "«Esto no venía en el contrato.»", ""], [6, 6, "«Siguiente.»", ""],
        [7, 7, "«Llegas tarde a tu propio entierro.»", ""], [8, 8, "«Ni me he despeinado.»", ""],
        [9, 9, "«Cuéntaselo a tu jefe… si lo encuentras.»", ""], [10, 10, "Silencio, una mirada al horizonte y encender un puro.", ""]]},
]

# ---------------------------------------------------------------- Reglas (diario de referencia)
REGLAS = [
    ('Favores', FUENTE,
     '<p>El equipo acumula <strong>Favores</strong> (hoja de grupo): empieza con un punto por operador. Se gasta 1 para conseguir algo que no está en ninguna tienda (un helicóptero sin preguntas, una extracción, un pasaporte en una hora) o para que un viejo conocido aparezca en el momento justo. Se gana un favor por cada misión en la que el equipo hace algo por alguien sin cobrar.</p>'),
    ("Carne de cañón", FUENTE,
     "<p>Los esbirros (los PNJ de nivel 1 y 2 que no tienen nombre) tienen pocos PV y caen al primer impacto casi siempre. Que lleguen de cuatro en cuatro es parte del espectáculo: "
     "un buen operador puede abrirse paso entre ellos. Los que sí importan son los profesionales con nombre y, sobre todo, los <strong>jefes</strong>.</p>"),
    ("Adrenalina", FUENTE,
     "<p>Cada operador tiene <strong>Adrenalina</strong>: 1 + la mitad de su nivel por sesión. Gastando 1 puede repetir una tirada, hacer una acción más este asalto o quedarse a 1 PV "
     "en lugar de caer. Recupera 1 la primera vez en cada escena que derriba a un enemigo importante con una <strong>frase lapidaria</strong> (que la mesa la aplauda es requisito).</p>"),
    ("El montaje de preparación", FUENTE,
     "<p>Antes de la misión, cada operador describe en una frase su escena del montaje: afilar el cuchillo, cargar cintas de munición, estudiar los planos con un puro en la boca. "
     "Gana <strong>ventaja en una tirada</strong> de la misión relacionada con lo que describió.</p>"),
    ("Selector de fuego y munición", FUENTE,
     "<p>Las armas automáticas disparan tiro a tiro (TT), en ráfaga (RF: −2 al ataque, se tira dos veces el dado de munición) o en automático (FA: desventaja salvo con "
     "<em>Ráfagas controladas</em>; el dado de munición baja un escalón sin tirar). El dado de munición baja con 1-2 (d10 → d8 → d6 → d4 → vacío); un cargador de repuesto lo devuelve a d10.</p>"),
    ("Coberturas y explosiones", FUENTE,
     "<p>Cobertura parcial: +4 a la DEF. Correr (estado <em>En carrera</em>) da +2 a la DEF hasta tu próximo turno. Las explosiones alcanzan a todos en su área; una prueba de DES contra 13 reduce el daño a la mitad. "
     "Una cobertura sólida (hormigón, un motor) protege de las explosiones; una de madera o de chapa, no.</p>"),
    ("Persecuciones y vehículos", FUENTE,
     "<p>En una persecución, cada asalto quien conduce tira DES (con ventaja si tiene <em>Volante</em>) y el Director saca un obstáculo de la tabla <em>Persecución</em>. "
     "Tres éxitos seguidos de los perseguidos los ponen a salvo; tres de los perseguidores los alcanzan. Los vehículos tienen PV y DEF como un PNJ; a 0 PV se detienen, vuelcan o explotan.</p>"),
    ("Jefes", FUENTE,
     "<p>Un <strong>jefe</strong> ataca dos veces por turno y aguanta lo que una escuadra entera. Puede enfrentarse solo al equipo de su nivel, pero casi nunca está solo: "
     "suele haber esbirros, una cuenta atrás o un rehén en juego. Cuando cae, lo hace a lo grande: una caída desde una azotea, una explosión, un depósito de combustible.</p>"),
    ("Heridas y descanso", FUENTE,
     "<p>A 0 PV se cae agonizando: sin atención, se muere en 6 asaltos. El Sanitario estabiliza sin tirar; cualquiera puede intentarlo con Inteligencia contra 14. "
     "Un descanso de una noche devuelve PV igual al nivel; en un hospital o con <em>Cirugía de campaña</em>, el doble.</p>"),
    ("Balance del bestiario", FUENTE,
     "<p>Hasta nivel 5, cuatro enemigos de nivel N son un combate justo para un equipo de nivel N; desde el nivel 6, dos. Un jefe de nivel N puede enfrentarse solo a un equipo de nivel N. "
     "El helicóptero artillado no se mide: pide un lanzacohetes o un plan. Las cifras se comprobaron con simulaciones (tools/comando/simular.py) y la calculadora de criaturas de la Forja.</p>"),
]

# ---------------------------------------------------------------- Diario explicativo (Forja → Diario)
AMB["diario"] = {"titulo": "Guía del equipo", "reglas": True, "paginas": [
    {"titulo": "Bienvenida: el equipo", "html":
     "<p>En <strong>Viejo Comando</strong> sois un equipo de veteranos que acepta los trabajos que nadie más quiere: rescates imposibles, golpes contra cárteles y dictadores, "
     "misiones que oficialmente nunca ocurrieron. Venís de unidades de élite, de la policía de intervención, de guerras ajenas o de agencias que os dejaron tirados.</p>"
     "<h2>El tono</h2><ul><li><strong>Cine de acción, no guerra real.</strong> Héroes que aguantan lo indecible, explosiones enormes y villanos que se lo merecen.</li>"
     "<li><strong>Exagerad.</strong> Saltar de un helicóptero a un tren en marcha no es una mala idea: es el segundo acto.</li>"
     "<li><strong>El equipo primero.</strong> Las piques entre operadores son parte de la diversión, pero nadie se queda atrás.</li></ul>"
     "<p>Hablad antes de jugar del tipo de violencia que queréis ver: de dibujos animados o más seria. Las dos versiones funcionan.</p>"},
    {"titulo": "Cómo es una misión", "html":
     "<ol><li><strong>El encargo.</strong> Un cliente, un precio y un problema. El Director lo presenta; el equipo negocia.</li>"
     "<li><strong>Inteligencia y montaje.</strong> Planos, contactos, compras en el mercado negro y la escena del montaje (ventaja en una tirada).</li>"
     "<li><strong>Infiltración.</strong> Entrar en silencio el máximo tiempo posible.</li><li><strong>Todo se tuerce.</strong> Una complicación cambia el plan.</li>"
     "<li><strong>El clímax.</strong> El jefe, la cuenta atrás, la gran explosión.</li><li><strong>La salida.</strong> Persecución, helicóptero o un avión que despega con el tren de aterrizaje en llamas.</li></ol>"},
    {"titulo": "Especialidades y Adrenalina", "html":
     "<ul><li><strong>Asaltante:</strong> punta de lanza, coberturas y fusiles de asalto.</li><li><strong>Pesado:</strong> ametralladora, aguante y supresión.</li>"
     "<li><strong>Tirador:</strong> el disparo que decide la misión.</li><li><strong>Artificiero:</strong> explosivos, trampas y brechas.</li>"
     "<li><strong>Técnico:</strong> intrusiones en cámaras, puertas, drones y satélites gastando Batería.</li><li><strong>Sanitario:</strong> mantiene vivo al equipo y le da chutes de adrenalina.</li></ul>"
     "<p>La <strong>Adrenalina</strong> es para las hazañas: repetir una tirada, actuar dos veces o seguir en pie. Se recupera con frases lapidarias. Usadla.</p>"},
    {"titulo": "Consejos para el Director", "html":
     "<ul><li><strong>Muchos esbirros, pocos jefes.</strong> Los esbirros caen rápido y dan espectáculo; los jefes dan miedo.</li>"
     "<li><strong>Siempre hay un reloj.</strong> Una bomba, un avión, unos refuerzos que llegan. Sin prisa no hay película.</li>"
     "<li><strong>Complica, no castigues.</strong> Cuando el plan se tuerce, que se tuerza hacia algo más espectacular, no hacia un callejón sin salida.</li>"
     "<li><strong>Escenarios con cosas que romper.</strong> Barriles, cristaleras, grúas, depósitos de combustible: dadles con qué improvisar.</li>"
     "<li><strong>Premia el estilo.</strong> Una descripción espectacular merece ventaja; una frase lapidaria, Adrenalina.</li></ul>"},
]}

# ---------------------------------------------------------------- Iconos (game-icons.net)
ICONOS = {
    "Fuerzas especiales": "lorc/parachute", "Unidad de asalto": "andymeneely/police-badge", "Mercenario": "delapouite/money-stack", "Exagente": "delapouite/spy",
    "Asaltante": "skoll/ak47", "Pesado": "lorc/minigun", "Tirador": "delapouite/crosshair", "Artificiero": "delapouite/time-dynamite", "Técnico": "delapouite/laptop",
    "Sanitario": "sbed/medical-pack",
    "Cuchillo de combate": "skoll/trench-knife", "Puños americanos": "delapouite/brass-knuckles", "Machete": "lorc/machete", "Tomahawk": "delapouite/tomahawk",
    "Pistola 9 mm": "john-colburn/pistol-gun", "Pistola de gran calibre": "skoll/desert-eagle", "Revólver de gran calibre": "skoll/revolver", "Subfusil": "delapouite/mp5",
    "Fusil de asalto": "skoll/spectre-m4", "Escopeta de combate": "sbed/shotgun", "Fusil de francotirador": "sbed/rifle", "Ametralladora ligera": "skoll/machine-gun",
    "Arco compuesto": "lorc/high-shot", "Granada de fragmentación": "lorc/grenade", "Lanzagranadas": "skoll/bundle-grenade", "Lanzacohetes": "lorc/incoming-rocket",
    "Chaleco ligero": "lorc/leather-vest", "Chaleco antibalas": "skoll/kevlar-vest", "Equipo de asalto pesado": "lorc/armor-vest",
    "Botiquín de combate": "delapouite/first-aid-kit", "Estimulantes": "lorc/syringe", "Cargador de repuesto": "delapouite/machine-gun-magazine", "Carga de C4": "delapouite/time-dynamite",
    "Granada aturdidora": "delapouite/stun-grenade", "Granada de humo": "darkzaitzev/smoke-bomb", "Flechas explosivas": "lorc/bright-explosion", "Silenciador": "delapouite/uzi",
    "Gafas de visión nocturna": "delapouite/night-vision", "Radio táctica": "delapouite/walkie-talkie", "Prismáticos": "delapouite/binoculars", "Portátil reforzado": "delapouite/laptop",
    "Ganzúas electrónicas": "delapouite/lock-spy", "Cuerda y arnés con gancho": "delapouite/rope-coil", "Paracaídas": "lorc/parachute", "Equipo de buceo": "delapouite/scuba-tanks",
    "Bridas": "lorc/handcuffs", "Traje de camuflaje": "skoll/balaclava", "Puro": "delapouite/cigar",
    "Esbirro armado": "delapouite/sunglasses", "Guardia de seguridad": "delapouite/police-officer-head", "Pistolero del cártel": "delapouite/mustache", "Perro de ataque": "delapouite/jumping-dog",
    "Miliciano": "skoll/ak47u", "Guardaespaldas": "delapouite/briefcase", "Sicario en moto": "delapouite/full-motorcycle-helmet", "Francotirador enemigo": "delapouite/human-target",
    "Mercenario rival": "skoll/gas-mask", "Asesina de las sombras": "darkzaitzev/ninja-heroic-stance", "Todoterreno artillado": "delapouite/jeep", "Gigantón": "lorc/muscle-up",
    "Comando de élite enemigo": "delapouite/night-vision", "Lancha patrullera": "delapouite/boat-propeller", "Helicóptero artillado": "delapouite/helicopter",
    "Exagente traidor": "delapouite/spy", "Jefe del cártel": "delapouite/cigar", "General renegado": "lorc/eagle-emblem",
    "Aliado: piloto sin miedo": "delapouite/plane-pilot", "Aliado: informante local": "delapouite/pay-money", "Aliado: perro del equipo": "delapouite/sitting-dog",
    "El encargo": "delapouite/briefcase", "Complicación en plena misión": "lorc/bright-explosion", "Escenario de la acción": "delapouite/binoculars",
    "Persecución": "delapouite/jeep", "El villano": "delapouite/mustache", "Frase lapidaria (inspiración)": "delapouite/cigar",
}
ICONOS_PESTANA = {"ficha": "delapouite/crosshair", "talentos": "lorc/muscle-up", "equipo": "skoll/ak47", "secuelas": "delapouite/first-aid-kit",
                  "progresion": "delapouite/stars-stack", "bio": "delapouite/spy", "efectos": "lorc/bright-explosion", "perfil": "delapouite/human-target",
                  "objetos": "delapouite/briefcase", "notas": "delapouite/walkie-talkie"}
ICONO_TALENTO = "lorc/muscle-up"
ICONO_RITO = "delapouite/laptop"
ICONO_TABLA = "delapouite/briefcase"

PAQUETE = {"carpeta": "viejo-comando", "iconos": "comando", "paleta": ("#151515", "#f2a33a"), "emblema": ("delapouite/crosshair", .8)}
