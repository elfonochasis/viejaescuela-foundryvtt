#!/usr/bin/env python3
"""Simulador de combates de Viejo Comando con las reglas de Vieja Escuela (selector de fuego y dado de munición).

Modelo (el que aplica el sistema en Foundry):
- Ataque: d20 + ATQ contra DEF; 20 natural impacta con daño máximo; 1 natural falla. Ventaja: el mejor de dos d20.
- Selector de fuego: TT normal · RF −2 al ataque y se tira dos veces el dado de munición · FA con desventaja (salvo
  «Ráfagas controladas», desde nivel 3) y el dado de munición baja un escalón sin tirar.
- Dado de munición: con 1-2 baja (d10 → d8 → d6 → d4 → vacío). Recargar es una acción; dos cargadores de repuesto.
- Equipo: Asaltante (fusil de asalto en RF, Punta de lanza +1, chaleco antibalas), Pesado (ametralladora ligera en FA,
  Muro de carne +1 PV/nivel), Tirador (fusil de francotirador, apunta: ventaja, crítico 19-20) y Sanitario (subfusil en RF;
  cura 1d6 + nivel con el botiquín, dado de uso d8). Atributos 4d6 quitando el menor (DES 16, CON 13-15) y PV con CON en cada nivel. Sin Adrenalina: es margen a favor del equipo.
- Enemigos: usan su primer ataque; la granada (una vez por combate) en el primer asalto, sobre dos objetivos.
  Las explosiones permiten DES contra 13 para la mitad.
- Jefes («Jefe:» en las notas): atacan dos veces por turno; uno solo de nivel N debe pedir un equipo de nivel N ± 1.
- El helicóptero (obstáculo) y los aliados no se miden.
Uso: python3 tools/comando/simular.py [--n 1500] [--md salida.md]
"""
import argparse, os, random, re, statistics, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import contenido as C

R = random.Random(19870605)
ESCALA = ["d10", "d8", "d6", "d4", ""]

def dados(expr, maximo=False):
    m = re.match(r"^(\d*)d(\d+)([+-]\d+)?$", expr.replace(" ", ""))
    if not m: return int(expr) if expr.isdigit() else 0
    n, c, b = int(m.group(1) or 1), int(m.group(2)), int(m.group(3) or 0)
    return (n * c if maximo else sum(R.randint(1, c) for _ in range(n))) + b

def tirada(ventaja=0):
    a, b = R.randint(1, 20), R.randint(1, 20)
    return max(a, b) if ventaja > 0 else min(a, b) if ventaja < 0 else a

def golpe(atq, def_, ventaja=0, critico=20):
    n = tirada(ventaja)
    if n >= critico: return 2
    if n == 1: return 0
    return 1 if n + atq >= def_ else 0

def baja(dado): return ESCALA[min(len(ESCALA) - 1, ESCALA.index(dado) + 1)]

PROG = {c["nombre"]: c.get("prog") for c in C.CLASES}

def pj(esp, L):
    f = PROG[esp][L - 1]
    if esp == "Asaltante":     # DES 15, chaleco antibalas (+2): DEF 13; fusil de asalto 1d10 / RF 2d10; Punta de lanza +1; dos granadas
        return dict(nombre=esp, atq=f["atq"] + 2 + 1, def_=14, pv=11 + (L - 1) * 6.5, arma=dict(TT="1d10", RF="2d10", FA="3d10"), modo="RF", municion="d10", granadas=2)
    if esp == "Pesado":        # DES 12, CON 15, chaleco antibalas: DEF 13; ametralladora ligera FA 4d10; Muro de carne
        return dict(nombre=esp, atq=f["atq"] + 1, def_=13, pv=12 + (L - 1) * 8.5, arma=dict(TT="1d10", RF="2d10", FA="4d10"), modo="FA", municion="d10",
                    controlado=L >= 3)
    if esp == "Tirador":       # DES 16, chaleco ligero: DEF 13; fusil de francotirador 1d12 (+1), Ojo de halcón +1, apunta (ventaja), crítico 19-20
        return dict(nombre=esp, atq=f["atq"] + 2 + 1 + 1, def_=14, pv=9 + (L - 1) * 5.5, arma=dict(TT="1d12"), modo="TT", municion="d6", ventaja=1, critico=19)
    if esp == "Sanitario":     # DES 14, chaleco antibalas: DEF 14; subfusil 1d8 / RF 2d8; botiquín d8
        return dict(nombre=esp, atq=f["atq"] + 1, def_=14, pv=9 + (L - 1) * 5.5, arma=dict(TT="1d8", RF="2d8", FA="3d8"), modo="RF", municion="d10", botiquin="d8", cura=L)
    raise KeyError(esp)

