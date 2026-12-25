# Calculadora de criaturas equilibradas

La Forja (sección **Compendios**) propone ATQ, PV, DEF, daño y prueba de horror para una criatura a partir de su **nivel** (0-12) y su **papel**, y la crea en el bestiario de la ambientación con un clic.

| Papel | Para qué sirve |
|---|---|
| Esbirro | Vale por media criatura: para rellenar o ir en grupo (ocho equivalen a cuatro normales). |
| Normal | Cuatro de su nivel son un combate justo para cuatro personajes de ese nivel. |
| Élite | Vale por dos criaturas normales. |
| Jefe | Puede enfrentarse sola a cuatro personajes de su nivel: ataca dos veces por turno. |

![La calculadora en la Forja](capturas/forja-criaturas.png)

## De dónde salen las cifras

`module/config/equilibrio.mjs` no usa una fórmula inventada: los PV de cada papel y nivel se calibraron con `tools/equilibrio_calibrar.py`, que busca por bisección los PV con los que un grupo de cuatro personajes de ese nivel gana alrededor del 88 % de los combates. Después se suavizaron para que nunca bajen al subir de nivel. El grupo de prueba es el de Viejo Misterio, sin armadura pesada: el caso más exigente.

En Vieja Escuela el ATQ de las criaturas sube un punto por nivel y la defensa de los personajes casi no cambia. Por eso, desde el nivel 5, el daño y los PV crecen despacio: la precisión ya las hace más peligrosas.

`tools/equilibrio_simular.py` comprueba la tabla entera (criterio: el grupo necesario está a ±1 nivel). `node tools/comprobar.mjs` vigila que los valores sean válidos y que los PV no bajen nunca. Resultado (`--n 1000`, sin avisos):

| Papel | Nivel | ATQ | PV | DEF | Daño | Copias | Grupo necesario |
|---|---|---|---|---|---|---|---|
| esbirro | 1 | 1 | 5 | 10 | 1d3 | 8 | 1 |
| esbirro | 2 | 2 | 7 | 11 | 1d4 | 8 | 2 |
| esbirro | 3 | 3 | 7 | 11 | 1d6 | 8 | 3 |
| esbirro | 4 | 4 | 7 | 12 | 1d6+1 | 8 | 5 |
| esbirro | 5 | 5 | 8 | 12 | 1d8 | 8 | 6 |
| esbirro | 6 | 6 | 8 | 13 | 1d8 | 8 | 6 |
| esbirro | 7 | 7 | 8 | 13 | 1d8+1 | 8 | 8 |
| esbirro | 8 | 8 | 9 | 14 | 1d8+1 | 8 | 9 |
| esbirro | 9 | 9 | 9 | 14 | 1d10 | 8 | 9 |
| esbirro | 10 | 10 | 10 | 15 | 1d10 | 8 | 10 |
| normal | 1 | 1 | 10 | 11 | 1d6 | 4 | 1 |
| normal | 2 | 2 | 15 | 12 | 1d6+1 | 4 | 2 |
| normal | 3 | 3 | 20 | 12 | 1d8 | 4 | 3 |
| normal | 4 | 4 | 22 | 13 | 1d8+1 | 4 | 4 |
| normal | 5 | 5 | 25 | 13 | 1d10 | 4 | 5 |
| normal | 6 | 6 | 26 | 14 | 1d10 | 4 | 6 |
| normal | 7 | 7 | 26 | 14 | 1d10+1 | 4 | 7 |
| normal | 8 | 8 | 26 | 15 | 1d10+1 | 4 | 7 |
| normal | 9 | 9 | 26 | 15 | 2d6+2 | 4 | 10 |
| normal | 10 | 10 | 28 | 16 | 2d6+2 | 4 | >10 |
| elite | 1 | 1 | 30 | 12 | 1d6+1 | 2 | 1 |
| elite | 2 | 2 | 52 | 13 | 1d8 | 2 | 2 |
| elite | 3 | 3 | 62 | 13 | 1d8+1 | 2 | 3 |
| elite | 4 | 4 | 72 | 14 | 1d10 | 2 | 4 |
| elite | 5 | 5 | 76 | 14 | 1d10+1 | 2 | 5 |
| elite | 6 | 6 | 80 | 15 | 1d10+1 | 2 | 6 |
| elite | 7 | 7 | 80 | 15 | 2d6+2 | 2 | 8 |
| elite | 8 | 8 | 82 | 16 | 2d6+2 | 2 | 9 |
| elite | 9 | 9 | 82 | 16 | 2d8+1 | 2 | 10 |
| elite | 10 | 10 | 84 | 17 | 2d8+1 | 2 | >10 |
| jefe | 1 | 1 | 60 | 12 | 1d6 ×2 | 1 | 1 |
| jefe | 2 | 2 | 84 | 13 | 1d6+1 ×2 | 1 | 2 |
| jefe | 3 | 3 | 112 | 13 | 1d8 ×2 | 1 | 3 |
| jefe | 4 | 4 | 120 | 14 | 1d8+1 ×2 | 1 | 5 |
| jefe | 5 | 5 | 132 | 14 | 1d10 ×2 | 1 | 5 |
| jefe | 6 | 6 | 138 | 15 | 1d10 ×2 | 1 | 6 |
| jefe | 7 | 7 | 140 | 15 | 1d10+1 ×2 | 1 | 7 |
| jefe | 8 | 8 | 142 | 16 | 1d10+1 ×2 | 1 | 8 |
| jefe | 9 | 9 | 142 | 16 | 2d6+2 ×2 | 1 | 10 |
| jefe | 10 | 10 | 144 | 17 | 2d6+2 ×2 | 1 | >10 |
