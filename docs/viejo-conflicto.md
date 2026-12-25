# Viejo Conflicto

Ambientación de **la Segunda Guerra Mundial** para Vieja Escuela, hecha con la Forja: un pelotón pequeño recibe misiones concretas (volar un puente, rescatar a un piloto, aguantar un cruce) tras las líneas o en el frente. Toma el tono del cine bélico de pelotón y de los juegos OSR de comandos, con reglas, nombres y textos propios.

![Viejo Conflicto: hoja, chat y PNJ](capturas/conflicto.png)

## Instalación

| Archivo | Cómo se usa |
|---|---|
| `ambientaciones-forja/viejo-conflicto/viejo-conflicto.json` | Paquete de la Forja: **Forja → Importar**. Crea la ambientación y sus 7 compendios de mundo. |
| `ambientaciones-forja/viejo-conflicto/ve-conflicto.zip` | Módulo de Foundry: descomprímelo en `Data/modules/ve-conflicto`, actívalo y elige «Viejo Conflicto» en el selector de juego. |

El tema visual y los iconos viajan con el sistema.

El libro completo en PDF (`ambientaciones-forja/viejo-conflicto/viejo-conflicto.pdf`) se genera con **Forja → Exportar → Libro en PDF** o con `node tools/pdf_ambientacion.mjs ambientaciones-forja/viejo-conflicto/viejo-conflicto.json`.

## Qué trae

- **Tema propio, «Cartel de los años 40»**: papel crema con trama de imprenta y pliegue, rojo y azul marino; retrato en un sol de rayos, banderín con la especialidad, **placa de identificación** de acero estampado con vida, defensa, nivel y servicio, y **galones** que cuentan el nivel. Estadísticas como cartillas, recursos como cartuchos de latón, barra lateral azul con banderín rojo y tarjetas de chat como partes impresos. Letras Bebas Neue, Barlow Condensed y Libre Franklin.
- **Personajes**: 4 procedencias (Recluta, Veterano, Paracaidista, Partisano) y 6 especialidades: **Fusilero** (d10), **Ametrallador** (d10), **Tirador** (d8), **Sanitario** (d8), **Zapador** (d8) y **Oficial** (d8, da órdenes).
- **Recursos**: *Agallas* (repetir una tirada, 1 + nivel/3 por sesión) y *Órdenes* del Oficial.
- **Habilidades**: **Vigilancia**, **Trato**, **Mecánica**, **Instrucción**, **Infiltración** y **Campaña** (los seis ámbitos de siempre).
- **Reglas del sistema activadas**: selector de fuego (TT, RF, FA), dado de munición, encasquillado, cobertura parcial (+4), defensa en carrera (+2), ventaja extrema, iniciativa 1d20 + DES y estrés de combate (SAB con nerviosismo, pánico, bloqueo y shock).
- **52 talentos**, **8 órdenes**, **16 armas** de la época (de la pala de trinchera al lanzallamas), **3 protecciones** y **19 objetos** (botiquín con dado de uso, morfina, radios, cargas de demolición, minas…). La moneda son los cigarrillos.
- **Bestiario** de 17 enemigos (del centinela al tanque pesado) y 3 aliados. Los blindados y el caza son obstáculos: solo les dañan armas antitanque y explosivos.
- **6 tablas** (encuentros en patrulla, complicaciones, registro, moral enemiga, tras el combate, generador de misiones), **9 páginas de reglas** (cobertura, selector de fuego, supresión, explosivos, blindados, estrés, heridas, misiones y balance) y el **diario «Guía del pelotón»** con la bienvenida, los límites que conviene hablar en la mesa, cómo es una misión, las especialidades y consejos para el Mando, más la guía de reglas que genera la Forja.

## Tratamiento del tema

El juego se refiere al enemigo de forma genérica y no incluye simbología de los regímenes de la época. El diario propone acordar los límites antes de jugar: la guerra es el escenario, no algo que celebrar.

## Balance

