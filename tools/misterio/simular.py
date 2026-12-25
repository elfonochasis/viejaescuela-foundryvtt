#!/usr/bin/env python3
"""Simulador de combates de Viejo Misterio con las reglas de Vieja Escuela.

Modelo (el que aplica el sistema en Foundry):
- Ataque: d20 + ATQ contra DEF; 20 natural impacta con daño máximo; 1 natural falla. Ventaja: el mejor de dos d20.
- Grupo de cuatro socios: Cazador (rifle de palanca 1d10, Golpe certero +1), Detective (revólver 1d8), Médico (revólver 1d8;
  cura 1d6 + nivel con el maletín, dado de uso d8) y Ocultista (Fuego fatuo 2d6 con Voluntad, DES contra 10 + nivel para la mitad;
  sin Voluntad, derringer 1d6).
- Debilidad: el escenario «con debilidad» supone que el grupo la conoce (daño completo); «sin debilidad», las criaturas con
  resistencia sufren la mitad. Los avisos se calculan con debilidad: es como está pensado el juego.
- Criaturas: usan su primer ataque con daño; el marcado «una vez por combate» en el primer asalto. «Área» alcanza a dos
  objetivos (DES contra 14 para la mitad). «Ignora la armadura» resta 1 a la DEF del objetivo. El vampiro se cura lo que muerde.
- El Cuélebre y los aliados no se miden: son una leyenda que pide un plan, y ayudantes.
Uso: python3 tools/misterio/simular.py [--n 1500] [--md salida.md]
"""
import argparse, os, random, re, statistics, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import contenido as C

R = random.Random(18790624)

def dados(expr, maximo=False):
    m = re.match(r"^(\d*)d(\d+)([+-]\d+)?$", expr.replace(" ", ""))
    if not m: return 0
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

PROG = {c["nombre"]: c.get("prog") for c in C.CLASES}

def socio(oficio, L):
    f = PROG[oficio][L - 1]
    if oficio == "Cazador":    # DES 15, CON 14, abrigo de cuero; rifle de palanca 1d10; Golpe certero +1
        return dict(nombre=oficio, atq=f["atq"] + 2, def_=12, armadura=1, pv=11 + (L - 1) * 6.5, arma="1d10")
    if oficio == "Detective":  # DES 15, gabán; revólver 1d8
        return dict(nombre=oficio, atq=f["atq"] + 1, def_=12, armadura=1, pv=8 + (L - 1) * 4.5, arma="1d8")
    if oficio == "Médico":     # DES 13, gabán; revólver 1d8; maletín d8
        return dict(nombre=oficio, atq=f["atq"] + 1, def_=12, armadura=1, pv=8 + (L - 1) * 4.5, arma="1d8", maletin="d8", cura=L)
    if oficio == "Ocultista":  # DES 13, SAB 15; Fuego fatuo 2d6 (1 Voluntad); derringer 1d6
        return dict(nombre=oficio, atq=f["atq"] + 1, def_=11, armadura=0, pv=6 + (L - 1) * 3.5, arma="1d6", voluntad=f["vol"] + 1, nivel=L)
    raise KeyError(oficio)

def grupo(L): return [socio(o, L) for o in ("Cazador", "Detective", "Médico", "Ocultista")]

def criatura(b):
    principal, especial = None, None
    for a in b["ataques"]:
        if not re.match(r"^\d*d\d+", a["dano"]): continue
        notas = (a.get("notas") or "").lower()
        if "una vez por combate" in notas: especial = a["dano"]
        elif principal is None: principal = (a["dano"], "área" in notas, "ignora la armadura" in notas, "recupera" in notas)
    return dict(nombre=b["nombre"], atq=b["atq"], def_=b["def"], pv=b["pv"], principal=principal, especial=especial,
                resistente="Resistencia:" in b.get("notas", ""))

