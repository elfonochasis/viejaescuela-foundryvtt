# Viejo Misterio

Ambientación de **horror folclórico en el siglo XIX** para Vieja Escuela, hecha con la Forja. Los socios de la **Linterna**, una sociedad discreta de detectives, médicos, eruditos, clérigos, cazadores y ocultistas, acuden a valles, aldeas y barrios viejos donde la ciencia no tiene respuesta. Allí investigan, descubren qué criatura hay detrás y deciden si expulsarla, destruirla, liberarla o pactar con ella. Toma el tono de juegos y ficciones de investigación sobrenatural decimonónica (horror nórdico de folclore, cazadores victorianos, gótico a lo Poe) y lo lleva al folclore ibérico y europeo de dominio público, con reglas, nombres y textos propios.

![Viejo Misterio: hoja, chat y PNJ](capturas/misterio.png)

## Instalación

| Archivo | Cómo se usa |
|---|---|
| `ambientaciones-forja/viejo-misterio/viejo-misterio.json` | Paquete de la Forja: **Forja → Importar**. Crea la ambientación y sus 7 compendios de mundo. |
| `ambientaciones-forja/viejo-misterio/ve-misterio.zip` | Módulo de Foundry: descomprímelo en `Data/modules/ve-misterio`, actívalo y elige «Viejo Misterio» en el selector de juego. |

El tema visual, las tipografías y los iconos viajan con el sistema. El libro en PDF (`viejo-misterio.pdf`, A5, 37 páginas) se genera con **Forja → Exportar → Libro en PDF** o con `node tools/pdf_ambientacion.mjs ambientaciones-forja/viejo-misterio/viejo-misterio.json`.

## Qué trae

- **Tema propio, «Cuaderno de casos victoriano»**: papel marfil con manchas de óxido, tinta berenjena, rojo sangre de buey y filetes dorados. El retrato va en un **camafeo oval** con marco dorado doble; el oficio, en cursiva de imprenta; vida, defensa, nivel y casos, en una **tarjeta de visita con orla de luto**, y el nivel se cuenta con **lunas crecientes**. Barra lateral como lomo de piel con hierros dorados y cinta de punto de libro, estadísticas en cartelas grabadas, recursos como sellos de lacre y tarjetas de chat con orla negra. Letras **Grenze Gotisch** (títulos), **Cormorant SC** (rótulos) y **Libre Caslon Text** (texto), añadidas también a la Forja.
- **Personajes**: 4 pasados (Superviviente, Heredero maldito, Desterrado, Iluminado) y 6 oficios: **Detective** (d8), **Erudito** (d6), **Médico** (d8), **Ocultista** (d6, ritos), **Cazador** (d10) y **Clérigo** (d8).
- **Recursos**: *Visión* (todos: 1 + nivel/3 por sesión; el Archivero responde con la verdad sobre lo sobrenatural o se repite una prueba de horror) y *Voluntad* del Ocultista.
- **Habilidades**: **Observación**, **Sociedad**, **Oficio**, **Saber**, **Sigilo** e **Intemperie** (los seis ámbitos de siempre).
- **Horror** clásico por SAB (un 6 en la pérdida deja marca permanente), cobertura parcial, ventaja extrema y la moneda de la época: pesetas.
- **52 talentos**, **9 ritos**, **14 armas** (del bastón de estoque a la ballesta, con agua bendita y estaca de fresno), **3 protecciones** y **21 objetos** de investigación y protección (cámara de placas, maletín de médico, láudano, sal, clavos de hierro frío, ruda y espino, balas de plata…).
- **Bestiario** de 22 criaturas y personas (del sectario y el sacamantecas a la meiga, el lobisome, el ojáncano, el nubero, la Santa Compaña, el vampiro y el cuélebre) y 3 aliados (anjana, sabueso, criado). Cada criatura sobrenatural tiene su **debilidad** escrita en la ficha: sin ella, sufre la mitad del daño.
- **6 tablas** (encargos, pistas en la escena, señales de lo sobrenatural, rumores de la posada, reloj de la amenaza, mejoras de la sede), **9 páginas de reglas** (pistas y deducción, Visión, debilidades, horror, ritos, heridas, estructura del caso, la sede y balance) y el **diario «Guía de la Linterna»** con la bienvenida, el tono, cómo es un caso, oficios y consejos para el Archivero, más la guía de reglas que genera la Forja.

## Cómo se juega un caso

Encargo → preparativos → **de día** se investiga (las pistas clave nunca se pierden por una tirada: la tirada decide el precio) → **de noche** lo sobrenatural se muestra y avanza el *Reloj de la amenaza* → enfrentamiento con la debilidad descubierta → epílogo en la **sede**, que gana mejoras caso a caso.

## Balance

`tools/misterio/simular.py` enfrenta a un grupo tipo (Cazador con rifle de palanca, Detective con revólver, Médico con revólver y maletín, Ocultista con *Fuego fatuo* mientras le dure la Voluntad) con cada criatura, dos veces: **con la debilidad** descubierta (daño completo, es como está pensado el juego) y **sin ella** (las criaturas con resistencia sufren la mitad). Los ataques de área alcanzan a dos socios con DES contra 14 para la mitad, los que ignoran la armadura restan su bono a la defensa y el vampiro se cura lo que muerde.

