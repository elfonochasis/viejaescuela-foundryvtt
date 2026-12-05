"""¡Arrr! · contenido expandido."""
NAV = "Navíos de alta mar (orthanc)"
T = {"P": "Pequeño", "M": "Mediano", "G": "Grande"}

def _n(nombre, t, vel, man, agu, efi, dano, mastiles, notas):
    return dict(nombre=nombre, tamano=T[t], velocidad=vel, maniobrabilidad=man, aguante=agu, tripulacion=efi, potencia=dano, fuente=NAV,
                notas=f"<p>{notas}</p><p>Mástiles: {mastiles}.</p>")

VEHICULOS = [
    _n("Pinaza", "P", -3, 3, 7, 2, "1d4", "2 o 3", "Pequeña y versátil: carga, pesca, piratería o apoyo de barcos mayores."),
    _n("Balandro ligero", "P", -2, 2, 8, 3, "1d4+1", "1", "Poco calado y muy ágil; fondea en cualquier costa."),
    _n("Bergantín de guerra", "M", 1, 1, 9, 3, "1d4+2", "2", "Equilibrio entre velocidad y potencia de fuego; favorito de los piratas."),
    _n("Bricbarca", "M", 2, 1, 10, 3, "1d4+1", "3", "Barco comercial de aguas tranquilas."),
    _n("Carabela", "M", 1, 0, 13, 5, "1d6", "3", "Casco frágil, buena maniobra y bodegas amplias."),
    _n("Carraca", "M", 2, 0, 15, 6, "1d6+2", "4", "Resistente y maniobrable a pesar de su porte."),
    _n("Corbeta", "G", 4, 0, 12, 6, "1d8", "3", "Buque de guerra rápido, para escoltas y vigilancia de costas."),
    _n("Fragata", "G", 3, -1, 13, 6, "1d8+1", "3", "Como la corbeta, pero mejor armada y con más autonomía."),
    _n("Filibote", "M", -1, -2, 16, 6, "1d4", "3", "Carguero holandés que rara vez lleva artillería."),
    _n("Galeón de la Flota", "G", 1, -2, 18, 8, "2d8", "3", "Pensado para las grandes rutas oceánicas; potencia de fuego temible."),
    _n("Navío de línea", "G", 1, -2, 21, 9, "3d8", "3", "Fortaleza flotante de 60 a 100 cañones."),
    _n("El Temido", "M", 3, 2, 14, 6, "1d8+1", "3", "Corbeta de León Escobar, azote de mercantes junto a Martinica; bandera mitad blanca y mitad negra con tres flechas rojas. Tripulación +5; lleva palanquetas y metralla."),
]

TABLAS = [
    {"nombre": "Generador de navíos: tipo", "formula": "1d10", "fuente": NAV, "resultados": [
        (1, 1, "Pinaza", ""), (2, 2, "Balandro", ""), (3, 3, "Bergantín", ""), (4, 4, "Bricbarca", ""), (5, 5, "Carabela", ""),
        (6, 6, "Carraca", ""), (7, 7, "Corbeta o fragata", ""), (8, 8, "Filibote", ""), (9, 9, "Galeón", ""), (10, 10, "Navío de línea", "")]},
    {"nombre": "Generador de navíos: estado", "formula": "1d10", "fuente": NAV, "resultados": [
        (1, 6, "Intacto.", ""), (7, 7, "Averiado: −1 Maniobrabilidad.", ""), (8, 8, "Ajado: −2 Aguante.", ""),
        (9, 9, "Dañado: −2 Aguante, Velocidad y Maniobrabilidad.", ""), (10, 10, "A la deriva: −4 a todo y no puede navegar.", "")]},
    {"nombre": "Generador de navíos: tripulación", "formula": "1d10", "fuente": NAV, "resultados": [
        (1, 2, "Tripulación −1.", ""), (3, 4, "Tripulación +0.", ""), (5, 6, "Tripulación +2.", ""), (7, 8, "Tripulación +3.", ""), (9, 9, "Tripulación +4.", ""), (10, 10, "Tripulación +5.", "")]},
    {"nombre": "Generador de navíos: munición", "formula": "1d10", "fuente": NAV, "resultados": [
        (1, 6, "Solo balas de cañón.", ""), (7, 8, "Cañones y metralla.", ""), (9, 10, "Cañones, palanquetas y metralla.", "")]},
    {"nombre": "Sucesos en alta mar", "formula": "1d20", "fuente": NAV, "resultados": [
        (1, 1, "Racha de viento: Manipulación 11 o −1 Velocidad; con pifia se quiebra un mástil.", ""),
        (2, 2, "Fauna marina junto al casco: tiburones, mantas, ballenas o delfines.", ""),
        (3, 3, "Asoman los tentáculos de un monstruo marino.", ""),
        (4, 4, "¡Pirata a la vista! Usa el generador de navíos.", ""),
        (5, 5, "Un convoy mercante de 2d8 barcos.", ""),
        (6, 6, "La Flota del Tesoro española: seis galeones.", ""),
        (7, 7, "Un barco fantasma cruza por la popa y se esfuma.", ""),
        (8, 8, "Niebla espesa: Alerta con desventaja.", ""),
        (9, 9, "Tormenta eléctrica terrible.", ""),
        (10, 10, "Tormenta moderada.", ""),
        (11, 11, "Arrecifes y escollos.", ""),
        (12, 12, "Atolón pelado donde descansar.", ""),
        (13, 13, "Un náufrago hace señas desde un bote.", ""),
        (14, 14, "Islote frondoso que no figura en ningún mapa.", ""),
        (15, 15, "¡Motín contra el capitán!", ""),
        (16, 16, "¡Hombre al agua! ¿Accidente o empujón?", ""),
        (17, 17, "Restos de un naufragio a estribor.", ""),
        (18, 18, "Pelea entre dos tripulantes.", ""),
        (19, 19, "Una bandada de aves se posa en las vergas.", ""),
        (20, 20, "¡Revienta un barril de pólvora! −1d6+1 Aguante y fuego a bordo.", ""),
    ]},
]

REGLAS = [
    ("Palanquetas y metralla", NAV,
     "<p>Al disparar los cañones (Alerta + Maniobrabilidad), el atacante puede elegir otra munición si la lleva; con éxito no tira daño de casco, sino:</p>"
     "<p><strong>Palanquetas</strong>: el blanco pierde 1 Velocidad y 2 Maniobrabilidad (como mucho tantas veces como mástiles tenga) y quien esté en las velas supera Instintos + Alerta o cae (1d4; con pifia, al agua).</p>"
     "<p><strong>Metralla</strong> (solo a rango de impacto): el blanco pierde 1 de Eficiencia, hasta que la tenga a la mitad, y la gente expuesta en velas, cubierta, cañones o timón supera Instintos + Alerta o recibe 1d8.</p>"),
]
CLASES, TALENTOS, PODERES, EQUIPO, BESTIARIO, RASGOS = [], [], [], [], [], []
