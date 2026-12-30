# Revisión de la Forja

> Página generada por `tools/wiki/construir.mjs` el 2026-12-30 a partir del código. No la edites a mano: vuelve a generarla.

Esta página responde a tres preguntas: si cada campo que se puede tocar en la Forja tiene efecto de verdad, si los juegos incluidos pasan la misma validación que la Forja, y si las ambientaciones de ejemplo se importan bien con el código real.

## Resumen

| Comprobación | Resultado |
|---|---|
| Campos de la Forja revisados | 83 |
| Los aplica el motor o las hojas | 77 |
| Informativos a propósito (selector, guía, PDF) | 4 |
| Solo aparecen en la guía o el PDF sin estar marcados como informativos | 0 |
| Nadie los lee | 2 |
| Campos del formulario sin catalogar | ninguno |
| Juegos incluidos sin errores de validación | 14 de 14 |
| Paquetes de ejemplo que se importan bien | 4 de 4 |

## Lo que hay que revisar

- **Dado de munición** (`reglas.dadoMunicion`, sección reglas): ❌ Nadie lo lee. Las armas a distancia gastan un dado de uso que baja al disparar.
- **Abreviatura de la reserva** (`subsistemas.grupo.abbr`, sección firma): ❌ Nadie lo lee. Abreviatura de la reserva del grupo en barras y fichas.

Reglas que traen los juegos incluidos pero que **no lee nadie** (ni el motor, ni las hojas, ni la guía), y que la Forja tampoco muestra:

| Regla | Juegos |
|---|---|
| `reglas.dosArmasDesventaja` | Japón Feudal |
| `reglas.talentosEleccion` | Japón Feudal |
| `reglas.declaracionInversa` | Pulp! |
| `reglas.armasFuegoSinCompetencia` | Pulp! |
| `reglas.cargaNota` | Salvaje Oeste |
| `reglas.iniciativaVariante` | Zombies |
| `reglas.letalidad` | Zombies, Péplum |
| `reglas.localizacion` | Zombies |
| `reglas.talentosComunesMax` | Zombies |
| `reglas.selectorFuego` | Vieja Ciudad, Cyberpunk |
| `reglas.criticoMinimo` | Péplum |
| `reglas.indefensionLeve` | Péplum |
| `reglas.acciones` | Péplum |
| `reglas.coberturaMax` | Péplum |
| `reglas.descansoHoras` | Último Verano, Viejos Mitos |
| `reglas.vendasDificultad` | Último Verano, ¡Arrr! |
| `reglas.piedras` | Último Verano |
| `reglas.sorpresa` | ¡Arrr! |
| `reglas.curacionProfesor` | Vieja Máscara |
| `reglas.danoDesarmado` | Vieja Máscara |
| `reglas.danoArma` | Vieja Máscara |
| `reglas.efectosCriticoPifia` | Vieja Máscara |
| `reglas.primerosAuxilios` | Viejos Mitos |
| `reglas.esquivar` | Viejos Mitos |

## Juegos incluidos

La misma validación que hace la Forja antes de dejar guardar.

| Juego | Tema | Errores | Avisos |
|---|---|---|---|
| Vieja Escuela: el juego de rol (Edición revisada) | revisada | ✅ 0 | 0 |
| Vieja Escuela: Japón Feudal | japon | ✅ 0 | 0 |
| Vieja Escuela Pulp! | pulp | ✅ 0 | 0 |
| Vieja Escuela: Salvaje Oeste | oeste | ✅ 0 | 0 |
| Vieja Escuela: Zombies — Guía de supervivencia | zombies | ✅ 0 | 0 |
| Vieja Ciudad | ciudad | ✅ 0 | 0 |
| Vieja Escuela Péplum | peplum | ✅ 0 | 0 |
| Nuestro Último Verano | verano | ✅ 0 | 0 |
| Vieja Escuela: Cyberpunk | cyber | ✅ 0 | 0 |
| ¡Arrr! Vieja Escuela · Piratas | arrr | ✅ 0 | 0 |
| Cosmophobia | cosmo | ✅ 0 | 0 |
| Vieja Máscara | mascara | ✅ 0 | 0 |
| Vieja Estrella | estrella | ✅ 0 | 0 |
| Viejos Mitos | mitos | ✅ 0 | 0 |