`tools/conflicto/simular.py` enfrenta a un pelotón tipo (Fusilero con fusil semiautomático, Ametrallador con ametralladora ligera, Tirador con fusil de precisión y Sanitario con carabina y botiquín) con cada enemigo, usando el selector de fuego y el dado de munición como en Foundry: RF con −2 y dos tiradas de munición, FA con desventaja (salvo *Ráfagas controladas*, desde el nivel 3) y bajada directa del dado, recargas, granadas de una vez por combate con DES contra 13 para la mitad y curas con el botiquín.

Los criterios son los de Viejo Saurio: hasta nivel 5, cuatro enemigos de nivel N piden un pelotón de nivel N ± 1; desde nivel 6, dos enemigos piden N − 2 a N + 1; y uno solo de nivel 5 o más es un encuentro duro para un pelotón de nivel N − 5 a N − 2. La primera pasada dejó al oficial y al comando enemigos demasiado blandos y a varios en el límite; se ajustaron PV, defensa y armas. Resultado (`python3 tools/conflicto/simular.py --n 1500`, sin avisos):

| Enemigo | Nivel | 4 enemigos | 2 enemigos | 1 enemigo | Prueba: pelotón | Victoria | Asaltos | PV perdidos | Caídos |
|---|---|---|---|---|---|---|---|---|---|
| Centinela | 1 | 1 | 1 | 1 | nivel 1 contra 4 | 97% | 2.4 | 25% | 0.7 |
| Soldado de infantería | 2 | 3 | 2 | 1 | nivel 2 contra 4 | 52% | 3.1 | 79% | 2.6 |
| Guardia de retaguardia | 2 | 1 | 1 | 1 | nivel 2 contra 4 | 98% | 3.3 | 24% | 0.4 |
| Perro de guerra | 2 | 1 | 1 | 1 | nivel 2 contra 4 | 99% | 3.5 | 25% | 0.3 |
| Ametrallador enemigo | 3 | 3 | 2 | 1 | nivel 3 contra 4 | 86% | 3.7 | 46% | 1.2 |
| Suboficial | 3 | 4 | 2 | 1 | nivel 3 contra 4 | 66% | 3.4 | 72% | 2.1 |
| Francotirador | 4 | 4 | 2 | 1 | nivel 4 contra 4 | 96% | 4.4 | 36% | 0.6 |
| Granadero de asalto | 4 | 5 | 3 | 1 | nivel 4 contra 4 | 71% | 4.3 | 70% | 1.8 |
| Motocicleta con sidecar | 4 | 4 | 2 | 1 | nivel 4 contra 4 | 90% | 3.9 | 44% | 1.0 |
| Oficial enemigo | 5 | 5 | 2 | 1 | nivel 5 contra 4 | 87% | 5.2 | 48% | 1.0 |
| Dotación de mortero | 5 | 5 | 2 | 1 | nivel 5 contra 4 | 89% | 4.1 | 52% | 0.9 |
| Soldado con lanzallamas | 5 | 6 | 3 | 1 | nivel 5 contra 4 | 77% | 3.9 | 63% | 1.5 |
| Comando enemigo | 6 | 10 | 4 | 2 | nivel 6 contra 2 | 98% | 3.6 | 27% | 0.4 |

Desde la segunda versión, Viejo Conflicto usa el **crítico de máximo ×2** del Salvaje Oeste para los dos bandos (las balas matan) y el estado **En carrera**; la simulación lo incluye. La dotación de mortero bajó a 2d6+1 para compensar.

«4 / 2 / 1 enemigos» es el nivel de pelotón que gana al menos el 85 % de los combates. Los blindados, el caza y los aliados no se miden.

## Regenerar

```bash
GAME_ICONS=/ruta/a/game-icons python3 tools/construir_paquete.py tools/conflicto
python3 tools/conflicto/simular.py --n 1500
node tools/probar_paquete.mjs ambientaciones-forja/viejo-conflicto/viejo-conflicto.json
```
