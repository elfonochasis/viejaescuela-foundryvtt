"""Vieja Estrella · contenido expandido."""
from ..common import tal, V

DIP = "Diplomacia e influencia (nuktum)"
CLASES, PODERES, EQUIPO, BESTIARIO, RASGOS = [], [], [], [], []

TALENTOS = [
    tal("Contactos influyentes", "Un contacto tuyo dentro de un grupo de influencia te da +1 a las pruebas de influencia o diplomacia dirigidas a ese grupo, siempre que puedas hablar con él.", [V("prueba:*", "+1", "con apoyo de un contacto")], fuente=DIP),
]

TABLAS = [
    {"nombre": "Actitud diplomática", "formula": "1d5", "fuente": DIP, "resultados": [
        (1, 1, "Enemigo: sabotea al personaje y a su facción, incluso por las armas. Modificador −2; subir de nivel de actitud exige 20.", ""),
        (2, 2, "No amistoso: usará sus recursos políticos, económicos y sociales en contra. −1; dificultad 17.", ""),
        (3, 3, "Neutral: solo ayuda si gana el doble de lo que cuesta. 0; dificultad 14.", ""),
        (4, 4, "Amigable: apoyo económico y político, nunca militar. +1; dificultad 11.", ""),
        (5, 5, "Aliado: cualquier apoyo, también militar. +2.", ""),
    ]},
]

REGLAS = [
    ("Diplomacia", DIP,
     "<p>La diplomacia usa Erudición: 1d20 + mod. CAR + Erudición + modificadores. La actitud de un PNJ (enemigo −2, no amistoso −1, neutral 0, amigable +1, aliado +2) modifica la tirada. "
     "Mejorar un grado pide superar varias tiradas (lo normal, tres por semana, mes o año según la escala); ayudar a su facción sin que lo pida resta 1 a la dificultad, y desatender sus peticiones puede volverlo hostil.</p>"),
    ("Influencia", DIP,
     "<p>Los puntos de influencia se asignan a <strong>grupos</strong> (local, político, criminal, comunicaciones, económico, religioso, militar, científico…) concretados por especie o lugar: «Criminal (Estación 5)». "
     "Al crear el personaje: Mediador 1d8 en política de su cultura (+2 por nivel); Técnico 1d4 en su campo (+1); Soldado 1d4 militar (+1); Místico 1d6 en cualquiera (+2 en otras dos). Además, en cada nivel se puede subir +1 otra influencia. "
     "El DJ concede 1 a 3 puntos por favores hechos a un grupo.</p>"
     "<p><strong>Chequeo</strong>: 1d20 + CAR contra la dificultad: rumores (sin tirada), ayuda menor 11, información interna o ayuda importante 14, intervenir en otros grupos 17, grandes recursos o gobiernos extranjeros 20. "
     "Zona de actividad rara −2, ajena −4, contraria −6; −1 por cada uso repetido en poco tiempo; gobiernos amigos −2 a la dificultad, neutrales +1, enemigos +2.</p>"
     "<p><strong>Quemar influencia</strong>: tras fallar, puedes perder puntos para forzar el éxito, o quemar el doble del bono que quieras sumar. "
     "<strong>Intimidar</strong> con tus patrocinadores da +la mitad de los puntos quemados, pero crea resentimiento. Las presiones solo se ejercen entre grupos del mismo tipo.</p>"),
]
