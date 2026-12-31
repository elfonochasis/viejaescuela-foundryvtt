/**
 * Catálogo de los campos que edita la Forja: dónde se guardan en la definición, en qué sección están y qué hacen.
 * Lo usa tools/wiki/construir.mjs para escribir la referencia de campos y para revisar, contra el código, qué parte
 * del sistema lee cada uno. Si añades un campo a la Forja, añádelo aquí: construir.mjs avisa de los que falten.
 *
 * ruta     dónde vive el valor dentro de la definición de la ambientación
 * form     nombre del campo en templates/apps/forja.hbs, si no coincide con la ruta (o varios separados por coma)
 * buscar   expresión con la que se busca su lectura en el código, si la ruta sola no basta
 * info     true si es a propósito solo informativo (guía, PDF, selector): no se espera que lo aplique el motor
 */
export const SECCIONES_WIKI = [
  { id: "identidad", grupo: "Mundo", titulo: "Identidad" },
  { id: "terminos", grupo: "Mundo", titulo: "Terminología" },
  { id: "diario", grupo: "Mundo", titulo: "Diario" },
  { id: "compendios", grupo: "Mundo", titulo: "Compendios" },
  { id: "aspecto", grupo: "Aspecto", titulo: "Aspecto" },
  { id: "atributos", grupo: "Reglas", titulo: "Atributos" },
  { id: "habilidades", grupo: "Reglas", titulo: "Habilidades" },
  { id: "ejes", grupo: "Reglas", titulo: "Ejes y avance" },
  { id: "reglas", grupo: "Reglas", titulo: "Reglas" },
  { id: "recursos", grupo: "Reglas", titulo: "Recursos" },
  { id: "estados", grupo: "Reglas", titulo: "Estados y mente" },
  { id: "firma", grupo: "Reglas", titulo: "Firma" }
];

