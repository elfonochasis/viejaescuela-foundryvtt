from .common import *

AMB = {
    "id": "mascara", "nombre": "Vieja Máscara", "corto": "Vieja Máscara", "genero": "Superhéroes", "tema": "mascara",
    "licencia": "OGL 1.0a",
    "terminos": {"dj": "Dibujante", "djLargo": "Dibujante", "pj": "Héroe", "pjs": "Héroes", "grupo": "Supergrupo", "moneda": "$",
                 "asalto": "viñeta", "asaltos": "viñetas", "turno": "página"},
    "atributos": {"metodo": "3d6x7", "tabla": MOD_MASCARA},
    "habilidades": {"lista": [
        H("ciudadano", "Ciudadano", "Orientarse y seguir rastros en la ciudad"), H("detective", "Detective", "Atención, buscar pistas, detalles ocultos"),
        H("profesor", "Profesor", "Cultura general, idiomas, historia, ciencia"), H("ingeniero", "Ingeniero", "Superordenadores, máquinas y programas"),
        H("idolo", "Ídolo", "Fama, motivar, comprender, engañar"), H("sombra", "Sombra", "Ocultarse, aparecer de la nada, moverse sin ser detectado")],
        "puntos": "6", "maxCreacion": 4, "max": 10, "porNivel": 2, "porNivelNota": "+1 a dos habilidades"},
    "dificultad": {"base": 11, "escala": [["Desafiante o que requiera ritmo", 11], ["Difícil o angustiosa", 14], ["Muy difícil o bajo mucho estrés", 17],
                                          ["Al límite de lo humano", 20], ["Sobrehumana", 23], ["Difícil hasta para un héroe", 26]]},
    "ejes": [{"key": "clase", "label": "Clase", "principal": True}],
    "progresion": {"campos": [{"key": "atq", "label": "Ataque", "abbr": "ATQ"}, {"key": "ene", "label": "Energía", "abbr": "ENE"},
                              {"key": "ins", "label": "Instintos", "abbr": "INS"}]},
    "reglas": {"pvInicial": "dgMax+con", "pvSubida": "dg", "defensa": {"modo": "mod", "base": 10}, "objetivoAtaque": "def",
               "atq": True, "ins": True, "mov": 10, "px": "10", "iniciativa": "des", "critico": 20, "nivelMax": 10,
               "descansoPV": "1d3+@nivel", "curacionProfesor": "1d3", "muerteAsaltos": 0, "muerteNota": "A 0 PV caes inconsciente; una página entera así y quedas fuera de juego.",
               "danoDesarmado": "1d3", "danoArma": "1d6", "efectosCriticoPifia": True,
               "notaNiveles": "Nuevo poder a niveles 3, 6 y 9 (puede ser de otra clase: escala como nivel 1)."},
    "recursos": [{"key": "ene", "label": "Energía", "abbr": "ENE", "max": "@prog.ene + 2", "reinicio": "descanso", "uso": "gasto", "barra": True,
                  "nota": "Cada poder activo cuesta 1 de Energía."}],
    "cordura": {"modo": "ninguno"},
    "estados": ["inconsciente", "guardia-abierta", "aturdido", "debilitado", "poder-anulado", "volando", "controlado-mental", "derribado"],
    "subsistemas": {"trasfondosNombrados": ["Origen", "Sin la máscara", "Relaciones", "Lema"], "poderesEscalan": True, "villanos": True},
    "dinero": {"modo": "ninguno"},
    "pnj": {"generador": {"atq": "@n", "ins": "@n", "pv": "@nd8", "def": "10+@n"}, "rangos": ["Secuaz", "Villano", "Archienemigo"]},
}

