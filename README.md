# Palhares Mulligan System · Mono-Green Landfall

Web estática que puntúa una mano inicial de Mono-Green Landfall con el Palhares Mulligan System (PMS): se suelta una captura, la página lee los nombres de las cartas en el navegador y enseña la puntuación y de dónde sale cada punto. La mano leída se puede corregir a mano.

Sin servidor y sin paso de compilación. La captura no sale del navegador.

## Archivos

| Archivo | Qué es |
| --- | --- |
| `index.html`, `style.css` | La página (inglés, portugués de Brasil y español) |
| `pms.js` | El sistema: valores de las cartas, reglas, puntuación y reconocimiento de nombres |
| `app.js` | La interfaz y la lectura de la captura (Tesseract.js, cargado desde jsDelivr) |
| `assets/` | Logotipos de ManaLab y Palhares Academy |
| `tests/pms.test.js` | Pruebas del sistema: `node tests/pms.test.js` |

## Publicarla en GitHub Pages

1. Crea un repositorio en GitHub (por ejemplo `pms-mono-green`) y sube estos archivos a la rama `main`, en la raíz.
2. En el repositorio: **Settings › Pages › Build and deployment › Source: Deploy from a branch**, rama `main`, carpeta `/ (root)`. Guarda.
3. En uno o dos minutos estará en `https://<tu-usuario>.github.io/pms-mono-green/`.

Todas las rutas son relativas, así que funciona igual en una subcarpeta o con dominio propio.

## Cómo puntúa

En el orden del sistema: regla dura (1 tierra = mulligan), tierras (1 = 0,5 · 2 = 2 · 3 = 3 · desde la cuarta, −0,5 cada una), primera copia de cada carta (1 o 0,5 puntos), redundancia (2.ª copia 0; 3.ª y 4.ª, −0,5; Llanowar Elves sin penalización), bonus de curva (+0,5 con Llanowar Elves y una carta de coste 3 o 4, una sola vez). 6 o más: se queda. De 4 a 5,5: contextual. 3,5 o menos: mulligan.

Dos cosas que no están en el texto del sistema:

- **0 tierras** se trata como mulligan automático, igual que 1 tierra.
- **El bonus de curva** cuenta como «coste 3 o 4» estas cartas, por su coste en Scryfall: Earthbender Ascension, Surrak, Elusive Hunter y Lumbering Worldwagon (3); Icetill Explorer y Mightform Harmonizer (4).

## Cómo lee la captura

1. Lee la captura entera para encontrar a qué altura están los títulos de las cartas.
2. Relee solo esa franja, ampliada, entera y por ventanas.
3. Si un Forest no se lee por el título pero sí por su línea de tipo, lo cuenta.

Reconoce los nombres en inglés, español, portugués (los que existen), francés, alemán e italiano. Las cartas que no están en la lista no se reconocen: se añaden a mano como «Other card» u «Other land».

Límites: pensada para la mano en fila (pantalla de mulligan). Con capturas pequeñas (cartas de menos de unos 200 px de ancho) falla más. Probada con manos compuestas a partir de imágenes de cartas, no con capturas reales de Arena o Magic Online.

## Cambiar de mazo

Los valores están en la lista `CARDS` de `pms.js`: `value` (puntos de la primera copia), `mv` (coste), `land`, `mana` (criatura de maná, sin penalización por copias) y `aliases` (nombres en otros idiomas).
