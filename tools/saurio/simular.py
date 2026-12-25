#!/usr/bin/env python3
"""Simulador de combates de Viejo Saurio con las reglas de Vieja Escuela.

Modelo (el mismo que aplica el sistema en Foundry):
- Ataque: d20 + ATQ contra la DEF del objetivo; 20 natural impacta siempre y hace el daño máximo; 1 natural falla.
- PJ: ATQ de su senda + modificador (+1 en su atributo principal). DEF = 10 + DES + protección.
  PV iniciales = máximo del dado de golpe + CON (0); +media del dado por nivel.
- Furia: 1 + nivel/3 usos por combate; cada uso da ventaja en un ataque (el Bruto suma +2 al daño).
- El Hablahumos gasta Aliento en Cerrar heridas (1d6 + nivel) sobre un aliado por debajo de la mitad.
- Iniciativa aleatoria por asalto. Los PJ concentran sus golpes en el enemigo con menos PV; las bestias atacan al azar.
- Un PJ a 0 PV queda fuera de combate (caído, no necesariamente muerto).
Uso: python3 simular.py [--n 4000] [--md salida.md]
"""
import argparse, random, re, statistics, sys
import contenido as C

R = random.Random(20261225)

def dados(expr, maximo=False):
    expr = expr.replace(" ", "")
    if not re.match(r"^\d*d\d+([+-]\d+)?$|^\d+$", expr): return 0
    if "d" not in expr: return int(expr)
    m = re.match(r"^(\d*)d(\d+)([+-]\d+)?$", expr)
    n, c, b = int(m.group(1) or 1), int(m.group(2)), int(m.group(3) or 0)
    return (n * c if maximo else sum(R.randint(1, c) for _ in range(n))) + b

def media(expr):
    m = re.match(r"^(\d*)d(\d+)([+-]\d+)?$", expr.replace(" ", ""))
    return int(m.group(1) or 1) * (int(m.group(2)) + 1) / 2 + int(m.group(3) or 0) if m else 0

PROG = {c["nombre"]: c.get("prog") for c in C.CLASES}

def pj(senda, nivel):
    fila = PROG[senda][nivel - 1]
    furia = 1 + nivel // 3
    if senda == "Bruto":       # FUE 15, gran hacha 1d8+1, Brazo de roca, pieles gruesas, hueso ancho
        return dict(nombre="Bruto", atq=fila["atq"] + 1, def_=12, pv=10 + (nivel - 1) * 5.5 + nivel, dano="1d8+1", bono=1, furia=furia, furiaDano=2)
    if senda == "Cazadora":    # DES 15, lanza 1d6, pieles curtidas
        return dict(nombre="Cazadora", atq=fila["atq"] + 1, def_=12, pv=8 + (nivel - 1) * 4.5, dano="1d6", bono=0, furia=furia, furiaDano=0)
    if senda == "Batidor":     # DES 15, cuchillo 1d4, +1d6 en el primer ataque (Pasos de humo / Emboscada), hijo del árbol
        return dict(nombre="Batidor", atq=fila["atq"] + 1, def_=13, pv=6 + (nivel - 1) * 3.5, dano="1d4", bono=0, furia=furia, furiaDano=0, emboscada=True)
    if senda == "Hablahumos":  # SAB 15, garrote 1d6, sin protección
        return dict(nombre="Hablahumos", atq=fila["atq"], def_=11, pv=6 + (nivel - 1) * 3.5, dano="1d6", bono=0, furia=furia, furiaDano=0,
                    aliento=fila["ali"] + 1, cura=nivel)
    raise KeyError(senda)

def partida(nivel):
    return [pj(s, nivel) for s in ("Bruto", "Cazadora", "Batidor", "Hablahumos")]

def bestia(b):
    ataques = []
    for a in b["ataques"]:
        d = a["dano"]
        if media(d) <= 0: continue
        notas = (a.get("notas") or "").lower()
        if "solo a quien" in notas: continue          # constricción: requiere presa
        area = "adyacentes" in notas
        ataques.append((d, area))
    return dict(nombre=b["nombre"], atq=b["atq"], def_=b["def"], pv=b["pv"], ataques=ataques)

def golpe(atq, def_, ventaja=False):
    n = max(R.randint(1, 20), R.randint(1, 20)) if ventaja else R.randint(1, 20)
    if n == 20: return 2
    if n == 1: return 0
    return 1 if n + atq >= def_ else 0

