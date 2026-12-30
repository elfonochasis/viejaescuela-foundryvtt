# Exportar y compartir

El botón **Exportar** de la Forja ofrece cuatro formatos.

| Formato | Lleva | Sirve para |
|---|---|---|
| **Definición (.json)** | Reglas, términos y aspecto | Pasar la ambientación a la Forja de otro mundo |
| **Paquete con compendios (.json)** | Lo anterior más todo el contenido de sus compendios de mundo | Mover la ambientación completa. Al importarlo se recrean los compendios |
| **Módulo de Foundry (.zip)** | Un módulo instalable | Compartirla con otras mesas: se descomprime en `Data/modules`, se activa y aparece en el selector de juego |
| **Libro en PDF** | Toda la ambientación maquetada en A5 | Leer o imprimir |

## Importar

En la Forja, **Importar** acepta una definición o un paquete, desde un archivo o desde el portapapeles. Sube el número de versión (en *Identidad*) cada vez que compartas cambios: es la versión del módulo exportado, y Foundry la usa para avisar de las actualizaciones.

Las cuatro ambientaciones de ejemplo están en `ambientaciones-forja/`, cada una como paquete (`.json`), módulo (`.zip`) y libro (`.pdf`).

## El libro en PDF

Maqueta todo el juego en un librito A5, el formato de los libros de Vieja Escuela:

- portada con el emblema, índice con enlaces y marcadores;
- la guía de reglas generada y tus páginas del diario;
- clases con sus tablas de progresión, talentos agrupados por clase, poderes;
- armas, protecciones y objetos en tablas;
- bestiario en fichas y tablas aleatorias.

Usa los colores del tema adaptados a papel blanco.

**Solo está disponible para ambientaciones hechas con la Forja.** Los juegos incluidos vienen de libros publicados y no se exportan. En un clon, se omite el contenido copiado del juego base: el libro solo lleva lo que es tuyo.

## Antes de compartir

1. Abre **Firma** y revisa que la ambientación tenga identidad propia.
2. Comprueba que la barra de secciones no marca errores.
3. Si cambiaste las claves de habilidades o recursos, avisa: los personajes ya creados con la versión anterior las pierden.
4. Rellena **Licencia y créditos** si usas material de otros.
