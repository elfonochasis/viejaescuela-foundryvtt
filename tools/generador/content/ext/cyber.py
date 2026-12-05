"""Vieja Escuela Cyberpunk · contenido expandido."""
from ..common import tal, V, arma, armadura, equipo, pnj, A
from ..cyber import P, imp

HAC = "Reglas hackeadas (Falenthal)"
SHC = "ShadowCrawlers (Zerel)"
CAL = "Las reglas de la calle 1.5 (Adolfo MD)"
GIB = "Gibson's guía de combate (Zerel)"

_BACKUP = P((0,1),(1,2),(1,3),(2,4),(2,5),(3,6),(4,7),(5,8),(6,9),(7,10))
_DATA = P((0,0),(0,1),(0,2),(1,3),(1,4),(2,5),(2,6),(3,7),(3,8),(3,9))
_LINK = P((0,0),(0,1),(1,2),(1,3),(2,4),(2,5),(3,6),(3,7),(4,8),(5,9))
_MICRO = _LINK

CLASES = [
    dict(nombre="Scanner", eje="clase", dg="d6", fuente=HAC, armas="Armas medianas y largas; protección ligera.", talentosIniciales=["Sentido agudo", "Camuflaje y disfraz"],
         equipoInicial="500 + 4d6×100 bityens, o pistola con silenciador, 2 cargadores, granada cegadora, visor Owleyes, ropa blindada negra y 1d6×100; o pistola, cargador eléctrico, rastreador, microcámara, equipo de escucha, chaleco de bolsillos y 3d6×100.",
         desc="Reporteros, detectives, espías industriales, ladrones de guante blanco y cyberninjas: entran, averiguan y salen sin que nadie se entere. ATQ como el Link.", prog=_LINK),
    dict(nombre="Output", eje="clase", dg="d4", fuente=HAC, armas="Cualquier arma; protección pesada.", talentosIniciales=["Empatía mecánica", "Mente máquina"],
         equipoInicial="500 + 4d6×100 bityens, o dron herbívoro con una modificación y 950 bityens para armas o blindaje, bate y 1d6×100; o dron insectoide con modificación y protocolo, BCI, cuchillo y 1d6×100.",
         desc="Pilotos de drones que delegan el trabajo sucio en sus máquinas: reinas de enjambres, solitarios con su perro de metal o magos encerrados en su torre. ATQ como el Microchip.", prog=_MICRO),
    dict(nombre="Save", eje="clase", dg="d6", fuente=HAC, armas="Armas ligeras o medianas; protección pesada.", talentosIniciales=["Coraje", "Formación médica"],
         equipoInicial="500 + 4d6×100 bityens, o pistola semiautomática, 4 parches Docfast, 4 CRT LifeCorp, 3 Correcaminos y 2d6×100; o machete, lanzarredes, herramientas sónicas, 3 Nirvana y 1d6×100.",
         desc="Matasanos de clínica clandestina o de ambulancia privada; cobran según los metros de tripa que te cuelguen. ATQ como el Data.", prog=_DATA),
    dict(nombre="Neuro", eje="clase", dg="d4", fuente=SHC, armas="Armas ligeras.", talentosIniciales=["Control neuronal", "Truco de magia"],
         equipoInicial="300 + 2d6×100 bityens, o pistola con cargador ampliado, 3 cargadores, chaleco y 2 First Kiss; o pistola con silenciador, terminal, llave electrónica y 3 cargadores.",
         desc="Los «magos» de la era digital: dominan mentes a través de los implantes. Estafadores, predicadores, músicos… temidos por casi todos.",
         prog=P((0,0),(1,1),(1,2),(2,3),(2,3),(3,3),(4,4),(5,4),(5,5),(6,6))),
    dict(nombre="Vampiro urbano", eje="clase", dg="d6+1", fuente=SHC, armas="Cualquiera.", talentosIniciales=["Sed de sangre", "Sobrehumano"],
         desc="Ocultos entre la multitud, más fuertes y listos que los humanos; su código exige que nadie sepa que existen.",
         prog=P((0,0),(1,1),(2,2),(3,3),(4,4),(5,5),(6,5),(7,6),(8,6),(9,7))),
    dict(nombre="Sintético", eje="clase", dg="d8", fuente=SHC, armas="Cualquiera.", talentosIniciales=["Mente cromada", "Desalmado"], sintetico=True,
         desc="Androides con IA capaz de aprender y, a veces, de empatizar; viven entre partidarios y detractores. No pueden usar magia.",
         prog=P((0,0),(1,0),(1,1),(2,1),(3,2),(4,3),(5,4),(6,5),(7,6),(8,7))),
    dict(nombre="Orco del yermo", eje="clase", dg="d8", fuente=SHC, armas="Cualquiera.", talentosIniciales=["Ira primigenia", "Contaminado"],
         desc="Manadas motorizadas que recorren el yermo entre megaciudades; los hay en los bajos fondos, casi nunca en los despachos.",
         prog=P((1,1),(2,2),(3,3),(4,4),(5,5),(6,6),(7,7),(8,8),(9,8),(10,9))),
    dict(nombre="Elfo corporativo", eje="clase", dg="d6", fuente=SHC, armas="Cualquiera.", talentosIniciales=["Parkour", "Guaperas"],
         desc="Longevos, vanidosos y escasos; ocupan sillones de CEO o de capo.",
         prog=P((0,1),(0,2),(1,3),(1,4),(2,5),(2,6),(3,7),(4,8),(5,9),(6,10))),
    dict(nombre="Enano de taller", eje="clase", dg="d8", fuente=SHC, armas="Cualquiera.", talentosIniciales=["Chatarrero", "Bajito pero matón"],
         desc="Humildes, honrados y mañosos con la mecánica; trabajan en fábricas y talleres.",
         prog=P((1,0),(2,1),(3,2),(4,3),(5,4),(6,5),(7,6),(8,7),(9,8),(10,9))),
    dict(nombre="Sía", eje="clase", dg="d8", fuente=CAL, armas="Cualquier arma y protección.", talentosIniciales=["Autoridad", "Sexto sentido"],
         equipoInicial="500 + 4d6×100 bityuans, o escopeta, 3 cargadores, chaleco y uniforme; o pistola con láser, 3 cargadores, porra, ropa blindada y 1d6×100.",
         desc="La ley en el asfalto: detectives quemados, polis corporativos a sueldo o agentes con chanchullos. Progresa como el Backup.", prog=_BACKUP),
    dict(nombre="Nómada", eje="clase", dg="d8", fuente=CAL, armas="Cualquier arma y protección.", talentosIniciales=["Familia", "Empatía mecánica"],
         equipoInicial="500 + 4d6×100 bityuans, o subfusil, moto deportiva y ropa de cuero; o escopeta, arma blanca, moto enduro y chupa.",
         desc="Clanes de la carretera expulsados de sus tierras por las agrocorporaciones; confían en la familia, las motos y las armas. Progresa como el Microchip.", prog=_MICRO),
    dict(nombre="Rocker", eje="clase", dg="d6", fuente=CAL, armas="Cualquier arma y protección ligera.", talentosIniciales=["Liderazgo carismático", "Ímpetu emprendedor"],
         equipoInicial="500 + 4d6×100 bityuans, o pistola, instrumento y ropa molona con 2d6×100; o revólver, navaja, caja de ritmos y chupa con 2d6×100.",
         desc="Músicos rebeldes que levantan a las masas contra las corporaciones y la policía. Progresa como el Link.", prog=_LINK),
]

