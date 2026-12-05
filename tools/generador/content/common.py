# Utilidades comunes para describir ambientaciones y contenido de compendios.
import hashlib, re

ATRIBUTOS = ["fue", "des", "con", "int", "sab", "car"]

MOD_CLASICA = [[3, 3, -2], [4, 8, -1], [9, 12, 0], [13, 17, 1], [18, 18, 2]]          # revisada
MOD_AMPLIA = [[3, 3, -3], [4, 5, -2], [6, 8, -1], [9, 12, 0], [13, 15, 1], [16, 17, 2], [18, 18, 3]]
MOD_PULP = [[3, 3, -2], [4, 6, -1], [7, 14, 0], [15, 17, 1], [18, 18, 2]]
MOD_ZOMBI = [[0, 3, -3], [4, 6, -2], [7, 8, -1], [9, 12, 0], [13, 15, 1], [16, 17, 2], [18, 19, 3]]
MOD_ARRR = [[3, 5, -2], [6, 8, -1], [9, 12, 0], [13, 15, 1], [16, 18, 2]]
MOD_MASCARA = [[3, 3, -2], [4, 6, -1], [7, 10, 0], [11, 14, 1], [15, 17, 2], [18, 18, 3]]

DIFICULTAD_CLASICA = [
    ["Complicada, o con prisas", 11],
    ["Exigente, o con presión", 14],
    ["Muy exigente, o con mucha presión", 17],
    ["Casi imposible, o contrarreloj", 20],
]

H = lambda key, label, hint="": {"key": key, "label": label, "hint": hint}
HAB_CLASICAS = [
    H("alerta", "Alerta", "Notar algo, oír un ruido, buscar o registrar un lugar"),
    H("comunicacion", "Comunicación", "Influir, motivar, entenderse con otros seres"),
    H("manipulacion", "Manipulación", "Cerraduras, mecanismos, trampas, hurtos"),
    H("erudicion", "Erudición", "Lenguas antiguas, leyendas, historia, identificar criaturas"),
    H("subterfugio", "Subterfugio", "Deslizarse en silencio, ocultarse en las sombras"),
    H("supervivencia", "Supervivencia", "Rastrear, orientarse, forrajear"),
]


def slug(s):
    s = s.lower()
    for a, b in zip("áéíóúüñō", "aeiouuno"):
        s = s.replace(a, b)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s


def fid(*parts):
    """Id determinista de 16 caracteres alfanuméricos para documentos de compendio."""
    h = hashlib.sha1("::".join(parts).encode()).hexdigest()
    alphabet = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    n = int(h, 16)
    out = ""
    for _ in range(16):
        n, r = divmod(n, len(alphabet))
        out += alphabet[r]
    return out


def V(ambito, efecto="ventaja", condicion=""):
    """Sugerencia de modificador que un talento aporta en el diálogo de tirada."""
    return {"ambito": ambito, "efecto": efecto, "condicion": condicion}


def prog_tabla(campos, filas, marcas=None):
    """filas: lista de tuplas por nivel en el orden de 'campos'. marcas: {nivel: 'talento'|'trasfondo'|'ambos'|'atributo'}"""
    marcas = marcas or {}
    out = []
    for i, f in enumerate(filas):
        n = i + 1
        row = {"nivel": n}
        for c, v in zip(campos, f):
            row[c] = v
        m = marcas.get(n, "")
        row["talento"] = "talento" in m or "ambos" in m
        row["trasfondo"] = "trasfondo" in m or "ambos" in m
        row["atributo"] = "atributo" in m
        out.append(row)
    return out


def tal(nombre, desc, ventajas=None, **kw):
    d = {"nombre": nombre, "desc": desc, "ventajas": ventajas or []}
    d.update(kw)
    return d


def arma(nombre, dano, tipo="cac", **kw):
    d = {"nombre": nombre, "dano": dano, "tipo": tipo}
    d.update(kw)
    return d


def armadura(nombre, def_, **kw):
    d = {"nombre": nombre, "def": def_}
    d.update(kw)
    return d


def equipo(nombre, precio="", **kw):
    d = {"nombre": nombre, "precio": precio}
    d.update(kw)
    return d


def pnj(nombre, nivel=None, pv=None, atq=None, def_=None, ataques=None, notas="", **kw):
    d = {"nombre": nombre, "nivel": nivel, "pv": pv, "atq": atq, "def": def_, "ataques": ataques or [], "notas": notas}
    d.update(kw)
    return d


def A(nombre, dano, bono=None, notas=""):
    return {"nombre": nombre, "dano": dano, "bono": bono, "notas": notas}
