#!/usr/bin/env python3
"""Genera ambientaciones (JSON + módulo JS), fuentes de compendios y los iconos temáticos."""
import json, os, re, sys, shutil, importlib
sys.path.insert(0, os.path.dirname(__file__))
from content.common import slug, fid

SYS = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
GI = os.environ.get("GAME_ICONS", os.path.join(os.path.dirname(__file__), "game-icons"))  # clon de github.com/game-icons/icons
ORDER = ["revisada", "japon", "pulp", "oeste", "zombies", "ciudad", "peplum", "verano", "cyber", "arrr", "cosmo", "mascara", "estrella", "mitos"]

# Paleta de iconos por tema: (fondo, glifo)
ICON_THEME = {
    "revisada": ("#1d1a16", "#efe6d2"), "japon": ("#b7282e", "#f6f0e4"), "pulp": ("#c8102e", "#f8e9b8"), "oeste": ("#5a2a12", "#efdcb6"),
    "zombies": ("#3b4220", "#f2c200"), "ciudad": ("#15161c", "#e0a339"), "peplum": ("#a4492f", "#f4efe4"), "verano": ("#1f3a93", "#fffdf2"),
    "cyber": ("#0b0d10", "#19f0ff"), "arrr": ("#1c2a44", "#e8dcc0"), "cosmo": ("#0d0b07", "#ffb000"), "mascara": ("#e4007c", "#fffdf5"),
    "estrella": ("#10142e", "#f6c445"), "mitos": ("#2d3a2b", "#e6dfcf"),
}

# Palabra clave -> icono de game-icons.net (autor/nombre)
KW = [
    ("katana|nodachi|wakizashi|ninjat", "delapouite/katana"), ("espada fot", "lorc/plasma-bolt"), ("gladio", "skoll/gladius"),
    ("espada|sable|chafarote|ropera|estoque", "lorc/broadsword"), ("tantō|tanto|daga|puñal|pugio|cuchillo|navaja|kunai|bladetech|hoja", "lorc/broad-dagger"),
    ("shuriken", "darkzaitzev/shuriken"), ("tessen|gunbai|abanico", "delapouite/handheld-fan"), ("yumi|arco", "delapouite/bow-arrow"),
    ("ballesta", "carl-olsen/crossbow"), ("honda|tirachinas|piedra", "lorc/stone-block"), ("lanza|yari|naginata|pica|jabalina", "lorc/spear-hook"),
    ("tridente", "lorc/trident"), ("hacha|tomahawk", "lorc/battle-axe"), ("martillo|herramienta pesada|llave inglesa", "lorc/flat-hammer"),
    ("maza|kanab|porra|bate|garrote|palo|boken|bastón", "delapouite/wood-club"), ("kama|hoz|machete", "lorc/dripping-knife"),
    ("revólver|revolver|peacemaker|schofield|dragoon|remington|derringer", "delapouite/revolver"),
    ("pistola|mosquete|tanegashima", "john-colburn/pistol-gun"), ("winchester|henry|rifle|fusil|carabina", "skoll/winchester-rifle"),
    ("escopeta|trabuco", "sbed/shotgun"), ("subfusil|thompson|ametralladora|asalto", "skoll/machine-gun"), ("láser|laser|plasma", "lorc/ray-gun"),
    ("dinamita", "delapouite/dynamite"), ("granada", "lorc/grenade"), ("lanzallamas", "delapouite/flamethrower"), ("red$", "delapouite/bug-net"),
    ("puños|desarmado|manos desnudas|improvisada|golpe", "lorc/fist"),
    ("escudo", "willdabeast/round-shield"), ("casco", "delapouite/samurai-helmet"), ("placas|lorica|peto|armadura de combate|esqueleto sintético externo", "lorc/breastplate"),
    ("mallas|anillos|hamata", "willdabeast/chain-mail"), ("chaleco|blindad|polímero|táctica|guardapolvo", "lorc/armor-vest"),
    ("cuero|coleto|chupa|abrigo|acolchada|ropa gruesa|traje", "delapouite/leather-armor"), ("armadura", "lorc/lamellar"),
    ("antorcha", "delapouite/torch"), ("farol|lámpara|linterna|bengala", "lorc/lantern-flame"), ("cuerda|garfio", "delapouite/rope-coil"),
    ("mochila|saco|alforjas|petate", "delapouite/backpack"), ("ganzúa|herramientas de ladrón|llave electr", "delapouite/lockpicks"), ("palanca", "delapouite/crowbar"),
    ("venda|botiqu|medpack|primeros auxilios|kit médico", "delapouite/first-aid-kit"), ("agua|cantimplora", "lorc/bottle-vapors"), ("sake|ron|whisky|vino", "seregacthtuf/sake-bottle"),
    ("raci|cecina|comida|arroz|mijo|bocata|latas", "lorc/triple-corn"), ("libro|grimorio|necronom|biblia|diario", "delapouite/spell-book"),
    ("pergamino|papel|mapa|carta náutica", "lorc/scroll-unfurled"), ("brújula", "lorc/compass"), ("catalejo|prismáticos|lupa|anteojos", "delapouite/eye-target"),
    ("munici|balas|carcaj|pólvora|cargador", "sbed/ammo-box"), ("oxígeno", "lorc/gas-mask"), ("máscara de gas|filtros", "lorc/gas-mask"),
    ("walkie|radio|comunicador", "delapouite/walkie-talkie"), ("caballo|jamelgo|potro|burro|mulo", "delapouite/horse-head"),
    ("bici|mobylette|monopatín", "delapouite/skateboard"), ("cámara", "delapouite/eye-target"), ("dinero|herencia|recursos", "delapouite/two-coins"),
    ("balandro|bergantín|galeón|barco", "delapouite/sailboat"), ("caza|carguero|crucero|nave", "delapouite/spaceship"),
]
TALENT_KW = [
    ("lucha|diestro|entrenado|pelea|matador|especialista en arma|arma integrada|arma tribal|maestro de", "lorc/crossed-swords"),
    ("ataques? múltipl|encadenado|ataque certero|veterano|letal|nitō", "lorc/sword-clash"), ("emboscar|shinobi|cazador nocturno|escurrid|subterfugio|bomba de humo|mimetismo|criminal", "lorc/ninja-mask"),
    ("vista|ojo|observador|sentid|perceptivo|soy todo oídos|sensores|infravisión|fisgón", "delapouite/eye-target"), ("mágic|magia|místic|poder|esencia|consonancia|arcano|trucos y milagros", "lorc/magic-swirl"),
    ("suerte|afortunado|mano del muerto|as bajo", "delapouite/dice-twenty-faces-twenty"), ("contacto|red de|confidentes|conexiones|bajos fondos|partidarios", "lorc/cultist"),
    ("palabra|labia|pico de oro|bueno con|orador|ligero de cascos|majo|chiste|lengua|elegante|presencia|don de gentes|empático", "skoll/talk"),
    ("resist|duro|firm|tipo duro|invulnerable|indómito|michelines|salud de hierro|tenaz|vigor|chasis", "badges/shield"),
    ("coraje|entereza|valiente|clarividencia|autocontrol|fe$|racional|personalidad fuerte|mente férrea|relájate", "lorc/brain"),
    ("erudi|libro|académico|científic|cultura|biblioteconom|idiomas|instruido|lo leí|empollón|petete", "lorc/open-book"),
    ("animal|compañero|mascota|caballo|amigo félix|sirviente|conexión", "lorc/parrot-head"), ("medic|cirujano|sanador|primeros auxilios|nano", "zeromancer/heart-plus"),
    ("manitas|mecánic|ideas frescas|chispas|macgyver|cachivache|biomecánica|resolutivo|piloto|artillero|as del", "lorc/cog"),
    ("guerra|estratega|atacante|defensor|táctic|autoridad|capitán|inspiración", "lorc/flying-flag"), ("honor|rōnin|ronin|reputación", "delapouite/samurai-helmet"),
    ("fervor|tumba|volver de entre|alineación|ángel", "lorc/split-cross"), ("rápido|reflejos|espabilado|ágil|velocidad", "lorc/run"),
    ("tamaño|cachas|forzudo|brazo poderoso|físico|ares|hercúleo|músculos", "lorc/muscle-up"), ("sobreviv|salvaje|explorador|rambo|nacido|rata", "lorc/compass"),
]
POWER_KW = [("fuego|piro|explos|rayo|elemental", "lorc/fireball"), ("hielo|hidro", "lorc/ice-bolt"), ("mente|psico|telepat|orden|mental|dominar|sugest", "lorc/brainstorm"),
            ("cura|sana|bio|regener", "zeromancer/heart-plus"), ("vuelo|aero|tele", "lorc/lightning-helix"), ("invoc|necro|ecto|primigenio|sabueso", "lorc/tentacle-strike"),
            ("escudo|armadura|protecc|signo", "lorc/fire-shield"), ("objeto|talismán|espada|botas|capa|guantes", "lorc/potion-ball")]

