# Viejo Saurio

Ambientación de **supervivencia prehistórica salvaje** para Vieja Escuela, creada con la Forja: personas que aún no tienen palabras, fuego recién robado al rayo y lagartos del tamaño de montañas. Bebe del tono de la serie de animación *Primal* (un mundo casi sin diálogo, brutal, donde un humano y una bestia aprenden a confiar) y del juego OSR *Primal Quest* (humanos y dinosaurios a la vez, el sílex y el fuego como tecnología punta, trueque en lugar de monedas, tablas de reacción y de encuentros).

Solo se toma el **género**: todos los nombres, textos, reglas y criaturas son originales.

![Viejo Saurio: hoja, chat y PNJ](capturas/saurio.png)

## Instalación

Hay dos formas, las dos en `ambientaciones-forja/viejo-saurio/`:

| Archivo | Cómo se usa |
|---|---|
| `viejo-saurio.json` | Paquete de la Forja. En un mundo de Vieja Escuela: **Forja → Importar** y elige el archivo. Crea la ambientación y sus 7 compendios de mundo. |
| `ve-saurio.zip` | Módulo de Foundry. Descomprímelo en `Data/modules/ve-saurio` (o instálalo como módulo propio), actívalo y elige «Viejo Saurio» en el selector de juego. La primera vez ofrece crear los compendios. |

Los iconos (`icons/saurio/`) y el emblema viajan con el sistema, así que hace falta una versión del sistema que los incluya.

El libro completo en PDF (`ambientaciones-forja/viejo-saurio/viejo-saurio.pdf`) se genera con **Forja → Exportar → Libro en PDF** o con `node tools/pdf_ambientacion.mjs ambientaciones-forja/viejo-saurio/viejo-saurio.json`.

## Qué trae

- **Aspecto**: tema propio, **Pintura rupestre**: pared de arenisca, ocre rojo y carbón; cabecera con el nombre del juego, mano en negativo tras el retrato, muescas de nivel y estadísticas en cantos rodados; barra lateral de basalto con iconos propios en cada pestaña y tarjetas de chat como lajas de piedra. La experiencia se llama *Hazañas*.
- **Personajes**: 3 linajes (Gente de hueso ancho, de paso largo y del árbol) y 5 sendas: **Bruto** (d10), **Cazadora** (d8), **Batidor** (d6), **Hablahumos** (d6, ritos) y **Amigo de bestias** (d8, con una bestia compañera que crece con él).
- **Recursos**: *Furia* (ventaja en ataques, FUE o miedo; 1 + nivel/3 por descanso) y *Aliento* para los ritos del humo.
- **Habilidades** que cubren los seis ámbitos de siempre con nombres de la edad de piedra: **Instinto** (percepción), **Clan** (trato, engaño y trueque), **Maña** (trabajos manuales, trampas, hurto), **Memoria** (saber, remedios, augurios), **Sombra** (sigilo y emboscadas) y **Monte** (supervivencia). Mismos puntos y máximos que el resto de juegos.
- **Diario «Guía del Salvaje»** en el compendio de referencia: bienvenida y tono, cómo es una partida, sendas y bestia compañera, consejos para el Narrador y la guía de reglas que genera la Forja.
- **41 talentos**, **10 ritos**, **14 armas**, **5 protecciones**, **16 objetos** de supervivencia con dado de uso (antorchas, carne ahumada, odre…).
- **Bestiario** de 24 criaturas (de un enjambre de compsos al Coloso de ceniza) y 4 bestias compañeras. Las más terribles provocan pruebas de horror.
- **6 tablas** (encuentros en llanura y selva, peligros del camino, reacción de las bestias, botín de la presa, augurios del humo) y un diario con 8 páginas de reglas: fuego y sílex, hambre, sed y frío, trueque, la bestia compañera, pavor ante lo gigante, criaturas enormes, cazar y despiezar y el balance del bestiario.

## Evaluación del sistema base

Antes de escribir cifras se midió Vieja Escuela (revisada), que es la referencia del resto de juegos:

| | Nivel 1 | Nivel 5 | Nivel 10 |
|---|---|---|---|
| ATQ del Guerrero | +0 | +2 | +7 |
| PNJ «generado» (ATQ, PV, DEF) | 1, 1d8, 11 | 5, 5d8, 11 | 10, 10d8, 11 |

Las armas van de 1d4 a 1d10 y las armaduras de +2 (cuero) a +6 (placas). En la Edad de Piedra no hay metal, así que Viejo Saurio recorta el techo: armas de 1d2 a 1d10, protecciones de +1 a +3. A cambio, la Furia da ventaja varias veces por combate y el Hablahumos cura.

## Balance del bestiario

`tools/saurio/simular.py` enfrenta a una partida tipo (Bruto, Cazadora, Batidor y Hablahumos, construidos con las tablas de progresión de la ambientación) contra cada criatura con las reglas del motor de tiradas: d20 + ATQ contra DEF, 20 natural impacta con daño máximo, 1 natural falla, Furia con ventaja y curación con Aliento. Cada caso se juega cientos de veces.

Para cada criatura busca el **nivel mínimo de partida que gana al menos el 85 % de los combates** contra 4, 2 o 1 de ellas, y avisa si se sale de lo esperado:

