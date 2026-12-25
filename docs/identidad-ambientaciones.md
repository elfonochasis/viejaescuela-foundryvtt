# Qué hace única a una ambientación

Análisis de los catorce juegos incluidos para saber por qué se sienten distintos aunque compartan el mismo motor, y qué se aplicó después a las ambientaciones de la Forja (Viejo Saurio, Viejo Conflicto, Viejo Misterio y Viejo Comando) y a la propia Forja.

## Lo que hacen los juegos incluidos

| Juego | Recurso que se luce en la cabecera | Pieza de la cabecera | Mecánicas con nombre | Grupo y biografía |
|---|---|---|---|---|
| Vieja Escuela | — | Manual a una tinta | Magia negociada, pergaminos | — |
| Japón Feudal | **Honor** | Sello hanko 名誉 | Duelo iaijutsu, guerra, posición defensiva | — |
| Pulp | **Puntos Pulp!** | Estallido de portada | Competencia con armas de fuego, objetos pulp | — |
| Salvaje Oeste | Recompensa (PX) | Cartel de «Se busca» | Duelo al sol, trabado, abanicar, caballo | Alias |
| Zombies | **Puntos de Supervivencia** | Ficha de refugio | Infección, localización, falso positivo | — |
| Vieja Ciudad | Esencia y Máscara | Piezas de ajedrez | Selector de fuego, poderes negociados | **Alianza** (reserva común) |
| Péplum | Rama | Corona de laurel | Moral, persecución, favor divino, acciones de combate | — |
| Nuestro Último Verano | — | Polaroid con celo | Conducir, vínculos | **Continues** de la pandilla, base, apodo |
| Cyberpunk | **Alma** | Terminal con escaneo | Implantes, taras, hacking, drogas | — |
| ¡Arrr! | **Doblones** | Moneda | Combate naval, duelo, supersticiones, heridas de guerra | — |
| Cosmophobia | **Calma** | Consola ámbar | Dado de uso, entorno, naves | — |
| Vieja Máscara | **Energía** | Onomatopeya «¡3!» | Poderes que escalan, villanos | **Origen, Sin la máscara, Relaciones, Lema** |
| Vieja Estrella | POD | Franjas setenteras | Naves, misticismo, burocracia | — |
| Viejos Mitos | Estado mental | Expediente con sello | Hechizos, libros, artefactos, marcas | — |

En el chat, dos juegos tienen además un momento propio: la pifia de Cyberpunk hace un *glitch* y el crítico de Pulp gana una exclamación.

### Lo que descubrimos al mirar el código

- **La mayoría de las mecánicas con nombre no se automatizan.** Letalidad, localización, entorno, supersticiones, moral… son banderas que documentan reglas escritas. Lo que las hace únicas es que tienen **nombre** y una explicación, no que el motor las ejecute. Lo que sí ejecuta el motor es poco: duelo, combate naval, implantes, reserva del grupo, trasfondos con nombre y competencia con armas.
- **La cabecera enseña lo que importa.** Siete de catorce juegos convierten su recurso estrella en un objeto: el Honor es un sello, los Doblones una moneda, la Energía una onomatopeya. Es lo primero que se ve.
- **Pocas piezas, muy cargadas.** Los CSS de los temas incluidos tienen unas treinta líneas: la identidad viene de la cabecera y de uno o dos detalles, no de la cantidad de estilos.
- **El vocabulario es completo.** Nadie dice «DJ» a secas: cada juego nombra a quien dirige, a los personajes, al grupo y al dinero.

## Las diez comprobaciones

`module/config/firma.mjs` resume esas lecciones en una lista que la Forja muestra en la sección **Firma**:

1. Vocabulario propio (quien dirige, personajes, grupo, dinero).
2. Al menos un recurso con nombre.
3. El recurso estrella se luce en la cabecera.
4. Crítico y pifia con voz propia.
5. Algo que comparte el grupo, con su base.
6. Biografía con preguntas propias.
7. Una mecánica que no tenga nadie más.
8. Aspecto propio (no el tema del juego del que se clonó).
9. Iconos de pestaña propios.
10. Un diario que explique el juego.

![La sección Firma de la Forja](capturas/forja-firma.png)

## Qué se aplicó a las ambientaciones de la Forja

| | Viejo Saurio | Viejo Conflicto | Viejo Misterio | Viejo Comando |
|---|---|---|---|---|
| Recurso estrella en la cabecera | Furia en una mancha de ocre | Agallas en una medalla con cinta | Visión en un sello de lacre | Adrenalina en una pegatina de videoclub |
| Crítico / pifia | ¡Gran caza! / Mal agüero (huella de mano) | ¡En el blanco! (sello) / ¡Fubar! (tachado) | ¡Revelación! (oro) / Mal presagio (la vela tiembla) | ¡Boom! (explosión) / ¡Corten! (la cinta pierde el tracking) |
| Reserva del grupo y base | Fuego del clan · Cueva | Moral del pelotón · Puesto de mando | Prestigio de la Linterna · Sede | Favores · Piso franco |
| Preguntas de la biografía | Tótem, Cicatriz, Lo que temo | Unidad, Carta de casa, Lo que me llevo de la guerra | Lo que vi, Mi secreto, Por qué sigo | Indicativo, La misión que salió mal, A quién le debo, Lema |
| Mecánica propia | Entorno, dado de uso, bestia compañera, criaturas enormes (documentadas) | Selector de fuego, munición, estrés de guerra | **Resistencia y debilidad automáticas** | Selector de fuego, munición, jefes de dos ataques |

Las cuatro cumplen las diez comprobaciones, y `node tools/comprobar.mjs` lo vigila.

## Qué ganó el sistema y la Forja

- **Veredictos con voz propia**: los cuatro veredictos (éxito, crítico, fallo, pifia) son términos que cualquier ambientación puede renombrar en *Terminología*.
- **Recurso estrella**: un campo nuevo, `destacado`, elige qué recurso se luce sobre el retrato. Lo muestran las cabeceras Pintura rupestre, Conflicto, Cuaderno de casos y Carátula de VHS, cada una con su objeto, y sirve para cualquier ambientación que use esas cabeceras.
- **Base con nombre**: la pestaña y el título de la base de la hoja de grupo usan el nombre que elija la ambientación (Sede, Cueva, Piso franco…).
- **Resistencia y debilidad** (subsistema `debilidades`): los PNJ tienen la casilla *Resistente* y el campo *Debilidad*. Sin usarla sufren la mitad del daño; la tarjeta de daño gana el botón **Debilidad**, que aplica el daño completo. Se activa desde la Forja.
- **Sección Firma en la Forja**: las diez comprobaciones con enlaces a cada sección, y los campos de recurso estrella, reserva del grupo, nombre de la base, preguntas de biografía y debilidades.
