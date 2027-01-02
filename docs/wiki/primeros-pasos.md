# Primeros pasos

## Instalar el sistema

1. En Foundry, ve a **Sistemas de juego → Instalar sistema**.
2. Pega esta URL de manifiesto y pulsa **Instalar**:

   ```
   https://github.com/elfonochasis/viejaescuela-foundryvtt/releases/latest/download/system.json
   ```

3. Foundry avisará cuando haya una versión nueva. Se publica una con cada cambio del repositorio.

Si no tienes conexión desde Foundry, descarga `vieja-escuela-ve.zip` de la última versión publicada y descomprímelo en `Data/systems/vieja-escuela-ve/`.

## Crear el mundo y elegir el juego

1. Crea un mundo con el sistema **Vieja Escuela**.
2. La primera vez que entra el director, se abre el **selector de juego**. Elige uno: es el juego de ese mundo.
3. Los compendios de los demás juegos quedan ocultos, y el sistema rechaza actores u objetos de otro juego aunque los arrastres desde otro mundo.
4. El bestiario de cada juego solo lo ve el director; los jugadores tienen a mano las clases, los talentos, el equipo, las tablas y las reglas. Para enseñarlo, cambia sus permisos con clic derecho sobre el compendio.

Para jugar a otro juego, crea otro mundo. Se puede cambiar el de un mundo existente en **Configurar ajustes → Vieja Escuela → Elegir juego**, pero los actores ya creados conservan los datos del juego anterior.

## Crear un personaje

1. Crea un actor de tipo **Personaje**.
2. Pulsa **Tirar atributos**. Se usa el método del juego (por ejemplo, 3d6 siete veces descartando la peor) y un diálogo te deja asignar cada resultado a un atributo.
3. Arrastra desde el compendio la **clase** y, si el juego la usa, el origen, la bioforma o la máscara. Los PV iniciales, los ejes (Honor, Alma…) y los talentos iniciales se calculan solos.
4. Reparte las habilidades, escribe los trasfondos y elige el equipo. Las armas del compendio llegan equipadas.

![Hoja de personaje de Vieja Escuela](https://raw.githubusercontent.com/elfonochasis/viejaescuela-foundryvtt/main/docs/capturas/revisada.png)

## Lo primero que conviene saber

- **Clic** en un atributo, habilidad o arma tira. **Mayús+clic** tira sin diálogo, **Ctrl** con ventaja y **Alt** con desventaja.
- Los botones del chat aplican el daño a los tokens seleccionados o, si no hay ninguno, a los marcados como objetivo.
- El botón **Fin de sesión** del directorio de actores reparte PX y restablece los recursos.
- El botón **Forja** del mismo directorio abre el editor de ambientaciones.

## Ajustes

| Ajuste | Ámbito | Qué hace |
|---|---|---|
| Elegir juego | Mundo | Juego del mundo: reglas, términos, hojas, compendios y aspecto |
| Vestir la interfaz con el tema | Cliente | Aplica la letra y la paleta del juego al chat, la barra lateral y los diálogos |
| Abrir diálogo antes de tirar | Cliente | Invierte el comportamiento de Mayús |
| Guardia abierta automática | Mundo | Aplica el estado al pifiar un ataque |
| Cuenta atrás de agonía | Mundo | Cuenta los asaltos a 0 PV y avisa en el chat |
| Talentos salvavidas automáticos | Mundo | Dejan al personaje a 1 PV si les quedan usos |
| Dado de munición automático | Mundo | Lo tira después de cada disparo |
| Tirar los PV al colocar PNJ | Mundo | Cada ficha sin vincular tira sus PV |
| Derrota automática | Mundo | El PNJ a 0 PV queda derrotado en el combate |
| «Sobrecargado» automático | Mundo | Pone o quita el estado según la carga |


## Pasar un mundo del identificador antiguo

El sistema se llamaba `vieja-escuela` por dentro. En el catálogo de Foundry hay otro sistema, de otro autor, con ese mismo identificador, y «Actualizar todo» podía instalarlo encima. Desde esta versión el identificador es `vieja-escuela-ve`.

1. Haz una copia de seguridad del mundo.
2. Instala esta versión con su manifiesto. Convive con la otra sin problema.
3. Con Foundry cerrado, abre `Data/worlds/<tu-mundo>/world.json` y cambia **todas** las apariciones de `"vieja-escuela"` por `"vieja-escuela-ve"` (el sistema y, si los hay, los compendios del mundo).
4. Abre el mundo como DJ y acepta la mudanza: pasa rutas, enlaces, datos y ajustes del mundo, y recarga.

Si algo falla se puede repetir desde la consola con `game.viejaEscuela.mudar()`. Las preferencias personales de cada jugador vuelven a su valor inicial.