USED_ICONS = {}

# los bestiarios son del director: los jugadores no los ven en la barra de compendios
PROPIEDAD_JUGADOR = {"PLAYER": "OBSERVER", "ASSISTANT": "OWNER"}
PROPIEDAD = {"Actor": {"PLAYER": "NONE", "ASSISTANT": "OWNER"}}

def find_icon(name, table, default):
    n = name.lower()
    for pat, ic in table:
        if re.search(pat, n):
            return ic
    return default

def icon_path(tema, gi_name):
    """Registra el icono a generar y devuelve su ruta dentro del sistema."""
    if not os.path.exists(f"{GI}/{gi_name}.svg"):
        gi_name = "lorc/perspective-dice-six-faces-random" if os.path.exists(f"{GI}/lorc/perspective-dice-six-faces-random.svg") else "delapouite/perspective-dice-six-faces-random"
    base = gi_name.split("/")[1]
    USED_ICONS.setdefault(tema, set()).add(gi_name)
    return f"systems/vieja-escuela-ve/icons/{tema}/{base}.svg"

def _vb(svg):
    """Lado del viewBox del SVG de origen (algunos autores, como «badges», dibujan en 256)."""
    m = re.search(r'viewBox="0 0 ([\d.]+) [\d.]+"', svg)
    return float(m.group(1)) if m else 512.0

def render_icons():
    for tema, names in USED_ICONS.items():
        bg, fg = ICON_THEME[tema]
        os.makedirs(f"{SYS}/icons/{tema}", exist_ok=True)
        for gi_name in names:
            svg = open(f"{GI}/{gi_name}.svg", encoding="utf-8").read()
            paths = re.findall(r'<path[^>]*?d="([^"]+)"', svg)
            # El primer path es el cuadrado de fondo negro de game-icons
            glyph = [p for p in paths if p.strip() not in ("M0 0h512v512H0z",)]
            body = "".join(f'<path fill="{fg}" d="{d}"/>' for d in glyph)
            out = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="44" fill="{bg}"/>'
                   f'<g transform="translate(56 56) scale({round(.78 * 512 / _vb(svg), 4)})">{body}</g></svg>')
            open(f"{SYS}/icons/{tema}/{gi_name.split('/')[1]}.svg", "w").write(out)

