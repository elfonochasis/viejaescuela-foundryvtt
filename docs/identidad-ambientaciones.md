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

---

# Segunda parte: las mecánicas que adaptan el reglamento al género

La primera parte miraba lo que se ve: la cabecera, el chat, el vocabulario. Esta mira por dentro: qué **palancas del reglamento** mueve cada juego incluido para que el mismo motor se sienta a supervivencia, a tiroteo o a cómic. Los datos salen de `module/config/ambientaciones.mjs`, y cada palanca se comprobó en el código para saber si el sistema la aplica o solo la documenta.

## Las doce familias de palancas

| Familia | Qué cambia en la mesa | Quién la mueve y cómo |
|---|---|---|
| **Curva de poder** | Cuánto crece un personaje y cuánto dura la campaña | Pulp, Zombies, Péplum y Mitos se quedan en **5 niveles**; Vieja Escuela llega a 14. Verano **no tiene niveles**. |
| **PV al subir** | Si los héroes aguantan o cada herida pesa | Pulp y Péplum suman **DA + CON** (heroico); Zombies, **(DA + CON) / 2** (cada golpe cuenta); Mitos y Verano **no suben**. Péplum empieza con **+4** y Mitos con **1d6 + 4** (frágil). |
| **Atributos** | Gente corriente o personas excepcionales | **3d6 en orden** en los juegos de gente normal o de horror; **4d6 quitando el menor** en Pulp, Oeste, Zombies, Ciudad y Péplum. |
| **Habilidades** | Generalistas o especialistas | Pulp, Zombies y Péplum limitan a **5**; Verano y Máscara dejan meter **4 puntos en una sola** al crear (especialistas desde el principio); Zombies solo da **1 por nivel**. |
| **Dificultad** | Lo difícil que es todo | Oeste usa una escala **5/10/15/20**; Mitos parte de **13** (todo cuesta); Máscara sube hasta **26** (hazañas sobrehumanas). |
| **Defensa** | Si los ataques aciertan mucho o poco | Oeste y ¡Arrr! parten de **14** (tiroteos y abordajes en los que se falla mucho); en Verano se ataca **contra la DES** (sin armaduras). |
| **Verbo del recurso** | Qué se hace con el recurso estrella | **Gastar** (Puntos Pulp!), **dar ventaja** (PowerUps, Calma), **lanzar una moneda** (Doblones), **contar sin gastar** (Honor, Alma) o **repetir**. Y cuándo vuelve: por sesión (heroico), por aventura (supervivencia), **nunca** (identidad). Algunos se enlazan: los PowerUps valen lo que el Alma; los Doblones crecen con las debilidades y bajan con las heridas. |
| **Mente** | Cómo se rompe un personaje | Seis modelos: **SAB clásico**, **estrés por estados** (Zombies, que se repite con Supervivencia), **Calma como recurso** (Cosmophobia), **tramos de estado** (Mitos), **miedo con INS** (Verano) y **ninguno** (Máscara). Ciudad añade daño mental. |
| **Economía** | Si el dinero importa | **Monedas** tiradas, **nivel de vida** (Oeste, ¡Arrr!, Mitos: no se cuentan) o **ninguno** (Zombies, Máscara: se trueca o no importa). |
| **Experiencia** | Qué se premia | PX por umbral habitual; **por sesión** con rango propio (Oeste 1-5, Mitos 1-3: se premia jugar, no matar); **PX extra por heridas** (¡Arrr!: las cicatrices enseñan); **tara de inexperiencia** (Cyberpunk). |
| **Muerte y curación** | Lo cerca que está el final | Oeste y Máscara **no tienen agonía** (a 0 PV fuera de combate); Zombies y Péplum curan **según CON**; Máscara cura **1d3 + nivel** (siempre vuelven). |
| **Armas y combate** | Cómo se siente un tiroteo | Oeste: crítico de **máximo ×2**; Ciudad: **munición** que se agota y armas que se **encasquillan**; Zombies: **cobertura** y **carrera**; Pulp y Zombies: **dificultad para disparar sin saber**; Vieja Estrella: **daño mínimo**. |

## Qué aplica el sistema y qué solo documenta

De las 66 reglas distintas que declaran los catorce juegos, **unas 30 las aplica el motor**:
- **Base:** PV, defensa, crítico, iniciativa, movimiento, carga y curación.
- **Fin de la partida:** agonía, sin niveles y experiencia por sesión.
- **Tiroteos:** munición, encasquillar, cobertura, crítico ×2, dificultad de disparo y daño mínimo.
- **Equipo y vehículos:** dado de uso, implantes y conducir.
- **Modelos de mente** y de dinero.

