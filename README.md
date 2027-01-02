[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/B0B83H7BQ)

# Vieja Escuela para Foundry VTT

> **No oficial.** Sistema hecho por un aficionado, sin relación con la editorial. *Vieja Escuela* y sus textos pertenecen a sus autores y editoriales; para jugar necesitas los manuales originales. El sistema lo recuerda al iniciar un mundo.

[![Última versión](https://img.shields.io/github/v/release/elfonochasis/viejaescuela-foundryvtt?label=versi%C3%B3n)](https://github.com/elfonochasis/viejaescuela-foundryvtt/releases/latest)
![Foundry v13–v14](https://img.shields.io/badge/Foundry-v13%20%E2%80%93%20v14-orange)
[![Descargas](https://img.shields.io/github/downloads/elfonochasis/viejaescuela-foundryvtt/total?label=descargas)](https://github.com/elfonochasis/viejaescuela-foundryvtt/releases)

Sistema para **Foundry VTT v13 y v14** que permite jugar a *Vieja Escuela* (edición revisada) y a sus trece juegos hermanos en un mismo mundo. Todas las ambientaciones comparten un motor de reglas (d20 contra 11, ventaja y desventaja, trasfondos, talentos, instintos y agonía). Lo que cambia de un juego a otro se describe como datos: terminología, atributos, progresión, recursos, estados y subsistemas. Además, cada juego tiene una identidad visual propia en su hoja de personaje, sus PNJ, sus tarjetas de chat, sus diálogos y la interfaz.

![Salvaje Oeste: hoja de personaje, tarjetas de chat y PNJ](docs/capturas/oeste.png)

> **Wiki**: guía de uso para jugadores, directores y creadores, y revisión automática de la Forja en [docs/wiki](docs/wiki/inicio.md). Ábrela como web en `docs/wiki/index.html` o regenérala con `node tools/wiki/construir.mjs`.

## Índice

- [Instalación](#instalación)
- [Las catorce ambientaciones](#las-catorce-ambientaciones)
- [Galería](#galería)
- [Cómo se juega](#cómo-se-juega)
- [Automatizaciones](#automatizaciones)
- [Calidad de vida](#calidad-de-vida)
- [Ajustes](#ajustes)
- [Compendios](#compendios)
- [Crear nuevas versiones del juego](#crear-nuevas-versiones-del-juego)
- [Soporte y otros sistemas](#soporte-y-otros-sistemas)
- [Desarrollo](#desarrollo)
- [Publicación automática](#publicación-automática)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Licencias y créditos](#licencias-y-créditos)

## Instalación

**Desde Foundry** (recomendado): ve a *Sistemas de juego → Instalar sistema* y pega la URL de manifiesto de la última versión:

```
https://github.com/elfonochasis/viejaescuela-foundryvtt/releases/latest/download/system.json
```

Foundry avisará de las actualizaciones, que se publican automáticamente con cada commit (ver [Publicación automática](#publicación-automática)).

**Manual**: descarga `vieja-escuela-ve.zip` de la última release y descomprímelo en `Data/systems/vieja-escuela-ve/`.

**Desde el código fuente**: clona el repositorio en `Data/systems/vieja-escuela-ve` y compila los compendios, que no se versionan en formato LevelDB:

```bash
cd tools && npm install && npm run packs
```

Después crea un mundo con el sistema **Vieja Escuela**. La primera vez que el DJ entra, el sistema le pide elegir el juego:

![Selector de juego al crear un mundo](docs/capturas/selector.png)

La [wiki](https://github.com/elfonochasis/viejaescuela-foundryvtt/wiki) explica cómo se usa el sistema en Foundry: la hoja, las tiradas, las herramientas del director y los ajustes.

## Pasar un mundo del identificador antiguo

El sistema se llamaba `vieja-escuela` por dentro. En el catálogo de Foundry hay otro sistema, de otro autor, con ese mismo identificador, y «Actualizar todo» podía instalarlo encima. Desde esta versión el identificador es `vieja-escuela-ve`.

1. Haz una copia de seguridad del mundo.
2. Instala esta versión con su manifiesto. Convive con la otra sin problema.
3. Con Foundry cerrado, abre `Data/worlds/<tu-mundo>/world.json` y cambia **todas** las apariciones de `"vieja-escuela"` por `"vieja-escuela-ve"` (el sistema y, si los hay, los compendios del mundo).
4. Abre el mundo como DJ y acepta la mudanza: pasa rutas, enlaces, datos y ajustes del mundo, y recarga.

Si algo falla se puede repetir desde la consola con `game.viejaEscuela.mudar()`. Las preferencias personales de cada jugador vuelven a su valor inicial.

## Las catorce ambientaciones

**Un mundo, un juego.** Todos los actores y objetos del mundo usan las reglas, hojas y aspecto del juego elegido. Los compendios de los demás juegos se ocultan (de la barra lateral, de los buscadores y de las hojas), y el sistema rechaza actores u objetos marcados como de otro juego, por ejemplo al importarlos o al arrastrarlos desde otro mundo. Las ambientaciones creadas con la Forja comparten los compendios del juego del que se clonaron.

Para jugar a otro juego, crea otro mundo. Se puede cambiar el de un mundo existente en *Configurar ajustes → Vieja Escuela → Elegir juego*, pero el sistema avisa de que los actores ya creados conservarán los datos del juego anterior.

| Juego | Aspecto | Reglas propias que automatiza el sistema |
|---|---|---|
| **Vieja Escuela** (revisada) | Manual impreso a una tinta, filetes dobles y capitulares en bermellón | Clase + origen, habilidades, Poder y conjuros negociados, vendas |
| **Japón Feudal** | Papel washi, tinta sumi, sello hanko con el Honor y texto vertical | Honor y Voluntad, duelo iaijutsu, guerra, posición defensiva |
| **Pulp** | Portada de revista de los años 30, estallido con los Puntos Pulp! | Puntos Pulp!, competencia con armas de fuego, objetos pulp |
| **Salvaje Oeste** | Cartel de «Se busca» con tipos de madera y clavos | Duelo al sol, trabado, abanicar, apuntar, caballo, DEF 14 |
| **Zombies** | Ficha de refugio militar, cinta de peligro, plantilla estarcida | Puntos de Supervivencia, infección, estados alterados y secuelas mentales |
| **Vieja Ciudad** | Noir de neón ámbar con tipografía Bodoni | Esencia tras la Máscara (piezas de ajedrez), Fuerza Mágica, Alianza del grupo |
| **Péplum** | Mármol, capitales romanas, greca y corona de laurel | Ramas Fortis, Habilis y Felix, Puntos Péplum, moral, favor divino |
| **Nuestro Último Verano** | Libreta cuadriculada, polaroid con celo y fosforito | Sin niveles, ataques contra DES, reserva de Continues de la pandilla |
| **Cyberpunk** | Terminal de neón con escaneo y glitch en las pifias | Alma, implantes y taras sintéticas, PowerUps, selector de fuego |
| **¡Arrr!** | Carta náutica con rosa de los vientos, latón y lacre | Doblones (moneda al aire), barcos y batalla naval, heridas de guerra |
| **Cosmophobia** | Consola ámbar de carguero con franjas de riesgo | Puntos de Calma, pánico y trauma, dado de uso, naves |
| **Vieja Máscara** | Cómic de la Edad de Plata: puntos Ben-Day, bocadillos y onomatopeyas | Energía, poderes que escalan con el nivel, trasfondos con nombre |
| **Vieja Estrella** | Ópera espacial setentera con franjas naranja, rojo y mostaza | Bioforma + clase, modificador de POD, naves, misticismo |
| **Viejos Mitos** | Expediente de los años 20: mecanografía, clip y sello de tinta | Estados mentales según la SAB, marcas, hechizos y libros, DC 13 |

## Galería

Capturas generadas con las plantillas y estilos reales del sistema y con datos de sus compendios (`npm run capturas`). En cada una aparecen la hoja de personaje, tres tarjetas de chat (éxito, pifia y daño) y un PNJ del bestiario.

`node tools/capturas/auditar.mjs` revisa esas mismas páginas y avisa si una cifra no cabe en su campo o no está centrada, si un texto se sale de su caja o si un control sobresale de la ventana.

| | |
|---|---|
| **Vieja Escuela** ![Vieja Escuela](docs/capturas/revisada.png) | **Japón Feudal** ![Japón Feudal](docs/capturas/japon.png) |
| **Pulp** ![Pulp](docs/capturas/pulp.png) | **Salvaje Oeste** ![Salvaje Oeste](docs/capturas/oeste.png) |
| **Zombies** ![Zombies](docs/capturas/zombies.png) | **Vieja Ciudad** ![Vieja Ciudad](docs/capturas/ciudad.png) |
| **Péplum** ![Péplum](docs/capturas/peplum.png) | **Nuestro Último Verano** ![Nuestro Último Verano](docs/capturas/verano.png) |
| **Cyberpunk** ![Cyberpunk](docs/capturas/cyber.png) | **¡Arrr!** ![¡Arrr!](docs/capturas/arrr.png) |
| **Cosmophobia** ![Cosmophobia](docs/capturas/cosmo.png) | **Vieja Máscara** ![Vieja Máscara](docs/capturas/mascara.png) |
| **Vieja Estrella** ![Vieja Estrella](docs/capturas/estrella.png) | **Viejos Mitos** ![Viejos Mitos](docs/capturas/mitos.png) |
| **Viejo Saurio** (Forja) ![Viejo Saurio](docs/capturas/saurio.png) | **Viejo Saurio**: talentos y equipo ![Viejo Saurio, talentos y equipo](docs/capturas/saurio-objetos.png) |
| **Viejo Conflicto** (Forja) ![Viejo Conflicto](docs/capturas/conflicto.png) | **Viejo Conflicto**: talentos y equipo ![Viejo Conflicto, talentos y equipo](docs/capturas/conflicto-objetos.png) |
| **Viejo Misterio** (Forja) ![Viejo Misterio](docs/capturas/misterio.png) | **Viejo Misterio**: talentos y equipo ![Viejo Misterio, talentos y equipo](docs/capturas/misterio-objetos.png) |
| **Viejo Comando** (Forja) ![Viejo Comando](docs/capturas/comando.png) | **Viejo Comando**: talentos y equipo ![Viejo Comando, talentos y equipo](docs/capturas/comando-objetos.png) |

### Listas plegables

Pestañas de Talentos y Equipo con un objeto desplegado. Hay una captura así por juego en `docs/capturas/*-objetos.png`.

| | |
|---|---|
| **Vieja Escuela** ![Talentos y equipo en Vieja Escuela](docs/capturas/revisada-objetos.png) | **Cyberpunk** ![Talentos y equipo en Cyberpunk](docs/capturas/cyber-objetos.png) |
| **Salvaje Oeste** ![Talentos y equipo en el Oeste](docs/capturas/oeste-objetos.png) | **Péplum** ![Talentos y equipo en Péplum](docs/capturas/peplum-objetos.png) |

## Cómo se juega

### Crear un personaje

1. Crea un actor de tipo **Personaje**. La hoja muestra un aviso de personaje nuevo.
2. Pulsa **Tirar atributos**. Se usa el método del juego (3d6 siete veces descartando la peor, 4d6 quitando el dado menor…) y un diálogo te deja asignar cada resultado a un atributo.
3. Arrastra desde el compendio la **clase** (y el origen, la bioforma o la máscara si el juego los usa). Se calculan solos los PV iniciales, el Honor y los talentos iniciales.
4. Reparte habilidades, escribe trasfondos y elige equipo. Las armas del compendio llegan equipadas.

### La hoja de personaje

La hoja es un cuaderno abierto. La cabecera va en banda sobre todo el ancho; debajo, la página izquierda reúne quién es el personaje (atributos y trasfondos) y la derecha lo que hace (combate, recursos y habilidades). Las pestañas son cintas de marcapáginas en el canto derecho, y el resto de pestañas fluye de una página a otra; en ventanas estrechas queda una sola página. Cada familia de juegos viste el cuaderno a su manera: libro encuadernado, dos pantallas, carpeta con anillas, viñetas de cómic, libreta de espiral o losas de piedra (detalle en [DESIGN.md](DESIGN.md)). Pestañas: **Ficha** (atributos, combate, recursos, habilidades, trasfondos), **Talentos y poderes**, **Equipo** (armas, protecciones, objetos, carga y dinero), **Implantes** (solo en Cyberpunk), **Secuelas** (Marcas en Viejos Mitos, Cicatrices en ¡Arrr!), **Progresión** (ejes, PX, tabla de avance de la clase con el nivel actual resaltado), **Historia** y **Efectos**. La cabecera cambia en cada juego: el cartel de recompensa del Oeste, el expediente de Cosmophobia, la portada del cómic de Vieja Máscara…

La cifra que más se consulta va primero: bajo los puntos de vida de la cabecera hay una barra que se acorta y cambia de color al bajar de dos tercios y de un tercio. Los modificadores de atributo se leen por el signo y el color (verde suma, rojo resta, gris neutro). Los botones tienen relieve y se hunden al pulsarlos, para no confundirlos con las casillas de solo lectura. La barra de título de cada ventana, diálogos incluidos, lleva la letra y los colores de su juego.

Cada juego da forma propia a los atributos, al marco de la ventana y al dado del chat, a partir de objetos de su género en manuales, películas y videojuegos:

| Forma | Juegos | Referencia |
|---|---|---|
| Escudos | Vieja Escuela | Las hojas clásicas de fantasía |
| Monedas | Péplum (denarios), ¡Arrr! (doblones) | Monedas de época, tesoros piratas |
| Sellos | Japón Feudal | El hanko rojo de los documentos |
| Celdas | Cyberpunk (chaflán), Estrella (cápsulas), Vieja Ciudad (neón) | Interfaces de HUD, consolas setenteras, letreros nocturnos |
| Terminal | Cosmophobia | Terminales ámbar de la ciencia ficción de los setenta |
| Chapas | Conflicto, Comando, Zombies | Placas de identificación militares |
| Naipes | Salvaje Oeste | Cartas de póquer de saloon |
| Viñetas | Máscara, Pulp | Cómic y revistas pulp, con cartela |
| Pegatinas | Último Verano | Pegatinas troqueladas en la libreta escolar |
| Piedras | Saurio | Cantos rodados, como los de la cabecera |

Misterio y Mitos conservan la lista del expediente. Todo está en `styles/composiciones.css`; las ambientaciones de la Forja heredan la forma de su tema base.

### Tiradas

- Clic en un **atributo**, **habilidad**, **instinto** o **arma**.
- El diálogo de tirada propone como casillas las ventajas de los talentos que encajan con la tirada, suma los trasfondos (+2 o ventaja, según el juego), aplica los estados del personaje y ofrece la escala de dificultad de esa ambientación.
- **Mayús** tira sin diálogo, **Ctrl** con ventaja y **Alt** con desventaja. Si desactivas el diálogo en los ajustes, Mayús hace lo contrario.
- La tarjeta del chat indica éxito, fallo, crítico o pifia y el margen del resultado, y desglosa los modificadores.

### PNJ, vehículos y grupos

- **PNJ / Criatura**: ataques editables en línea. *Generar por nivel* calcula ATQ, INS, DEF y PV con las fórmulas del juego. *Provocar cordura* publica en el chat la llamada a la prueba con su dificultad y pérdida. Al colocar un token sin vincular, se tiran sus PV.
- **Vehículo / Nave**: aguante, tripulación, potencia de fuego, maniobras y batalla naval narrativa con marcador de éxitos y fallos.
- **Grupo**: banda, tripulación o pandilla, con reserva común (Continues, Alianza…), base, grito de guerra y miembros que se añaden arrastrándolos.

## Automatizaciones

- **Daño desde el chat**: botones ×1, ½, ×2 y Curar sobre los tokens seleccionados o, si no hay ninguno, sobre los marcados como objetivo. Cada tarjeta de daño aplicado tiene un botón **Deshacer** que devuelve los PV, la agonía, la Calma y los usos de talentos salvavidas a su valor anterior. El daño respeta las reducciones de armadura y talentos. Los jugadores sin permisos sobre el objetivo usan un socket que ejecuta el DJ.
- **Ataques**: comparan con la DEF (o DES) de cada objetivo apuntado y marcan quién recibe el golpe. Cubren el selector de fuego (tiro a tiro, ráfaga, automático), apuntar, cobertura, sutileza, arma trabada, encasquillado y dado de munición.
- **Críticos**: daño máximo +1 o doble máximo, según el juego.
- **Pifias**: aplican *Guardia abierta* hasta el siguiente turno del atacante (desactivable).
- **Agonía**: a 0 PV empieza la cuenta atrás de asaltos que marca el juego, con avisos en el chat; al agotarse, el combatiente queda derrotado. *Estabilizarse* usa la dificultad del juego (10 + PV por debajo de 0 donde corresponde) y curar por encima de 0 limpia la agonía y los estados de caído, también desde el HUD del token. Los talentos salvavidas (Fervor fanático, La tumba puede esperar…) dejan al personaje a 1 PV si les quedan usos.
- **Recursos del juego**: botón para repetir gastando Puntos Pulp!, Honor, Alma, Supervivencia o Péplum. Los Doblones de ¡Arrr! y los Continues de Nuestro Último Verano se juegan lanzando la moneda (1dc). La Calma de Cosmophobia baja con cada daño y, al llegar a 0, provoca la tirada de Pánico.
- **Cordura y miedo**: cada juego usa su modo (pérdida de SAB, Calma, estados mentales de Mitos…) y tira en su tabla.
- **Progresión**: *Subir de nivel* tira el dado de aguante con la regla del juego, aplica los hitos de la tabla (talento, trasfondo, atributo, poder, PV extra) y lo anuncia en el chat.
- **Fin de sesión** (botón en el directorio de actores): reparte PX, restablece los recursos y usos de talentos de sesión y aventura, y rellena las reservas de grupo.
- **Derrota de PNJ**: a 0 PV reciben el estado de caído y se marcan como derrotados en el registro de combate; si se curan o se deshace el daño, vuelven.
- **Primeros auxilios**: en los juegos que lo piden, las vendas exigen antes una prueba (INT contra 13 en Viejos Mitos; SAB contra 11 en Último Verano y ¡Arrr!), y el descanso indica sus horas (6 u 8).
- **Crítico mínimo**: los talentos que amplían el crítico no lo bajan del suelo del juego (18 en Péplum), y la cobertura no pasa del tope que marque (+4 en Péplum).
- **Dado de munición** (Vieja Ciudad, Conflicto, Comando y quien lo active en la Forja): las armas a distancia que llegan a una hoja sin dado propio empiezan con d6.
- **Carga**: el estado *Sobrecargado* se aplica y se retira solo al coger o soltar equipo.
- **Munición agotada**: cuando el dado de munición se acaba, el arma avisa antes de disparar hasta que vuelvas a escribir su dado (Mayús+clic dispara igualmente).
- **Subida de nivel**: al alcanzar los PX necesarios, sus jugadores reciben un aviso privado (una vez por nivel).
- **Iniciativa**: sigue la fórmula de cada juego (DES fija, 1d20+DES, con nivel…). Los PNJ pueden tener iniciativa fija.
- **Duelos**: el duelo al sol del Oeste (rangos y tabla de daño) y el iaijutsu de Japón (SAB 11, golpes simultáneos, doble daño con más de 16).

## Calidad de vida

- Barras de token conectadas a PV, aguante, tripulación y reservas de grupo. Editarlas desde el HUD respeta reducciones y salvavidas.
- Estados de cada juego en el HUD de token, con su efecto mecánico aplicado a las tiradas.
- **Nombres largos** en la cabecera de la hoja: la letra encoge hasta que caben (como mucho al 55 %) en lugar de cortarse, también al escribir y al redimensionar la ventana.
- Estado **En carrera**: suma la DEF de carrera de la ambientación (+2 en Zombies, Conflicto y Comando) contra los ataques y se quita solo al empezar tu siguiente turno.
- Las reservas de grupo que se ganan jugando (Prestigio, Moral, Favores) no se rellenan al cerrar la sesión; los Continues y el Fuego del clan, sí.
- **Resistencia y debilidad** (Viejo Misterio y cualquier ambientación que la active): las criaturas resistentes sufren la mitad del daño, y el botón **Debilidad** de la tarjeta de daño aplica el daño completo.
- Los talentos con usos **por escena** se recargan al terminar el combate, igual que los de *por combate*; el bloque de poderes de la hoja usa el nombre de cada ambientación (Ritos, Órdenes, Intrusiones…) y el PNJ llama *Estrés* a lo que provoca en los juegos de estrés.
- **Listas plegables**: talentos, poderes, armas, protecciones, equipo, implantes y secuelas se despliegan con un clic en el nombre para leer su descripción y sus datos (daño, alcance, bultos, precio, Alma…). La hoja recuerda qué tenías abierto y cada lista tiene un botón para desplegarlo o plegarlo todo.
- **Enviar al chat** cualquier objeto con el icono del bocadillo; la tarjeta lleva botones para atacar, usar el poder o el talento, tirar el dado de uso o consumir un objeto curativo desde el propio chat. Clic en la imagen del objeto para usarlo directamente.
- **Filtro** en las listas con más de seis objetos, que se conserva al actualizar la hoja.
- **Arrastrar y soltar**: suelta en la hoja talentos, poderes, armas, objetos, implantes o secuelas desde un compendio, la barra lateral u otra hoja. Las clases, razas, orígenes, esencias, máscaras o bioformas sustituyen a la anterior del mismo tipo (con confirmación) y preparan el nivel 1. La hoja se ilumina mientras arrastras y avisa si ya tienes ese talento.
- Cantidades con botones − y + (Mayús: de 5 en 5), interruptores para equipar protecciones o marcar implantes averiados.
- Arrastra cualquier objeto de la hoja a la barra de macros para usarlo desde ahí.
- Clic derecho sobre un objeto de la hoja: abre su ficha.
- **Protecciones**: al ponerte una armadura se quita sola la que llevabas (escudos y cascos aparte).
- **Cambiar de clase**: al sustituir una clase u origen, el sistema ofrece quitar también los talentos iniciales de la anterior.
- **Objetos desde el chat**: arrastra la cabecera de cualquier objeto enviado al chat para añadirlo a una hoja.
- **Retratos**: Mayús+clic en el retrato lo muestra en grande; si lo hace el DJ, lo comparte con todos.
- **Grupo**: barra de PV de cada miembro, PV totales del grupo y botones de descanso (de un día o breve) para todos los miembros que controlas.
- **Fichas nuevas**: los PNJ nacen hostiles y con la barra de PV visible al pasar el ratón; los personajes, vinculados y con su barra siempre visible para su jugador.
- **Hoja de clase**: solo muestra los campos que usa el juego (honor, armas de fuego, sintético…); el resto queda plegado en «Campos de otros juegos».
- Usos de talentos marcados con rombos clicables; recursos pequeños como casillas.
- La hoja de objeto incluye un editor de la tabla de progresión (con opción de pegar una tabla copiada), de las ventajas que sugiere cada talento en las tiradas y de los modos de fuego.
- Opción por cliente para vestir toda la interfaz (chat, barra lateral, pausa) con la tipografía y la paleta del juego activo.
- Mensaje de bienvenida para el DJ con accesos directos en cada versión nueva.
- API para macros:

```js
game.viejaEscuela.tirarTabla("Pánico", actor);   // tabla del juego del actor
game.viejaEscuela.finDeSesion();
game.viejaEscuela.forja();
game.viejaEscuela.usarObjeto("Actor.xxx.Item.yyy");
game.viejaEscuela.ambientacion();                 // juego del mundo
game.viejaEscuela.elegirJuego();                  // abre el selector de juego (DJ)
```

## Ajustes

| Ajuste | Ámbito | Qué hace |
|---|---|---|
| Juego del mundo (*Elegir juego*) | Mundo | Juego que usa el mundo: reglas, terminología, hojas, compendios visibles y aspecto. Se elige al crear el mundo |
| Vestir la interfaz con el tema | Cliente | Aplica la tipografía y la paleta del juego al chat, la barra lateral y los diálogos |
| Abrir diálogo antes de tirar | Cliente | Cambia el comportamiento de Mayús |
| Guardia abierta automática | Mundo | Aplica el estado al pifiar un ataque |
| Cuenta atrás de agonía | Mundo | Cuenta los asaltos a 0 PV y avisa en el chat |
| Talentos salvavidas automáticos | Mundo | Dejan al personaje a 1 PV si les quedan usos |
| Dado de munición automático | Mundo | Lo tira después de cada disparo |
| Tirar los PV al colocar PNJ | Mundo | Cada ficha sin vincular con PV en dados tira los suyos |
| Derrota automática | Mundo | El PNJ a 0 PV queda marcado como derrotado en el combate |
| «Sobrecargado» automático | Mundo | Aplica o retira el estado según los bultos y la capacidad de carga |

## Compendios

Hay 125 compendios agrupados en la carpeta «Vieja Escuela», con una subcarpeta por juego: clases y orígenes, talentos, poderes, implantes, rasgos y secuelas, equipo, bestiario (PNJ, vehículos y naves), tablas aleatorias y una referencia rápida de reglas. En total suman unos 1600 documentos con iconos de game-icons.net tintados con la paleta de cada juego.

### Compendios expandidos

Dentro de la carpeta de cada juego, la subcarpeta **Expandido** reúne el material de los suplementos y fanzines publicados para ese juego, separado del manual básico para que cada mesa decida qué admite. Se nombran «*Juego* · Expandido · *Categoría*» (por ejemplo, *Vieja Escuela · Expandido · Clases* o *Cyberpunk · Expandido · Armas*) y cada documento termina indicando el suplemento del que procede.

| Juego | Suplementos incluidos | Qué añaden |
|---|---|---|
| Vieja Escuela | Advanced Vieja Escuela, Catálogo de razas, Tomo de magia, ¡Pólvora!, Mænica Maleficarum, Aventuras e infortunios en Musgoseco, trampas | 34 clases y razas, 65 talentos, 53 hechizos y poderes demoníacos, armas de pólvora, objetos, demonios y criaturas, tablas |
| Salvaje Oeste | Suplemento de clases y reglas opcionales, Cuatro nuevas clases, Sombras en la planicie | 8 clases, 32 talentos, objetos mágicos, bestiario sobrenatural, reglas |
| Vieja Ciudad | Ampliación de reglas, Cazadores y presas | 5 esencias, afinidades, viajes espirituales, vehículos, armas, PNJ, tablas |
| Péplum | El asesino, El protector, El bardo, El legionario, El hechicero, El espartano, Bárbaros, Reglas adicionales, Guía de ataques especiales | 9 clases, 24 talentos, rasgos bárbaros, sustancias, multiclase y ataques especiales |
| Cyberpunk | Las reglas de la calle 1.5, Reglas hackeadas, ShadowCrawlers, Gibson's guía de combate | 12 clases y especies, 31 talentos, implantes, 36 armas y drones, taras, crítico de Gibson, reglas |
| ¡Arrr! | Navíos de alta mar | 12 navíos listos para la batalla naval, generador y sucesos de travesía |
| Vieja Estrella | Diplomacia e influencia | Talento y reglas de negociación |

Las fichas buscan primero en el compendio básico y después en el expandido: los talentos iniciales de una clase del suplemento se añaden solos aunque solo existan en el compendio expandido, y las cabeceras de cada lista de la hoja tienen un acceso directo a ambos.

**Los textos de los compendios son resúmenes de reglas redactados para este sistema**, no copias de los manuales. Cada documento recoge lo necesario para jugar (efecto, coste y condiciones) y remite al libro para el resto. Durante el desarrollo se comparó cada texto con los manuales originales, buscando fragmentos de seis palabras seguidas idénticos, y se reescribió todo lo que superaba un umbral bajo de coincidencia. Lo que aún coincide son términos de juego, números de tablas y nombres de reglas.

## Crear nuevas versiones del juego

### Sin programar: la Forja

El botón **Forja** del directorio de actores (o `game.viejaEscuela.forja()`) abre el editor de ambientaciones. Las secciones van agrupadas en Mundo, Aspecto, Reglas y Avanzado; la biblioteca se pliega a una tira de emblemas para ganar sitio, y la vista previa usa el mismo marcado que la hoja, así que la forma de los atributos y las cintas se ven tal como saldrán.

![La Forja de ambientaciones](docs/capturas/forja.png)

![Diseño en la Forja: cabecera, fondo, marco, barra, ornamentos e iconos de pestañas](docs/capturas/forja-diseno.png)

![Diario en la Forja: páginas propias y guía de reglas generada](docs/capturas/forja-diario.png)

- **Punto de partida**: crea una ambientación en blanco, a partir de cualquier juego, o clona el que tengas seleccionado. Los juegos incluidos y los que llegan por módulo no se editan: se clonan.
- **Editor por secciones**:
  - *Identidad*: nombre, género, versión, licencia, descripción y emblema.
  - *Aspecto*: tema base, colores (papel, tinta, acentos, líneas), fuentes de títulos, rótulos, texto y números (46 familias incluidas), bordes y mayúsculas.
  - *Diseño* (dentro de Aspecto): combina piezas de cualquier tema con el tuyo: **cabecera de la hoja** (cualquiera de los dieciocho diseños, con muestra en vivo de la plantilla real), **fondo** (papel, piedra, cuero, pergamino, lino, cuadrícula, trama, líneas de pantalla o liso), **marco** (filete fino o doble, borde grueso, esquinas, remaches), **barra lateral** (oscura, papel, acento o contorno), **títulos** centrados o a la izquierda con **ornamento** (✦ ◆ ❖ ✠ ☙ …), **grabado** (ornamentos de imprenta del siglo XIX en dominio público, un galeón de carta náutica o una mira telescópica, que adornan los títulos y las tarjetas de chat), **trama de cabecera** (olas seigaiha, circuito impreso, muro de ladrillo, curvas de nivel o panal hexagonal, muy tenue tras el nombre), **filtro de retratos e iconos** (sepia, blanco y negro, contraste, cálido, frío) e **iconos de cada pestaña** (cualquier SVG o imagen, con selector de archivos).
  - *Terminología*: DJ, personajes, grupo, nivel, moneda, asalto, turno y los rótulos de cabecera de los temas Oeste y Cosmo.
  - *Atributos*: tabla de modificadores con un mapa del 3 al 18 que marca huecos y solapes, plantillas ±1/±2/±3 y escala de dificultad.
  - *Habilidades*, *Ejes y avance*: tablas editables con filas que se añaden, reordenan y quitan.
  - *Reglas*: combate, salud, progresión, dinero y generador de PNJ.
  - *Recursos*: fichas con máximo por fórmula, recuperación y uso; se pueden copiar recursos de otros juegos.
  - *Estados y mente*: sistema de salud mental y qué estados aparecen en el HUD.
  - *Exportar → Libro en PDF*: maqueta todo el juego en un librito **A5**, el formato de los libros de Vieja Escuela, listo para leer o imprimir: portada a sangre con el emblema, índice con enlaces y marcadores, aperturas de capítulo tipográficas, texto justificado sin líneas huérfanas, titulillos y folios en el margen exterior, tablas de filete fino y fichas de bestiario compactas. Incluye la guía y las reglas generadas, personajes con sus tablas de progresión, talentos agrupados por clase, poderes, armas, protecciones y objetos en tablas, bestiario en fichas, tablas aleatorias y referencia de reglas. Usa los colores del tema adaptados a papel blanco. Solo está disponible para ambientaciones hechas con la Forja (propias o llegadas en un módulo de la Forja): los juegos incluidos vienen de libros publicados y no se exportan, y en los clones se omite el contenido copiado del juego base.
  - *Diario*: páginas propias para los jugadores (HTML sencillo, se reordenan y duplican) y, si se quiere, una **guía de reglas que se escribe sola** a partir de la definición: cómo se tira, creación de personajes, habilidades, combate, recursos, mente y estados, equipo y palabras del juego. Un botón crea o actualiza el diario en el mundo; al exportar el paquete o el módulo, el diario va dentro del compendio de referencia.
  - *Compendios* y *JSON* completo, con formateo y aplicación al borrador.
- **Vista previa en vivo** en tres pestañas:
  - *Hoja*: atributos de muestra con los modificadores de tu tabla, estadísticas, recursos como casillas o barra, ejes y habilidades.
  - *Chat*: una tarjeta de tirada con tus términos.
  - *Selector*: la tarjeta que verá el DJ al crear un mundo.
- **Legibilidad**: contraste real (WCAG) entre texto, texto suave, acento y papel, con aviso si baja del mínimo recomendado. Además, ocho paletas listas para aplicar con un clic y una muestra de cada fuente elegida.
- **Cambios respecto al juego base**: la barra de secciones marca las que difieren. La sección *Cambios* lista cada valor modificado (antes → ahora, con muestras de color) y permite devolverlo al original uno a uno.
- **Copiar de otro juego**: cada sección puede sustituirse por la de cualquier otra ambientación (por ejemplo, las habilidades de Cyberpunk en una variante del Oeste).
- **Comprobación continua**: la misma validación que `npm run validar`. No deja guardar con errores y avisa de huecos en la tabla, claves repetidas o fórmulas raras. Cada aviso indica su sección, con un enlace para ir a ella, y la barra lateral muestra cuántos errores y avisos tiene cada sección.
- **Comodidades**:
  - **deshacer y rehacer** (Ctrl+Z, Ctrl+Mayús+Z) durante toda la edición;
  - indicador de cambios sin guardar (también en la lista), fecha del último guardado, Ctrl+S, *Descartar* y aviso al cambiar de ambientación o cerrar con cambios pendientes;
  - filas de las tablas que se suben, bajan, duplican y quitan;
  - copiar la definición al portapapeles e importarla desde él;
  - buscador en la lista;
  - botón para devolver cada sección a los valores del juego base.
- **Compendios**: crea compendios de mundo vacíos o **copia todo el contenido del juego base** (incluidos los expandidos) para editarlo. Las copias sustituyen a los originales en las hojas y en la barra lateral.
- **Perfiles de género** (en *Reglas*): siete paquetes de reglas sacados de los juegos incluidos (Clásico, Heroico, Supervivencia, Tiroteos letales, Horror e investigación, Juvenil sin niveles y Superhéroes) que ajustan de golpe las palancas que más cambian la sensación de un género. Se deshacen con Ctrl+Z. En *Reglas* también se pueden ajustar sin tocar el JSON:
  - **Combate:** crítico de daño ×2, cobertura, carrera, dificultad para disparar sin saber, daño mínimo, dado de munición y encasquillar.
  - **Progresión:** PX por sesión y sin niveles.
  - **Dinero:** modelo de dinero.

  Análisis completo en [docs/identidad-ambientaciones.md](docs/identidad-ambientaciones.md#segunda-parte-las-mecánicas-que-adaptan-el-reglamento-al-género).

  ![Perfiles de género en la Forja](docs/capturas/forja-reglas.png)

- **Firma**: diez comprobaciones sacadas del análisis de los catorce juegos incluidos ([docs/identidad-ambientaciones.md](docs/identidad-ambientaciones.md)), con enlace a la sección donde se ajusta cada una. Desde aquí se eligen:
  - el **recurso estrella** que se luce sobre el retrato;
  - la **reserva común del grupo** y el nombre de su base;
  - las **preguntas propias de la biografía**;
  - la mecánica de **resistencia y debilidad** para las criaturas.

  En *Terminología*, los cuatro **veredictos** (éxito, crítico, fallo, pifia) pueden tener voz propia.

  ![Sección Firma en la Forja](docs/capturas/forja-firma.png)

- **Calculadora de criaturas equilibradas** (en *Compendios*): elige nivel y papel (esbirro, normal, élite o jefe) y obtén ATQ, PV, DEF, daño y prueba de horror calibrados con simulaciones de combate; un clic la crea en el bestiario de la ambientación. Ver [docs/calculadora-criaturas.md](docs/calculadora-criaturas.md).

  ![Calculadora de criaturas en la Forja](docs/capturas/forja-criaturas.png)

- **Exportar**:
  - *Definición (.json)*: reglas, términos y aspecto, para importarla en la Forja de otro mundo.
  - *Paquete con compendios (.json)*: además, todo el contenido de sus compendios de mundo. Al importarlo se recrean.
  - *Módulo de Foundry (.zip)*: se descomprime en `Data/modules` y se activa en cualquier mundo. La ambientación aparece en el selector de juego y, la primera vez, el sistema ofrece crear sus compendios.

### Ambientaciones de ejemplo: Viejo Saurio, Viejo Conflicto, Viejo Misterio y Viejo Comando

[**Viejo Saurio**](docs/viejo-saurio.md) es una ambientación completa hecha con la Forja: supervivencia prehistórica salvaje, al estilo de *Primal* y *Primal Quest*, con nombres y textos propios. Trae 5 sendas, 3 linajes, 41 talentos, 10 ritos, 35 armas, protecciones y objetos, un bestiario de 28 criaturas, 6 tablas y 8 páginas de reglas.

- `ambientaciones-forja/viejo-saurio/viejo-saurio.json`: se importa con **Forja → Importar**.
- `ambientaciones-forja/viejo-saurio/ve-saurio.zip`: el mismo contenido como módulo de Foundry.
- `ambientaciones-forja/viejo-saurio/viejo-saurio.pdf` `…/viejo-conflicto/viejo-conflicto.pdf`, `…/viejo-misterio/viejo-misterio.pdf` y `…/viejo-comando/viejo-comando.pdf`: los libros en PDF generados con la Forja.

[**Viejo Conflicto**](docs/viejo-conflicto.md) lleva Vieja Escuela a la **Segunda Guerra Mundial**: un pelotón con 4 procedencias y 6 especialidades (Fusilero, Ametrallador, Tirador, Sanitario, Zapador y Oficial con órdenes), 52 talentos, armas de la época con selector de fuego y dado de munición, 17 enemigos y 3 aliados, estrés de combate, 6 tablas, 9 páginas de reglas y su propio tema, **Cartel de los años 40**, con placa de identificación y galones. Paquete y módulo en `ambientaciones-forja/viejo-conflicto/`.

[**Viejo Misterio**](docs/viejo-misterio.md) es **horror folclórico en el siglo XIX**: los socios de la Linterna investigan casos con 4 pasados y 6 oficios (Detective, Erudito, Médico, Ocultista con ritos, Cazador y Clérigo), la *Visión* para arrancar verdades al Archivero, 52 talentos, 9 ritos, armas y objetos de la época (sal, hierro frío, plata, agua bendita), 22 criaturas del folclore ibérico y europeo, cada una con su **debilidad**, y 3 aliados, 6 tablas, 9 páginas de reglas y el tema **Cuaderno de casos victoriano**, con camafeo oval y tarjeta de visita con orla de luto. Paquete, módulo y libro en `ambientaciones-forja/viejo-misterio/`.

[**Viejo Comando**](docs/viejo-comando.md) es **cine de acción de los 80 y 90**: un equipo de veteranos con 4 orígenes y 6 especialidades (Asaltante, Pesado, Tirador, Artificiero, Técnico con intrusiones y Sanitario), *Adrenalina* que se recupera con frases lapidarias, montaje de preparación, 51 talentos, 9 intrusiones, armas modernas con selector de fuego y dado de munición, carne de cañón que cae al primer impacto, 3 jefes que atacan dos veces por turno, 6 tablas, 9 páginas de reglas y el tema **Carátula de VHS de acción**, con atardecer en llamas, etiqueta de la cinta y estrellas de crítica. Paquete, módulo y libro en `ambientaciones-forja/viejo-comando/`.

Los cuatro bestiarios están **balanceados con simulaciones** (`tools/saurio/simular.py`, `tools/conflicto/simular.py`, `tools/misterio/simular.py` con y sin la debilidad de cada criatura, y `tools/comando/simular.py` con jefes de dos ataques): cientos de combates por criatura con las reglas del motor para ver qué nivel de grupo hace falta contra 4, 2 o 1 de ellas. Las cuatro traen un diario explicativo. `tools/construir_paquete.py` genera paquete, iconos y diario a partir de un `contenido.py`, y `tools/probar_paquete.mjs` importa el paquete y el módulo con el código real de la Forja.

Viejo Saurio estrena el tema **Pintura rupestre**: pared de arenisca con manchas de óxido, cabecera con mano en negativo detrás del retrato, cuentas de muescas para el nivel, estadísticas en cantos rodados, cenefa de zigzag en ocre, barra lateral de basalto, tarjetas de chat como lajas y letras Rubik Dirt, Londrina Solid y Alegreya. Sus pestañas usan iconos propios elegidos desde la Forja. El tema y todas sus piezas quedan disponibles para cualquier ambientación.

En la sección *Terminología* de la Forja, los rótulos de cabecera permiten cambiar el «Se busca» del tema Oeste y el «Expediente de personal» de Cosmo.

### Con herramientas

Requiere Node 20 o superior:

```bash
cd tools && npm install
npm run nueva -- vikingos --desde revisada --nombre "Vieja Escuela Vikingos" --tema-nuevo
npm run validar -- vikingos
npm run packs        # compila src/packs → packs (LevelDB)
npm run unpack       # extrae los compendios a JSON tras editarlos en Foundry
npm run comprobar    # módulos, plantillas, manifiesto y ambientaciones
npm run capturas     # regenera docs/capturas (usa Chrome; ruta con CHROME=…)
```

`nueva` crea el JSON de reglas, las carpetas de compendio y, con `--tema-nuevo`, un esqueleto de CSS con todas las variables y una cabecera de hoja, y registra ambos en el sistema. El esquema completo está en [docs/AMBIENTACIONES.md](docs/AMBIENTACIONES.md).

## Traducir

Todo el texto del sistema está en `lang/es.json`. Para traducirlo, copia ese archivo como `lang/xx.json` (con el código del idioma), traduce los textos sin tocar las claves ni lo que va entre llaves, como `{nombre}`, y añádelo a `languages` en `system.json`. Los pasos y detalles están en la [wiki](https://github.com/elfonochasis/viejaescuela-foundryvtt/wiki/Traducir). Las traducciones son bienvenidas como *pull request*.

## Soporte y otros sistemas

Dentro de Foundry, en **Configurar ajustes → Vieja Escuela → Soporte y otros sistemas** o con los botones de la sección **Soporte y comunidad** de la pestaña de ajustes, tienes:

- **Informar de un error:** abre una [incidencia en GitHub](https://github.com/elfonochasis/viejaescuela-foundryvtt/issues) o un correo a [elfonochasis@gmail.com](mailto:elfonochasis@gmail.com) con el diagnóstico ya rellenado (versiones, módulos activos y últimos errores de la consola). También puedes copiarlo para pegarlo donde quieras.
- **Más sistemas y módulos:** el catálogo del [recopilatorio](https://github.com/elfonochasis/recopilatorio_foundryvtt), con lo que ya usas marcado, aviso cuando hay una versión nueva y el manifiesto de cada uno listo para copiar.
- **Apoyar el proyecto** en [Ko-fi](https://ko-fi.com/elfonochasis): todo esto se hace en ratos libres y es gratis.

## Desarrollo

- **Arquitectura**: ApplicationV2 + HandlebarsApplicationMixin para hojas y aplicaciones, TypeDataModel para los datos y DialogV2 para los diálogos. No hay dependencias de terceros en tiempo de ejecución.
- **Reglas como datos**: `module/config/ambientaciones.mjs` contiene los catorce juegos y `module/config/registry.mjs` los completa con los valores base y las ambientaciones de la Forja.
- **Temas**: `styles/base.css` define los componentes con variables (`--ve-papel`, `--ve-tinta`, `--ve-acento`, `--ve-acento-2`, `--ve-fuente-*`, `--ve-textura`). Cada `styles/temas/<juego>.css` les da valor y añade su decoración, y `templates/actor/cabeceras/<juego>.hbs` define la cabecera propia.
- **Contenido**: `tools/generador/` (Python 3) produce las ambientaciones, la fuente JSON de los compendios y los iconos tintados. Para regenerarlo hace falta un clon de [game-icons/icons](https://github.com/game-icons/icons):

```bash
GAME_ICONS=/ruta/a/icons python3 tools/generador/gen.py
cd tools && npm run packs
```

- **Grabados y tramas**: `icons/grabados/` y `icons/tramas/` guardan el material gráfico que los temas usan como máscaras CSS teñidas con su paleta. Ninguna pieza está generada por IA. Los ornamentos de imprenta del siglo XIX vienen de [vintageart](https://github.com/WelshPixie/vintageart) (CC0): la cartela del retrato de Viejo Misterio, las volutas del «Se busca», los florones del chat o el remate del filete de Vieja Escuela. El galeón de ¡Arrr! y la mira de Viejo Comando son de [Kenney](https://kenney.nl) (CC0). Las tramas tenues de las cabeceras de Japón Feudal, Cyberpunk, Vieja Ciudad, Zombies y Cosmophobia son [Hero Patterns](https://heropatterns.com), de Steve Schoger (CC BY 4.0). `tools/grabados.mjs` lo regenera todo a tamaño de pantalla (`VINTAGEART=… KENNEY=… HERO_PATTERNS=… node tools/grabados.mjs`), y `module/config/aspecto.mjs` (`GRABADOS`, `TRAMAS`) lo ofrece en la Forja.
- **Recarga en caliente**: el manifiesto activa `hotReload` para CSS, plantillas y traducciones.

## Publicación automática

El flujo `.github/workflows/release.yml` se ejecuta con cada push a `main`:

1. **Comprobar**: `npm run comprobar` (si falla, no se publica nada).
2. **Compilar** los compendios desde `src/packs`.
3. **Versionar**: toma MAYOR.MENOR de `system.json` y usa como parche el número de ejecución (`1.0.37`, `1.0.38`…). Para un salto de versión mayor o menor, cambia `version` en `system.json`.
4. **Escribir** en `system.json` las URL de proyecto, manifiesto y descarga de esa versión.
5. **Publicar** la release `vX.Y.Z` con `vieja-escuela-ve.zip` y `system.json`. Las notas se generan con los mensajes de commit desde la versión anterior.

Para que un commit no genere release, incluye `[skip release]` en el mensaje. También se puede lanzar a mano desde la pestaña *Actions* (*Run workflow*). El flujo solo necesita el permiso `contents: write`, que concede el `GITHUB_TOKEN` del propio repositorio.

## Estructura del repositorio

```
.github/workflows/  publicación automática
module/             lógica: datos, documentos, hojas, motor de tiradas, chat, Forja
module/config/      ambientaciones integradas, registro, temas y ajustes
templates/          hojas, cabeceras por juego, tarjetas de chat, diálogos y Forja
styles/             base.css, temas/<juego>.css, interfaz.css y fuentes
fonts/              46 familias tipográficas libres (OFL; Permanent Marker, Apache 2.0)
icons/              iconos tintados por juego, de estados y de interfaz
lang/               traducción al español
src/packs/          fuente JSON de los 125 compendios (básicos y expandidos)
ambientaciones/     cada juego en JSON, importable en la Forja
ambientaciones-forja/  ambientaciones hechas con la Forja (paquete .json y módulo .zip)
docs/               esquema de ambientaciones y capturas
tools/              compilación, comprobaciones, andamiaje, capturas y generador
tools/saurio/, tools/conflicto/, tools/misterio/, tools/comando/  contenido y simulador de balance de las ambientaciones de ejemplo
tools/equilibrio_*.py  calibración y comprobación de la calculadora de criaturas de la Forja
```

## Licencias y créditos

- Código: MIT ([LICENSE](LICENSE)).
- Contenido de juego: Open Game License 1.0a ([LICENSE-OGL.md](LICENSE-OGL.md)) y las licencias que indica cada juego.
- Iconos de [game-icons.net](https://game-icons.net) (CC BY 3.0) y tipografías con licencia OFL.
- Grabados de [vintageart](https://github.com/WelshPixie/vintageart) y de [Kenney](https://kenney.nl) (CC0 1.0), detallados en [icons/grabados/CREDITOS.md](icons/grabados/CREDITOS.md).
- Tramas de [Hero Patterns](https://heropatterns.com), de Steve Schoger (CC BY 4.0), detalladas en [icons/tramas/CREDITOS.md](icons/tramas/CREDITOS.md).

Autores de los juegos, de los suplementos, de los iconos y de las fuentes en [CREDITS.md](CREDITS.md). Los manuales de cada juego son la referencia completa: si te gusta alguno, apoya a sus autores.