export const CAMPOS = [
  // ---------- Identidad ----------
  { seccion: "identidad", ruta: "nombre", etiqueta: "Nombre", que: "Nombre completo del juego. Sale en el selector, en la cabecera de las hojas, en el diario y en la portada del PDF." },
  { seccion: "identidad", ruta: "corto", etiqueta: "Nombre corto", que: "Versión breve para sitios estrechos: listas, avisos y tarjetas." },
  { seccion: "identidad", ruta: "genero", etiqueta: "Género", que: "Una etiqueta («Weird west», «Horror folclórico») que se muestra en el selector y en la guía.", info: true },
  { seccion: "identidad", ruta: "licencia", etiqueta: "Licencia y créditos", que: "Texto legal del contenido. Viaja con el paquete, el módulo y el PDF.", info: true },
  { seccion: "identidad", ruta: "descripcion", etiqueta: "Descripción", que: "Presentación de dos o tres líneas para el selector de juego y el módulo exportado.", info: true },
  { seccion: "identidad", ruta: "version", etiqueta: "Versión", que: "Número de versión. Es la versión del módulo exportado, la que Foundry usa para avisar de que hay una actualización." },
  { seccion: "identidad", ruta: "emblema", etiqueta: "Emblema", que: "Imagen o SVG que representa al juego en el selector, la Forja y la portada del PDF; vacío, el del juego base.", info: true },

  // ---------- Terminología ----------
  { seccion: "terminos", ruta: "terminos", form: "terminos.{{k}}", etiqueta: "Términos", que: "Cómo se llaman el DJ, los personajes, el grupo, el nivel, la moneda, el asalto y el turno, los rótulos de algunas cabeceras y los cuatro veredictos (éxito, crítico, fallo, pifia). Sustituyen a los genéricos en hojas, chat y diario." },

  // ---------- Diario ----------
  { seccion: "diario", ruta: "diario.titulo", etiqueta: "Título del diario", que: "Nombre del diario de reglas que se crea en el mundo." },
  { seccion: "diario", ruta: "diario.reglas", etiqueta: "Guía de reglas automática", que: "Si está marcado, el diario incluye una guía que se escribe sola a partir de la definición: tiradas, creación, combate, recursos, mente y vocabulario." },
  { seccion: "diario", ruta: "diario.paginas", form: "filas.diario.paginas", buscar: "paginas", etiqueta: "Páginas propias", que: "Páginas escritas a mano (HTML sencillo) que se añaden al diario: ambientación, consejos para el DJ, aventuras de inicio." },

  // ---------- Aspecto ----------
  { seccion: "aspecto", ruta: "tema", etiqueta: "Tema base", que: "Uno de los dieciocho temas: fija paleta, fuentes, cabecera, forma de los atributos, cuaderno y tarjetas de chat. El resto del aspecto lo matiza." },
  { seccion: "aspecto", ruta: "colores", form: "colores.{{k}},usarColor.{{k}}", etiqueta: "Colores", que: "Papel, tinta, tinta suave, acentos y líneas. Solo se guardan los que marques; los demás vienen del tema. La Forja mide el contraste y avisa si baja del mínimo legible." },
  { seccion: "aspecto", ruta: "fuentes", form: "fuentes.{{k}}", etiqueta: "Fuentes", que: "Letra de títulos, rótulos, texto y números, elegida entre las familias incluidas en el sistema." },
  { seccion: "aspecto", ruta: "aspecto.radio", etiqueta: "Bordes", que: "Redondeo de casillas y botones, en píxeles." },
  { seccion: "aspecto", ruta: "aspecto.mayusculas", etiqueta: "Mayúsculas", que: "Fuerza o quita las mayúsculas de títulos y rótulos; «como el tema» lo deja como venga." },
  { seccion: "aspecto", ruta: "aspecto.cabecera", etiqueta: "Cabecera de la hoja", que: "Toma la cabecera de cualquiera de los dieciocho temas (el cartel del Oeste, la placa militar…) con tus colores." },
  { seccion: "aspecto", ruta: "aspecto.textura", etiqueta: "Fondo", que: "Textura del papel: pergamino, piedra, cuero, lino, cuadrícula, líneas de pantalla o liso." },
  { seccion: "aspecto", ruta: "aspecto.marco", etiqueta: "Marco", que: "Borde de los bloques: filete fino o doble, borde grueso, esquinas o remaches." },
  { seccion: "aspecto", ruta: "aspecto.nav", etiqueta: "Barra lateral", que: "Estilo de la barra de pestañas de los PNJ y demás hojas que no son el cuaderno: oscura, papel, acento o contorno." },
  { seccion: "aspecto", ruta: "aspecto.titulos", etiqueta: "Títulos", que: "Títulos de bloque centrados o a la izquierda." },
  { seccion: "aspecto", ruta: "aspecto.ornamento", etiqueta: "Ornamento", que: "Signo tipográfico que flanquea los títulos (✦ ◆ ❖ ✠ ☙ …)." },
  { seccion: "aspecto", ruta: "aspecto.grabado", etiqueta: "Grabado", que: "Ornamento de imprenta en dominio público, o un galeón o una mira, que sustituye al ornamento en los títulos y adorna las tarjetas de chat." },
  { seccion: "aspecto", ruta: "aspecto.trama", etiqueta: "Trama", que: "Patrón muy tenue tras la cabecera: olas, circuito, ladrillo, curvas de nivel o panal." },
  { seccion: "aspecto", ruta: "aspecto.filtro", etiqueta: "Retratos e iconos", que: "Filtro de color para retratos e iconos: sepia, blanco y negro, contraste, cálido o frío." },
  { seccion: "aspecto", ruta: "aspecto.iconos", form: "aspecto.iconos.{{id}}", buscar: "iconos", etiqueta: "Iconos de las pestañas", que: "Un SVG o imagen propios para cada pestaña de la hoja; vacío, el del sistema." },

  // ---------- Atributos ----------
  { seccion: "atributos", ruta: "atributos.metodo", etiqueta: "Método de generación", que: "Fórmula con la que se tiran los atributos al crear el personaje (3d6, 4d6 quitando el menor…)." },
  { seccion: "atributos", ruta: "atributos.tabla", form: "filas.atributos.tabla", buscar: "atributos\\??\\.tabla", etiqueta: "Tabla de modificadores", que: "Qué modificador da cada puntuación. La Forja dibuja el mapa del 3 al 18 y marca huecos y solapes." },
  { seccion: "atributos", ruta: "dificultad.base", etiqueta: "Dificultad base", que: "Dificultad por defecto de las tiradas (11 en la mayoría de juegos)." },
  { seccion: "atributos", ruta: "dificultad.escala", form: "filas.dificultad.escala", buscar: "escala", etiqueta: "Escala de dificultad", que: "Nombres y valores que ofrece el diálogo de tirada (Fácil, Normal, Difícil…)." },

  // ---------- Habilidades ----------
  { seccion: "habilidades", ruta: "habilidades.lista", form: "filas.habilidades.lista", buscar: "habilidades\\??\\.lista", etiqueta: "Lista de habilidades", que: "Clave, nombre y pista de cada habilidad. Las claves no se cambian una vez haya personajes: las usan sus fichas." },
  { seccion: "habilidades", ruta: "habilidades.max", etiqueta: "Rango máximo", que: "Puntos máximos en una habilidad." },
  { seccion: "habilidades", ruta: "habilidades.porNivel", etiqueta: "Puntos por nivel", que: "Puntos de habilidad que se ganan al subir de nivel." },
  { seccion: "habilidades", ruta: "habilidades.puntos", buscar: "\\.puntos\\b", etiqueta: "Puntos iniciales", que: "Puntos para repartir al crear el personaje. Se explica en la guía; el reparto lo hace el jugador.", info: true },
  { seccion: "habilidades", ruta: "habilidades.maxCreacion", buscar: "maxCreacion", etiqueta: "Máximo al crear", que: "Rango máximo de una habilidad al crear el personaje. Se explica en la guía.", info: true },

  // ---------- Ejes y avance ----------
  { seccion: "ejes", ruta: "ejes", form: "filas.ejes,ejePrincipal", buscar: "\\.ejes\\b", etiqueta: "Ejes", que: "Valores que crecen con el personaje además del nivel (Honor, Alma, Fervor…). Uno puede marcarse como principal." },
  { seccion: "ejes", ruta: "progresion.campos", form: "filas.progresion.campos", buscar: "progresion\\??\\.campos", etiqueta: "Columnas de la tabla de avance", que: "Columnas de la tabla de progresión de las clases (talento, trasfondo, poder…), con su tipo." },

  // ---------- Reglas ----------
  { seccion: "reglas", ruta: "reglas.defensa.modo", form: "reglas.defensaModo", buscar: "defensa\\??\\.modo", etiqueta: "Cálculo de la defensa", que: "Cómo se obtiene la DEF: base más modificador de DES, base fija o la propia DES." },
  { seccion: "reglas", ruta: "reglas.defensa.base", form: "reglas.defensaBase", buscar: "defensa\\??\\.base", etiqueta: "Defensa base", que: "Valor del que parte la defensa (10 en la mayoría de juegos)." },
  { seccion: "reglas", ruta: "reglas.objetivoAtaque", etiqueta: "Contra qué se ataca", que: "Si los ataques se comparan con la DEF del objetivo o con su DES." },
  { seccion: "reglas", ruta: "reglas.atq", etiqueta: "Usa ATQ", que: "Si el juego tiene bonificador de ataque por nivel." },
  { seccion: "reglas", ruta: "reglas.ins", etiqueta: "Usa INS", que: "Si el juego tiene bonificador de instinto." },
  { seccion: "reglas", ruta: "reglas.ventajaExtrema", etiqueta: "Ventaja extrema", que: "Permite tirar con tres dados y quedarse el mejor o el peor." },
  { seccion: "reglas", ruta: "reglas.mov", etiqueta: "Movimiento", que: "Movimiento por turno, como número o fórmula." },
  { seccion: "reglas", ruta: "reglas.px", etiqueta: "PX por nivel", que: "Fórmula de los PX necesarios para el siguiente nivel." },
  { seccion: "reglas", ruta: "reglas.iniciativa", etiqueta: "Iniciativa", que: "Fórmula de iniciativa (DES fija, 1d20+DES, con nivel…)." },
  { seccion: "reglas", ruta: "reglas.critico", etiqueta: "Crítico", que: "Resultado natural a partir del cual una tirada es crítica." },
  { seccion: "reglas", ruta: "reglas.nivelMax", etiqueta: "Nivel máximo", que: "Último nivel que puede alcanzar un personaje." },
  { seccion: "reglas", ruta: "reglas.pvInicial", etiqueta: "PV iniciales", que: "Fórmula de los PV del nivel 1." },
  { seccion: "reglas", ruta: "reglas.pvSubida", etiqueta: "PV al subir", que: "Fórmula de los PV que se ganan en cada nivel." },
  { seccion: "reglas", ruta: "reglas.descansoPV", etiqueta: "PV al descansar", que: "Fórmula de lo que se recupera con un descanso." },
  { seccion: "reglas", ruta: "reglas.vendas", etiqueta: "Vendas", que: "Curación de las vendas o primeros auxilios, si el juego las tiene." },
  { seccion: "reglas", ruta: "reglas.muerteAsaltos", etiqueta: "Asaltos de agonía", que: "Asaltos que aguanta un personaje a 0 PV antes de morir." },
  { seccion: "reglas", ruta: "reglas.carga", etiqueta: "Carga", que: "Fórmula de la capacidad de carga en bultos." },
  { seccion: "reglas", ruta: "reglas.criticoDano", etiqueta: "Daño del crítico", que: "Daño máximo +1, o doble del máximo, al sacar crítico." },
  { seccion: "reglas", ruta: "reglas.coberturaParcial", etiqueta: "Cobertura", que: "DEF que suma la cobertura parcial." },
  { seccion: "reglas", ruta: "reglas.carreraDefensa", etiqueta: "Defensa en carrera", que: "DEF que suma el estado «En carrera» hasta el siguiente turno." },
  { seccion: "reglas", ruta: "reglas.armasFuegoDificultad", etiqueta: "Disparar sin saber", que: "Dificultad para usar armas de fuego sin la competencia." },
  { seccion: "reglas", ruta: "reglas.danoMinimo", etiqueta: "Daño mínimo", que: "Daño mínimo de cualquier golpe que acierta." },
  { seccion: "reglas", ruta: "reglas.dadoMunicion", buscar: "(reglas|\\bR)\\??\\.dadoMunicion", etiqueta: "Dado de munición", que: "Las armas a distancia que llegan a una hoja sin dado propio empiezan con d6 de munición, que baja al disparar hasta agotarse." },
  { seccion: "reglas", ruta: "reglas.encasquillar", etiqueta: "Encasquillar", que: "Las armas de fuego se encasquillan al pifiar." },
  { seccion: "reglas", ruta: "reglas.pxSesion", etiqueta: "PX por sesión", que: "PX fijos que reparte el fin de sesión (por ejemplo «1-3»)." },
  { seccion: "reglas", ruta: "reglas.sinNiveles", etiqueta: "Sin niveles", que: "El personaje no sube de nivel: avanza por otros medios." },
  { seccion: "reglas", ruta: "dinero.moneda", etiqueta: "Moneda", que: "Nombre de la moneda en la hoja y el diario." },
  { seccion: "reglas", ruta: "dinero.formula", buscar: "\\bD\\.formula|dinero\\??\\.formula", etiqueta: "Dinero inicial", que: "Fórmula del dinero con el que se empieza." },
  { seccion: "reglas", ruta: "dinero.modo", etiqueta: "Modelo de dinero", que: "Contado, nivel de vida o sin dinero." },
  { seccion: "reglas", ruta: "dinero.divisas", etiqueta: "Divisas", que: "Equivalencias entre monedas («1 mo = 10 mp»). Solo se imprime en el PDF.", info: true },
  { seccion: "reglas", ruta: "pnj.generador.pv", buscar: "pnj\\??\\.generador", etiqueta: "Generador de PNJ: PV", que: "Fórmula de PV del botón «Generar por nivel» de los PNJ." },
  { seccion: "reglas", ruta: "pnj.generador.def", buscar: "pnj\\??\\.generador", etiqueta: "Generador de PNJ: DEF", que: "Fórmula de defensa de los PNJ generados." },
  { seccion: "reglas", ruta: "pnj.generador.atq", buscar: "pnj\\??\\.generador", etiqueta: "Generador de PNJ: ATQ", que: "Fórmula de ataque de los PNJ generados." },
  { seccion: "reglas", ruta: "pnj.generador.ins", buscar: "pnj\\??\\.generador", etiqueta: "Generador de PNJ: INS", que: "Fórmula de instinto de los PNJ generados." },

  // ---------- Recursos ----------
  { seccion: "recursos", ruta: "recursos", form: "filas.recursos", buscar: "\\.recursos\\b", etiqueta: "Recursos", que: "Puntos Pulp!, Honor, Calma… Para cada uno: clave, nombre, abreviatura, máximo (número o fórmula), cuándo se recupera (sesión, aventura, nunca), si se gasta o se pierde, y si se muestra como barra." },

  // ---------- Estados y mente ----------
  { seccion: "estados", ruta: "cordura.modo", etiqueta: "Salud mental", que: "Sistema de miedo y cordura: pérdida de SAB, Calma, estados mentales o ninguno." },
  { seccion: "estados", ruta: "cordura.perdida", etiqueta: "Pérdida por defecto", que: "Pérdida que se propone al provocar una prueba de cordura." },
  { seccion: "estados", ruta: "cordura.permanente", etiqueta: "Pérdida permanente", que: "Si la pérdida de cordura es permanente o se recupera." },
  { seccion: "estados", ruta: "estados", form: "estado.{{id}}", buscar: "\\.estados\\b", etiqueta: "Estados en el HUD", que: "Qué estados aparecen en el HUD de los tokens. Cada uno aplica su efecto mecánico a las tiradas." },

  // ---------- Firma ----------
  { seccion: "firma", ruta: "destacado", etiqueta: "Recurso estrella", que: "Recurso que se luce sobre el retrato de la cabecera." },
  { seccion: "firma", ruta: "subsistemas.grupo.recurso", form: "grupoF.recurso", buscar: "grupo\\??\\.recurso", etiqueta: "Reserva del grupo", que: "Reserva común de la hoja de grupo (Continues, Alianza, Moral…)." },
  { seccion: "firma", ruta: "subsistemas.grupo.abbr", form: "grupoF.abbr", buscar: "grupo\\??\\.abbr|abrevReserva", etiqueta: "Abreviatura de la reserva", que: "Abreviatura de la reserva del grupo: se ve en el botón del chat para gastarla y en el tooltip de la hoja de grupo." },
  { seccion: "firma", ruta: "subsistemas.grupo.baseNombre", form: "grupoF.baseNombre", buscar: "baseNombre", etiqueta: "Nombre de la base", que: "Cómo se llama la base del grupo (refugio, barco, campamento)." },
  { seccion: "firma", ruta: "subsistemas.grupo.relleno", form: "grupoF.relleno", buscar: "relleno", etiqueta: "Relleno de la reserva", que: "Si la reserva se rellena al terminar cada sesión o solo se gana jugando." },
  { seccion: "firma", ruta: "subsistemas.trasfondosNombrados", form: "bioF", buscar: "trasfondosNombrados", etiqueta: "Preguntas de la biografía", que: "Preguntas propias que sustituyen a los trasfondos libres de la hoja." },
  { seccion: "firma", ruta: "subsistemas.debilidades", form: "debilidadesF", buscar: "debilidades|\\.debilidad\\b", etiqueta: "Resistencia y debilidad", que: "Las criaturas pueden ser resistentes (mitad de daño) y tener una debilidad que deshace la resistencia." }
];
