# Esquema de una ambientación

Una ambientación es un objeto JSON. Lo que no indiques se completa con los valores de la edición revisada (`AMBIENTACION_BASE` en `module/config/registry.mjs`), así que una versión nueva puede limitarse a lo que cambia. Para empezar, clona un juego parecido en la Forja o con `npm run nueva`, y valida el resultado con `npm run validar`.

Las fórmulas son fórmulas de Foundry con estas variables: `@nivel`, `@mods.fue` … `@mods.car`, `@atributos.des` (valor), `@dgMax` (máximo del dado de golpe), `@prog.<campo>` (valores de la tabla de progresión) y las de la propia clase (`@pepPorNivel`, etc.). Se admiten `max()`, `min()`, `floor()`, `ceil()`, `round()` y `abs()`.

## Identidad

| Clave | Ejemplo | Para qué sirve |
|---|---|---|
| `id` | `"vikingos"` | Identificador. Minúsculas, números y guiones. Da nombre a los compendios: `vikingos-clases`, `vikingos-talentos`… |
| `nombre`, `corto` | `"Vieja Escuela Vikingos"`, `"Vikingos"` | Nombre completo y nombre de menú |
| `genero` | `"Sagas nórdicas"` | Texto descriptivo para la Forja |
| `tema` | `"revisada"` | Tema visual (clave de `module/config/temas.mjs`) |
| `colores` | `{ "papel": "#eee", "tinta": "#111", "tintaSuave": "#666", "acento": "#a00", "acento2": "#555", "linea": "#333" }` | Paleta encima del tema elegido (ambientaciones de la Forja o de módulos) |
| `fuentes` | `{ "titulo": "Rye", "rotulos": "Oswald", "texto": "EB Garamond", "numeros": "Oswald" }` | Fuentes incluidas en `styles/fonts.css` que sustituyen a las del tema (`rotulos`: etiquetas pequeñas, pestañas y botones) |
| `aspecto` | `{ "radio": 2, "mayusculas": true, "cabecera": "rupestre", "textura": "piedra", "marco": "doble", "nav": "oscura", "titulos": "centro", "ornamento": "✦", "filtro": "sepia", "iconos": { "ficha": "icons/…svg" } }` | Bordes en px y mayúsculas; diseño de cabecera (clave de tema), fondo, marco, barra lateral, alineación y ornamento de los títulos, filtro de retratos e iconos e icono de cada pestaña. Valores en `module/config/aspecto.mjs`; vacío = lo del tema. `sinTextura: true` sigue valiendo como `textura: "ninguna"` |
| `descripcion`, `version`, `emblema` | `"Sagas de hielo…"`, `"1.0.0"`, `"icons/…svg"` | Texto del selector de juego, versión del módulo exportado e icono |
| `base` | `"revisada"` | Juego del que deriva: comparte sus compendios mientras no tenga copias propias |
| `licencia` | `"OGL 1.0a — Autora"` | Se muestra en la referencia del compendio |

## Terminología: `terminos`

`dj`, `djLargo`, `pj`, `pjs`, `grupo`, `moneda`, `asalto`, `asaltos`, `turno`. Aparecen en hojas, tarjetas y diálogos: «el Comodoro», «los Supervivientes», «doblones».

## Atributos: `atributos`

- `metodo`: `3d6x7` (tira 7 veces y descarta la peor), `3d6x6`, `4d6dlx6`, `4d6dlx7`.
- `tabla`: filas `[mín, máx, modificador]` que cubren del 3 al 18. Ejemplo: `[[3,5,-2],[6,8,-1],[9,12,0],[13,15,1],[16,18,2]]`.
- `extraCada2`, `maxExtra`: modificador extra por cada 2 puntos por encima de 18 (juegos con atributos superhumanos).

## Habilidades: `habilidades`

`null` si el juego no las usa. Si las usa: `{ "lista": [{ "key": "alerta", "label": "Alerta", "hint": "…" }], "puntos": 5, "maxCreacion": 2, "max": 4, "porNivel": 1 }`.

## Dificultad: `dificultad`

- `base`: dificultad por defecto (11 en casi todos, 13 en Viejos Mitos).
- `escala`: pares `[nombre, valor]` que se ofrecen en el diálogo de tirada.
- `exitoParcial`, `exitoConCoste`, `categoriaExtra`, `resolucionMixta`: variantes de grado de éxito que añaden una línea interpretativa a la tarjeta del chat.

## Ejes de personaje: `ejes` y `progresion`

`ejes` dice qué piezas definen a un PJ: `[{ "key": "clase", "label": "Clase", "principal": true }, { "key": "origen", "label": "Origen" }]`. Cada eje es un objeto de tipo *clase* con su campo `eje`. Al soltarlo en la hoja se prepara el nivel 1.

`progresion.campos` define las columnas de la tabla de avance de las clases: `[{ "key": "atq", "label": "Ataque", "abbr": "ATQ" }, { "key": "dado", "label": "Dado", "tipo": "dado" }]`. Los valores de todos los ejes se suman en `system.prog`.

## Reglas: `reglas`

