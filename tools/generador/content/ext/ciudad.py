"""Vieja Ciudad · contenido expandido."""
from ..common import tal, V, prog_tabla, arma, equipo, pnj, A

CYP = "Vieja Ciudad: Cazadores y presas"
AMP = "Vieja Ciudad: ampliación de reglas (Oceanorrolero)"

def _esc(nombre, pv, simbolo, debilidad, desc, filas, **kw):
    return dict(nombre=nombre, eje="esencia", pvBase=pv, simbolo=simbolo, debilidad=debilidad, desc=desc, fuente=CYP,
                prog=prog_tabla(["pod", "fmag"], filas), **kw)

CLASES = [
    _esc("Mundano", 6, "Ω", "Las armas naturales y poderes sobrenaturales te hacen 1d4 extra (1d6 si el atacante es de nivel 4+, 1d8 si es de 8+). No ganas poderes al crear ni al subir; solo de grimorios o cambiando de esencia.",
         "Humano corriente que intuye las sombras sin creérselas. «Esto no es real»: al superar una prueba de salud mental, tira tu F. Mág.: durante esos turnos la criatura que la provocó tiene −2 o desventaja contra ti. "
         "Nadie especial: los seres sobrenaturales necesitan Instintos de SAB contra 12 + tu nivel para notarte si te escondes. Ganas un trasfondo extra. Si te transformas en otra esencia, rehaces la ficha un nivel por debajo.",
         [(0,"d4"),(0,"d4"),(0,"d4"),(0,"d6"),(0,"d6"),(0,"d6"),(0,"d8"),(0,"d8"),(0,"d8"),(0,"d8")]),
    _esc("Fantasma", 6, "∂", "Incorpóreo: atraviesas sólidos en un recorrido de tu CON en metros o habitas un cuerpo mortal 10 minutos; esfuerzos mayores te cuestan 1 PV. Solo te daña la magia o armas encantadas, salvo que te corporeices.",
         "Sombra: ante una desventaja tu lado oscuro te ofrece poder a cambio de cordura (−1→+1 por 1 SAB; −2→+2 por 1d3; desventaja→ventaja por 1d6, y con un 6 uno es permanente). Con SAB 3 o menos te vuelves espectro (PNJ). "
         "Pasión (amor, añoranza u odio): 1 POD al triunfar en acciones sociales, intelectuales o físicas relevantes. Cadenas (una a nivel 1, 4 y 8): solo descansando 8 horas junto a ellas recuperas nivel PV y 1 SAB. "
         "Tu capacidad de interactuar crece con el nivel: susurros (1), mover objetos pequeños (2), cortocircuitos (4), aparecerte en sueños (6), manifestarte (7) y corporeizarte (8-10). Con 4 PV o menos, interactuar pide INT 11/14/17/20.",
         [(2,"d6"),(3,"d6"),(5,"d6+1"),(7,"d8"),(9,"d8"),(11,"d8+1"),(13,"d10"),(15,"d10"),(18,"d10+1"),(21,"d12")]),
    _esc("Ungido", 6, "Þ", "Solo puede haber uno en el grupo. Las criaturas no humanas te detectan con ventaja y conocen algo de ti que usan como trasfondo en tu contra.",
         "Elegido por una profecía o un capricho divino. Entre dos tierras: tienes un poder a elección, pero cada POD que gastes en él te cuesta 1 PV (máximo tu nivel por uso). "
         "Mejor que cualquier hombre: al empezar la sesión tira 2d20 y anótalos; puedes dar uno a un humano antes de su tirada o imponérselo a una criatura no humana.",
         [(0,"d4"),(0,"d4+1"),(0,"d4+1"),(0,"d6"),(0,"d6+1"),(0,"d6+1"),(0,"d8"),(0,"d8+1"),(0,"d8+1"),(0,"d10")]),
    _esc("Hombre de negro", 6, "Ø", "No puedes producir efectos sobrenaturales ante mortales, salvo que sean su objetivo directo sin más testigos o que pasen por algo mundano.",
         "Trajeados grises que borran lo paranormal de la memoria colectiva. En línea: telepatía con otros hombres de negro a tu nivel en kilómetros. Aura de banalidad: a tu nivel en metros, todo poder cuesta la mitad de tu nivel en POD extra. "
         "Uno del montón: cada acción mundana ante mortales (comer, dormir, ver la tele) te da 1 POD. Poderes: Celeridad, Potencia, Psicomancia, Traslocación.",
         [(1,"d4"),(2,"d4"),(3,"d4"),(4,"d4+1"),(5,"d4+1"),(6,"d6"),(7,"d6"),(8,"d6+1"),(9,"d6+1"),(10,"d8")]),
    _esc("Sempiterno", 6, "∫", "El universo quiere verte muerto: desventaja al esquivar explosiones, caídas o balas perdidas. Solo puede haber uno en juego.",
         "Mil vidas: a 0 PV caes en letargo; a las 24 horas desapareces y revives en un lugar sagrado, de vuelta a nivel 1 (conservas atributos). Trasfondo extra ligado a tu primera muerte. Empiezas con Ectomancia. "
         "Filacteria: un objeto de tu primera muerte te devuelve 1 POD por hora de comunión. Poderes: Ilusionismo, Adivinación, Psicomancia, Taumaturgia, Invocación, Magia rúnica.",
         [(1,"d4"),(2,"d4+1"),(3,"d6"),(5,"d6+1"),(6,"d6+1"),(8,"d8"),(10,"d8"),(12,"d8+1"),(14,"d8+1"),(16,"d10")]),
]

