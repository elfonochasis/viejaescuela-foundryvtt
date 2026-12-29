# Diseño de Vieja Escuela

Guía de estilo de las hojas, el chat y la Forja. Antes de tocar un tema o crear uno, léela entera: es corta.

## El objeto

Cada hoja de personaje es **un cuaderno abierto sobre la mesa**. Los temas deciden de qué está hecho: un libro encuadernado, dos pantallas de un terminal, una carpeta de campaña con anillas, un cómic, una libreta de espiral o dos losas de piedra.

| Capa | Dónde vive | Qué hay |
|---|---|---|
| Portada | `templates/actor/cabeceras/<tema>.hbs` | Retrato, nombre, vida, defensa y nivel, en banda sobre todo el ancho |
| Páginas | `styles/libreto.css` | Izquierda «quién es»: atributos y trasfondos. Derecha «qué hace»: combate, recursos y habilidades |
| Cintas | `styles/libreto.css` | Pestañas en el canto derecho. Solo la abierta muestra su nombre |
| Forma por género | `styles/composiciones.css` | Atributos, marco de ventana y dado del chat |
| Color y letra | `styles/temas/<tema>.css` | Paleta, fuentes, texturas, cabecera y tarjetas |
| Grabados y tramas | `icons/grabados/`, `icons/tramas/` | Piezas libres usadas como máscaras teñidas (ver `CREDITOS.md`) |

Las demás pestañas fluyen de la página izquierda a la derecha, como un libro. Por debajo de 640 px de contenido la hoja vuelve a una sola página.

## Familias

| Familia | Juegos | Páginas y lomo | Cintas | Atributos |
|---|---|---|---|---|
| Antiguos | Vieja Escuela, Péplum, Japón, Misterio, Mitos, Oeste, ¡Arrr! | Papel con sombra de encuadernación | Tela, esquina redondeada | Escudos, monedas, sellos, naipes; lista en Misterio y Mitos |
| Ciencia ficción | Cyberpunk, Cosmophobia, Estrella, Ciudad | Dos pantallas con un filo luminoso | Chaflán (cápsula en Estrella) | Celdas de HUD; terminal en Cosmophobia |
| Militares | Conflicto, Comando, Zombies | Carpeta con anillas | Pestañas de archivador | Chapas de identificación |
| Cómic y libreta | Máscara, Pulp, Último Verano | Dos viñetas con calle; espiral en Verano | Trazo grueso con sombra; pósits en Verano | Viñetas, pegatinas |
| Prehistoria | Saurio | Dos losas | Canto rodado | Piedras |

Una ambientación creada en la Forja hereda la familia de su tema base.

## Reglas

- **Arte fijo, datos vivos.** Ninguna cifra, casilla ni botón va dentro de una imagen.
- **Nada generado por IA.** Las piezas salen de repositorios libres (vintageart y Kenney en CC0, Hero Patterns en CC BY 4.0, game-icons.net en CC BY 3.0) y su crédito se apunta al añadirlas. `tools/grabados.mjs` las regenera.
- **Un solo acento por tema.** Significa «actúa aquí» o «cuidado». El brillo, solo para lo activo.
- **Cifras.** Centradas en su casilla, con cifras tabulares, y sin las flechitas del navegador. El signo va con color: verde suma, rojo resta, gris neutro. Cosmophobia las alinea a la derecha, como un listado.
- **Vida.** Barra bajo los PV de la cabecera: el largo da la proporción y el color el tramo. En el último tercio la barra además engorda, para no depender solo del color.
- **Botones.** Superficie tintada y canto inferior, y se hunden al pulsar. Las casillas de solo lectura nunca lo tienen.
- **Textos.** Una palabra por etiqueta, sin barras. Las explicaciones van en tooltip, y ningún panel describe cómo funciona por dentro.
- **Nombres largos.** Bajan de línea en la media página. Prueba con el más largo del compendio.

## La Forja

Es una herramienta de trabajo: precisión antes que decoración.

- **Biblioteca.** Columna oscura a la izquierda, que se pliega a una tira de emblemas para dejar sitio al editor. El estado se recuerda en el navegador.
- **Secciones.** Agrupadas en Mundo, Aspecto, Reglas y Avanzado. Un punto marca las que tienen cambios y una insignia los errores.
- **Vista previa.** Usa el mismo marcado que la hoja, así que las cintas y la forma de los atributos se ven tal como saldrán.

## Comprobar

```bash
npm run capturas --prefix tools        # capturas de todas las hojas y de la Forja
node tools/capturas/auditar.mjs        # cifras descentradas, textos y controles que se salen
node tools/comprobar.mjs               # coherencia de datos, grabados, tramas y créditos
```