TALENTOS = [
    tal("Camuflaje y disfraz", "Con tiempo para preparar tu aspecto, ventaja para pasar desapercibido mientras no hagas nada violento ni llamativo. Si lo logras, gasta 1 PowerUp por persona para colar a alguien contigo.", [V("prueba:*", "ventaja", "no ser detectado")], origen="Scanner", fuente=HAC),
    tal("Mente máquina", "Un solo BCI controla dos drones; con la misma orden actúan ambos con una sola acción. Gastando 1 PowerUp un dron ignora el ataque que iba a dejarlo a 0 PV, aunque queda fuera de servicio hasta reajustarlo.", origen="Output", fuente=HAC),
    tal("Formación médica", "Con un kit médico curas siempre el máximo de los dados. Por 1 PowerUp estabilizas 10 asaltos más a alguien a 0 PV.", origen="Save", fuente=HAC),
    tal("Medicina de campo", "Los kits curativos dan el máximo del dado cuando los aplicas a otros.", origen="Save", fuente=SHC),
    tal("Consumo responsable", "Las tres primeras drogas que te administras en cada sesión no te generan adicción.", origen="Save", fuente=SHC, usos={"max": 3, "reinicio": "sesion"}),
    tal("Control neuronal", "Controlas a un enemigo a 30 m durante 1d4 turnos si superas 20 (−1 por nivel). El dado de duración sube cada 4 niveles, hasta d8.", origen="Neuro", fuente=SHC),
    tal("Truco de magia", "Escoge un talento cualquiera.", origen="Neuro", fuente=SHC),
    tal("Sed de sangre", "Necesitas sangre a diario: si no bebes, sufres la adicción como con cualquier droga.", origen="Vampiro urbano", fuente=SHC),
    tal("Sobrehumano", "MOV 14.", origen="Vampiro urbano", fuente=SHC, mov=14),
    tal("Mente cromada", "Desventaja en pruebas de SAB y CAR, pero necesitas la mitad de PX para subir de nivel.", origen="Sintético", fuente=SHC),
    tal("Desalmado", "Los implantes te restan Alma pero nunca te dan taras sintéticas.", origen="Sintético", fuente=SHC),
    tal("Ira primigenia", "Por 1 PowerUp, durante 5 turnos cada golpe que recibes se queda en 2 de daño y tu FUE sube 2.", origen="Orco del yermo", fuente=SHC),
    tal("Contaminado", "Resta 2 a la dificultad de tus tiradas de toxicidad.", origen="Orco del yermo", fuente=SHC),
    tal("Parkour", "+1 DES y MOV 12; saltas cualquier obstáculo.", origen="Elfo corporativo", fuente=SHC, mov=12),
    tal("Guaperas", "Ventaja en las tiradas sociales de CAR.", [V("atributo:car", "ventaja", "social")], origen="Elfo corporativo", fuente=SHC),
    tal("Chatarrero", "Arrancas implantes a un enemigo muerto superando una tirada contra su DEF.", origen="Enano de taller", fuente=SHC),
    tal("Bajito pero matón", "MOV 8 y +2 FUE.", origen="Enano de taller", fuente=SHC, mov=8),
    tal("Autoridad", "Ventaja en CAR para intimidar a quien esté bajo tu jurisdicción; en la calle, 1 PowerUp convierte una intimidación en éxito. Incompatible con la tara Falta de empatía.", [V("atributo:car", "ventaja", "intimidar")], origen="Sía", fuente=CAL),
    tal("Familia", "Ventaja en CAR al pedir ayuda a tu clan; 1 PowerUp la convierte en éxito. Incompatible con Falta de empatía.", [V("atributo:car", "ventaja", "pedir ayuda al clan")], origen="Nómada", fuente=CAL),
    tal("Liderazgo carismático", "Ventaja en CAR para arrastrar a grupos de gente; sobre un escenario, 1 PowerUp lo convierte en éxito. Incompatible con Falta de empatía.", [V("atributo:car", "ventaja", "liderar masas")], origen="Rocker", fuente=CAL),
    tal("Rino", "Competente con cualquier armadura.", fuente=CAL),
    tal("Entrenamiento paramilitar", "Competente con cualquier arma de fuego.", fuente=CAL, armasFuego="todas"),
    tal("Piloto de combate", "+2 en Hardware para maniobrar un tipo de vehículo bajo fuego o estrés.", [V("habilidad:hardware", "+2", "pilotar en combate")], fuente=CAL),
    tal("Paramédico", "Puedes estabilizar con INT sin kit médico, y tus pacientes recuperan nivel + 1 PV por día de reposo.", fuente=CAL),
    tal("Culturista", "Tu dado de aguante sube un tipo.", fuente=CAL),
    tal("Zazen", "Ventaja en las tiradas de salud mental.", [V("instintos:sab", "ventaja", "salud mental")], fuente=CAL),
    tal("Pulcro", "Ventaja en el mantenimiento de tus implantes (éxito automático con un implante de monitorización).", fuente=CAL),
    tal("Colgado curtido", "+2 a las tiradas de toxicidad para evitar la sobredosis, pero −1 al dado de adicción.", fuente=CAL),
    tal("Bueno con los idiomas", "Dobla el número de idiomas que hablas y escribes.", fuente=CAL),
    tal("Big guy", "Híbrido de tres metros: desarmado 1d6, repites el dado de aguante quedándote el mejor, manejas armas grandes como medianas y tu piel da +1 DEF. Tu equipo cuesta el doble.", origen="Elephantman", fuente=CAL),
    tal("Furia de MAPPO", "Como acción gratuita, +2 al daño cuerpo a cuerpo y la mitad del daño físico recibido durante 10 asaltos o hasta que dejes de atacar. Después quedas fatigado (desventaja física). Dos veces al día por cada 3 niveles.", origen="Elephantman", fuente=CAL),
]

