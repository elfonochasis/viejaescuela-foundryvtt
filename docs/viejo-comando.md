# Viejo Comando

Ambientación de **cine de acción** para Vieja Escuela, hecha con la Forja. Sois un equipo de veteranos (exmilitares de fuerzas especiales, agentes de unidades de asalto, mercenarios y exespías) que acepta los trabajos que nadie más quiere: rescates imposibles, golpes contra cárteles y dictadores y misiones que oficialmente nunca ocurrieron. Toma el tono de las películas de acción de los 80 y 90 y de los equipos de mercenarios, comandos y unidades tácticas del cine, con reglas, nombres y textos propios: no copia personajes, escenas ni frases de ninguna película.

![Viejo Comando: hoja, chat y PNJ](capturas/comando.png)

## Instalación

| Archivo | Cómo se usa |
|---|---|
| `ambientaciones-forja/viejo-comando/viejo-comando.json` | Paquete de la Forja: **Forja → Importar**. Crea la ambientación y sus 7 compendios de mundo. |
| `ambientaciones-forja/viejo-comando/ve-comando.zip` | Módulo de Foundry: descomprímelo en `Data/modules/ve-comando`, actívalo y elige «Viejo Comando» en el selector de juego. |

El tema visual, las tipografías y los iconos viajan con el sistema. El libro en PDF (`viejo-comando.pdf`, A5, 33 páginas) se genera con **Forja → Exportar → Libro en PDF** o con `node tools/pdf_ambientacion.mjs ambientaciones-forja/viejo-comando/viejo-comando.json`.

## Qué trae

- **Tema propio, «Carátula de VHS de acción»**:
  - **Cabecera:** franja negra con un cielo de atardecer en llamas; el retrato en un marco blanco inclinado; el nombre en letra militar de plantilla con sombra dura; el reparto («como ASALTANTE»); los datos escritos a rotulador en la **etiqueta blanca de la cinta**; y **estrellas de crítica** para el nivel.
  - **Resto de la hoja:** barra lateral negra con la pestaña activa naranja cortada en diagonal; títulos con franja de velocidad naranja y amarilla; estadísticas como cajas de munición estarcidas; recursos como segmentos de cargador; y tarjetas de chat con cabecera negra.
  - **Letras:** **Black Ops One**, **Saira Condensed** y **Archivo**, añadidas también a la Forja.
- **Personajes**: 4 orígenes (Fuerzas especiales, Unidad de asalto, Mercenario, Exagente) y 6 especialidades: **Asaltante** (d10), **Pesado** (d10), **Tirador** (d8), **Artificiero** (d8), **Técnico** (d6, intrusiones) y **Sanitario** (d8).
- **Recursos**: *Adrenalina* (1 + nivel/2 por sesión: repetir, actuar dos veces o quedarse a 1 PV; se recupera con frases lapidarias) y *Batería* del Técnico.
- **Habilidades**: **Radar**, **Labia**, **Cacharreo**, **Inteligencia**, **Encubierto** y **Terreno** (los seis ámbitos de siempre).
- **Reglas del sistema activadas**: selector de fuego (TT, RF, FA), dado de munición, cobertura parcial (+4), defensa en carrera (+2), ventaja extrema e iniciativa 1d20 + DES. Sin salud mental: aquí nadie duda.
- **51 talentos**, **9 intrusiones** (cámaras en bucle, apagón, torreta amiga, satélite…), **16 armas** (del tomahawk al lanzacohetes), **3 protecciones** y **19 objetos** (C4, granadas aturdidoras, visión nocturna, paracaídas… y el puro de la victoria). La moneda son los dólares.
- **Bestiario** de 18 enemigos y 3 aliados:
  - **carne de cañón** que cae al primer impacto;
  - profesionales: guardaespaldas, sicario en moto, francotirador, asesina de las sombras, comando de élite, todoterreno artillado y lancha;
  - un helicóptero artillado como obstáculo;
  - **3 jefes** que atacan dos veces por turno: exagente traidor, jefe del cártel y general renegado.
- **6 tablas**: el encargo, complicaciones, escenarios, persecución, el villano y frases lapidarias propias para inspirarse.
- **9 páginas de reglas**: carne de cañón, Adrenalina, montaje de preparación, selector de fuego, coberturas, persecuciones, jefes, heridas y balance.
- **Diario «Guía del equipo».**

## Cómo se juega una misión

Encargo → inteligencia y **montaje de preparación** (cada operador describe su escena y gana ventaja en una tirada) → infiltración → todo se tuerce → clímax con el jefe → la salida.

