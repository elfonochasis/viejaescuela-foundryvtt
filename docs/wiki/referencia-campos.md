# Referencia de campos de la Forja

> Página generada por `tools/wiki/construir.mjs` desde `tools/wiki/campos.mjs`.

Cada sección de la Forja, campo a campo. La columna *Efecto* indica si el valor cambia el juego en las hojas y tiradas o si solo informa (selector, guía, PDF).

## Mundo · Identidad

| Campo | Qué hace | Efecto |
|---|---|---|
| **Nombre** | Nombre completo del juego. Sale en el selector, en la cabecera de las hojas, en el diario y en la portada del PDF. | En juego |
| **Nombre corto** | Versión breve para sitios estrechos: listas, avisos y tarjetas. | En juego |
| **Género** | Una etiqueta («Weird west», «Horror folclórico») que se muestra en el selector y en la guía. | En juego |
| **Licencia y créditos** | Texto legal del contenido. Viaja con el paquete, el módulo y el PDF. | Informativo |
| **Descripción** | Presentación de dos o tres líneas para el selector de juego y el módulo exportado. | En juego |
| **Versión** | Número de versión. Es la versión del módulo exportado, la que Foundry usa para avisar de que hay una actualización. | En juego |
| **Emblema** | Imagen o SVG que representa al juego en el selector, la Forja y la portada del PDF; vacío, el del juego base. | Informativo |

## Mundo · Terminología

| Campo | Qué hace | Efecto |
|---|---|---|
| **Términos** | Cómo se llaman el DJ, los personajes, el grupo, el nivel, la moneda, el asalto y el turno, los rótulos de algunas cabeceras y los cuatro veredictos (éxito, crítico, fallo, pifia). Sustituyen a los genéricos en hojas, chat y diario. | En juego |

## Mundo · Diario

| Campo | Qué hace | Efecto |
|---|---|---|
| **Título del diario** | Nombre del diario de reglas que se crea en el mundo. | En juego |
| **Guía de reglas automática** | Si está marcado, el diario incluye una guía que se escribe sola a partir de la definición: tiradas, creación, combate, recursos, mente y vocabulario. | En juego |
| **Páginas propias** | Páginas escritas a mano (HTML sencillo) que se añaden al diario: ambientación, consejos para el DJ, aventuras de inicio. | En juego |

## Aspecto · Aspecto

| Campo | Qué hace | Efecto |
|---|---|---|
| **Tema base** | Uno de los dieciocho temas: fija paleta, fuentes, cabecera, forma de los atributos, cuaderno y tarjetas de chat. El resto del aspecto lo matiza. | En juego |
| **Colores** | Papel, tinta, tinta suave, acentos y líneas. Solo se guardan los que marques; los demás vienen del tema. La Forja mide el contraste y avisa si baja del mínimo legible. | En juego |
| **Fuentes** | Letra de títulos, rótulos, texto y números, elegida entre las familias incluidas en el sistema. | En juego |
| **Bordes** | Redondeo de casillas y botones, en píxeles. | En juego |
| **Mayúsculas** | Fuerza o quita las mayúsculas de títulos y rótulos; «como el tema» lo deja como venga. | En juego |
| **Cabecera de la hoja** | Toma la cabecera de cualquiera de los dieciocho temas (el cartel del Oeste, la placa militar…) con tus colores. | En juego |
| **Fondo** | Textura del papel: pergamino, piedra, cuero, lino, cuadrícula, líneas de pantalla o liso. | En juego |
| **Marco** | Borde de los bloques: filete fino o doble, borde grueso, esquinas o remaches. | En juego |
| **Barra lateral** | Estilo de la barra de pestañas de los PNJ y demás hojas que no son el cuaderno: oscura, papel, acento o contorno. | En juego |
| **Títulos** | Títulos de bloque centrados o a la izquierda. | En juego |
| **Ornamento** | Signo tipográfico que flanquea los títulos (✦ ◆ ❖ ✠ ☙ …). | En juego |
| **Grabado** | Ornamento de imprenta en dominio público, o un galeón o una mira, que sustituye al ornamento en los títulos y adorna las tarjetas de chat. | En juego |
| **Trama** | Patrón muy tenue tras la cabecera: olas, circuito, ladrillo, curvas de nivel o panal. | En juego |
| **Retratos e iconos** | Filtro de color para retratos e iconos: sepia, blanco y negro, contraste, cálido o frío. | En juego |
| **Iconos de las pestañas** | Un SVG o imagen propios para cada pestaña de la hoja; vacío, el del sistema. | En juego |