def P(*f): return prog_tabla(["atq", "ene", "ins"], f, {3: "poder", 6: "poder", 9: "poder"})
def C(n, dg, desc, prog, especial=""): return dict(nombre=n, eje="clase", dg=dg, eleccion=2, desc=desc, prog=prog, especial=especial, poderesEleccion=2)
CLASES = [
    C("Dinámico", "d6", "Control del terreno, velocidad y esquiva.", P((0,1,1),(1,1,2),(1,2,3),(2,3,4),(2,3,5),(3,4,6),(3,4,7),(4,5,8),(4,6,9),(5,6,10))),
    C("Elemental", "d6", "Poderes de un elemento (electricidad, fuego, hielo…): grandes estragos, pero agotan la energía.", P((0,2,1),(1,3,1),(2,3,2),(3,4,2),(3,4,3),(4,5,3),(4,5,4),(5,6,4),(5,6,5),(6,7,5)), "Elige tu elemento."),
    C("Materia", "d6", "Mutar, controlar y transformar el cuerpo en una sustancia (arena, metal, piedra…).", P((0,2,1),(0,2,1),(1,3,2),(2,4,2),(2,5,3),(3,6,3),(3,7,4),(4,8,4),(4,9,5),(5,10,5)), "Elige tu materia."),
    C("Parásito", "d6", "Copiar, mermar o absorber las capacidades de otros.", P((1,0,0),(1,1,1),(2,2,1),(2,3,2),(3,4,3),(3,4,4),(4,5,4),(4,5,5),(5,6,5),(5,7,6))),
    C("Psíquico", "d4", "Control, ataque y manipulación de la mente.", P((0,2,1),(0,3,2),(0,4,2),(1,5,3),(1,6,3),(2,7,4),(2,9,4),(2,10,5),(3,11,5),(3,13,6))),
    C("Titán", "d8", "Especialistas en combate: infligir y resistir daño.", P((1,0,1),(2,1,1),(3,2,2),(4,2,2),(5,3,3),(6,3,3),(7,3,4),(8,4,4),(9,4,5),(10,5,5))),
]

