#!/usr/bin/env python3
"""Comprueba con simulaciones las criaturas que propone module/config/equilibrio.mjs (la calculadora de la Forja).

Usa el grupo y el motor de combate de tools/misterio/simular.py (cuatro personajes sin armadura pesada: el caso más exigente).
Criterios, los mismos que en los bestiarios:
- normal: cuatro de nivel N (dos desde el nivel 6) piden un grupo de nivel N ± 1;
- élite: dos de nivel N (una desde el nivel 6) piden N ± 1;
- jefe: uno de nivel N pide N ± 1;
- esbirro: ocho de nivel N (cuatro desde el nivel 6) piden N ± 1.
Uso: python3 tools/equilibrio_simular.py [--n 600]
"""
import argparse, json, os, subprocess, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, "misterio"))
import simular as S

COPIAS = {"esbirro": (8, 8), "normal": (4, 4), "elite": (2, 2), "jefe": (1, 1)}

def propuestas():
    js = ("import('" + os.path.join(AQUI, "..", "module", "config", "equilibrio.mjs") + "').then(m => console.log(JSON.stringify("
          "Object.keys(m.PAPELES).flatMap(p => Array.from({length: 10}, (_, i) => m.criaturaEquilibrada(i + 1, p))))))")
    return json.loads(subprocess.check_output(["node", "-e", js]))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--n", type=int, default=600); a = ap.parse_args()
    avisos, filas = [], []
    for c in propuestas():
        N, papel = c["nivel"], c["papel"]
        k = COPIAS[papel][0 if N <= 5 else 1]
        bicho = dict(nombre=f"{papel} {N}", atq=c["atq"], def_=c["def"], pv=c["pv"], principal=(c["dano"], False, False, False),
                     especial=None, resistente=False, ataques=c["ataques"])
        L = next((L for L in range(1, 11) if S.evaluar(S.grupo(L), [bicho] * k, a.n)["victoria"] >= .85), 11)
        filas.append(f"| {papel} | {N} | {c['atq']} | {c['pv']} | {c['def']} | {c['dano']}{' ×2' if c['ataques'] > 1 else ''} | {k} | {L if L < 11 else '>10'} |")
        if abs(L - N) > 1: avisos.append(f"{papel} {N}: {k} piden grupo de nivel {L if L < 11 else '>10'}")
    print("| Papel | Nivel | ATQ | PV | DEF | Daño | Copias | Grupo necesario |\n|---|---|---|---|---|---|---|---|")
    print("\n".join(filas))
    print("\nAvisos:", *(avisos or ["ninguno"]), sep="\n- ")
    return 1 if avisos else 0

if __name__ == "__main__":
    sys.exit(main())