## Reglas · Atributos

| Campo | Qué hace | Efecto |
|---|---|---|
| **Método de generación** | Fórmula con la que se tiran los atributos al crear el personaje (3d6, 4d6 quitando el menor…). | En juego |
| **Tabla de modificadores** | Qué modificador da cada puntuación. La Forja dibuja el mapa del 3 al 18 y marca huecos y solapes. | En juego |
| **Dificultad base** | Dificultad por defecto de las tiradas (11 en la mayoría de juegos). | En juego |
| **Escala de dificultad** | Nombres y valores que ofrece el diálogo de tirada (Fácil, Normal, Difícil…). | En juego |

## Reglas · Habilidades

| Campo | Qué hace | Efecto |
|---|---|---|
| **Lista de habilidades** | Clave, nombre y pista de cada habilidad. Las claves no se cambian una vez haya personajes: las usan sus fichas. | En juego |
| **Rango máximo** | Puntos máximos en una habilidad. | En juego |
| **Puntos por nivel** | Puntos de habilidad que se ganan al subir de nivel. | En juego |
| **Puntos iniciales** | Puntos para repartir al crear el personaje. Se explica en la guía; el reparto lo hace el jugador. | Informativo |
| **Máximo al crear** | Rango máximo de una habilidad al crear el personaje. Se explica en la guía. | En juego |

## Reglas · Ejes y avance

| Campo | Qué hace | Efecto |
|---|---|---|
| **Ejes** | Valores que crecen con el personaje además del nivel (Honor, Alma, Fervor…). Uno puede marcarse como principal. | En juego |
| **Columnas de la tabla de avance** | Columnas de la tabla de progresión de las clases (talento, trasfondo, poder…), con su tipo. | En juego |

## Reglas · Reglas