def peloton(L): return [pj(e, L) for e in ("Asaltante", "Pesado", "Tirador", "Sanitario")]

def enemigo(b):
    principal, granada = None, None
    for a in b["ataques"]:
        notas = (a.get("notas") or "").lower()
        if "una vez por combate" in notas: granada = a["dano"]
        elif principal is None: principal = (a["dano"], "área" in notas or "cono" in notas)
    return dict(nombre=b["nombre"], atq=b["atq"], def_=b["def"], pv=b["pv"], principal=principal, granada=granada, ataques=2 if "Jefe:" in b.get("notas", "") else 1)

def disparar(x, obj):
    """Un ataque de un PJ: elige modo según munición, aplica penalizaciones, tira daño y munición. Devuelve daño."""
    if not x["municion"]:
        if x.get("repuestos", 2) > 0: x["repuestos"] = x.get("repuestos", 2) - 1; x["municion"] = x["municion0"]; return 0  # recarga
        return 0
    modo = x["modo"] if x["modo"] in x["arma"] else "TT"
    if modo == "FA" and x["municion"] in ("d4",): modo = "RF"
    atq, ven = x["atq"], x.get("ventaja", 0)
    if modo == "RF": atq -= 2
    if modo == "FA" and not x.get("controlado"): ven -= 1
    r = golpe(atq, obj["def_"], ven, x.get("critico", 20))
    # munición
    if modo == "FA": x["municion"] = baja(x["municion"])
    else:
        caras = int(x["municion"][1:])
        peor = min(R.randint(1, caras) for _ in range(2 if modo == "RF" else 1))
        if peor <= 2: x["municion"] = baja(x["municion"])
    return dados(x["arma"][modo], maximo=(r == 2)) if r else 0

def combate(pjs, enemigos, max_asaltos=30):
    P = [dict(p, vida=p["pv"], max=p["pv"], municion0=p["municion"]) for p in pjs]
    E = [dict(e, vida=e["pv"], granada_usada=False) for e in enemigos]
    asalto = 0
    while asalto < max_asaltos and any(p["vida"] > 0 for p in P) and any(e["vida"] > 0 for e in E):
        asalto += 1
        orden = [(R.random(), "p", x) for x in P] + [(R.random(), "e", x) for x in E]
        for _, lado, x in sorted(orden, key=lambda t: t[0], reverse=True):
            if x["vida"] <= 0: continue
            vivosP = [p for p in P if p["vida"] > 0]; vivosE = [e for e in E if e["vida"] > 0]
            if not vivosP or not vivosE: break
            if lado == "p":
                if x.get("botiquin"):
                    herido = min(vivosP, key=lambda p: p["vida"] / p["max"])
                    if herido["vida"] < herido["max"] / 2:
                        herido["vida"] = min(herido["max"], herido["vida"] + dados("1d6") + x["cura"])
                        if R.randint(1, int(x["botiquin"][1:])) <= 2: x["botiquin"] = baja(x["botiquin"])
                        continue
                obj = min(vivosE, key=lambda e: e["vida"])
                if x.get("granadas") and len(vivosE) >= 3:
                    x["granadas"] -= 1
                    for o in R.sample(vivosE, 2):
                        d = dados("3d6"); o["vida"] -= d if R.random() < .5 else d // 2
                    continue
                obj["vida"] -= disparar(x, obj)
            else:
                if x["granada"] and not x["granada_usada"]:
                    x["granada_usada"] = True
                    for o in R.sample(vivosP, min(2, len(vivosP))):
                        d = dados(x["granada"]); o["vida"] -= d // 2 if R.randint(1, 20) + 1 >= 13 else d
                    continue
                dano, area = x["principal"]
                for o in [o for _ in range(x["ataques"]) for o in (R.sample(vivosP, min(2, len(vivosP))) if area else [R.choice(vivosP)])]:
                    if o["vida"] <= 0: continue
                    r = golpe(x["atq"], o["def_"])
                    if r:
                        d = dados(dano, maximo=(r == 2))
                        o["vida"] -= d // 2 if area and R.randint(1, 20) + 1 >= 13 else d
    gana = any(p["vida"] > 0 for p in P) and not any(e["vida"] > 0 for e in E)
    caidos = sum(1 for p in P if p["vida"] <= 0)
    perdido = sum(min(p["max"], p["max"] - max(0, p["vida"])) for p in P) / sum(p["max"] for p in P)
    return gana, asalto, caidos, perdido