STATUS_ICONS = {
    "incapacitado": "sbed/death-skull", "inconsciente": "sbed/death-skull", "fuera-de-juego": "sbed/death-skull", "guardia-abierta": "lorc/split-cross",
    "sobrecargado": "lorc/knapsack", "envenenado": "sbed/poison", "paralizado": "lorc/stoned-skull", "aturdido": "lorc/brainstorm", "cegado": "badges/eye",
    "derribado": "lorc/run", "hechizado": "lorc/magic-swirl", "petrificado": "lorc/stoned-skull", "posicion-defensiva": "willdabeast/round-shield",
    "deshonrado": "delapouite/samurai-helmet", "arma-trabada": "delapouite/revolver", "apuntando": "sbed/targeted", "a-caballo": "delapouite/horse-head",
    "nerviosismo-ligero": "lorc/paranoia", "nerviosismo-fuerte": "lorc/despair", "panico": "lorc/screaming", "bloqueo": "lorc/stoned-skull",
    "shock": "delapouite/heart-beats", "infectado": "lorc/biohazard", "herida-letal": "lorc/dripping-knife", "encasquillado": "john-colburn/pistol-gun",
    "sangrando": "lorc/dripping-knife", "abstinencia": "lorc/despair", "transformado": "lorc/werewolf", "cobertura-parcial": "lorc/checked-shield",
    "miedo": "lorc/terror", "herido": "lorc/bandage-roll", "trabado": "lorc/sword-clash", "indefension-leve": "lorc/split-cross", "castigado": "lorc/despair",
    "colocado": "lorc/syringe", "hielo-negro": "lorc/circuitry", "implante-averiado": "delapouite/cyber-eye", "ebrio": "seregacthtuf/sake-bottle",
    "sorprendido": "lorc/terror", "adrenalina": "delapouite/heart-beats", "hiperventilando": "lorc/screaming", "paralizado-miedo": "lorc/terror",
    "huida": "lorc/run", "sin-oxigeno": "lorc/gas-mask", "radiacion": "lorc/hazard-sign", "ingravidez": "delapouite/astronaut-helmet",
    "debilitado": "lorc/despair", "poder-anulado": "lorc/magic-swirl", "volando": "delapouite/cape", "controlado-mental": "lorc/brainstorm",
    "estabilizado": "zeromancer/heart-plus", "furia-ciega": "lorc/fist", "colapso": "cathelineau/dread", "esquivando": "lorc/run", "apresado": "lorc/tentacle-strike",
}
STATUS_LABELS = {
    "incapacitado": "Incapacitado", "inconsciente": "Inconsciente", "fuera-de-juego": "Fuera de juego", "guardia-abierta": "Guardia abierta",
    "sobrecargado": "Sobrecargado", "envenenado": "Envenenado", "paralizado": "Paralizado", "aturdido": "Aturdido", "cegado": "Cegado", "derribado": "Derribado",
    "hechizado": "Hechizado", "petrificado": "Petrificado", "posicion-defensiva": "Posición defensiva", "deshonrado": "Deshonrado", "arma-trabada": "Arma trabada",
    "apuntando": "Apuntando", "a-caballo": "A caballo", "nerviosismo-ligero": "Ligero nerviosismo", "nerviosismo-fuerte": "Fuerte nerviosismo", "panico": "Pánico",
    "bloqueo": "Bloqueo", "shock": "Shock total", "infectado": "Infectado", "herida-letal": "Herida letal", "encasquillado": "Encasquillado", "sangrando": "Sangrando",
    "abstinencia": "Abstinencia", "transformado": "Transformado", "cobertura-parcial": "Cobertura parcial", "miedo": "Miedo", "herido": "Herido", "trabado": "Trabado en combate",
    "indefension-leve": "Indefensión leve", "castigado": "Castigado", "colocado": "Colocado", "hielo-negro": "Hielo negro", "implante-averiado": "Implante averiado",
    "ebrio": "Ebrio", "sorprendido": "Sorprendido", "adrenalina": "Adrenalina", "hiperventilando": "Hiperventilando", "paralizado-miedo": "Paralizado de miedo",
    "huida": "Huida despavorida", "sin-oxigeno": "Sin oxígeno", "radiacion": "Radiación", "ingravidez": "Ingravidez", "debilitado": "Debilitado",
    "poder-anulado": "Poder anulado", "volando": "Volando", "controlado-mental": "Controlado mentalmente", "estabilizado": "Estabilizado", "furia-ciega": "Furia ciega",
    "colapso": "Colapso mental", "esquivando": "Esquivando", "apresado": "Apresado",
}
# Mecánica asociada a cada estado (la usa el motor de tiradas)
STATUS_MECH = {
    "guardia-abierta": {"contra": "ventaja"}, "sobrecargado": {"ataque": "desventaja", "fisico": "desventaja"}, "nerviosismo-ligero": {"todo": -2},
    "nerviosismo-fuerte": {"todo": "desventaja"}, "panico": {"todo": "desventaja", "def": -3}, "bloqueo": {"def": -5, "todo": "desventaja"},
    "shock": {"def": -5, "todo": "desventaja"}, "miedo": {"todo": -2}, "hiperventilando": {"todo": "desventaja"}, "adrenalina": {"todo": "ventaja"},
    "cegado": {"ataque": "desventaja"}, "derribado": {"contraCac": "ventaja"}, "indefension-leve": {"def": -2}, "debilitado": {"todo": -1, "def": -1},
    "cobertura-parcial": {"def": 4}, "posicion-defensiva": {"defArma": True}, "ebrio": {"todo": -2}, "esquivando": {"contra": "desventaja"},
    "apuntando": {"ataque": "ventaja"}, "paralizado-miedo": {"contra": "ventaja"}, "aturdido": {"todo": -2},
}

def stamp():
    return {"coreVersion": "14.371", "systemId": "vieja-escuela-ve", "systemVersion": "1.0.0", "createdTime": 1764950400000, "modifiedTime": 1764950400000, "lastModifiedBy": "veBuilder000000"}

def item_doc(amb, pack, typ, name, system, img, effects=None, sort=0):
    _id = fid(amb, pack, typ, name)
    doc = {"_id": _id, "_key": f"!items!{_id}", "name": name, "type": typ, "img": img, "system": system, "effects": [], "folder": None,
           "sort": sort, "ownership": {"default": 0}, "flags": {"vieja-escuela-ve": {"ambientacion": amb}}, "_stats": stamp()}
    for i, (key, val) in enumerate(effects or []):
        eid = fid(_id, "ef", str(i))
        doc["effects"].append({"_id": eid, "_key": f"!items.effects!{_id}.{eid}", "name": name, "img": img, "transfer": True, "disabled": False,
                               "changes": [{"key": key, "mode": 2, "value": str(val), "priority": 20}], "duration": {}, "flags": {}, "statuses": [],
                               "description": "", "origin": None, "tint": "#ffffff", "type": "base", "system": {}, "_stats": stamp()})
    return doc

def html(desc):
    if desc.lstrip().startswith("<"):
        return desc
    return "".join(f"<p>{p}</p>" for p in desc.split("\n") if p.strip())