| Campo | Qué hace | Efecto |
|---|---|---|
| **Cálculo de la defensa** | Cómo se obtiene la DEF: base más modificador de DES, base fija o la propia DES. | En juego |
| **Defensa base** | Valor del que parte la defensa (10 en la mayoría de juegos). | En juego |
| **Contra qué se ataca** | Si los ataques se comparan con la DEF del objetivo o con su DES. | En juego |
| **Usa ATQ** | Si el juego tiene bonificador de ataque por nivel. | En juego |
| **Usa INS** | Si el juego tiene bonificador de instinto. | En juego |
| **Ventaja extrema** | Permite tirar con tres dados y quedarse el mejor o el peor. | En juego |
| **Movimiento** | Movimiento por turno, como número o fórmula. | En juego |
| **PX por nivel** | Fórmula de los PX necesarios para el siguiente nivel. | En juego |
| **Iniciativa** | Fórmula de iniciativa (DES fija, 1d20+DES, con nivel…). | En juego |
| **Crítico** | Resultado natural a partir del cual una tirada es crítica. | En juego |
| **Nivel máximo** | Último nivel que puede alcanzar un personaje. | En juego |
| **PV iniciales** | Fórmula de los PV del nivel 1. | En juego |
| **PV al subir** | Fórmula de los PV que se ganan en cada nivel. | En juego |
| **PV al descansar** | Fórmula de lo que se recupera con un descanso. | En juego |
| **Vendas** | Curación de las vendas o primeros auxilios, si el juego las tiene. | En juego |
| **Asaltos de agonía** | Asaltos que aguanta un personaje a 0 PV antes de morir. | En juego |
| **Carga** | Fórmula de la capacidad de carga en bultos. | En juego |
| **Daño del crítico** | Daño máximo +1, o doble del máximo, al sacar crítico. | En juego |
| **Cobertura** | DEF que suma la cobertura parcial. | En juego |
| **Defensa en carrera** | DEF que suma el estado «En carrera» hasta el siguiente turno. | En juego |
| **Disparar sin saber** | Dificultad para usar armas de fuego sin la competencia. | En juego |
| **Daño mínimo** | Daño mínimo de cualquier golpe que acierta. | En juego |
| **Dado de munición** | Las armas a distancia que llegan a una hoja sin dado propio empiezan con d6 de munición, que baja al disparar hasta agotarse. | En juego |
| **Encasquillar** | Las armas de fuego se encasquillan al pifiar. | En juego |
| **PX por sesión** | PX fijos que reparte el fin de sesión (por ejemplo «1-3»). | En juego |
| **Sin niveles** | El personaje no sube de nivel: avanza por otros medios. | En juego |
| **Moneda** | Nombre de la moneda en la hoja y el diario. | En juego |
| **Dinero inicial** | Fórmula del dinero con el que se empieza. | En juego |
| **Modelo de dinero** | Contado, nivel de vida o sin dinero. | En juego |
| **Divisas** | Equivalencias entre monedas («1 mo = 10 mp»). Solo se imprime en el PDF. | Informativo |
| **Generador de PNJ: PV** | Fórmula de PV del botón «Generar por nivel» de los PNJ. | En juego |
| **Generador de PNJ: DEF** | Fórmula de defensa de los PNJ generados. | En juego |
| **Generador de PNJ: ATQ** | Fórmula de ataque de los PNJ generados. | En juego |
| **Generador de PNJ: INS** | Fórmula de instinto de los PNJ generados. | En juego |

## Reglas · Recursos

| Campo | Qué hace | Efecto |
|---|---|---|
| **Recursos** | Puntos Pulp!, Honor, Calma… Para cada uno: clave, nombre, abreviatura, máximo (número o fórmula), cuándo se recupera (sesión, aventura, nunca), si se gasta o se pierde, y si se muestra como barra. | En juego |

## Reglas · Estados y mente

| Campo | Qué hace | Efecto |
|---|---|---|
| **Salud mental** | Sistema de miedo y cordura: pérdida de SAB, Calma, estados mentales o ninguno. | En juego |
| **Pérdida por defecto** | Pérdida que se propone al provocar una prueba de cordura. | En juego |
| **Pérdida permanente** | Si la pérdida de cordura es permanente o se recupera. | En juego |
| **Estados en el HUD** | Qué estados aparecen en el HUD de los tokens. Cada uno aplica su efecto mecánico a las tiradas. | En juego |

## Reglas · Firma

| Campo | Qué hace | Efecto |
|---|---|---|
| **Recurso estrella** | Recurso que se luce sobre el retrato de la cabecera. | En juego |
| **Reserva del grupo** | Reserva común de la hoja de grupo (Continues, Alianza, Moral…). | En juego |
| **Abreviatura de la reserva** | Abreviatura de la reserva del grupo: se ve en el botón del chat para gastarla y en el tooltip de la hoja de grupo. | En juego |
| **Nombre de la base** | Cómo se llama la base del grupo (refugio, barco, campamento). | En juego |
| **Relleno de la reserva** | Si la reserva se rellena al terminar cada sesión o solo se gana jugando. | En juego |
| **Preguntas de la biografía** | Preguntas propias que sustituyen a los trasfondos libres de la hoja. | En juego |
| **Resistencia y debilidad** | Las criaturas pueden ser resistentes (mitad de daño) y tener una debilidad que deshace la resistencia. | En juego |

