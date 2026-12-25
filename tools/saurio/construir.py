#!/usr/bin/env python3
"""Construye el paquete de la Forja de «Viejo Saurio» a partir de contenido.py.

Genera:
  - ambientaciones-forja/viejo-saurio/viejo-saurio.json   paquete de la Forja (definición + compendios)
  - icons/saurio/*.svg y icons/emblemas/saurio.svg          iconos tintados desde game-icons.net

Uso: GAME_ICONS=/ruta/al/clon/de/game-icons python3 tools/saurio/construir.py
"""
import json, os, re, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, "..", "generador"))
sys.path.insert(0, AQUI)
import gen
import contenido as C

PALETA = ("#7a2416", "#f0dfbf")  # fondo rojo óxido, glifo hueso
TEMA_ICONOS = "saurio"
SALIDA = os.path.join(gen.SYS, "ambientaciones-forja", "viejo-saurio")
PACKS = ["clases", "talentos", "poderes", "equipo", "bestiario", "tablas", "referencia"]


def limpiar(o):
    for k in ("folder", "_stats", "ownership", "sort"):
        o.pop(k, None)
    return o


def main():
    if not os.path.isdir(gen.GI):
        sys.exit(f"No encuentro game-icons en {gen.GI}; define GAME_ICONS.")
    gen.ICON_THEME[TEMA_ICONOS] = PALETA
    packs = gen.build_setting(C)
    gen.USED_ICONS.clear()  # descarta los iconos por palabra clave: se asignan a mano abajo

    def icono(nombre, defecto):
        ruta = C.ICONOS.get(nombre, defecto)
        assert os.path.exists(f"{gen.GI}/{ruta}.svg"), f"icono inexistente: {ruta}"
        return gen.icon_path(TEMA_ICONOS, ruta)

    for pack, docs in packs.items():
        for d in docs:
            defecto = {"talentos": C.ICONO_TALENTO, "poderes": C.ICONO_RITO, "tablas": C.ICONO_TABLA}.get(pack, "lorc/stone-block")
            if pack == "referencia":
                continue
            d["img"] = icono(d["name"], defecto)
            if "prototypeToken" in d:
                d["prototypeToken"]["texture"]["src"] = d["img"]
    gen.render_icons()

    # Emblema e iconos de pestaña: solo el glifo (el sistema los tiñe con máscara CSS)
    def glifo(ruta, destino, escala=1.0):
        svg = open(f"{gen.GI}/{ruta}.svg", encoding="utf-8").read()
        trazos = [p for p in re.findall(r'<path[^>]*?d="([^"]+)"', svg) if p.strip() != "M0 0h512v512H0z"]
        assert trazos, ruta
        os.makedirs(os.path.dirname(destino), exist_ok=True)
        m = 256 * (1 - escala)
        open(destino, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><g transform="translate({m:g} {m:g}) scale({escala:g})">'
                                 + "".join(f'<path fill="currentColor" d="{d}"/>' for d in trazos) + "</g></svg>")
    glifo("lorc/dinosaur-rex", f"{gen.SYS}/icons/emblemas/saurio.svg", .78)
    for pestana, ruta in C.ICONOS_PESTANA.items():
        glifo(ruta, f"{gen.SYS}/icons/saurio/ui/{pestana}.svg")

    definicion = dict(C.AMB)
    definicion["version"] = "1.0.0"
    compendios = []
    for p in PACKS:
        docs = packs.get(p) or []
        if not docs:
            continue
        typ, label = gen.PACK_TYPES[p]
        compendios.append({"sufijo": p, "label": f"{definicion['corto']} · {label}", "type": typ, "documentos": [limpiar(d) for d in docs]})
    paquete = {"formato": "vieja-escuela-ambientacion", "version": 2, "sistema": json.load(open(f"{gen.SYS}/system.json"))["version"],
               "exportado": "2026-12-25T00:00:00.000Z", "ambientacion": definicion, "compendios": compendios}
    os.makedirs(SALIDA, exist_ok=True)
    open(f"{SALIDA}/viejo-saurio.json", "w", encoding="utf-8").write(json.dumps(paquete, ensure_ascii=False, indent=1))
    n = sum(len(c["documentos"]) for c in compendios)
    print(f"Paquete: {len(compendios)} compendios, {n} documentos; iconos: {len(gen.USED_ICONS.get(TEMA_ICONOS, ()))}")


if __name__ == "__main__":
    main()
