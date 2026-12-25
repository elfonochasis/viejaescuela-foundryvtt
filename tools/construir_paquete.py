#!/usr/bin/env python3
"""Construye el paquete de la Forja de una ambientación hecha con contenido Python (tools/<carpeta>/contenido.py).

Genera:
  - ambientaciones-forja/<PAQUETE.carpeta>/<carpeta>.json     paquete de la Forja (definición + compendios + diario)
  - icons/<PAQUETE.iconos>/*.svg, …/ui/*.svg y icons/emblemas/  iconos desde game-icons.net

Uso: GAME_ICONS=/ruta/a/game-icons python3 tools/construir_paquete.py tools/saurio
"""
import importlib.util, json, os, re, subprocess, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, "generador"))
import gen

if len(sys.argv) < 2:
    sys.exit(__doc__)
_esp = importlib.util.spec_from_file_location("contenido", os.path.join(os.path.abspath(sys.argv[1]), "contenido.py"))
C = importlib.util.module_from_spec(_esp); _esp.loader.exec_module(C)
PALETA = C.PAQUETE["paleta"]          # fondo y glifo de los iconos de objetos
TEMA_ICONOS = C.PAQUETE["iconos"]
SALIDA = os.path.join(gen.SYS, "ambientaciones-forja", C.PAQUETE["carpeta"])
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
    glifo(C.PAQUETE["emblema"][0], f"{gen.SYS}/icons/emblemas/{C.AMB['id']}.svg", C.PAQUETE["emblema"][1])
    for pestana, ruta in C.ICONOS_PESTANA.items():
        glifo(ruta, f"{gen.SYS}/icons/{TEMA_ICONOS}/ui/{pestana}.svg")

    definicion = dict(C.AMB)
    definicion["version"] = "1.0.0"
    compendios = []
    for p in PACKS:
        docs = packs.get(p) or []
        if not docs:
            continue
        typ, label = gen.PACK_TYPES[p]
        compendios.append({"sufijo": p, "label": f"{definicion['corto']} · {label}", "type": typ, "documentos": [limpiar(d) for d in docs]})
    # Diario explicativo con el mismo código que la Forja (module/config/diario.mjs), dentro del compendio de referencia
    doc = json.loads(subprocess.run(["node", "--input-type=module", "-e",
        "import { documentoDiario } from './module/config/diario.mjs'; import fs from 'node:fs';"
        "const a = JSON.parse(fs.readFileSync(0, 'utf8')); const id = ('diario' + a.id.replace(/[^a-zA-Z0-9]/g, '') + '0000000000000000').slice(0, 16);"
        "process.stdout.write(JSON.stringify(documentoDiario(a, { id })));"], input=json.dumps(definicion), capture_output=True, text=True, cwd=gen.SYS, check=True).stdout)
    ref = next(c for c in compendios if c["sufijo"] == "referencia")
    # Páginas de reglas propias (REGLAS): build_setting solo mete la referencia automática en las ambientaciones no extendidas
    if getattr(C, "REGLAS", None):
        reglas = limpiar(gen.reglas_journal(C))
        reglas["name"] = f"{definicion['corto']} · Reglas de la ambientación"
        ref["documentos"] = [d for d in ref["documentos"] if d.get("_id") != reglas["_id"]] + [reglas]
    ref["documentos"] = [doc] + [d for d in ref["documentos"] if d.get("_id") != doc["_id"]]
    paquete = {"formato": "vieja-escuela-ambientacion", "version": 2, "sistema": json.load(open(f"{gen.SYS}/system.json"))["version"],
               "exportado": "2026-12-25T00:00:00.000Z", "ambientacion": definicion, "compendios": compendios}
    os.makedirs(SALIDA, exist_ok=True)
    open(f"{SALIDA}/{C.PAQUETE['carpeta']}.json", "w", encoding="utf-8").write(json.dumps(paquete, ensure_ascii=False, indent=1))
    n = sum(len(c["documentos"]) for c in compendios)
    print(f"Paquete: {len(compendios)} compendios, {n} documentos; iconos: {len(gen.USED_ICONS.get(TEMA_ICONOS, ()))}")


if __name__ == "__main__":
    main()