TALENTOS = [
    tal("Afinidad: método de caza", "Vampiro. Define tu perfil (amistoso, capitalista, fetichista, humanista, Robin Hood…): al alimentarte según él, +1d4 POD y efectos de la alimentación al doble. El destripador gana +2 pero pide salud mental; el humanista puede beber de animales.", restriccion="Vampiro", fuente=CYP),
    tal("Afinidad: aullidos a la luna", "Hombre lobo. Una vez por noche, transformado y aullando: luna nueva +1 POD por hora, luna llena toda la reserva, otras fases +2.", restriccion="Hombre lobo", fuente=CYP),
    tal("Afinidad: focos mágicos", "Mago. Componentes y palabras +1 POD; ritual de 1 hora +2 POD y sin pérdida de atributos; 6 horas, sin tirada de INS y media reserva; en fechas señaladas, toda la reserva.", restriccion="Mago", fuente=CYP),
    tal("Afinidad: reinos", "Hada. Elige un reino (mortal, sobrenatural, material, inmaterial o salvaje): los pactos con él dan +2 POD (+3 si el mortal es un niño).", restriccion="Hada", fuente=CYP),
    tal("Afinidad: recuerdos", "Fantasma. Escribe un recuerdo feliz con una persona, un lugar y un ambiente. Si aparece un elemento, +1 POD; dos, +1d4; los tres, +1d6.", restriccion="Fantasma", fuente=CYP),
]

PODERES = [
    dict(nombre="Viajes espirituales", tipo="poder", recurso="pod", coste=1, esencias="Fantasma", escala="fmag", fuente=CYP,
         desc="Exclusivo de los fantasmas: arrastras el alma de un durmiente al plano de los muertos y te orientas, te refugias y sobrevives allí."),
]

def _veh(n, man, vel, d):
    return equipo(n, "", fuente=CYP, vehiculo=True, maniobrabilidad=man, notas=f"Maniobrabilidad {man}, velocidad {vel}. {d}")