| Clave | Valores |
|---|---|
| `pvInicial` | `dgMax+con`, `pvBase+con`, `dgMax+4+con`, `1d6+4+con` |
| `pvSubida` | `dg`, `dg+con`, `dg+con,min1`, `mitad(dg+con)`, `eje`, `dgReparto`, `null` (sin subida) |
| `defensa` | `{ "modo": "mod", "base": 10 }` (base + DES + armadura) o `{ "modo": "valor", "atributo": "des" }` (atacar contra el valor) |
| `objetivoAtaque` | `def` o `des` |
| `atq`, `ins` | `false` si el juego no tiene Ataque o Instintos |
| `insSumaSab` | Instintos suma SAB |
| `mov` | número o fórmula (`"10+@mods.des"`) |
| `px` | PX para subir: fórmula con `@nivel` |
| `carga` | fórmula de bultos máximos o `null` |
| `iniciativa` | `des`, `1d20+des`, `des+nivel`, `1d20+des+nivel` |
| `critico`, `criticoDano` | número a partir del que hay crítico; `maxx2` para doblar el máximo |
| `ventajaExtrema` | tirar 3d20 cuando se acumulan ventajas |
| `nivelMax`, `sinNiveles` | tope de nivel; `true` para juegos sin niveles |
| `descansoPV`, `vendas` | curación por descanso y por vendas |
| `muerteAsaltos`, `muerteNota` | cuenta atrás de agonía |
| `selectorFuego`, `encasquillar`, `dadoMunicion`, `armasFuegoDificultad`, `coberturaParcial` | armas de fuego |
| `danoMinimo`, `trasfondoSinBono`, `implantesMax`, `notaNiveles` | variantes menores |

## Recursos: `recursos`

Lista de contadores que aparecen en la hoja y en las tarjetas:

```json
{ "key": "honor", "label": "Honor", "abbr": "HON", "max": "3", "reinicio": "aventura",
  "uso": "repetir", "barra": true, "nota": "Gasta 1 para repetir una tirada." }
```

- `reinicio`: `sesion`, `dia`, `descanso`, `aventura` o `nunca` (el botón *Fin de sesión* lo aplica).
- `uso`: `gasto` (contador), `ventaja` (gastar da ventaja), `repetir` (botón de repetir en el chat), `moneda` (lanzar una moneda tras fallar) o `contador`.
- `soloSi` / `noSi`: el recurso solo aparece si la clase tiene (o no) esa marca (`sintetico`, `androide`…).
- `maxEditable`, `recuperaDia`, `perderAlDano`, `panicoACero`, `calculado: "alma"`: comportamientos especiales.

## Cordura y miedo: `cordura`

`modo`: `sab` (pérdida temporal de SAB), `zombi`, `calma` (Puntos de Calma), `mitos` (estados mentales por SAB), `verano` o `ninguno`. Puede llevar `perdida`, `permanente`, `niveles` (`[descripción, dificultad, pérdida]`) y `recurso`.

## Estados: `estados`

Lista de claves de estado (`incapacitado`, `guardia-abierta`, `envenenado`, `aturdido`, `derribado`, `trabado`, `encasquillado`…). Aparecen en el HUD de token y el motor aplica su efecto. La lista completa, con su mecánica, está en `ESTADOS` dentro de `module/config/ambientaciones.mjs`.

## Subsistemas: `subsistemas`

Interruptores de reglas específicas: `duelo` (`oeste`, `japon`, `arrr`), `honor`, `naval`, `implantes`, `taras`, `heridasGuerra`, `trasfondosNombrados` (lista de trasfondos con nombre fijo, como «Origen» o «Lema») y `grupo` (`{ "tipo": "pandilla", "recurso": "Continues", "abbr": "CNT", "moneda": true, "base": true }`).

## Dinero, procedencia y PNJ

- `dinero`: `{ "modo": "monedas", "formula": "3d6*10", "moneda": "mo" }`, `{ "modo": "nivel", "tabla": [...] }` o `{ "modo": "ninguno" }`.
- `procedencia`: `{ "label": "Clan", "opciones": ["Cuervo", "Lobo"] }`. Añade un desplegable a la historia del PJ.
- `pnj.generador`: fórmulas con `@n` (nivel) para `atq`, `ins`, `pv`, `def` e `iniciativa`. `pnj.iniciativaFija`, `sinNivel`, `defensaDes`, `rangos`.

## Tablas

Las tablas aleatorias de cada juego (pánico, trauma, secuelas, encuentros…) son RollTables de su compendio `<id>-tablas`. `game.viejaEscuela.tirarTabla("Pánico", actor)` las busca por nombre en la ambientación del actor.

## Llevar una ambientación al sistema

1. Pruébala en un mundo importando el JSON en la Forja (o expórtala desde la Forja como módulo de Foundry, que no necesita tocar el sistema).
2. Crea su contenido en compendios de mundo (la Forja puede generarlos vacíos) y extráelos con `npm run unpack`, o escríbelo como módulo Python en `tools/generador/content/<id>.py` siguiendo los existentes. Sus funciones auxiliares (`tal`, `V`, `prog_tabla`, `pnj`, `arma`…) están en `content/common.py`.
3. Si quieres un aspecto propio: `npm run nueva -- <id> --tema-nuevo` y trabaja `styles/temas/<id>.css` y `templates/actor/cabeceras/<id>.hbs`. Todo lo visual cuelga de las variables `--ve-papel`, `--ve-tinta`, `--ve-acento`, `--ve-acento-2`, `--ve-fuente-titulo`, `--ve-fuente-texto`, `--ve-fuente-num` y `--ve-textura`.
