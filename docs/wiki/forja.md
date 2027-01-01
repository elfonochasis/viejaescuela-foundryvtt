# La Forja paso a paso

La Forja crea juegos nuevos de la familia Vieja Escuela sin programar: reglas, vocabulario, aspecto, compendios y diario. Se abre con el botón **Forja** del directorio de actores o con `game.viejaEscuela.forja()`. Solo la usa el director.

![La Forja](https://raw.githubusercontent.com/elfonochasis/viejaescuela-foundryvtt/main/docs/capturas/forja.png)

## La ventana

| Zona | Qué hace |
|---|---|
| **Biblioteca** (izquierda, oscura) | Tus ambientaciones y los juegos incluidos. La flecha de arriba la pliega a una tira de emblemas para dar sitio al editor |
| **Secciones** | Agrupadas en *Mundo*, *Aspecto*, *Reglas* y *Avanzado*. Un punto marca las que has cambiado; una insignia, los errores |
| **Editor** | Los campos de la sección abierta |
| **Vista previa** (derecha) | La hoja, una tarjeta de chat y la tarjeta del selector, tal como saldrán |
| **Barra inferior** | Guardar, descartar, deshacer y rehacer, y cuántos cambios llevas respecto al juego base |

![La biblioteca plegada](https://raw.githubusercontent.com/elfonochasis/viejaescuela-foundryvtt/main/docs/capturas/forja-plegada.png)

Los juegos incluidos no se editan: se **clonan**. Al clonar, la ambientación nueva comparte los compendios del juego base hasta que decidas copiarlos.

## Crear una ambientación en ocho pasos

### 1. Parte de algo

Pulsa **Nueva** y elige: en blanco, a partir de un juego incluido, o clonando la que tengas seleccionada. Lo más rápido es partir del juego más parecido al tuyo: un western de terror parte del Oeste; uno de naves, de Vieja Estrella.

### 2. Mundo · Identidad

Nombre, nombre corto, género, versión, licencia, descripción y emblema. La descripción y el emblema son lo que verá el director en el selector de juego (pestaña *Selector* de la vista previa).

### 3. Mundo · Terminología

Cómo se llama todo en tu juego: el director, los personajes, el grupo, el nivel, la moneda, el asalto y el turno. Aquí también se dan voz a los cuatro veredictos (éxito, crítico, fallo, pifia). Un vocabulario propio es lo que más se nota en mesa.

### 4. Aspecto

- **Tema base**: uno de los dieciocho. Decide la cabecera, la forma de los atributos (escudos, naipes, chapas…), el cuaderno y las tarjetas de chat.
- **Colores y fuentes**: solo se guardan los que marques. La Forja mide el contraste y avisa si algo no se lee bien. Hay paletas listas para aplicar con un clic.
- **Diseño**: mezcla piezas de otros temas: la cabecera de otro juego, el fondo, el marco, los títulos con su ornamento o grabado, una trama tenue tras la cabecera, un filtro para retratos e iconos propios para las pestañas.

![Diseño en la Forja](https://raw.githubusercontent.com/elfonochasis/viejaescuela-foundryvtt/main/docs/capturas/forja-diseno.png)

### 5. Reglas · Atributos y habilidades

- **Método** de generación y **tabla de modificadores**. La Forja dibuja el mapa del 3 al 18 y marca huecos y solapes.
- **Escala de dificultad** del diálogo de tirada.
- **Habilidades**: lista editable. Las claves no se cambian una vez haya personajes, porque las usan sus fichas.

### 6. Reglas · Reglas, recursos y estados

- **Perfiles de género**: siete paquetes (Clásico, Heroico, Supervivencia, Tiroteos letales, Horror e investigación, Juvenil sin niveles, Superhéroes) que ajustan de golpe las reglas que más cambian la sensación del juego. Se deshacen con Ctrl+Z.
- **Reglas**: defensa, crítico, iniciativa, PV, agonía, carga, PX, dinero y generador de PNJ. También el daño del crítico, la cobertura, la carrera, el daño mínimo y el encasquillado.
- **Recursos**: tus Puntos Pulp! o tu Honor. Máximo por fórmula, cuándo se recupera y cómo se usa. Se pueden copiar recursos de otros juegos.
- **Estados y mente**: el sistema de miedo o cordura y qué estados salen en el HUD.

![Reglas y perfiles de género](https://raw.githubusercontent.com/elfonochasis/viejaescuela-foundryvtt/main/docs/capturas/forja-reglas.png)

### 7. Reglas · Firma

Diez comprobaciones sacadas de lo que hace únicos a los catorce juegos incluidos: vocabulario propio, un recurso con nombre, algo que comparta el grupo, preguntas propias para la biografía… Cada una enlaza a la sección donde se arregla. Aquí se eligen el **recurso estrella** que va sobre el retrato, la **reserva del grupo** y si las criaturas tienen **resistencia y debilidad**.

![Firma](https://raw.githubusercontent.com/elfonochasis/viejaescuela-foundryvtt/main/docs/capturas/forja-firma.png)

### 8. Mundo · Diario y compendios

- **Diario**: páginas propias para los jugadores y, si quieres, una **guía de reglas que se escribe sola** a partir de todo lo anterior. Un botón crea o actualiza el diario en el mundo.
- **Compendios**: crea compendios vacíos o copia todo el contenido del juego base para editarlo. La **calculadora de criaturas** da ATQ, PV, DEF, daño y prueba de horror equilibrados para un nivel y un papel (esbirro, normal, élite, jefe), y las crea con un clic.

![Diario](https://raw.githubusercontent.com/elfonochasis/viejaescuela-foundryvtt/main/docs/capturas/forja-diario.png)

## Mientras editas

- **Ctrl+Z** y **Ctrl+Mayús+Z**: deshacer y rehacer, durante toda la edición. **Ctrl+S**: guardar.
- **Copiar de…**: cada sección puede tomarse entera de otro juego.
- **Volver al original**: el botón de cada sección la devuelve a los valores del juego base.
- **Cambios** (en *Avanzado*): lista cada valor modificado, antes y ahora, y deja revertirlos uno a uno.
- **JSON** (en *Avanzado*): la definición completa, para quien quiera tocarla a mano.
- **Comprobación continua**: la Forja no deja guardar con errores. Cada aviso dice en qué sección está y enlaza a ella.

![Cambios respecto al juego base](https://raw.githubusercontent.com/elfonochasis/viejaescuela-foundryvtt/main/docs/capturas/forja-cambios.png)

Cuando termines, pulsa **Usar** para que el mundo juegue con tu ambientación, o pasa a [Exportar y compartir](forja-exportar.md).