## Ambientaciones de ejemplo hechas con la Forja

### Viejo Comando

| Comprobación | Resultado |
|---|---|
| Archivo | `ambientaciones-forja/viejo-comando/viejo-comando.json` |
| Validación | ✅ sin errores |
| Importación con el código real (`probar_paquete.mjs`) | ✅ ✔ módulo en mundo limpio: registra «comando» en init y crea sus compendios al abrir el mundo |
| Compendios en el paquete | 7 |
| Firma (identidad propia) | 10 de 10 |

### Viejo Conflicto

| Comprobación | Resultado |
|---|---|
| Archivo | `ambientaciones-forja/viejo-conflicto/viejo-conflicto.json` |
| Validación | ✅ sin errores |
| Importación con el código real (`probar_paquete.mjs`) | ✅ ✔ módulo en mundo limpio: registra «conflicto» en init y crea sus compendios al abrir el mundo |
| Compendios en el paquete | 7 |
| Firma (identidad propia) | 10 de 10 |

### Viejo Misterio

| Comprobación | Resultado |
|---|---|
| Archivo | `ambientaciones-forja/viejo-misterio/viejo-misterio.json` |
| Validación | ✅ sin errores |
| Importación con el código real (`probar_paquete.mjs`) | ✅ ✔ módulo en mundo limpio: registra «misterio» en init y crea sus compendios al abrir el mundo |
| Compendios en el paquete | 7 |
| Firma (identidad propia) | 10 de 10 |

### Viejo Saurio

| Comprobación | Resultado |
|---|---|
| Archivo | `ambientaciones-forja/viejo-saurio/viejo-saurio.json` |
| Validación | ✅ sin errores |
| Importación con el código real (`probar_paquete.mjs`) | ✅ ✔ módulo en mundo limpio: registra «saurio» en init y crea sus compendios al abrir el mundo |
| Compendios en el paquete | 7 |
| Firma (identidad propia) | 10 de 10 |

## Campo por campo

Dónde se lee cada valor. *Motor*: tiradas, combate, hojas de datos, sesión, progresión. *Hoja*: plantillas. *Guía*: diario de reglas y PDF. *Selector*: selector de juego y paquete.

### Mundo · Identidad

| Campo | Ruta | Veredicto | Lo leen |
|---|---|---|---|
| Nombre | `nombre` | ✅ Lo aplica | Motor: chat.mjs, ve.mjs, apps/duelo.mjs, apps/zip.mjs y 1 más<br>Hoja: plantillas/actor/grupo.hbs, plantillas/actor/personaje.hbs, plantillas/actor/pnj.hbs, plantillas/apps/selector.hbs y 1 más<br>Guía: config/diario.mjs, config/pdf.mjs<br>Selector: apps/paquete.mjs, apps/selector.mjs |
| Nombre corto | `corto` | ✅ Lo aplica | Motor: ve.mjs, apps/sesion.mjs, sheets/otros.mjs<br>Hoja: plantillas/item/objeto.hbs, plantillas/actor/cabeceras/comando.hbs, plantillas/actor/cabeceras/conflicto.hbs, plantillas/actor/cabeceras/misterio.hbs y 2 más<br>Guía: config/diario.mjs, config/pdf.mjs<br>Selector: apps/paquete.mjs, apps/selector.mjs |
| Género | `genero` | ✅ Lo aplica | Hoja: plantillas/actor/personaje.hbs<br>Guía: config/diario.mjs, config/pdf.mjs<br>Selector: apps/paquete.mjs, apps/selector.mjs |
| Licencia y créditos | `licencia` | ℹ️ Informativo | Guía: config/pdf.mjs<br>Selector: apps/paquete.mjs |
| Descripción | `descripcion` | ✅ Lo aplica | Motor: documents/item.mjs, sheets/actor-base.mjs, sheets/item.mjs<br>Hoja: plantillas/actor/grupo.hbs, plantillas/item/objeto.hbs<br>Guía: config/diario.mjs, config/pdf.mjs<br>Selector: apps/paquete.mjs, apps/selector.mjs |
| Versión | `version` | ✅ Lo aplica | Motor: soporte.mjs, ve.mjs<br>Guía: config/pdf.mjs<br>Selector: apps/paquete.mjs |
| Emblema | `emblema` | ℹ️ Informativo | Selector: apps/paquete.mjs, apps/selector.mjs |