def combate(pjs, enemigos, debilidad=True, max_asaltos=30):
    P = [dict(p, vida=p["pv"], max=p["pv"]) for p in pjs]
    E = [dict(e, vida=e["pv"], usada=False) for e in enemigos]
    def herir(obj, d):
        obj["vida"] -= d // 2 if obj["resistente"] and not debilidad else d
    asalto = 0
    while asalto < max_asaltos and any(p["vida"] > 0 for p in P) and any(e["vida"] > 0 for e in E):
        asalto += 1
        orden = [(R.random(), "p", x) for x in P] + [(R.random(), "e", x) for x in E]
        for _, lado, x in sorted(orden, key=lambda t: t[0], reverse=True):
            if x["vida"] <= 0: continue
            vivosP = [p for p in P if p["vida"] > 0]; vivosE = [e for e in E if e["vida"] > 0]
            if not vivosP or not vivosE: break
            if lado == "p":
                if x.get("maletin"):
                    herido = min(vivosP, key=lambda p: p["vida"] / p["max"])
                    if herido["vida"] < herido["max"] / 2:
                        herido["vida"] = min(herido["max"], herido["vida"] + dados("1d6") + x["cura"])
                        if R.randint(1, int(x["maletin"][1:])) <= 2:
                            x["maletin"] = {"d8": "d6", "d6": "d4", "d4": ""}[x["maletin"]]
                        continue
                obj = min(vivosE, key=lambda e: e["vida"])
                if x.get("voluntad", 0) > 0:      # Fuego fatuo: salvación de DES (el ATQ de la criatura hace de bono)
                    x["voluntad"] -= 1
                    d = dados("2d6")
                    herir(obj, d // 2 if R.randint(1, 20) + obj["atq"] // 2 >= 10 + x["nivel"] else d)
                    continue
                r = golpe(x["atq"], obj["def_"])
                if r: herir(obj, dados(x["arma"], maximo=(r == 2)))
            else:
                if x["especial"] and not x["usada"]:
                    x["usada"] = True
                    o = R.choice(vivosP); d = dados(x["especial"])
                    o["vida"] -= d // 2 if R.randint(1, 20) + 1 >= 14 else d
                    continue
                dano, area, ignora, drena = x["principal"]
                for o in [o for _ in range(x.get("ataques", 1)) for o in (R.sample(vivosP, min(2, len(vivosP))) if area else [R.choice(vivosP)])]:
                    if o["vida"] <= 0: continue
                    r = golpe(x["atq"], o["def_"] - (o["armadura"] if ignora else 0))
                    if r:
                        d = dados(dano, maximo=(r == 2))
                        if area and R.randint(1, 20) + 1 >= 14: d //= 2
                        o["vida"] -= d
                        if drena: x["vida"] = min(x["pv"], x["vida"] + d)
    gana = any(p["vida"] > 0 for p in P) and not any(e["vida"] > 0 for e in E)
    caidos = sum(1 for p in P if p["vida"] <= 0)
    perdido = sum(min(p["max"], p["max"] - max(0, p["vida"])) for p in P) / sum(p["max"] for p in P)
    return gana, asalto, caidos, perdido

def evaluar(pjs, enemigos, n, debilidad=True):
    res = [combate(pjs, enemigos, debilidad) for _ in range(n)]
    return dict(victoria=sum(r[0] for r in res) / n, asaltos=statistics.mean(r[1] for r in res),
                caidos=statistics.mean(r[2] for r in res), perdido=statistics.mean(r[3] for r in res))

def umbral(b, copias, n, debilidad=True, objetivo=0.85):
    for L in range(1, 11):
        if evaluar(grupo(L), [criatura(b)] * copias, n, debilidad)["victoria"] >= objetivo:
            return L
    return 11

def medible(b): return not b["nombre"].startswith("Aliado") and b["nivel"] <= 10

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--n", type=int, default=1500); ap.add_argument("--md")
    a = ap.parse_args()
    filas, avisos = [], []
    for b in [b for b in C.BESTIARIO if medible(b)]:
        N = b["nivel"]
        k = 4 if N <= 5 else 2
        L4, L2, L1 = (umbral(b, c, a.n // 3) for c in (4, 2, 1))
        Ls = umbral(b, k, a.n // 3, debilidad=False) if "Resistencia:" in b["notas"] else None
        Lr = min(10, N)
        e = evaluar(grupo(Lr), [criatura(b)] * k, a.n)
        filas.append((b["nombre"], N, L4, L2, L1, Ls, Lr, k, e))
        if N <= 5 and abs(L4 - N) > 1: avisos.append(f"{b['nombre']}: cuatro piden grupo de nivel {L4 if L4 < 11 else '>10'} (se espera {N}±1)")
        if N >= 6 and not (N - 2 <= L2 <= N + 1): avisos.append(f"{b['nombre']}: dos piden grupo de nivel {L2 if L2 < 11 else '>10'} (se espera {N - 2}–{min(10, N + 1)})")
        if N >= 5 and not (N - 5 <= L1 <= N - 2): avisos.append(f"{b['nombre']}: sola pide grupo de nivel {L1} (se espera {max(1, N - 5)}–{N - 2})")
    fmt = lambda L: "—" if L is None else ">10" if L >= 11 else str(L)
    out = ["| Criatura | Nivel | 4 criaturas | 2 criaturas | 1 criatura | Sin debilidad | Prueba: grupo | Victoria | Asaltos | PV perdidos | Caídos |",
           "|---|---|---|---|---|---|---|---|---|---|---|"]
    for nombre, N, L4, L2, L1, Ls, Lr, k, e in filas:
        out.append(f"| {nombre} | {N} | {fmt(L4)} | {fmt(L2)} | {fmt(L1)} | {fmt(Ls)} | nivel {Lr} contra {k} | {e['victoria']:.0%} | {e['asaltos']:.1f} | {e['perdido']:.0%} | {e['caidos']:.1f} |")
    texto = "\n".join(out)
    print(texto)
    print("\nAvisos:", *(avisos or ["ninguno"]), sep="\n- ")
    if a.md: open(a.md, "w").write(texto + "\n")
    return 1 if avisos else 0

if __name__ == "__main__":
    sys.exit(main())