IMPLANTES = [
    imp("Implante de hueso y músculo", "5.000", "+2 al daño cuerpo a cuerpo, ventaja en FUE y dado de aguante un tipo mayor. Incompatible con brazos reforzados y esqueleto sintético."),
    imp("Samegawa (piel de tiburón)", "7.000", "+2 DEF; piel gruesa y áspera."),
    imp("Nanotatuajes / tecnopelo", "1.000", "Dibujos dinámicos en piel o pelo que cambian con la mente (200 por diseño nuevo). No consume Alma.", alma=0),
    imp("Brazos reforzados adicionales", "20.000", "Dos brazos más y un coprocesador: +2 al daño cuerpo a cuerpo, ventaja en FUE y dos ataques por asalto. Requiere esqueleto sintético adaptado."),
    imp("Potenciador de reflejos Kumano", "10.000", "Al activarlo, ventaja en iniciativa durante 5 asaltos; luego 2 asaltos de recarga."),
    imp("CogniPack", "3.000", "Paquete de habilidades para el CogniPort (Cyberninja, Dr. Feelgood, Furia oriental…). No consume Alma.", alma=0),
    imp("Conector de vehículo", "2.000", "+2 en Hardware con vehículos adaptados (que cuestan el doble)."),
    imp("Fullborg", "100.000", "Cuerpo cibernético completo: FUE, DES y CON 18, +2 al daño cuerpo a cuerpo, MOV 15, +4 DEF, inmune a gases y venenos, dado estructural 1d6 en lugar de PV. −1 Alma, −6 SAB y propiedad de quien lo pagó hasta saldar la deuda."),
]
for i in IMPLANTES: i["fuente"] = CAL