### Mundo · Terminología

| Campo | Ruta | Veredicto | Lo leen |
|---|---|---|---|
| Términos | `terminos` | ✅ Lo aplica | Motor: chat.mjs, ve.mjs, apps/progresion.mjs, apps/sesion.mjs y 5 más<br>Guía: config/diario.mjs, config/pdf.mjs |

### Mundo · Diario

| Campo | Ruta | Veredicto | Lo leen |
|---|---|---|---|
| Título del diario | `diario.titulo` | ✅ Lo aplica | Guía: config/diario.mjs, config/pdf.mjs |
| Guía de reglas automática | `diario.reglas` | ✅ Lo aplica | Guía: config/diario.mjs, config/pdf.mjs |
| Páginas propias | `diario.paginas` | ✅ Lo aplica | Guía: config/diario.mjs, config/pdf.mjs |

### Aspecto · Aspecto

| Campo | Ruta | Veredicto | Lo leen |
|---|---|---|---|
| Tema base | `tema` | ✅ Lo aplica | Motor: ve.mjs, apps/duelo.mjs, apps/progresion.mjs, apps/sesion.mjs y 9 más<br>Selector: apps/paquete.mjs, apps/selector.mjs |
| Colores | `colores` | ✅ Lo aplica | Motor: config/aspecto.mjs<br>Guía: config/pdf.mjs |
| Fuentes | `fuentes` | ✅ Lo aplica | Motor: config/aspecto.mjs |
| Bordes | `aspecto.radio` | ✅ Lo aplica | Motor: config/aspecto.mjs |
| Mayúsculas | `aspecto.mayusculas` | ✅ Lo aplica | Motor: config/aspecto.mjs |
| Cabecera de la hoja | `aspecto.cabecera` | ✅ Lo aplica | Motor: config/aspecto.mjs |
| Fondo | `aspecto.textura` | ✅ Lo aplica | Motor: config/aspecto.mjs |
| Marco | `aspecto.marco` | ✅ Lo aplica | Motor: config/aspecto.mjs |
| Barra lateral | `aspecto.nav` | ✅ Lo aplica | Motor: config/aspecto.mjs |
| Títulos | `aspecto.titulos` | ✅ Lo aplica | Motor: config/aspecto.mjs |
| Ornamento | `aspecto.ornamento` | ✅ Lo aplica | Motor: config/aspecto.mjs |
| Grabado | `aspecto.grabado` | ✅ Lo aplica | Motor: config/aspecto.mjs |
| Trama | `aspecto.trama` | ✅ Lo aplica | Motor: config/aspecto.mjs |
| Retratos e iconos | `aspecto.filtro` | ✅ Lo aplica | Motor: config/aspecto.mjs, sheets/actor-base.mjs |
| Iconos de las pestañas | `aspecto.iconos` | ✅ Lo aplica | Motor: config/aspecto.mjs |

### Reglas · Atributos

| Campo | Ruta | Veredicto | Lo leen |
|---|---|---|---|
| Método de generación | `atributos.metodo` | ✅ Lo aplica | Motor: apps/progresion.mjs<br>Guía: config/diario.mjs |
| Tabla de modificadores | `atributos.tabla` | ✅ Lo aplica | Motor: helpers.mjs<br>Guía: config/diario.mjs |
| Dificultad base | `dificultad.base` | ✅ Lo aplica | Motor: config/registry.mjs, data/actor.mjs, dice/cordura.mjs, dice/motor.mjs y 1 más<br>Guía: config/diario.mjs |
| Escala de dificultad | `dificultad.escala` | ✅ Lo aplica | Motor: config/ambientaciones.mjs, config/registry.mjs, data/item.mjs, dice/motor.mjs y 2 más<br>Hoja: plantillas/dialogos/tirada.hbs<br>Guía: config/diario.mjs |