def combate(pjs, bestias, max_asaltos=30):
    P = [dict(p, vida=p["pv"], max=p["pv"]) for p in pjs]
    B = [dict(b, vida=b["pv"]) for b in bestias]
    asalto = 0
    while asalto < max_asaltos and any(p["vida"] > 0 for p in P) and any(b["vida"] > 0 for b in B):
        asalto += 1
        orden = [(R.random(), "p", x) for x in P] + [(R.random(), "b", x) for x in B]
        for _, lado, x in sorted(orden, reverse=True):
            if x["vida"] <= 0: continue
            vivosP = [p for p in P if p["vida"] > 0]; vivosB = [b for b in B if b["vida"] > 0]
            if not vivosP or not vivosB: break
            if lado == "p":
                # Hablahumos: cura si alguien está por debajo de la mitad
                if x.get("aliento", 0) > 0:
                    herido = min(vivosP, key=lambda p: p["vida"] / p["max"])
                    if herido["vida"] < herido["max"] / 2:
                        herido["vida"] = min(herido["max"], herido["vida"] + dados("1d6") + x["cura"]); x["aliento"] -= 1
                        continue
                obj = min(vivosB, key=lambda b: b["vida"])
                usa_furia = x["furia"] > 0
                if usa_furia: x["furia"] -= 1
                r = golpe(x["atq"], obj["def_"], ventaja=usa_furia)
                if r:
                    d = dados(x["dano"], maximo=(r == 2)) + x["bono"] + (x["furiaDano"] if usa_furia else 0)
                    if x.get("emboscada") and asalto == 1: d += dados("1d6")
                    obj["vida"] -= max(1, d)
            else:
                for dano, area in x["ataques"]:
                    vivosP = [p for p in P if p["vida"] > 0]
                    if not vivosP: break
                    objetivos = R.sample(vivosP, min(2, len(vivosP))) if area else [R.choice(vivosP)]
                    for o in objetivos:
                        r = golpe(x["atq"], o["def_"])
                        if r: o["vida"] -= max(1, dados(dano, maximo=(r == 2)))
    gana = any(p["vida"] > 0 for p in P) and not any(b["vida"] > 0 for b in B)
    caidos = sum(1 for p in P if p["vida"] <= 0)
    perdido = sum(min(p["max"], p["max"] - max(0, p["vida"])) for p in P) / sum(p["max"] for p in P)
    return gana, asalto, caidos, perdido

def evaluar(pjs, bestias, n):
    res = [combate(pjs, bestias) for _ in range(n)]
    return dict(victoria=sum(r[0] for r in res) / n, asaltos=statistics.mean(r[1] for r in res),
                caidos=statistics.mean(r[2] for r in res), perdido=statistics.mean(r[3] for r in res),
                tpk=sum(1 for r in res if r[2] == 4) / n)

def umbral(b, copias, n, objetivo=0.85):
    """Nivel mínimo de la partida (1-10) que gana con al menos `objetivo` de probabilidad; 11 si ninguno."""
    for L in range(1, 11):
        if evaluar(partida(L), [bestia(b)] * copias, n)["victoria"] >= objetivo:
            return L
    return 11

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--n", type=int, default=1500); ap.add_argument("--md")
    a = ap.parse_args()
    bes = [b for b in C.BESTIARIO if not b["nombre"].startswith("Compañera")]
    filas, avisos = [], []
    for b in bes:
        N = b["nivel"]
        L4 = umbral(b, 4, a.n // 3)
        L2 = umbral(b, 2, a.n // 3)
        L1 = umbral(b, 1, a.n // 3)
        # Comprobación detallada en el nivel de partida igual al de la criatura
        Lr = min(10, max(1, N))
        e = evaluar(partida(Lr), [bestia(b)] * (4 if N <= 5 else 2), a.n)
        filas.append((b["nombre"], N, L4, L2, L1, Lr, e))
        if N <= 10:
            if N <= 5 and abs(L4 - N) > 1: avisos.append(f"{b['nombre']}: cuatro de ellas piden partida de nivel {L4 if L4 < 11 else '>10'} (se espera {N}±1)")
            if N >= 6 and not (N - 2 <= L2 <= N + 1): avisos.append(f"{b['nombre']}: dos de ellas piden partida de nivel {L2 if L2 < 11 else '>10'} (se espera {N-2}–{min(10, N+1)})")
            if N >= 5 and not (N - 5 <= L1 <= N - 2): avisos.append(f"{b['nombre']}: sola pide partida de nivel {L1} (se espera {max(1, N-5)}–{N-2})")
    fmt = lambda L: "—" if L >= 11 else str(L)
    out = ["| Criatura | Nivel | 4 criaturas | 2 criaturas | 1 criatura | Prueba: partida | Victoria | Asaltos | PV perdidos | Caídos |",
           "|---|---|---|---|---|---|---|---|---|---|"]
    for nombre, N, L4, L2, L1, Lr, e in filas:
        out.append(f"| {nombre} | {N} | {fmt(L4)} | {fmt(L2)} | {fmt(L1)} | nivel {Lr} contra {4 if N <= 5 else 2} | {e['victoria']:.0%} | {e['asaltos']:.1f} | {e['perdido']:.0%} | {e['caidos']:.1f} |")
    texto = "\n".join(out)
    print(texto)
    print("\nAvisos:", *(avisos or ["ninguno"]), sep="\n- ")
    if a.md:
        open(a.md, "w").write(texto + "\n")
    return 1 if avisos else 0

if __name__ == "__main__":
    sys.exit(main())