_W = [  # nombre, TT, RF, FA, cargador, alcance, encasquillamiento, disimulo, precio
    ("OTs-21 Malysh", "1d4", "", "", 5, 15, 2, "bolsillo", "85"), ("Downsizer Mini Pistol", "1d6", "", "", 1, 10, 3, "bolsillo", "50"),
    ("Glock 260", "1d6", "", "", 10, 20, 1, "bolsillo", "230"), ("Ares Light Fire 70", "1d6", "", "", 22, 30, 2, "chaqueta", "600"),
    ("Kang Tao Type 108", "1d6", "", "", 15, 30, 3, "chaqueta", "225"), ("Sternmeyer Type 41", "1d6", "", "", 12, 30, 1, "chaqueta", "950"),
    ("Ares Predator IV", "1d8", "", "", 18, 38, 1, "chaqueta", "750"), ("Colt Manhunter", "2d8", "", "", 12, 30, 1, "chaqueta", "1.000"),
    ("Kalashnikov AK12 Oktober", "2d4", "", "", 7, 38, 1, "chaqueta", "600"), ("Colt Pitbull", "1d10", "", "", 5, 25, 1, "chaqueta", "650"),
    ("Federated Arms 454 Super Chief", "1d10", "", "", 5, 31, 1, "guardapolvo", "900"), ("Malorian Arms 3516", "3d6", "", "", 6, 31, 1, "chaqueta", "2.500"),
    ("Seburo C-25", "1d6", "3d4", "5d4", 25, 50, 1, "guardapolvo", "1.250"), ("Espinoza Shark", "1d6", "3d4", "5d4", 37, 50, 2, "guardapolvo", "1.450"),
    ("Beretta PM-36", "2d4", "3d4", "5d4", 30, 60, 1, "guardapolvo", "1.500"), ("Militech ASG-2", "2d4", "3d4", "5d4", 28, 75, 1, "guardapolvo", "2.000"),
    ("CCMMC Tuzi-7", "2d4", "3d4", "5d4", 45, 60, 3, "guardapolvo", "1.350"), ("Seburo PAS-18", "1d6", "3d4", "", 8, 10, 1, "guardapolvo", "750"),
    ("Rossi Squire", "1d6", "3d4", "", 3, 10, 2, "guardapolvo", "500"), ("Franchi SPAS-12S", "1d6", "3d4", "", 8, 10, 1, "no", "1.000"),
    ("Tambu 501 AirBrush", "1d8", "3d6", "", 12, 25, 1, "no", "1.000"), ("Koch Ardvark", "1d8", "3d6", "", 8, 25, 1, "no", "1.050"),
    ("Cybertronic SA-SG72001", "1d8", "3d6", "", 18, 31, 2, "no", "1.200"), ("Arasaka WAA Bullpup", "1d8", "3d6", "5d6", 30, 75, 1, "no", "2.000"),
    ("AKR-20", "1d8", "3d6", "5d6", 45, 75, 1, "no", "2.850"), ("FN-RAL", "1d10", "3d8", "5d6", 30, 94, 1, "no", "2.450"),
    ("Ranger Arms SM3", "1d10", "3d8", "", 5, 500, 1, "no", "2.000"), ("Koch SG1", "1d10", "3d8", "", 10, 625, 1, "no", "3.200"),
    ("Arasaka-Barret Light 20", "2d10", "", "", 10, 725, 1, "no", "4.100"), ("Armalite M60-D", "", "3d10", "5d8", 200, 100, 1, "no", "4.400"),
    ("Tohiatsu Minivulcan", "", "3d12", "5d10", 100, 100, 1, "no", "5.200"), ("Hughes HLAW-18", "5d10", "", "", 1, 625, 1, "no", "6.500"),
]