Criterios, con debilidad: hasta nivel 5, cuatro criaturas de nivel N piden un grupo de nivel N ± 1; desde nivel 6, dos piden N − 2 a N + 1; y una sola de nivel 5 o más es un encuentro duro para un grupo de nivel N − 5 a N − 2. La primera pasada dejó blandos a los horrores de nivel 6 a 8 (aristócrata, resucitado, señor de la noche, ojáncano, nubero, Santa Compaña, basajaun); se subieron PV y daño. Resultado (`python3 tools/misterio/simular.py --n 1500`, sin avisos):

| Criatura | Nivel | 4 criaturas | 2 criaturas | 1 criatura | Sin debilidad | Prueba: grupo | Victoria | Asaltos | PV perdidos | Caídos |
|---|---|---|---|---|---|---|---|---|---|---|
| Sectario | 1 | 1 | 1 | 1 | — | nivel 1 contra 4 | 100% | 3.0 | 19% | 0.1 |
| Matón de taberna | 1 | 1 | 1 | 1 | — | nivel 1 contra 4 | 94% | 4.3 | 33% | 0.8 |
| Guardia de caminos | 2 | 3 | 1 | 1 | — | nivel 2 contra 4 | 82% | 5.8 | 50% | 1.4 |
| Sacamantecas | 3 | 3 | 1 | 1 | — | nivel 3 contra 4 | 91% | 6.9 | 45% | 0.9 |
| Aristócrata ocultista | 6 | 9 | 4 | 2 | — | nivel 6 contra 2 | 100% | 7.0 | 29% | 0.1 |
| Lobo hambriento | 1 | 1 | 1 | 1 | — | nivel 1 contra 4 | 95% | 4.1 | 32% | 0.7 |
| Trasgo | 1 | 1 | 1 | 1 | 1 | nivel 1 contra 4 | 100% | 3.3 | 21% | 0.2 |
| Perro negro | 2 | 2 | 1 | 1 | 3 | nivel 2 contra 4 | 96% | 5.5 | 35% | 0.5 |
| Ánima en pena | 2 | 2 | 1 | 1 | 3 | nivel 2 contra 4 | 99% | 5.2 | 28% | 0.2 |
| Lamia | 3 | 3 | 1 | 1 | 4 | nivel 3 contra 4 | 98% | 7.0 | 36% | 0.4 |
| Meiga | 4 | 4 | 1 | 1 | 6 | nivel 4 contra 4 | 98% | 8.4 | 38% | 0.3 |
| Moura encantada | 4 | 3 | 1 | 1 | 5 | nivel 4 contra 4 | 99% | 7.9 | 35% | 0.2 |
| Lobisome | 5 | 5 | 2 | 1 | 9 | nivel 5 contra 4 | 88% | 11.0 | 53% | 0.9 |
| Autómata del relojero | 5 | 5 | 2 | 1 | 9 | nivel 5 contra 4 | 84% | 11.3 | 55% | 1.0 |
| Resucitado del anatomista | 6 | >10 | 6 | 3 | 9 | nivel 6 contra 2 | 97% | 7.7 | 44% | 0.6 |
| Señor de la noche | 6 | >10 | 5 | 2 | 8 | nivel 6 contra 2 | 99% | 7.4 | 36% | 0.3 |
| Ojáncano | 7 | >10 | 8 | 4 | >10 | nivel 7 contra 2 | 75% | 9.9 | 67% | 1.7 |
| Nubero | 7 | >10 | 8 | 4 | >10 | nivel 7 contra 2 | 78% | 9.2 | 63% | 1.5 |
| Santa Compaña | 8 | >10 | 7 | 3 | >10 | nivel 8 contra 2 | 97% | 8.8 | 45% | 0.5 |
| Basajaun | 8 | >10 | 9 | 4 | >10 | nivel 8 contra 2 | 76% | 10.8 | 66% | 1.6 |
| Vampiro | 9 | >10 | 7 | 4 | >10 | nivel 9 contra 2 | 98% | 12.2 | 30% | 0.0 |

«4 / 2 / 1 criaturas» es el nivel de grupo que gana al menos el 85 % de los combates; «Sin debilidad», el que hace falta contra el mismo número de la prueba sin conocerla. La resistencia hace a las criaturas entre dos y cuatro niveles más peligrosas: investigar antes de pelear no es opcional. El cuélebre y los aliados no se miden.

## Regenerar

```bash
GAME_ICONS=/ruta/a/game-icons python3 tools/construir_paquete.py tools/misterio
python3 tools/misterio/simular.py --n 1500
node tools/probar_paquete.mjs ambientaciones-forja/viejo-misterio/viejo-misterio.json
node tools/pdf_ambientacion.mjs ambientaciones-forja/viejo-misterio/viejo-misterio.json
```