def pw(n, clase, activo, desc, **k): return dict(nombre=n, tipo="poder", clase=clase, activo=activo, coste=1 if activo else 0, recurso="ene", escala="nivel", desc=desc, **k)
PODERES = [
    pw("Reflejos", "Dinámico", False, "Velocidad de reacción imposible: suma tu nivel a DES, a Instintos de DES y a tu Defensa.", efectosNivel=[["system.bonos.def", 1]]),
    pw("Velocidad", "Dinámico", True, "Durante una página tienes la mayor Iniciativa y +1 MOV por nivel; por cada nivel par, una acción extra por página."),
    pw("Vuelo", "Dinámico", True, "Vuelas a MOV + 1 por nivel durante una página."),
    pw("Teletransporte", "Dinámico", True, "Te teletransportas a un punto visible a MOV + 1 por nivel."),
    pw("Trepamuros", "Dinámico", False, "Trepas cualquier superficie a MOV + 1 por nivel."),
    pw("Escudo elemental", "Elemental", True, "Durante una página, quien te toque sufre 1 de daño elemental por nivel.", dano="@nivel"),
    pw("Explosión", "Elemental", True, "Onda de energía a 3 m alrededor: 1d3 + 1 por nivel de daño.", dano="1d3+@nivel"),
    pw("Golpe elemental", "Elemental", True, "Durante una página tus golpes hacen +1 de daño elemental por nivel.", dano="@nivel"),
    pw("Inmunidad", "Elemental", False, "Inmune al daño de tu elemento; recuperas 1 Energía por cada nivel par al tocarlo."),
    pw("Rayo de energía", "Elemental", True, "Disparas energía pura: ataque a distancia de 1d6 más tu nivel.", dano="1d6+@nivel", ataque="dis"),
    pw("Absorber materia", "Materia", False, "Usando tu materia afín recuperas 1d4 Ene + 1 por nivel par."),
    pw("Cambiaformas", "Materia", True, "Durante una página, +1 por nivel a un atributo, habilidad, Atq, Def, Mov, daño o resistencia."),
    pw("Controlar", "Materia", True, "Mueves (mod. CON + nivel) × 20 kg de tu materia hasta tu MOV."),
    pw("Crear", "Materia", True, "Haces aparecer (mod. SAB + nivel) × 20 kg de materia en tu campo de visión."),
    pw("Transformar", "Materia", True, "Transformas (mod. SAB + nivel) × 10 kg de materia en tu materia afín por viñeta. No en seres vivos."),
    pw("Anular poder", "Parásito", True, "Tocando al objetivo anulas uno de sus poderes conocidos durante tantas viñetas como tu nivel."),
    pw("Cambio de aspecto", "Parásito", False, "Modificas tu aspecto; quien conozca al copiado hace Ins (SAB) contra 11 + tu nivel."),
    pw("Copiar poder", "Parásito", False, "A distancia ≤ MOV copias un poder conocido de otro (los activos cuestan Energía)."),
    pw("Debilitamiento", "Parásito", True, "Un héroe visible sufre −1 a todas sus tiradas y a la Defensa durante tantas viñetas como tu nivel."),
    pw("Intercambio", "Parásito", False, "Con un toque das o robas PV o Energía: el doble de tu nivel."),
    pw("Ataque mental", "Psíquico", True, "1d20 + Atq + INT contra 10 + SAB del objetivo: 1d6 de daño que no se puede reducir.", dano="1d6", ataque="mental"),
    pw("Genio", "Psíquico", False, "Mente prodigiosa: suma tu nivel a INT, a Instintos de INT y a Profesor."),
    pw("Orden", "Psíquico", True, "Orden mental de una viñeta; se evita con Ins (INT) contra 11 + tu nivel + tu CAR."),
    pw("Telepatía", "Psíquico", False, "Comunicación mental en MOV + 1 por nivel metros, con tantas personas como tu nivel."),
    pw("Telequinesis", "Psíquico", True, "Mueves objetos de hasta (mod. SAB + nivel) × 20 kg a tu MOV."),
    pw("Armadura", "Titán", False, "Reduces el daño físico recibido en tantos puntos como tu nivel (no elemental ni mental).", reduccionDano="@nivel"),
    pw("Arma", "Titán", False, "Tienes un arma insignia: con ella sumas tu nivel al ataque."),
    pw("Fortaleza", "Titán", False, "Ganas PV adicionales igual a tu nivel."),
    pw("Potencia", "Titán", False, "Fuerza sobrehumana: suma tu nivel a pruebas de FUE, a Instintos de FUE y al daño.", efectosNivel=[["system.bonos.danoCac", 1]]),
    pw("Regeneración", "Titán", True, "Sanas 1d4 PV + 1 por nivel.", dano="1d4+@nivel", curacion=True),
]
TALENTOS = []

EQUIPO = [arma("Puños o arma rudimentaria", "1d3"), arma("Arma adecuada", "1d6"), arma("Arma de fuego", "1d6", "dis", alcance=30),
          equipo("Traje"), equipo("Máscara"), equipo("Comunicador"), equipo("Kit médico", cura="1d3")]

BESTIARIO = [
    pnj("Secuaz", 1, 6, 1, 11, [A("Puños o porra", "1d3"), A("Pistola", "1d6")], "Rango: Secuaz."),
    pnj("Matón superpoderoso", 3, 18, 3, 13, [A("Golpe potenciado", "1d6+3")], "Rango: Villano. Potencia nivel 3."),
    pnj("Villano psíquico", 5, 25, 2, 14, [A("Ataque mental", "1d6")], "Rango: Villano. Orden, Telepatía."),
    pnj("Archienemigo elemental", 8, 45, 6, 16, [A("Rayo de energía", "1d6+8"), A("Explosión", "1d3+8")], "Rango: Archienemigo. Inmunidad."),
]