def evaluar(pjs, enemigos, n):
    res = [combate(pjs, enemigos) for _ in range(n)]
    return dict(victoria=sum(r[0] for r in res) / n, asaltos=statistics.mean(r[1] for r in res),
                caidos=statistics.mean(r[2] for r in res), perdido=statistics.mean(r[3] for r in res))

def umbral(b, copias, n, objetivo=0.85):
    for L in range(1, 11):
        if evaluar(peloton(L), [enemigo(b)] * copias, n)["victoria"] >= objetivo:
            return L
    return 11

def medible(b):
    notas = b.get("notas", "")
    return not b["nombre"].startswith("Aliado") and "Obstáculo" not in notas

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--n", type=int, default=1500); ap.add_argument("--md")
    a = ap.parse_args()
    filas, avisos = [], []
    for b in [b for b in C.BESTIARIO if medible(b)]:
        N = b["nivel"]
        L4, L2, L1 = (umbral(b, k, a.n // 3) for k in (4, 2, 1))
        Lr = min(10, N)
        e = evaluar(peloton(Lr), [enemigo(b)] * (4 if N <= 5 else 2), a.n)
        filas.append((b["nombre"], N, L4, L2, L1, Lr, e))
        if "Jefe:" in b["notas"]:
            if abs(L1 - N) > 1: avisos.append(f"{b['nombre']}: jefe solo pide equipo de nivel {L1 if L1 < 11 else '>10'} (se espera {N}±1)")
            e = evaluar(peloton(Lr), [enemigo(b)], a.n); filas[-1] = (b["nombre"] + " (jefe)", N, L4, L2, L1, Lr, e)
            continue
        if N <= 5 and abs(L4 - N) > 1: avisos.append(f"{b['nombre']}: cuatro piden equipo de nivel {L4 if L4 < 11 else '>10'} (se espera {N}±1)")
        if N >= 6 and not (N - 2 <= L2 <= N + 1): avisos.append(f"{b['nombre']}: dos piden equipo de nivel {L2 if L2 < 11 else '>10'} (se espera {N - 2}–{min(10, N + 1)})")
        if N >= 5 and not (N - 5 <= L1 <= N - 2): avisos.append(f"{b['nombre']}: solo pide equipo de nivel {L1} (se espera {max(1, N - 5)}–{N - 2})")
    fmt = lambda L: "—" if L >= 11 else str(L)
    out = ["| Enemigo | Nivel | 4 enemigos | 2 enemigos | 1 enemigo | Prueba: equipo | Victoria | Asaltos | PV perdidos | Caídos |", "|---|---|---|---|---|---|---|---|---|---|"]
    for nombre, N, L4, L2, L1, Lr, e in filas:
        out.append(f"| {nombre} | {N} | {fmt(L4)} | {fmt(L2)} | {fmt(L1)} | nivel {Lr} contra {1 if "(jefe)" in nombre else 4 if N <= 5 else 2} | {e['victoria']:.0%} | {e['asaltos']:.1f} | {e['perdido']:.0%} | {e['caidos']:.1f} |")
    texto = "\n".join(out)
    print(texto)
    print("\nAvisos:", *(avisos or ["ninguno"]), sep="\n- ")
    if a.md: open(a.md, "w").write(texto + "\n")
    return 1 if avisos else 0

if __name__ == "__main__":
    sys.exit(main())