EQUIPO = [
    _veh("Berlina", 4, 4, "Coche corriente de cinco puertas."), _veh("Deportivo", 2, 6, "Dos plazas y mucha velocidad."),
    _veh("Furgoneta", 4, 3, "Carga o pasajeros; se adapta como centro de vigilancia."), _veh("Moto deportiva", 2, 6, "Hasta 300 km/h en carretera."),
    _veh("Moto de motocross", 6, 2, "Reina del terreno roto."), _veh("Todoterreno", 5, 3, "Para cualquier firme."),
    arma("Shuriken", "1d3", "dis", alcance=10, precio="5 $", fuente=CYP, arrojadiza=True, notas="Quien lo recibe supera CON 15 o suelta lo que empuña."),
    arma("Lanzallamas", "2d6+2", "dis", modos={"TT": "2d6+2", "FA": "2d12"}, alcance=20, cargador=30, dadoMunicion="d10", precio="3000 $", fuente=CYP,
         notas="Ignora armaduras; el blanco arde 1d6 asaltos. El depósito explota con una pifia."),
]

BESTIARIO = [
    pnj("El Tecnomante", nivel=7, pv=12, atq=3, def_=14, fuente=CYP, ataques=[A("Pistola semiautomática", "1d6", 3)],
        notas="<p>Mago que fundió magia y ciencia a cambio de su cordura. F. Mág. 1d8+2, 7 POD; Aeromancia, Biomancia, Magia ignota, Traslocación. Campo de estática: los ataques mágicos contra él van con desventaja. Le acompañan una o dos quimeras de nivel 4-6.</p>"),
    pnj("Alexey «Granito» Kuznetsov", nivel=4, pv=12, atq=3, def_=12, fuente=CYP, ataques=[A("Pistolas semiautomáticas", "1d6", 3), A("Escopeta de combate", "1d6+1", 3), A("Cuchillo táctico", "1d4+1", 2)],
        notas="<p>Mercenario caro. La Reliquia del Oso (Ocultista 14 para activarla) le hace ignorar 1d4 de cada ataque.</p>"),
]

TABLAS = [
    {"nombre": "Tiroteo: fase de disparo", "formula": "1d20", "fuente": CYP, "resultados": [
        (1, 5, "Fallo: no hay tirada de daño.", ""), (6, 10, "Daño con desventaja.", ""), (11, 15, "Daño normal.", ""), (16, 30, "Daño con ventaja.", "")]},
    {"nombre": "Tiroteo: fase de daño", "formula": "1d20", "fuente": CYP, "resultados": [
        (1, 5, "1d4 de daño; sigue en pie.", ""), (6, 10, "Pierde la mitad de sus PV; sigue en pie.", ""),
        (11, 15, "Queda a 1 PV y cae retorciéndose.", ""), (16, 30, "Pierde todos sus PV: un PNJ muere, un PJ cae inconsciente.", "")]},
    {"nombre": "Generador de PNJ: esencia", "formula": "1d10", "fuente": CYP, "resultados": [
        (1, 1, "Vampiro", ""), (2, 2, "Hombre lobo", ""), (3, 3, "Mago", ""), (4, 4, "Hada", ""),
        (5, 5, "Rara: hombre de negro, nephilim, lilim o sempiterno (1d4).", ""), (6, 6, "Mundano (1-3) o ungido (4) en 1d4.", ""), (7, 10, "Mundano", "")]},
    {"nombre": "Generador de PNJ: motivación", "formula": "1d12", "fuente": CYP, "resultados": [
        (1, 1, "Saldar una deuda", ""), (2, 2, "Proteger a un ser querido", ""), (3, 3, "Dinero", ""), (4, 4, "Redención", ""), (5, 5, "Venganza", ""),
        (6, 6, "Mantener el statu quo", ""), (7, 7, "Sembrar el caos", ""), (8, 8, "Conocimiento", ""), (9, 9, "Huir de la ley", ""), (10, 10, "Pasar desapercibido", ""),
        (11, 11, "Prosperar", ""), (12, 12, "Cambio político o social", "")]},
    {"nombre": "Generador de PNJ: carácter", "formula": "1d8", "fuente": CYP, "resultados": [
        (1, 1, "Afable", ""), (2, 2, "Reservado", ""), (3, 3, "Arisco", ""), (4, 4, "Honorable", ""), (5, 5, "Seductor", ""), (6, 6, "Cobarde", ""), (7, 7, "Impulsivo", ""), (8, 8, "Fiable", "")]},
    {"nombre": "Generador de PNJ: rasgo físico", "formula": "1d10", "fuente": CYP, "resultados": [
        (1, 1, "Cicatrices visibles", ""), (2, 2, "Muy alto", ""), (3, 3, "Corpulento", ""), (4, 4, "Calvo o rapado", ""), (5, 5, "Bajo", ""),
        (6, 6, "Con sobrepeso", ""), (7, 7, "Tatuajes, piercings o pelo teñido", ""), (8, 8, "Muy delgado", ""), (9, 9, "En forma", ""), (10, 10, "Discapacidad visible", "")]},
]