def _arma(n, tt, rf, fa, carg, alc, enc, dis, precio):
    modos = {k: v for k, v in (("TT", tt), ("RF", rf), ("FA", fa)) if v}
    return arma(n, tt or rf, "dis", modos=modos, alcance=alc, cargador=carg, precio=f"{precio} BY", fuente=CAL,
                notas=f"Encasquillamiento {enc}. Se oculta en: {dis}.")

EQUIPO = [_arma(*w) for w in _W] + [
    arma("Koch MGL-4", "granada", "dis", alcance=100, cargador=6, precio="4.000 BY", fuente=CAL, notas="Lanzagranadas de seis disparos con munición de cualquier tipo."),
    arma("Naginata monofilo Kendachi", "1d10", "cac", manos=2, precio="700 BY", fuente=CAL, notas="−4 a la DEF de cualquier protección; se rompe con una pifia."),
    arma("Katana monofilo Kendachi", "1d8", "cac", precio="600 BY", fuente=CAL, notas="−4 a la DEF de cualquier protección; se rompe con una pifia."),
    arma("Tanto monofilo Kendachi", "1d6", "cac", alcance=3, precio="200 BY", fuente=CAL, notas="−4 a la DEF de cualquier protección; se rompe con una pifia."),
    equipo("BCI (interfaz cerebro-ordenador)", "1.000 BY", fuente=HAC, notas="Casco o implante para pilotar drones con la mente."),
    equipo("Modificación de dron", "2.500 BY", fuente=HAC, notas="Volador, velocidad aumentada (MOV ×2), movimiento silencioso, compartimento oculto, doble cargador, puerto de sensores, acuático, brazo manipulador (200 kg), kit de conectores o quirófano portátil."),
    equipo("Protocolo de dron", "2.000 BY", fuente=HAC, notas="Puntería inteligente (+1 ATQ, hasta +3), autoprotección, búsqueda de objetivos (+1 percepción, hasta +3), manipulación electromecánica, diagnóstico (reparar a 12), OptiCamo (+2 a detectarlo) o kamikaze (1d6/2d6/3d6 según tamaño)."),
]