El resto (letalidad, localización, declaración inversa, dos armas, sorpresa…) son reglas escritas que la mesa aplica a mano.

Al revisarlo aparecieron dos reglas declaradas que **no hacía nada**:
- **`carreraDefensa`** (Zombies, Conflicto y Comando decían «correr da +2 a la DEF»): ahora existe el estado **En carrera**, que suma esa DEF contra los ataques y se quita solo al empezar tu siguiente turno.
- **Reservas de grupo que se ganan** (el Prestigio, la Moral, los Favores): el cierre de sesión las rellenaba siempre, como los Continues de Verano. Ahora una ambientación puede marcar su reserva como **«solo jugando»** y el cierre de sesión la respeta.

Queda pendiente, y se deja anotado, el crítico desde 18 de Péplum (`criticoMinimo`), que también es solo descriptivo.

## Cómo se trasladó a la Forja

- **Perfiles de género** (sección *Reglas*): siete paquetes que ajustan de golpe las palancas que el sistema aplica, cada uno sacado de los juegos incluidos.

  | Perfil | Inspirado en | Qué hace |
  |---|---|---|
  | Clásico | Vieja Escuela | 3d6 en orden, 10 niveles, críticos normales, SAB, monedas |
  | Heroico | Pulp, Péplum | 4d6 quitando el menor, PV con CON, 5 niveles, PX por sesión |
  | Supervivencia | Zombies | PV que suben poco, sin dinero, ventaja extrema, cobertura y carrera |
  | Tiroteos letales | Salvaje Oeste, Vieja Ciudad | Crítico ×2, munición, encasquillar, sin agonía |
  | Horror e investigación | Viejos Mitos, Cosmophobia | Dificultad 13, 5 niveles, curación lenta, PX por caso |
  | Juvenil sin niveles | Nuestro Último Verano | Sin niveles ni ATQ, defensa con DES |
  | Superhéroes | Vieja Máscara | Sin muerte, curación generosa, sin salud mental, escala hasta 26 |

  Al elegir uno se ve qué hace; al aplicarlo, la Forja dice qué cambió y se deshace con Ctrl+Z. `tools/comprobar.mjs` verifica que cada perfil da una ambientación válida y que aplicarlo dos veces no cambia nada.
- **Palancas nuevas en Reglas** que antes solo se podían tocar en el JSON:
  - **Combate:** crítico de daño (máximo o máximo ×2), cobertura parcial, carrera, dificultad para disparar sin saber, daño mínimo, dado de munición y encasquillar.
  - **Progresión:** PX por sesión y sin niveles.
  - **Dinero:** modelo de dinero (monedas, nivel de vida o ninguno).
- **Reserva del grupo** (sección *Firma*): se elige si se recupera entera al cerrar la sesión o solo jugando.

![Perfiles y palancas en la sección Reglas](capturas/forja-reglas.png)

## Cómo se aplicó a las ambientaciones de la Forja

Antes de este análisis, las cuatro compartían exactamente las mismas palancas: 3d6 en orden, DA al subir, nivel 10, monedas, críticos normales y experiencia por defecto. Ahora cada una toma las del juego incluido más cercano a su género:

| | Modelo | Palancas | Por qué |
|---|---|---|---|
| **Viejo Saurio** | Zombies | Curación al descansar según CON; reserva que se aviva cada sesión | Sobrevivir depende del cuerpo, y el fuego del clan vuelve a arder |
| **Viejo Conflicto** | Salvaje Oeste, Zombies | **Crítico de máximo ×2**; **En carrera**; Moral solo jugando | Las balas matan; la moral del pelotón se gana y se pierde |
| **Viejo Misterio** | Viejos Mitos | **PX por caso (1-3 por sesión)**; Prestigio solo jugando | Se premia resolver, no matar; la reputación cuesta ganarla |
| **Viejo Comando** | Pulp | **4d6 quitando el menor**; **PV con CON al subir**; **En carrera**; Favores solo jugando | Héroes de acción que empiezan fuertes y aguantan lo indecible |

Los cambios de combate se volvieron a simular:
- **Conflicto:** se simula con el crítico ×2 para los dos bandos. Hubo que bajar el daño de la dotación de mortero a 2d6+1.
- **Comando:** se simula con héroes de 4d6 y PV con CON. El exagente traidor sube a 115 PV.
- **Las cuatro simulaciones** quedan sin avisos.