### Reglas · Habilidades

| Campo | Ruta | Veredicto | Lo leen |
|---|---|---|---|
| Lista de habilidades | `habilidades.lista` | ✅ Lo aplica | Motor: documents/actor.mjs, sheets/item.mjs, sheets/personaje.mjs<br>Guía: config/diario.mjs |
| Rango máximo | `habilidades.max` | ✅ Lo aplica | Motor: apps/progresion.mjs, data/actor.mjs, documents/actor.mjs, sheets/otros.mjs y 1 más<br>Hoja: plantillas/actor/personaje.hbs<br>Guía: config/diario.mjs |
| Puntos por nivel | `habilidades.porNivel` | ✅ Lo aplica | Motor: apps/progresion.mjs<br>Guía: config/diario.mjs |
| Puntos iniciales | `habilidades.puntos` | ℹ️ Informativo | Guía: config/diario.mjs |
| Máximo al crear | `habilidades.maxCreacion` | ✅ Lo aplica | Motor: config/ambientaciones.mjs<br>Guía: config/diario.mjs |

### Reglas · Ejes y avance

| Campo | Ruta | Veredicto | Lo leen |
|---|---|---|---|
| Ejes | `ejes` | ✅ Lo aplica | Motor: apps/progresion.mjs, data/actor.mjs, documents/actor.mjs, sheets/item.mjs y 1 más<br>Hoja: plantillas/actor/cabeceras/ciudad.hbs, plantillas/actor/cabeceras/estrella.hbs<br>Guía: config/diario.mjs, config/pdf.mjs |
| Columnas de la tabla de avance | `progresion.campos` | ✅ Lo aplica | Motor: apps/progresion.mjs, data/actor.mjs, sheets/item.mjs, sheets/personaje.mjs<br>Guía: config/diario.mjs, config/pdf.mjs |

### Reglas · Reglas