def _dron(n, pv, atq, de, mov, notas):
    return pnj(n, nivel=1, pv=pv, atq=atq, def_=de, mov=mov, fuente=HAC, ataques=[] if "Armas: 0" in notas else [A("Arma montada", "según arma", atq)], notas=f"<p>{notas}</p>")

BESTIARIO = [
    _dron("Dron insectoide", 6, 0, 14, 10, "Pequeño y fácil de ocultar, para espionaje. Mods 3, protocolos 2. Armas: 0. Precio 5.000 BY."),
    _dron("Dron herbívoro", 8, 0, 12, 10, "Del tamaño de un perro; el más versátil. Mods 3, protocolos 2, un arma, un blindaje. Precio 10.000 BY."),
    _dron("Dron depredador", 10, 1, 10, 5, "Torreta blindada con patas, ideal como centinela. Mods 2, protocolos 2, dos armas, un blindaje. Precio 15.000 BY."),
    pnj("Bípode Militech Jager IV", nivel=4, pv=24, atq=1, def_=14, fuente=CAL, ataques=[A("Lanzagranadas táctico", "granada", 1, "alcance 150"), A("Golpe potenciado", "1d6+2", 1)],
        notas="<p>Vehículo de combate urbano de 3 m. Dado estructural d8 (+2 por blindaje). Maniobrabilidad 5, velocidad 4. FUE con ventaja. 70.000 BY sin armas.</p>"),
]

RASGOS = [dict(nombre=n, tipo="tara", desc=d, fuente=CAL) for n, d in [
    ("Síndrome postraumático", "Ante mucha violencia o estrés, Instintos de SAB o pierdes tus acciones; repites cada asalto hasta superarla."),
    ("Lisiado de guerra", "Elige vista, oído o extremidades: las pruebas relacionadas van con desventaja."),
    ("Baja autoestima", "Solo dispones de 2 PowerUps por sesión."),
]] + [dict(nombre=n, tipo="tara", desc=d, fuente=HAC) for n, d in [
    ("Dificultad de aprendizaje", "−2 PX por misión completada."),
    ("Supresión de recuerdos", "Pierdes 2 puntos de habilidad ya repartidos."),
]]

TABLAS = [
    {"nombre": "Críticos de Gibson", "formula": "1d20", "fuente": GIB, "resultados": [
        (1, 3, "Daño normal; el objetivo sale despedido 2 m.", ""), (4, 6, "Daño normal y queda desarmado.", ""),
        (7, 8, "Daño normal y cae al suelo.", "derribado"), (9, 10, "Daño normal; su blindaje pierde 1 DEF.", ""),
        (11, 12, "Daño máximo +1.", ""), (13, 14, "Daño máximo; el blindaje pierde 2 DEF.", ""),
        (15, 16, "Daño máximo; queda asustado (−2 a atacarte).", ""), (17, 18, "Daño máximo; su blindaje queda inservible.", ""),
        (19, 19, "Impacto en zona vital: daño ×3.", ""), (20, 20, "Tiro a la cabeza: muerte instantánea.", "")]},
    {"nombre": "Escaramuza rápida", "formula": "1d20", "fuente": HAC, "resultados": [
        (1, 1, "Pifia: recibes el daño del enemigo dos veces y te retiras.", ""),
        (2, 11, "Fallo: recibes el daño dos veces y superas la amenaza, o una vez y te retiras.", ""),
        (12, 14, "Recibes el daño una vez y superas la amenaza, o ninguno y te retiras.", ""),
        (15, 17, "Sin daño y superas la amenaza.", ""),
        (18, 19, "Sin daño, superas la amenaza y reduces en una vez el daño de un compañero.", ""),
        (20, 20, "Crítico: además todos tus compañeros reducen en una vez su daño.", "")]},
]

