# Problemas frecuentes

**No veo los compendios de otro juego.**
Es a propósito: un mundo, un juego. Crea otro mundo para jugar a otro juego.

**He arrastrado un actor de otro mundo y el sistema lo rechaza.**
Está marcado como de otro juego. Solo se admiten actores y objetos del juego del mundo.

**Cambié el juego del mundo y mis personajes se ven raros.**
Los actores conservan los datos del juego anterior. Lo seguro es crear los personajes de nuevo en el juego actual.

**La Forja no me deja guardar.**
Hay errores. La barra de secciones muestra una insignia en la sección que los tiene, y el panel de comprobación de la derecha enlaza a cada uno.

**He cambiado una regla en la Forja y no noto el cambio.**
Mira la [Revisión de la Forja](revision-forja.md): dice qué campos aplica el motor y cuáles solo aparecen en la guía o el PDF. Si el campo aparece como «Nadie lo lee», es un fallo del sistema: abre una incidencia.

**El PDF no aparece en Exportar.**
Solo se genera para ambientaciones de la Forja, nunca para los juegos incluidos.

**La hoja se ve en una sola página.**
La ventana es estrecha. Ensánchala por encima de unos 700 px y vuelve el cuaderno de dos páginas.

**Un nombre largo se corta en la cabecera.**
La letra encoge hasta un 55 %. Si aun así no cabe, acorta el nombre o usa un apodo.

**Un jugador no puede aplicar daño a un enemigo.**
Hace falta un director conectado: es quien aplica el cambio por los jugadores sin permiso sobre ese token.

## Para quien mantiene el sistema

```bash
node tools/wiki/construir.mjs      # revisión de la Forja y esta wiki
node tools/comprobar.mjs           # coherencia de datos, compendios y créditos
node tools/capturas/auditar.mjs    # cifras y desbordes en las hojas
npm run capturas --prefix tools    # capturas de todas las hojas y de la Forja
```