def build_setting(mod):
    A = mod.AMB
    amb = A["id"]; tema = A["tema"]
    packs = {}
    # ---------- Clases / ejes ----------
    docs = []
    clase_icons = {"clase": "lorc/crossed-swords", "raza": "lorc/hood", "esencia": "lorc/magic-swirl", "mascara": "lorc/domino-mask", "bioforma": "lorc/alien-skull"}
    special = {"Torre": "skoll/chess-rook", "Alfil": "skoll/chess-bishop", "Caballo": "skoll/chess-knight", "Vampiro": "delapouite/vampire-dracula",
               "Hombre lobo": "lorc/werewolf", "Mago": "lorc/wizard-staff", "Hada": "delapouite/fairy-wings", "Androide": "lorc/android-mask",
               "Humano/a": "lorc/hood", "Sintético": "lorc/robot-golem", "Marine": "lorc/armor-vest", "Pistolero": "delapouite/revolver",
               "Predicador": "lorc/prayer", "Tahúr": "aussiesim/card-ace-spades", "Explorador": "lorc/compass", "Brujo/a": "lorc/crystal-ball",
               "Samurái / Onna-bugeisha": "delapouite/samurai-helmet", "Monje / Monja": "delapouite/monk-face", "Cortesano": "delapouite/kimono",
               "Campesino / Campesina": "lorc/triple-corn", "Hechicero": "lorc/wizard-staff", "Bribón": "lorc/cloak-dagger", "Guerrero": "lorc/broadsword",
               "Data": "lorc/circuitry", "Microchip": "lorc/processor", "Backup": "skoll/machine-gun", "Link": "skoll/talk",
               "Gladiador": "skoll/gladius", "Amazona": "delapouite/bow-arrow", "Soldado": "delapouite/roman-shield", "Místico": "lorc/crystal-ball",
               "Aristócrata": "lorc/laurel-crown", "Héroe divino": "delapouite/hand-of-god", "Pícaro": "lorc/cloak-dagger", "Aventurero": "lorc/compass"}
    for i, c in enumerate(mod.CLASES):
        ic = icon_path(tema, special.get(c["nombre"], clase_icons.get(c.get("eje", "clase"), "lorc/crossed-swords")))
        system = {
            "eje": c.get("eje", "clase"), "dg": c.get("dg", ""), "pvBase": c.get("pvBase"), "pvNivel": c.get("pvNivel", 0), "mov": c.get("mov"),
            "rama": c.get("rama", ""), "armas": c.get("armas", ""), "dinero": c.get("dinero", ""), "honor": c.get("honor"),
            "talentosIniciales": c.get("talentosIniciales", []), "talentosLista": c.get("talentosLista", []), "eleccion": c.get("eleccion", 0),
            "equipoInicial": c.get("equipoInicial", ""), "debilidad": c.get("debilidad", ""), "especial": c.get("especial", ""),
            "simbolo": c.get("simbolo", ""), "pepPorNivel": c.get("pepPorNivel"), "sintetico": bool(c.get("sintetico")), "androide": bool(c.get("androide")),
            "armasFuego": c.get("armasFuego", ""), "progresion": c.get("prog", []), "descripcion": html(c.get("desc", "")),
        }
        docs.append(item_doc(amb, "clases", "clase", c["nombre"], system, ic, sort=i * 100))
    packs["clases"] = docs
    # ---------- Talentos ----------
    docs = []
    REPETIR = {"Suerte", "Voluntad de hierro", "La suerte le sonríe"}
    for i, t in enumerate(getattr(mod, "TALENTOS", [])):
        ic = icon_path(tema, find_icon(t["nombre"], TALENT_KW, "lorc/triple-corn" if amb == "verano" else "lorc/sparkles"))
        coste = t.get("coste") or {}
        usos = t.get("usos") or {}
        system = {
            "descripcion": html(t["desc"]), "restriccion": t.get("restriccion", t.get("origen", "")), "comun": bool(t.get("comun")),
            "ventajas": t.get("ventajas", []), "critico": t.get("critico"), "coste": {"recurso": coste.get("recurso", ""), "cantidad": coste.get("cantidad", 0)},
            "usos": {"valor": usos.get("max", 0), "max": usos.get("max", 0), "reinicio": usos.get("reinicio", "")},
            "dg": t.get("dg", ""), "salvavidas": bool(t.get("salvavidas")), "encadenar": bool(t.get("encadenar")), "repetir": t["nombre"] in REPETIR,
            "mitadDano": bool(t.get("mitadDano")), "reduccionDano": t.get("reduccionDano", ""), "defensaBase": t.get("defensaBase"), "mov": t.get("mov"),
            "carga": t.get("carga", ""), "poderPorNivel": t.get("poderPorNivel"), "pepExtra": t.get("pepExtra", 0), "pvExtraNivel": t.get("pvExtraNivel", 0),
            "pvExtraInicial": t.get("pvExtraInicial", ""), "anulaDosArmas": bool(t.get("anulaDosArmas")), "armasFuego": t.get("armasFuego", ""),
            "fuegoAutomatico": t.get("fuegoAutomatico"), "manoDelMuerto": bool(t.get("manoDelMuerto")), "iniciativaPrimero": bool(t.get("iniciativaPrimero")),
            "sutileza": bool(t.get("sutileza")), "accion": t.get("accion", ""), "implanteGratis": t.get("implanteGratis", 0), "descansoPV": t.get("descansoPV", ""),
            "exitoAuto": t.get("exitoAuto", ""),
        }
        docs.append(item_doc(amb, "talentos", "talento", t["nombre"], system, ic, t.get("efectos"), sort=i * 100))
    packs["talentos"] = docs
    # ---------- Poderes ----------
    docs = []
    for i, p in enumerate(getattr(mod, "PODERES", [])):
        ic = icon_path(tema, find_icon(p["nombre"], POWER_KW, "lorc/magic-swirl"))
        cord = p.get("cordura") or {}
        system = {"descripcion": html(p["desc"]), "tipo": p.get("tipo", "poder"), "activo": p.get("activo", True),
                  "coste": {"recurso": p.get("recurso", ""), "cantidad": p.get("coste", 0)}, "dano": p.get("dano", ""), "curacion": bool(p.get("curacion")),
                  "ataque": p.get("ataque", ""), "escala": p.get("escala", ""), "clase": p.get("clase", p.get("esencias", "")), "atributo": p.get("atributo", ""),
                  "sintonia": p.get("sintonia"), "cordura": {"dificultad": cord.get("dificultad"), "perdida": cord.get("perdida", "")},
                  "reduccionDano": p.get("reduccionDano", ""), "efectosNivel": p.get("efectosNivel", [])}
        docs.append(item_doc(amb, "poderes", "poder", p["nombre"], system, ic, sort=i * 100))
    if docs: packs["poderes"] = docs
    # ---------- Implantes ----------
    if hasattr(mod, "IMPLANTES"):
        docs = []
        for i, p in enumerate(mod.IMPLANTES):
            ic = icon_path(tema, "delapouite/cyber-eye" if "ojo" in p["nombre"].lower() or "visi" in p["nombre"].lower() else "lorc/processor")
            system = {"descripcion": html(p["desc"]), "alma": p.get("alma", 1), "precio": p.get("precio", ""), "tara": "", "averiado": False, "abandonware": False,
                      "dano": p.get("arma", "")}
            docs.append(item_doc(amb, "implantes", "implante", p["nombre"], system, ic, p.get("efectos"), sort=i * 100))
        packs["implantes"] = docs
    # ---------- Rasgos (secuelas, taras, heridas, marcas, debilidades) ----------
    if hasattr(mod, "RASGOS"):
        docs = []
        for i, r in enumerate(mod.RASGOS):
            ic = icon_path(tema, {"tara": "lorc/android-mask", "herida": "lorc/dripping-knife", "marca": "cathelineau/dread", "debilidad": "lorc/despair",
                                  "supersticion": "lorc/crystal-ball"}.get(r["tipo"], "lorc/despair"))
            docs.append(item_doc(amb, "rasgos", "rasgo", r["nombre"], {"tipo": r["tipo"], "descripcion": html(r["desc"]), "ventajas": []}, ic, sort=i * 100))
        packs["rasgos"] = docs
    # ---------- Equipo ----------
    docs = []
    for i, e in enumerate(getattr(mod, "EQUIPO", [])):
        n = e["nombre"]
        ic = icon_path(tema, find_icon(n, KW, "delapouite/swap-bag" if os.path.exists(f"{GI}/delapouite/swap-bag.svg") else "lorc/swap-bag"))
        if "dano" in e:
            modos = e.get("modos") or {}
            system = {"tipo": e.get("tipo", "cac"), "dano": e["dano"], "danoLejano": e.get("danoLejano", ""), "modos": modos, "alcance": e.get("alcance"),
                      "cadencia": e.get("cadencia", 1), "trabado": e.get("trabado", 0), "recarga": bool(e.get("recarga")), "arrojadiza": bool(e.get("arrojadiza")),
                      "manos": e.get("manos", 1), "categoria": e.get("categoria", ""), "defensaBono": e.get("defensaBono", 0), "fuego": e.get("fuego", ""),
                      "dificultadFija": e.get("dificultadFija"), "cargador": {"valor": e.get("cargador", 0), "max": e.get("cargador", 0)},
                      "dadoMunicion": e.get("dadoMunicion", ""), "rafaga": bool(e.get("rafaga")), "revolver": bool(e.get("revolver")), "rifle": bool(e.get("rifle")),
                      "precio": e.get("precio", ""), "bultos": e.get("bultos", 1), "equipada": True, "bonoAtq": e.get("bonoAtq", 0), "bonoDano": e.get("bonoDano", ""), "critico": e.get("critico"), "descripcion": html(e.get("notas", ""))}
            docs.append(item_doc(amb, "equipo", "arma", n, system, ic, sort=i * 100))
        elif "def" in e:
            system = {"def": e["def"], "tipo": e.get("tipo", "ligera"), "precio": e.get("precio", ""), "movMax": e.get("movMax"), "sobrecarga": bool(e.get("sobrecarga")),
                      "equipada": False, "bultos": 1, "descripcion": ""}
            docs.append(item_doc(amb, "equipo", "armadura", n, system, ic, sort=i * 100))
        else:
            system = {"cantidad": 1, "bultos": 1, "precio": e.get("precio", ""), "dadoUso": e.get("dadoUso", ""), "usos": {"valor": e.get("usos", 0), "max": e.get("usos", 0)},
                      "cura": e.get("cura", ""), "maniobrabilidad": e.get("maniobrabilidad"), "vehiculo": bool(e.get("vehiculo")), "descripcion": html(e.get("notas", ""))}
            docs.append(item_doc(amb, "equipo", "equipo", n, system, ic, sort=i * 100))
    packs["equipo"] = docs
    # ---------- Bestiario ----------
    docs = []
    for i, b in enumerate(getattr(mod, "BESTIARIO", [])):
        _id = fid(amb, "bestiario", b["nombre"])
        icn = icon_path(tema, find_icon(b["nombre"], [("zomb|cascar|muerto|esqueleto|vampir|necr|gul", "delapouite/shambling-zombie"), ("lobo|perro|coyote|sabueso|puma|jaguar|oso|cadejo", "lorc/werewolf"),
                                                      ("drag|kraken|pulpo|tentácul|shoggoth|engendro|cthulhu|retoño|aberr|goo", "lorc/tentacle-strike"), ("serp|cocodrilo|caimán|anguila", "lorc/octopus"),
                                                      ("robot|dron|sintét|ciborg|borg|androide|gladiador rob", "lorc/robot-golem"), ("alien|xeno|entomorfo|nimrod|mi-go|pseud|insecto|araña", "lorc/alien-skull"),
                                                      ("fantasma|espectro|eso ", "lorc/ghost"), ("hada|duende", "delapouite/fairy-wings"), ("mago|brujo|sectario|cultista|sacerdote|líder de la secta", "lorc/cultist"),
                                                      ("samur|rōnin|espadach|general|hatamoto|maestro", "delapouite/samurai-helmet"), ("ninja|shinobi|espía|asesino", "lorc/ninja-mask")],
                                             "lorc/hood"))
        ataques = [{"nombre": a["nombre"], "dano": a["dano"], "bono": a.get("bono"), "notas": a.get("notas", "")} for a in b["ataques"]]
        pv = b.get("pv")
        pvmax = pv if isinstance(pv, int) else 0
        if pv is None:
            # Sin PV en el texto: dados de golpe del generador de la ambientación según el nivel (media redondeada)
            gen_pv = ((getattr(mod, "AMB", {}) or {}).get("pnj") or {}).get("generador", {}).get("pv") or "@nd8"
            n = max(1, b.get("nivel") or 1)
            pv = re.sub(r"@n(?=d)", str(n), gen_pv).replace("@n", str(n)).replace("@nivel", str(n))
        if isinstance(pv, str) and not pvmax:
            m = re.fullmatch(r"(\d*)d(\d+)(?:([+-])(\d+))?", pv.replace(" ", ""))
            if m:
                pvmax = max(1, int(m.group(1) or 1) * (int(m.group(2)) + 1) // 2 + (int(m.group(4) or 0) * (-1 if m.group(3) == "-" else 1)))
            else:
                pvmax = 4 * max(1, b.get("nivel") or 1)
        system = {"nivel": b.get("nivel") if b.get("nivel") is not None else 0, "pv": {"valor": pvmax, "max": pvmax, "formula": pv if isinstance(pv, str) else ""},
                  "def": b.get("def") if b.get("def") is not None else 10, "atq": b.get("atq") if b.get("atq") is not None else 0, "ins": b.get("ins", b.get("nivel") or 0),
                  "des": b.get("des"), "mov": b.get("mov", 10), "iniciativa": b.get("iniciativa"), "ataques": ataques, "ambientacion": amb,
                  "cordura": b.get("cordura") or b.get("estres") or {"dificultad": None, "perdida": ""},
                  "atributos": b.get("atributos") or {}, "notas": html(b.get("notas", "")), "rango": "",
                  "resistente": bool(b.get("resistente")), "debilidad": b.get("debilidad", "")}
        if system["cordura"] is None:
            system["cordura"] = {"dificultad": None, "perdida": ""}
        docs.append({"_id": _id, "_key": f"!actors!{_id}", "name": b["nombre"], "type": "pnj", "img": icn, "system": system, "items": [], "effects": [],
                     "folder": None, "sort": i * 100, "ownership": {"default": 0}, "flags": {"vieja-escuela-ve": {"ambientacion": amb}},
                     "prototypeToken": {"name": b["nombre"], "texture": {"src": icn}, "actorLink": False, "disposition": -1, "displayBars": 20,
                                        "bar1": {"attribute": "pv"}, "bar2": {"attribute": None}}, "_stats": stamp()})
    for i, v in enumerate(getattr(mod, "VEHICULOS", [])):
        _id = fid(amb, "bestiario", "veh", v["nombre"])
        icn = icon_path(tema, "delapouite/sailboat" if amb == "arrr" else "delapouite/spaceship")
        system = {"ambientacion": amb, "tipo": "barco" if amb == "arrr" else "nave", "tamano": v["tamano"], "velocidad": v["velocidad"], "maniobrabilidad": v["maniobrabilidad"],
                  "aguante": {"valor": v["aguante"], "max": v["aguante"]}, "tripulacion": {"valor": v["tripulacion"], "max": v["tripulacion"]}, "potencia": v["potencia"],
                  "def": 10, "notas": html(v.get("notas", ""))}
        docs.append({"_id": _id, "_key": f"!actors!{_id}", "name": v["nombre"], "type": "vehiculo", "img": icn, "system": system, "items": [], "effects": [],
                     "folder": None, "sort": 10000 + i * 100, "ownership": {"default": 0}, "flags": {"vieja-escuela-ve": {"ambientacion": amb}},
                     "prototypeToken": {"name": v["nombre"], "texture": {"src": icn}, "actorLink": False, "bar1": {"attribute": "aguante"}}, "_stats": stamp()})
    packs["bestiario"] = docs
    # ---------- Tablas ----------
    docs = []
    for i, t in enumerate(getattr(mod, "TABLAS", [])):
        _id = fid(amb, "tablas", t["nombre"])
        results = []
        for j, (lo, hi, text, est) in enumerate(t["resultados"]):
            rid = fid(_id, "r", str(j))
            results.append({"_id": rid, "_key": f"!tables.results!{_id}.{rid}", "type": "text", "name": text.split(":")[0][:60], "description": text, "text": text,
                            "img": "icons/svg/d20-black.svg", "range": [lo, hi], "weight": 1, "drawn": False, "flags": {"vieja-escuela-ve": {"estado": est}}, "_stats": stamp()})
        docs.append({"_id": _id, "_key": f"!tables!{_id}", "name": t["nombre"], "img": icon_path(tema, "delapouite/dice-twenty-faces-twenty"), "description": "",
                     "formula": t["formula"], "replacement": True, "displayRoll": True, "results": results, "folder": None, "sort": i * 100,
                     "ownership": {"default": 0}, "flags": {"vieja-escuela-ve": {"ambientacion": amb}}, "_stats": stamp()})
    if docs: packs["tablas"] = docs
    # ---------- Diario de referencia (generado a partir de las reglas) ----------
    packs["referencia"] = [journal(mod)] if not getattr(mod, "EXTENDIDO", False) else ([reglas_journal(mod)] if getattr(mod, "REGLAS", None) else [])
    return packs

def journal(mod):
    A = mod.AMB; amb = A["id"]
    t = A["terminos"]; R = A["reglas"]
    def tabla_mod():
        return "<table><tr><th>Valor</th><th>Mod.</th></tr>" + "".join(f"<tr><td>{a}{'–'+str(b) if b!=a else ''}</td><td>{m:+d}</td></tr>" for a, b, m in A["atributos"]["tabla"]) + "</table>"
    met = {"3d6x7": "Tira 3d6 siete veces y asigna seis resultados", "3d6x6": "Tira 3d6 seis veces", "4d6dlx6": "Tira 4d6 (descarta el menor) seis veces",
           "4d6dlx7": "Tira 4d6 (descarta el menor) siete veces y quédate las seis mejores"}[A["atributos"]["metodo"]]
    pages = []
    p1 = f"<h2>{A['nombre']}</h2><p><em>{A['genero']}</em> · {A['licencia']}</p>"
    p1 += f"<h3>Atributos</h3><p>{met}.</p>{tabla_mod()}"
    if A.get("habilidades"):
        H = A["habilidades"]
        p1 += f"<h3>Habilidades</h3><p>{H['puntos']} puntos al crear (máx. {H['maxCreacion']} por habilidad); +{H['porNivel']} por nivel; máximo {H['max']}.</p><ul>" + "".join(
            f"<li><strong>{h['label']}</strong>: {h['hint']}</li>" for h in H["lista"]) + "</ul>"
    else:
        p1 += "<h3>Habilidades</h3><p>Este juego no usa habilidades: las pruebas son de atributo, apoyadas por talentos y trasfondos.</p>"
    d = A["dificultad"]
    p1 += f"<h3>Dificultades</h3><p>Base {d['base']}+.</p><table>" + "".join(f"<tr><td>{a}</td><td>{b}+</td></tr>" for a, b in d["escala"]) + "</table>"
    pages.append(("Creación y pruebas", p1))
    p2 = "<h3>Rasgos</h3><ul>"
    df = R["defensa"]
    p2 += f"<li><strong>Defensa</strong>: {'valor de ' + df.get('atributo','des').upper() if df['modo']=='valor' else str(df['base']) + ' + DES + protecciones'}</li>"
    p2 += f"<li><strong>Movimiento</strong>: {R['mov']}</li><li><strong>Iniciativa</strong>: {R['iniciativa']}</li>"
    if R.get("px"): p2 += f"<li><strong>Subir de nivel</strong>: cada {R['px']} PX</li>"
    if R.get("notaNiveles"): p2 += f"<li>{R['notaNiveles']}</li>"
    p2 += "</ul>"
    for r in A.get("recursos", []):
        p2 += f"<h4>{r['label']} ({r['abbr']})</h4><p>{r.get('nota','')}</p>"
    if R.get("muerteNota"): p2 += f"<h3>Muerte</h3><p>{R['muerteNota']}</p>"
    pages.append(("Rasgos y recursos", p2))
    # Tablas de avance
    p3 = ""
    campos = A["progresion"]["campos"]
    for c in mod.CLASES:
        if not c.get("prog") or not campos: continue
        keys = [k for k in [x["key"] for x in campos] if any(k in r for r in c["prog"])]
        if not keys: continue
        p3 += f"<h3>{c['nombre']}</h3><table><tr><th>Nivel</th>" + "".join(f"<th>{next(x['abbr'] for x in campos if x['key']==k)}</th>" for k in keys) + "</tr>"
        for r in c["prog"]:
            p3 += f"<tr><td>{r['nivel']}</td>" + "".join(f"<td>{r.get(k,'')}</td>" for k in keys) + "</tr>"
        p3 += "</table>"
    if p3: pages.append(("Tablas de avance", p3))
    _id = fid(amb, "referencia")
    jpages = []
    for i, (name, content) in enumerate(pages):
        pid = fid(_id, "p", str(i))
        jpages.append({"_id": pid, "_key": f"!journal.pages!{_id}.{pid}", "name": name, "type": "text", "title": {"show": True, "level": 1},
                       "text": {"content": content, "format": 1}, "sort": i * 100, "ownership": {"default": -1}, "flags": {}, "_stats": stamp()})
    return {"_id": _id, "_key": f"!journal!{_id}", "name": f"Referencia: {A['corto']}", "pages": jpages, "folder": None, "sort": 0,
            "ownership": {"default": 0}, "flags": {"vieja-escuela-ve": {"ambientacion": amb}}, "_stats": stamp()}


class _ModExt:
    """Une la ambientación base con su contenido expandido para reutilizar build_setting."""
    EXTENDIDO = True
    def __init__(self, base, ext):
        self.AMB = base.AMB
        for k in ("CLASES", "TALENTOS", "PODERES", "IMPLANTES", "RASGOS", "EQUIPO", "BESTIARIO", "VEHICULOS", "TABLAS", "REGLAS"):
            v = getattr(ext, k, None)
            if v:
                setattr(self, k, [_con_fuente(k, x) for x in v] if k not in ("REGLAS",) else v)
        for k in ("CLASES", "EQUIPO"):
            if not getattr(self, k, None): setattr(self, k, [])

def _con_fuente(k, x):
    """Añade la fuente del suplemento al texto de cada entrada."""
    if not isinstance(x, dict) or not x.get("fuente"):
        return x
    x = dict(x)
    nota = f"<p class=\"ve-fuente\"><em>Fuente: {x['fuente']}</em></p>"
    campo = {"EQUIPO": "notas", "BESTIARIO": "notas", "VEHICULOS": "notas"}.get(k, "desc")
    if k == "TABLAS":
        return x
    txt = x.get(campo, "") or ""
    x[campo] = (txt if txt.lstrip().startswith("<") else html(txt)) + nota
    return x

def reglas_journal(mod):
    A = mod.AMB; amb = A["id"]
    _id = fid(amb, "ext", "reglas")
    pages = []
    for i, (titulo, fuente, cuerpo) in enumerate(mod.REGLAS):
        pid = fid(_id, "p", titulo)
        pages.append({"_id": pid, "_key": f"!journal.pages!{_id}.{pid}", "name": titulo, "type": "text", "title": {"show": True, "level": 1},
                      "text": {"format": 1, "content": cuerpo + f"<p class=\"ve-fuente\"><em>Fuente: {fuente}</em></p>"}, "sort": i * 100,
                      "ownership": {"default": -1}, "flags": {}, "_stats": stamp()})
    return {"_id": _id, "_key": f"!journal!{_id}", "name": f"{A['corto']} · Reglas opcionales", "pages": pages, "folder": None, "sort": 0,
            "ownership": {"default": 0}, "flags": {"vieja-escuela-ve": {"ambientacion": amb}}, "_stats": stamp()}

PACK_TYPES = {"armas": ("Item", "Armas"), "armaduras": ("Item", "Protecciones"), "objetos": ("Item", "Equipo y objetos"), "reglas": ("JournalEntry", "Reglas opcionales"), "clases": ("Item", "Clases y orígenes"), "talentos": ("Item", "Talentos"), "poderes": ("Item", "Poderes y magia"), "implantes": ("Item", "Implantes"),
              "rasgos": ("Item", "Secuelas y rasgos"), "equipo": ("Item", "Equipo"), "bestiario": ("Actor", "Bestiario"), "tablas": ("RollTable", "Tablas"),
              "referencia": ("JournalEntry", "Referencia de reglas")}

def main():
    ambs = {}
    manifest_packs = []
    folders = []
    for amb in ORDER:
        mod = importlib.import_module(f"content.{amb}")
        A = dict(mod.AMB)
        A["version"] = "1.0.0"
        A["integrada"] = True
        ambs[amb] = A
        packs = build_setting(mod)
        folder_packs = []
        for pname, docs in packs.items():
            typ, label = PACK_TYPES[pname]
            name = f"{amb}-{pname}"
            d = f"{SYS}/src/packs/{name}"
            shutil.rmtree(d, ignore_errors=True)
            if not docs:
                continue  # sin contenido no se crea compendio (git no versiona carpetas vacías)
            os.makedirs(d)
            for doc in docs:
                open(f"{d}/{slug(doc['name'])}_{doc['_id']}.json", "w", encoding="utf-8").write(json.dumps(doc, ensure_ascii=False, indent=1))
            manifest_packs.append({"name": name, "label": f"{A['corto']} · {label}", "path": f"packs/{name}", "type": typ, "system": "vieja-escuela-ve",
                                   "ownership": PROPIEDAD.get(typ, PROPIEDAD_JUGADOR), "flags": {"vieja-escuela-ve": {"ambientacion": amb}}})
            folder_packs.append(name)
        sub = []
        try:
            ext = importlib.import_module(f"content.ext.{amb}")
        except ModuleNotFoundError:
            ext = None
        if ext:
            ext_packs = build_setting(_ModExt(mod, ext))
            # El equipo expandido se separa en armas, protecciones y objetos; la referencia pasa a «reglas»
            eq = ext_packs.pop("equipo", [])
            for tipo, clave in (("arma", "armas"), ("armadura", "armaduras"), ("equipo", "objetos")):
                ext_packs[clave] = [d for d in eq if d["type"] == tipo]
            if "referencia" in ext_packs:
                ext_packs["reglas"] = ext_packs.pop("referencia")
            ext_names = []
            for pname, docs in ext_packs.items():
                typ, label = PACK_TYPES[pname]
                name = f"{amb}-ext-{pname}"
                d = f"{SYS}/src/packs/{name}"
                shutil.rmtree(d, ignore_errors=True)
                if not docs:
                    continue
                os.makedirs(d)
                for doc in docs:
                    raw = json.dumps(doc, ensure_ascii=False)
                    nid = fid("ext", doc["_id"])
                    raw = raw.replace(doc["_id"], nid)  # ids propios para no chocar con el compendio base
                    doc = json.loads(raw)
                    open(f"{d}/{slug(doc['name'])}_{doc['_id']}.json", "w", encoding="utf-8").write(json.dumps(doc, ensure_ascii=False, indent=1))
                manifest_packs.append({"name": name, "label": f"{A['corto']} · Expandido · {label}", "path": f"packs/{name}", "type": typ, "system": "vieja-escuela-ve",
                                       "ownership": PROPIEDAD.get(typ, PROPIEDAD_JUGADOR), "flags": {"vieja-escuela-ve": {"ambientacion": amb, "expandido": True}}})
                ext_names.append(name)
            if ext_names:
                sub.append({"name": "Expandido", "sorting": "m", "color": ICON_THEME[A["tema"]][1] if len(ICON_THEME[A["tema"]]) > 1 else ICON_THEME[A["tema"]][0], "packs": ext_names})
        folders.append({"name": A["corto"], "sorting": "m", "color": ICON_THEME[A["tema"]][0], "packs": folder_packs, "folders": sub})
    os.makedirs(f"{SYS}/ambientaciones", exist_ok=True)
    for k, A in ambs.items():
        open(f"{SYS}/ambientaciones/{k}.json", "w", encoding="utf-8").write(json.dumps(A, ensure_ascii=False, indent=2))
    js = "// Archivo generado por tools a partir de ambientaciones/*.json. No editar a mano.\nexport const AMBIENTACIONES_INTEGRADAS = " + json.dumps(ambs, ensure_ascii=False, indent=1) + ";\n"
    js += "export const ORDEN_AMBIENTACIONES = " + json.dumps(ORDER) + ";\n"
    js += "export const ESTADOS = " + json.dumps({k: {"label": STATUS_LABELS[k], "mecanica": STATUS_MECH.get(k, {})} for k in STATUS_LABELS}, ensure_ascii=False, indent=1) + ";\n"
    os.makedirs(f"{SYS}/module/config", exist_ok=True)
    open(f"{SYS}/module/config/ambientaciones.mjs", "w", encoding="utf-8").write(js)
    # iconos de estado (glifo claro sin fondo)
    os.makedirs(f"{SYS}/icons/estados", exist_ok=True)
    for k, g in STATUS_ICONS.items():
        svg = open(f"{GI}/{g}.svg", encoding="utf-8").read()
        paths = [p for p in re.findall(r'<path[^>]*?d="([^"]+)"', svg) if p.strip() != "M0 0h512v512H0z"]
        open(f"{SYS}/icons/estados/{k}.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {int(_vb(svg))} {int(_vb(svg))}">' + "".join(f'<path fill="#fff" d="{d}"/>' for d in paths) + "</svg>")
    # iconos de interfaz neutros (glifo en currentColor para usar inline)
    ui = {"dado": "delapouite/dice-twenty-faces-twenty", "espadas": "lorc/crossed-swords", "escudo": "badges/shield", "corazon": "zeromancer/heart-plus",
          "cerebro": "lorc/brain", "moneda": "caro-asercion/coinflip", "nivel": "lorc/laurel-crown", "mochila": "lorc/knapsack", "libro": "lorc/open-book",
          "chispa": "delapouite/sparkles", "cicatriz": "lorc/dripping-knife", "chip": "lorc/processor", "pluma": "lorc/quill-ink", "efecto": "lorc/magic-swirl",
          "duelo": "delapouite/revolver", "luna": "lorc/hourglass", "fuego": "lorc/fireball", "barco": "delapouite/ship-wheel", "grupo": "lorc/flying-flag",
          "forja": "lorc/flat-hammer", "reloj": "lorc/empty-hourglass", "ojo": "badges/eye", "hito": "lorc/trophy", "tentaculo": "lorc/tentacle-strike",
          "chess-king": "skoll/chess-king", "chess-queen": "skoll/chess-queen", "chess-rook": "skoll/chess-rook", "chess-bishop": "skoll/chess-bishop",
          "chess-knight": "skoll/chess-knight", "chess-pawn": "skoll/chess-pawn", "laurels": "lorc/laurels", "rosa-vientos": "lorc/compass",
          "biohazard": "lorc/biohazard", "radiactivo": "lorc/radioactive", "planeta": "lorc/ringed-planet", "clip": "delapouite/paper-clip",
          "calavera-tibias": "lorc/skull-crossed-bones", "calavera-tentaculos": "lorc/tentacles-skull"}
    os.makedirs(f"{SYS}/icons/ui", exist_ok=True)
    for k, g in ui.items():
        svg = open(f"{GI}/{g}.svg", encoding="utf-8").read()
        paths = [p for p in re.findall(r'<path[^>]*?d="([^"]+)"', svg) if p.strip() != "M0 0h512v512H0z"]
        open(f"{SYS}/icons/ui/{k}.svg", "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {int(_vb(svg))} {int(_vb(svg))}">' + "".join(f'<path fill="currentColor" d="{d}"/>' for d in paths) + "</svg>")
    render_icons()
    json.dump({"packs": manifest_packs, "packFolders": [{"name": "Vieja Escuela", "sorting": "m", "color": "#1d1a16", "packs": [], "folders": folders}]},
              open(os.path.join(os.path.dirname(__file__), "packs_manifest.json"), "w"), ensure_ascii=False, indent=1)
    # Vuelca la lista de compendios en system.json
    sj = os.path.join(SYS, "system.json")
    if os.path.exists(sj):
        manifest = json.load(open(sj, encoding="utf-8"))
        manifest["packs"] = manifest_packs
        manifest["packFolders"] = [{"name": "Vieja Escuela", "sorting": "m", "color": "#1d1a16", "packs": [], "folders": folders}]
        json.dump(manifest, open(sj, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    n = sum(len(os.listdir(f"{SYS}/src/packs/{p['name']}")) for p in manifest_packs)
    print(f"{len(ambs)} ambientaciones, {len(manifest_packs)} compendios, {n} documentos, iconos:", sum(len(v) for v in USED_ICONS.values()))

if __name__ == "__main__":
    main()
