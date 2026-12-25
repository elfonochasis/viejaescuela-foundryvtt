#!/usr/bin/env python3
"""Calibra los PV de la calculadora de criaturas (module/config/equilibrio.mjs) con el simulador de tools/misterio.
Para cada papel y nivel busca los PV con los que un grupo de cuatro personajes de ese nivel gana ~88 % de los combates
(con el número de copias de tools/equilibrio_simular.py). Imprime la tabla PV que va en equilibrio.mjs.
Uso: python3 tools/equilibrio_calibrar.py [--n 500]"""
import argparse, json, os, subprocess, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, "misterio")); sys.path.insert(0, AQUI)
import simular as S
from equilibrio_simular import COPIAS, propuestas

ap = argparse.ArgumentParser(); ap.add_argument("--n", type=int, default=500); a = ap.parse_args()
tabla = {}
for c in propuestas():
    N, papel = c["nivel"], c["papel"]; k = COPIAS[papel][0 if N <= 5 else 1]
    def vic(pv):
        b = dict(nombre="x", atq=c["atq"], def_=c["def"], pv=pv, principal=(c["dano"], False, False, False), especial=None, resistente=False, ataques=c["ataques"])
        return S.evaluar(S.grupo(N), [b] * k, a.n)["victoria"]
    lo, hi = 1, 400
    while hi - lo > 1:
        m = (lo + hi) // 2
        (lo, hi) = (m, hi) if vic(m) >= .88 else (lo, m)
    tabla.setdefault(papel, []).append(lo)
print(json.dumps(tabla))