- hasta nivel 5, cuatro criaturas de nivel N piden una partida de nivel N ± 1;
- desde nivel 6, dos criaturas de nivel N piden una partida de nivel N − 2 a N + 1;
- desde nivel 5, una criatura sola de nivel N es un **jefe** para una partida de nivel N − 5 a N − 2.

El Coloso de ceniza (nivel 12) es una leyenda: no está pensado para derrotarse en combate.

La primera pasada suspendió: las bestias con dos ataques de nivel medio (garra de hoz, tigre, oso, joven tirano) ganaban a la partida de su nivel más de la mitad de las veces, y el cuello largo era imbatible. Se bajaron los dados de daño, se repartieron los ataques dobles y se recortaron PV. Resultado final (`python3 tools/saurio/simular.py --n 1500`, sin avisos):

| Criatura | Nivel | 4 criaturas | 2 criaturas | 1 criatura | Prueba: partida | Victoria | Asaltos | PV perdidos | Caídos |
|---|---|---|---|---|---|---|---|---|---|
| Enjambre de compsos | 1 | 2 | 1 | 1 | nivel 1 contra 4 | 82% | 4.6 | 54% | 1.4 |
| Carroñero alado | 1 | 1 | 1 | 1 | nivel 1 contra 4 | 94% | 4.1 | 33% | 0.8 |
| Rapaz de los juncos | 2 | 3 | 1 | 1 | nivel 2 contra 4 | 81% | 6.2 | 55% | 1.3 |
| Lobo terrible | 2 | 2 | 1 | 1 | nivel 2 contra 4 | 98% | 6.0 | 30% | 0.3 |
| Murciélago sanguino | 2 | 2 | 1 | 1 | nivel 2 contra 4 | 98% | 5.5 | 28% | 0.3 |
| Simio de la niebla | 2 | 3 | 1 | 1 | nivel 2 contra 4 | 84% | 5.7 | 54% | 1.2 |
| Infectado de la fiebre verde | 2 | 2 | 1 | 1 | nivel 2 contra 4 | 99% | 5.5 | 27% | 0.3 |
| Serpiente del río | 3 | 3 | 1 | 1 | nivel 3 contra 4 | 97% | 6.6 | 35% | 0.5 |
| Cazador de la tribu rival | 1 | 1 | 1 | 1 | nivel 1 contra 4 | 95% | 3.8 | 30% | 0.7 |
| Guerrero veterano del clan | 3 | 4 | 2 | 1 | nivel 3 contra 4 | 83% | 7.7 | 54% | 1.3 |
| Hablahumos enemigo | 4 | 3 | 1 | 1 | nivel 4 contra 4 | 100% | 6.7 | 26% | 0.0 |
| Garra de hoz | 4 | 5 | 2 | 1 | nivel 4 contra 4 | 64% | 9.2 | 72% | 1.8 |
| Terror del cielo | 4 | 4 | 2 | 1 | nivel 4 contra 4 | 97% | 8.7 | 39% | 0.4 |
| Tigre de colmillos de sable | 5 | 6 | 3 | 1 | nivel 5 contra 4 | 60% | 10.4 | 76% | 2.0 |
| Oso cavernario | 5 | 6 | 3 | 1 | nivel 5 contra 4 | 58% | 10.4 | 76% | 2.0 |
| Jefe de guerra | 5 | 5 | 2 | 1 | nivel 5 contra 4 | 86% | 11.3 | 55% | 1.0 |
| Joven tirano | 5 | 6 | 3 | 1 | nivel 5 contra 4 | 61% | 10.8 | 73% | 2.1 |
| Cocodrilo titán | 6 | 9 | 4 | 2 | nivel 6 contra 2 | 100% | 6.6 | 25% | 0.0 |
| Acorazado de cola de maza | 6 | 9 | 5 | 2 | nivel 6 contra 2 | 100% | 7.9 | 28% | 0.1 |
| Cornudo de tres cuernos | 7 | — | 6 | 3 | nivel 7 contra 2 | 100% | 6.8 | 35% | 0.1 |
| Mamut lanudo | 8 | — | 6 | 3 | nivel 8 contra 2 | 100% | 7.3 | 37% | 0.1 |
| Rey tirano | 9 | — | 9 | 4 | nivel 9 contra 2 | 97% | 8.6 | 48% | 0.4 |
| Cuello largo | 10 | — | 10 | 5 | nivel 10 contra 2 | 89% | 7.9 | 65% | 0.9 |
| Coloso de ceniza | 12 | — | — | — | nivel 10 contra 2 | 0% | 4.0 | 100% | 4.0 |

«4 / 2 / 1 criaturas» es el nivel de partida que gana al 85 %; «—» significa que ni una partida de nivel 10 lo consigue. La prueba detallada enfrenta a la partida del nivel de la criatura con 4 (hasta nivel 5) o 2 de ellas.

## Regenerar

```bash
GAME_ICONS=/ruta/a/game-icons python3 tools/construir_paquete.py tools/saurio   # paquete, iconos y diario
python3 tools/saurio/simular.py --n 1500                                        # balance (sale con error si hay avisos)
node tools/probar_paquete.mjs ambientaciones-forja/viejo-saurio/viejo-saurio.json   # importa el paquete y el módulo con el código real de la Forja
```