| Campo | Ruta | Veredicto | Lo leen |
|---|---|---|---|
| Cálculo de la defensa | `reglas.defensa.modo` | ✅ Lo aplica | Motor: data/actor.mjs, sheets/personaje.mjs<br>Guía: config/diario.mjs |
| Defensa base | `reglas.defensa.base` | ✅ Lo aplica | Motor: data/actor.mjs<br>Guía: config/diario.mjs |
| Contra qué se ataca | `reglas.objetivoAtaque` | ✅ Lo aplica | Motor: data/actor.mjs, dice/ataque.mjs, sheets/otros.mjs<br>Guía: config/diario.mjs |
| Usa ATQ | `reglas.atq` | ✅ Lo aplica | Motor: apps/duelo.mjs, data/actor.mjs, dice/ataque.mjs, documents/item.mjs y 2 más<br>Hoja: plantillas/actor/personaje.hbs<br>Guía: config/diario.mjs, config/pdf.mjs |
| Usa INS | `reglas.ins` | ✅ Lo aplica | Motor: data/actor.mjs, documents/actor.mjs, sheets/otros.mjs, sheets/personaje.mjs<br>Hoja: plantillas/actor/personaje.hbs<br>Guía: config/diario.mjs, config/pdf.mjs |
| Ventaja extrema | `reglas.ventajaExtrema` | ✅ Lo aplica | Motor: dice/motor.mjs<br>Guía: config/diario.mjs |
| Movimiento | `reglas.mov` | ✅ Lo aplica | Motor: data/actor.mjs, sheets/personaje.mjs<br>Hoja: plantillas/actor/personaje.hbs<br>Guía: config/diario.mjs, config/pdf.mjs |
| PX por nivel | `reglas.px` | ✅ Lo aplica | Motor: ve.mjs, apps/progresion.mjs, apps/sesion.mjs, data/actor.mjs y 1 más<br>Hoja: plantillas/actor/personaje.hbs<br>Guía: config/diario.mjs |
| Iniciativa | `reglas.iniciativa` | ✅ Lo aplica | Motor: data/actor.mjs, sheets/otros.mjs<br>Guía: config/diario.mjs |
| Crítico | `reglas.critico` | ✅ Lo aplica | Motor: data/actor.mjs, dice/ataque.mjs, dice/motor.mjs, documents/item.mjs y 1 más<br>Hoja: plantillas/actor/personaje.hbs<br>Guía: config/diario.mjs |
| Nivel máximo | `reglas.nivelMax` | ✅ Lo aplica | Motor: apps/progresion.mjs, data/actor.mjs<br>Guía: config/diario.mjs |
| PV iniciales | `reglas.pvInicial` | ✅ Lo aplica | Motor: apps/progresion.mjs, sheets/item.mjs<br>Guía: config/diario.mjs |
| PV al subir | `reglas.pvSubida` | ✅ Lo aplica | Motor: apps/progresion.mjs, sheets/item.mjs<br>Guía: config/diario.mjs |
| PV al descansar | `reglas.descansoPV` | ✅ Lo aplica | Motor: documents/actor.mjs<br>Guía: config/diario.mjs |
| Vendas | `reglas.vendas` | ✅ Lo aplica | Motor: documents/actor.mjs<br>Hoja: plantillas/actor/personaje.hbs<br>Guía: config/diario.mjs |
| Asaltos de agonía | `reglas.muerteAsaltos` | ✅ Lo aplica | Motor: documents/actor.mjs<br>Guía: config/diario.mjs |
| Carga | `reglas.carga` | ✅ Lo aplica | Motor: ve.mjs, data/actor.mjs, sheets/personaje.mjs<br>Guía: config/diario.mjs |
| Daño del crítico | `reglas.criticoDano` | ✅ Lo aplica | Motor: dice/ataque.mjs |
| Cobertura | `reglas.coberturaParcial` | ✅ Lo aplica | Motor: dice/ataque.mjs |
| Defensa en carrera | `reglas.carreraDefensa` | ✅ Lo aplica | Motor: dice/ataque.mjs |
| Disparar sin saber | `reglas.armasFuegoDificultad` | ✅ Lo aplica | Motor: dice/ataque.mjs, sheets/item.mjs |
| Daño mínimo | `reglas.danoMinimo` | ✅ Lo aplica | Motor: dice/ataque.mjs |
| Dado de munición | `reglas.dadoMunicion` | ❌ Nadie lo lee | — |
| Encasquillar | `reglas.encasquillar` | ✅ Lo aplica | Motor: dice/ataque.mjs |
| PX por sesión | `reglas.pxSesion` | ✅ Lo aplica | Motor: apps/sesion.mjs |
| Sin niveles | `reglas.sinNiveles` | ✅ Lo aplica | Motor: apps/progresion.mjs, sheets/personaje.mjs<br>Hoja: plantillas/actor/personaje.hbs |
| Moneda | `dinero.moneda` | ✅ Lo aplica | Motor: data/actor.mjs, sheets/personaje.mjs<br>Hoja: plantillas/actor/personaje.hbs<br>Guía: config/diario.mjs, config/pdf.mjs |
| Dinero inicial | `dinero.formula` | ✅ Lo aplica | Motor: sheets/personaje.mjs |
| Modelo de dinero | `dinero.modo` | ✅ Lo aplica | Motor: data/actor.mjs, sheets/personaje.mjs<br>Hoja: plantillas/actor/personaje.hbs<br>Guía: config/diario.mjs, config/pdf.mjs |
| Divisas | `dinero.divisas` | ℹ️ Informativo | Guía: config/pdf.mjs |
| Generador de PNJ: PV | `pnj.generador.pv` | ✅ Lo aplica | Motor: sheets/otros.mjs |
| Generador de PNJ: DEF | `pnj.generador.def` | ✅ Lo aplica | Motor: sheets/otros.mjs |
| Generador de PNJ: ATQ | `pnj.generador.atq` | ✅ Lo aplica | Motor: sheets/otros.mjs |
| Generador de PNJ: INS | `pnj.generador.ins` | ✅ Lo aplica | Motor: sheets/otros.mjs |