REGLAS = [
    ("Atributos y habilidades hackeados", HAC,
     "<p>Los atributos se rebautizan: Energía (FUE), Agudeza (DES), Batería (CON), Procesador (INT), Actitud (SAB) y Estilo (CAR). En vez de tirar, reparte modificadores que sumen +2, sin pasar de ±2.</p>"
     "<p>Habilidades: 5 + INT puntos al crear, máximo 2 por habilidad. Las pruebas suman habilidad + el atributo que mejor encaje (Urban + DES para esconderse en callejones, Corporate + CAR para persuadir…), y las dificultades suben a 12, 15, 18 y 21. "
     "La percepción usa la habilidad del entorno + INT. INS = nivel para todos. Alma 5 + CAR; al bajar de 4 a 3 se gana una tara. 4 PowerUps por sesión, −1 por tara. 5 PX por misión.</p>"
     "<p>Grados de éxito: cada escalón de dificultad superado cuenta como un éxito más. Pruebas extendidas: X éxitos antes de Y fallos; la pifia cuenta doble. Éxito con consecuencias: el DJ puede ofrecer el éxito a cambio de un precio.</p>"),
    ("Iniciativa, shock y frialdad", HAC,
     "<p>Iniciativa: 1d8 + ATQ del arma con la que vas a atacar primero; el orden se mantiene todo el combate.</p>"
     "<p>Shock: INS + SAB contra la dificultad del horror. Pifia: paralizado hasta que te saquen (un compañero puede despertarte con Savage + SAB) y pierdes 1 SAB permanente por cada 1 en 2d4. Fallo: desventaja salvo para huir y −1 SAB permanente con 1 en 1d4. Crítico: los que fallaron este turno repiten.</p>"
     "<p>Frialdad = 10 + SAB. A 6-8 ganas un trauma y a 3-5 un segundo; a 2 o menos el personaje pasa al DJ. Con traumas, gastar tus primeros PowerUps da al DJ puntos de trauma para imponerte desventaja.</p>"),
    ("Drones", HAC,
     "<p>En <strong>autopiloto</strong> hacen bien cualquier tarea simple para la que estén equipados. Por <strong>BCI</strong> el Output usa su Hardware más los bonos del dron, pierde su bono de DES a la DEF y cada turno elige si actúa él o la máquina. "
     "El blindaje de un dron suma PV en lugar de DEF (la DEF de la armadura − 10). Solo con MOV 20 ganan el +2 DEF por movimiento.</p>"),
    ("Mantenimiento de implantes y vehículos", HAC,
     "<p>Con una pifia, un crítico enemigo o un pulso electromagnético, un implante puede fallar (1 en 1d6; 1d4 si es del mercado negro). Un operativo puede repararlo en misión con Hardware + INT 15 (18 si es de mercado negro); si no, cuesta un 10 % de su precio tras la misión.</p>"
     "<p>Los vehículos dan cobertura: moto o ala delta ninguna; coche, furgoneta o lancha −4 a impactar; todoterreno o helicóptero, desventaja.</p>"),
    ("Las reglas de la calle", CAL,
     "<p>Opcional: los personajes empiezan a nivel 2 con un implante gratis de hasta 2.500 BY y saben tantos idiomas extra como su mod. INT. El bono de atributo en una prueba nunca supera la puntuación de la habilidad.</p>"
     "<p>Las armaduras no se apilan (salvo esqueleto sintético, Samegawa y piel de Elephantman). Las armas de filo restan 2 a la DEF de armaduras de su categoría. Atacar con arma a un desarmado da +2; disparar cuerpo a cuerpo, desventaja. "
     "Aplicar equipo médico exige Hardware. A 0 PV, Instintos CON 17 o 20 para seguir consciente (con desventaja); a los 10 asaltos mueres… salvo que llegue Trauma Team (1d6+1 minutos, 200 BY por minuto o 1.000 al mes): tira 1d10 y supera tu nivel de muerte (2 por minuto).</p>"
     "<p>Estilo de vida mensual: lujoso 100.000 BY, alto 10.000, medio 5.000, bajo 1.000, okupa 100, calle gratis; hospital 500-1.000 por día (recuperas nivel × 2 PV). Tras pagar el primer mes, cada mes tira 1d10: si sale tu nivel o menos, lo mantienes gratis.</p>"
     "<p>Vehículos: su DEF es la tirada de Hardware del piloto + Maniobrabilidad (+2 a velocidad de crucero). En lugar de PV tienen un dado estructural (d4 muy pequeño … d12 muy grande; cuerpo a cuerpo +1, ráfaga −1, automático −2, pesada −1, explosivos −2, blindaje +2). Con 2, dañado (−1 Velocidad y Maniobrabilidad, el dado baja un tipo); con 1, inutilizado.</p>"),
    ("Elephantmen", CAL,
     "<p>Híbridos humano-animal criados como soldados por la corporación MAPPO, hoy ciudadanos vigilados. Solo pueden ser Backup, Microchip, Link o Sía. Dado de aguante un tipo mayor, ventaja en FUE y CON, +2 al daño cuerpo a cuerpo, talento Furia de MAPPO y una tara híbrida. "
     "No admiten implantes y curarlos es un escalón más difícil.</p>"),
    ("Códigos de riesgo y niveles de seguridad", CAL,
     "<p>Un código de tres caracteres describe a los enemigos: habilidad (E novato +1 ATQ … A veterano +5 ATQ y +7 PV), armamento (5 manos desnudas … 1 armas de asalto o exóticas) y blindaje (E ropa, DEF 11-13 … A armadura de combate, DEF 20). "
     "Seguridad 0 a 4: desde cerraduras mecánicas (8) hasta seguridad total (23), trampas mortales (20), hielo negro y patrullas de 7-15 guardias de élite con drones.</p>"),
    ("Combate en cuadrícula", GIB,
     "<p>Casillas de 2 m, sin movimiento en diagonal; el terreno difícil cuesta el doble. Flanco +1, espalda +2. Encasquillar con 1 natural: DES 15 para arreglarlo; otro 1, el arma se rompe. Sigilo: DES contra INS del enemigo cada asalto. "
     "Granada fallada: 1d10 para ver dónde cae. A 0 PV, tres tiradas de salvación (10+ éxito; 1 cuenta como dos fallos, 20 como dos éxitos); mueres si bajas a −la mitad de tus PV.</p>"
     "<p>Cirugía experta: al instalar un implante tira 1d6; si no supera tu Alma máxima, no pierdes Alma ni ganas tara. Atributos por reparto: 18-16-14-12-10-8 (cinemático) o 14-13-12-11-10-8 (realista).</p>"),
    ("Magia y ocultación en la Sombra", SHC,
     "<p>Los conjuros funcionan como en Vieja Escuela (forma, negociación con el DJ, 1 POD por d6, resistencia contra 10 + nivel). POD por nivel 1-10: humano 0-9, neuro 1-13, elfo 2-15, orco 0-11, enano 0-11, vampiro 1-14; los sintéticos no hacen magia.</p>"
     "<p>Ocultar un arma con DES: pequeñas +1, medianas 0, grandes −1, pesadas −2.</p>"),
]
PODERES = []
