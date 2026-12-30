# Dirigir una sesión

## Antes de empezar

- Comprueba que el mundo tiene el juego correcto: el nombre aparece en la cabecera de las hojas.
- Abre el **diario de reglas** del juego (en las ambientaciones de la Forja se crea desde la propia Forja). Es una guía corta de cómo se tira, cómo se crea un personaje y qué significa cada recurso.
- Los compendios del juego están en la carpeta *Vieja Escuela* de la barra lateral. La subcarpeta **Expandido** guarda el material de suplementos, para que decidas qué admites.

## Durante la partida

- **Iniciativa**: sigue la fórmula del juego. Los PNJ pueden tenerla fija.
- **Estados**: ponlos desde el HUD del token. *En carrera* suma defensa hasta el siguiente turno de quien corre y se quita solo.
- **Talentos por escena** y **por combate**: se recargan al terminar el combate.
- **Tablas**: `game.viejaEscuela.tirarTabla("Pánico", actor)` tira en la tabla del juego del actor.

## Al terminar

El botón **Fin de sesión** del directorio de actores:

1. reparte los PX (fijos o por fórmula, según el juego);
2. restablece los recursos y los usos de talentos de sesión y aventura;
3. rellena las reservas de grupo que se rellenan por sesión. Las que se ganan jugando (Prestigio, Moral, Favores) se quedan como estén.

## Atajos para macros

```js
game.viejaEscuela.finDeSesion();
game.viejaEscuela.forja();
game.viejaEscuela.usarObjeto("Actor.xxx.Item.yyy");
game.viejaEscuela.ambientacion();   // juego del mundo
game.viejaEscuela.elegirJuego();    // abre el selector de juego
```

Cualquier objeto de una hoja se puede arrastrar a la barra de macros para usarlo desde ahí.