## Balance

`tools/comando/simular.py` parte del simulador de Viejo Conflicto, que juega con el selector de fuego y el dado de munición igual que Foundry:
- **El equipo:** Asaltante con fusil de asalto en ráfaga, Pesado con ametralladora ligera en automático, Tirador con fusil de francotirador y Sanitario con subfusil y botiquín, todos con chaleco.
- **Los jefes** atacan dos veces por turno.
- **La Adrenalina no se simula**: queda como margen a favor del equipo.

Criterios: hasta nivel 5, cuatro enemigos de nivel N piden un equipo de nivel N ± 1; desde nivel 6, dos enemigos piden N − 2 a N + 1; un jefe de nivel N, solo, pide un equipo de nivel N ± 1.

Los valores de partida salieron de la nueva **calculadora de criaturas** de la Forja. En la primera pasada salieron dos tipos de fallo:
- **Demasiado fuertes:** el mercenario rival y el todoterreno.
- **Demasiado blandos:** los tres jefes, el gigantón, la lancha y la asesina.

Se ajustaron PV, defensa y daño. Resultado (`python3 tools/comando/simular.py --n 1500`, sin avisos):

| Enemigo | Nivel | 4 enemigos | 2 enemigos | 1 enemigo | Prueba: equipo | Victoria | Asaltos | PV perdidos | Caídos |
|---|---|---|---|---|---|---|---|---|---|
| Esbirro armado | 1 | 1 | 1 | 1 | nivel 1 contra 4 | 100% | 2.0 | 10% | 0.1 |
| Guardia de seguridad | 1 | 1 | 1 | 1 | nivel 1 contra 4 | 100% | 2.3 | 12% | 0.1 |
| Pistolero del cártel | 1 | 1 | 1 | 1 | nivel 1 contra 4 | 99% | 2.5 | 21% | 0.5 |
| Perro de ataque | 2 | 1 | 1 | 1 | nivel 2 contra 4 | 100% | 3.0 | 16% | 0.0 |
| Miliciano | 2 | 3 | 2 | 1 | nivel 2 contra 4 | 49% | 3.5 | 81% | 2.7 |
| Guardaespaldas | 3 | 2 | 1 | 1 | nivel 3 contra 4 | 100% | 3.4 | 20% | 0.1 |
| Sicario en moto | 3 | 3 | 1 | 1 | nivel 3 contra 4 | 97% | 3.7 | 34% | 0.6 |
| Francotirador enemigo | 4 | 3 | 2 | 1 | nivel 4 contra 4 | 99% | 4.4 | 28% | 0.2 |
| Mercenario rival | 4 | 5 | 2 | 1 | nivel 4 contra 4 | 84% | 5.1 | 62% | 1.3 |
| Asesina de las sombras | 5 | 6 | 3 | 2 | nivel 5 contra 4 | 80% | 8.1 | 58% | 1.2 |
| Todoterreno artillado | 5 | 5 | 3 | 1 | nivel 5 contra 4 | 88% | 5.4 | 50% | 1.0 |
| Gigantón | 6 | — | 5 | 3 | nivel 6 contra 2 | 98% | 5.8 | 35% | 0.4 |
| Comando de élite enemigo | 6 | 10 | 5 | 2 | nivel 6 contra 2 | 98% | 3.8 | 34% | 0.4 |
| Lancha patrullera | 6 | — | 6 | 3 | nivel 6 contra 2 | 95% | 5.2 | 39% | 0.7 |
| Exagente traidor (jefe) | 5 | — | 8 | 4 | nivel 5 contra 1 | 99% | 5.1 | 33% | 0.2 |
| Jefe del cártel (jefe) | 7 | — | — | 7 | nivel 7 contra 1 | 93% | 6.5 | 51% | 0.8 |
| General renegado (jefe) | 9 | — | — | 9 | nivel 9 contra 1 | 89% | 6.2 | 57% | 1.1 |

«4 / 2 / 1 enemigos» es el nivel de equipo que gana al menos el 85 % de los combates. El helicóptero y los aliados no se miden.

## Regenerar

```bash
GAME_ICONS=/ruta/a/game-icons python3 tools/construir_paquete.py tools/comando
python3 tools/comando/simular.py --n 1500
node tools/probar_paquete.mjs ambientaciones-forja/viejo-comando/viejo-comando.json
node tools/pdf_ambientacion.mjs ambientaciones-forja/viejo-comando/viejo-comando.json
```