RASGOS = []

REGLAS = [
    ("Aspectos de habilidad", AMP,
     "<p>Cada habilidad con al menos 1 punto puede llevar una frase que explique de dónde viene («Trabajé para el narco del barrio» en Ratero). Si encaja, +1 a la tirada; o ventaja, bloqueando el aspecto hasta el final de la sesión. "
     "El DJ puede usarlo en tu contra (−1) aunque esté bloqueado. Se desbloquea antes si lo usas para crearte una desventaja con sentido.</p>"),
    ("Vínculos", CYP,
     "<p>Anota modificadores de −3 a +3 con personas, alianzas o esencias; se suman a toda tirada dirigida a ellas. Al crear el personaje, un vínculo +1 y otro −1 (y siempre uno compensado por cada extra). Tu esencia suele empezar en +1. "
     "+3 confianza plena; +1 trato de igual a igual; 0 neutralidad interesada; −1 desconfianza y precios altos; −2 no negocian y te traicionarán si pueden; −3 hostilidad abierta.</p>"),
    ("Persecuciones", CYP,
     "<p>Distancias: impacto, corta, media y fuera de alcance (fin). Cada asalto, conducción (Ciudadano + Maniobrabilidad contra la dificultad del tráfico; fallo pierde la velocidad, pifia te estrellas) y velocidad enfrentada (Ciudadano + Velocidad: el ganador acerca o aleja una distancia). "
     "A distancia de impacto, embestir es una tirada enfrentada que saca de la carretera al perdedor. <strong>A fondo</strong>: +2 Velocidad sin Maniobrabilidad; <strong>pisando huevos</strong>: lo contrario.</p>"),
    ("Tiroteos rápidos", CYP,
     "<p>Con ambos bandos a cubierto: iniciativa enfrentada; el ganador tira disparo (1d20 + ATQ dis. + DES) y luego daño en las tablas de tiroteo. Cada bando usa a su mejor tirador; el más numeroso suma +1 al disparo, y contra varios enemigos se aplica el daño restando 1 por cada uno tras el primero. "
     "Maniobras: fuego de cobertura (pierdes el turno, +1/+2/+3 luego), a ciegas (−2 tú y −2 al daño rival), disparo preciso (+2 disparo, −4 iniciativa), rápido (+2 iniciativa, −4 disparo).</p>"),
    ("Dado de munición y enemigos rápidos", CYP,
     "<p>Dado de munición: con 1-2 baja un escalón (d12→d10→…→d4→vacío); en ráfaga tira dos veces y quédate el peor; en automático baja directamente.</p>"
     "<p>Enemigos: nivel 1-10; ATQ e INS = nivel; DEF 10 + nivel; PV 6 + 2 por nivel; los sobrenaturales tienen tanto POD como su nivel y de uno a tres poderes por cada 4 niveles.</p>"),
]