### Reglas · Recursos

| Campo | Ruta | Veredicto | Lo leen |
|---|---|---|---|
| Recursos | `recursos` | ✅ Lo aplica | Motor: ve.mjs, apps/duelo.mjs, apps/progresion.mjs, apps/sesion.mjs y 7 más<br>Hoja: plantillas/actor/cabeceras/comando.hbs, plantillas/actor/cabeceras/conflicto.hbs, plantillas/actor/cabeceras/japon.hbs, plantillas/actor/cabeceras/misterio.hbs y 2 más<br>Guía: config/diario.mjs, config/pdf.mjs |

### Reglas · Estados y mente

| Campo | Ruta | Veredicto | Lo leen |
|---|---|---|---|
| Salud mental | `cordura.modo` | ✅ Lo aplica | Motor: chat.mjs, data/actor.mjs, dice/cordura.mjs, dice/motor.mjs y 2 más<br>Hoja: plantillas/actor/personaje.hbs<br>Guía: config/diario.mjs, config/pdf.mjs |
| Pérdida por defecto | `cordura.perdida` | ✅ Lo aplica | Motor: chat.mjs, dice/cordura.mjs, documents/item.mjs, sheets/otros.mjs<br>Hoja: plantillas/actor/pnj.hbs, plantillas/item/objeto.hbs<br>Guía: config/diario.mjs, config/pdf.mjs |
| Pérdida permanente | `cordura.permanente` | ✅ Lo aplica | Motor: dice/cordura.mjs |
| Estados en el HUD | `estados` | ✅ Lo aplica | Motor: ve.mjs, data/actor.mjs, documents/actor.mjs<br>Guía: config/diario.mjs |

### Reglas · Firma

| Campo | Ruta | Veredicto | Lo leen |
|---|---|---|---|
| Recurso estrella | `destacado` | ✅ Lo aplica | Motor: sheets/personaje.mjs |
| Reserva del grupo | `subsistemas.grupo.recurso` | ✅ Lo aplica | Motor: apps/sesion.mjs |
| Abreviatura de la reserva | `subsistemas.grupo.abbr` | ❌ Nadie lo lee | — |
| Nombre de la base | `subsistemas.grupo.baseNombre` | ✅ Lo aplica | Motor: sheets/otros.mjs<br>Hoja: plantillas/actor/grupo.hbs |
| Relleno de la reserva | `subsistemas.grupo.relleno` | ✅ Lo aplica | Motor: apps/sesion.mjs |
| Preguntas de la biografía | `subsistemas.trasfondosNombrados` | ✅ Lo aplica | Motor: config/ambientaciones.mjs, data/actor.mjs, sheets/personaje.mjs<br>Hoja: plantillas/actor/personaje.hbs, plantillas/actor/cabeceras/mascara.hbs |
| Resistencia y debilidad | `subsistemas.debilidades` | ✅ Lo aplica | Motor: config/ambientaciones.mjs, data/actor.mjs, dice/ataque.mjs, documents/actor.mjs y 1 más<br>Hoja: plantillas/actor/personaje.hbs, plantillas/actor/pnj.hbs, plantillas/chat/dano.hbs, plantillas/item/objeto.hbs |

## Cómo repetir esta revisión

```bash
node tools/wiki/construir.mjs      # regenera esta página y la web
node tools/comprobar.mjs           # coherencia de datos, compendios y créditos
node tools/capturas/auditar.mjs    # cifras y desbordes en las hojas
```

Un campo «solo en guía o PDF» no es necesariamente un error: puede ser una ayuda para el jugador. Si lo es a propósito, márcalo con `info: true` en `tools/wiki/campos.mjs`; si no, el motor debería aplicarlo.
