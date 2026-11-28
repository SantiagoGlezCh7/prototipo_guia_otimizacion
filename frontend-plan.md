# frontend-plan.md
## Guía de Optimización Lineal — Frontend completo (5 archivos nuevos)

### Objetivo
Crear `index.html`, `estilos.css`, `graficador.js`, `app.js` y `LEEME.md`
para que la guía funcione directamente en el navegador como página HTML
estática (doble clic en index.html, sin servidor, sin bundler, sin CDN).

### Restricciones globales
- **Sin `import`/`export` ni `require()`** en ningún archivo.
  Los tres módulos existentes (`fracciones.js`, `algebraLineal.js`,
  `contenido.js`) usan `module.exports`; deben ser adaptados para exponer
  globales al browser cambiando `module.exports` por asignación a `window.*`
  —o añadiendo un bloque `if (typeof module !== 'undefined') module.exports = ...`
  al final de cada uno para conservar compatibilidad Node al mismo tiempo.
- **Sin CDN** — ninguna `<link>` o `<script src>` apuntará a URLs externas.
- **Sin librerías externas** — sólo vanilla JS y el `<canvas>` nativo del navegador.
- **Modo claro/oscuro** controlado por una clase `dark` en `<html>` y variables CSS.
- **Gráfica `<canvas>`** sólo en la pestaña Método Gráfico; las pestañas
  Simplex Estándar y Simplex Dual no renderizan ningún canvas ni gráfica.

---

## Sub-tarea 1 — Adaptar los tres módulos existentes para el browser
**Estado:** `[ ] pending`

**Intent:**
`fracciones.js`, `algebraLineal.js` y `contenido.js` usan `module.exports`
que el browser no entiende. Se debe añadir al final de cada uno un bloque
de compatibilidad que exponga las funciones como globales `window.*` cuando
`module` no esté definido, sin romper el comportamiento Node actual.

**Expected Outcomes:**
- `fracciones.js` expone `window.Fraccion` y `window.mcd`.
- `algebraLineal.js` expone `window.metodoGrafico`, `window.simplexEstandar`,
  `window.simplexDual`.
- `contenido.js` expone `window.htmlDescripcionMetodo`,
  `window.htmlVideoTutorial`, `window.htmlTablaVertices`,
  `window.htmlTablaSimplex`, `window.htmlResumenIteraciones`,
  `window.htmlResultadoFinal`.
- Los tests Node (`node -e "require('./fracciones.js')..."`) siguen pasando.

**Todo List:**
1. Añadir al final de `fracciones.js`:
   ```
   if (typeof module !== 'undefined') { module.exports = { Fraccion, mcd }; }
   else { window.Fraccion = Fraccion; window.mcd = mcd; }
   ```
   (reemplaza el `module.exports` existente)
2. Hacer lo equivalente en `algebraLineal.js` (eliminar `require` de fracciones
   —Fraccion ya es global— y sustituir `module.exports` por el bloque dual).
3. Hacer lo equivalente en `contenido.js`.

**Relevant Context:**
- `fracciones.js` línea 150: `module.exports = { Fraccion, mcd };`
- `algebraLineal.js` línea 24: `const { Fraccion } = require('./fracciones.js');`
- `algebraLineal.js` línea 548: `module.exports = ...`
- `contenido.js` línea 386: `module.exports = ...`

---

## Sub-tarea 2 — `estilos.css`
**Estado:** `[ ] pending`

**Intent:**
Único archivo CSS que estila toda la aplicación. Define variables CSS para los
dos temas (claro y oscuro), layout de la SPA de pestañas, formularios
dinámicos, tableros Simplex, tabla de vértices y la sección del canvas.

**Expected Outcomes:**
- Paleta clara en `:root` y paleta oscura en `html.dark`.
- Toggle de tema funciona cambiando solo la clase `dark` en `<html>`.
- Clases usadas en `contenido.js` están estiladas:
  `.descripcion-metodo`, `.video-tutorial`, `.video-wrapper`, `.video-link`,
  `.tablero-simplex`, `.tabla-vertices`, `.tabla-solucion`,
  `.iteracion-bloque`, `.iter-titulo`, `.iter-ops`, `.fila-z`, `.fila-optima`,
  `.col-vb`, `.estado-optimo`, `.estado-error`, `.sin-datos`,
  `.frac`, `.frac-entero`, `.resultado-final`.
- Clases del layout propio de la app:
  `.tab-nav` (barra de pestañas), `.tab-btn` (botón de pestaña activo/inactivo),
  `.tab-panel` (panel de contenido), `.form-bloque` (formulario de entrada),
  `.restriccion-row` (fila dinámica de restricción), `.ejemplos-lista`.
- El `<canvas id="canvas-grafico">` ocupa 100% del contenedor con borde.
- Responsivo básico: en ancho < 600 px los tableros se hacen scrolleables
  horizontalmente.

**Todo List:**
1. Definir variables CSS en `:root`: colores de fondo, texto, borde, acento,
   color de fila Z (azul claro), color de fila óptima (verde claro).
2. Definir sobreescritura `html.dark`: versión oscura de cada variable.
3. Estilar header con título, subtítulo y botón de toggle de tema (ícono ☀/🌙).
4. Estilar `.tab-nav` + `.tab-btn` (activo con borde inferior de color acento).
5. Estilar `.tab-panel` (ocultos por `display:none`; activo con `display:block`).
6. Estilar `.form-bloque`, inputs, selects, botones de acción, `.restriccion-row`.
7. Estilar tablas: `.tablero-simplex`, `.tabla-vertices`, `.tabla-solucion`
   con overflow-x auto, bordes, alternancia de filas.
8. Estilar `.iteracion-bloque` con borde izquierdo de acento e indentación.
9. Estilar `#canvas-grafico` y su contenedor.
10. Añadir media query `@media (max-width:600px)` para ajustes de fuente/padding.

**Relevant Context:**
- Clases CSS exactas que usa `contenido.js`: ver secciones de cada función
  `htmlTablaSimplex`, `htmlTablaVertices`, `htmlResultadoFinal`, etc.

---

## Sub-tarea 3 — `graficador.js`
**Estado:** `[ ] pending`

**Intent:**
Módulo canvas responsable de dibujar la gráfica del Método Gráfico.
Recibe el resultado de `metodoGrafico()` y pinta: ejes, rectas etiquetadas,
región factible sombreada, puntos extremos con etiquetas (x₁, x₂).
No depende de ninguna librería; usa solo `CanvasRenderingContext2D`.

**Expected Outcomes:**
- Función `dibujarGrafica(canvas, resultado, restricciones, objetivo, tipo)`
  disponible como global `window.dibujarGrafica`.
- Dibuja ejes X e Y con marcas de escala automáticas.
- Traza cada recta de restricción etiquetada con su índice.
- Sombrea el polígono de la región factible (vértices en sentido antihorario).
- Marca cada vértice factible con un punto y su etiqueta `(x₁, x₂)`.
- El vértice óptimo se destaca con color diferente.
- El canvas se limpia y redibuja en cada llamada.

**Todo List:**
1. Calcular el rango del viewport a partir de los vértices y los cortes de eje
   (añadir 10-20% de margen; mínimo hasta x=6, y=6 para problemas pequeños).
2. Implementar transformación mundo→canvas: `worldToCanvas(x, y, escala, orig)`.
3. Dibujar cuadrícula suave y ejes con flechas y etiquetas numéricas.
4. Para cada restricción dibujar la recta extendida al viewport.
5. Dibujar el polígono de región factible con relleno semitransparente.
6. Dibujar puntos extremos (círculos); el óptimo en color distinto.
7. Añadir etiquetas de vértice que no se sobrepongan al polígono.
8. Exponer como `window.dibujarGrafica`.

**Relevant Context:**
- `algebraLineal.js → metodoGrafico` retorna:
  `{ verticesFact, verticesOrden, evaluaciones, optimo, pasos, cortesEje }`
- `cortesEje[i] = { corteX1, corteX2 }` (puntos de corte de cada restricción).
- Los vértices ya están ordenados en sentido antihorario en `verticesOrden`.

---

## Sub-tarea 4 — `app.js`
**Estado:** `[ ] pending`

**Intent:**
Controlador principal de la SPA. Gestiona: cambio de pestañas, toggle de
tema claro/oscuro, formularios dinámicos (agregar/quitar variables y
restricciones), carga de los 3 ejemplos predefinidos, y orquesta la llamada
a los solvers y el render de resultados.

**Expected Outcomes:**
- Cambio de pestaña muestra el panel correcto y oculta los demás.
- Toggle de tema añade/quita la clase `dark` en `<html>` y persiste en
  `localStorage`.
- En la pestaña Gráfico: formulario fijo de 2 variables; botón "Resolver"
  invoca `metodoGrafico()`, renderiza la gráfica en `<canvas>`, inserta HTML
  de `htmlDescripcionMetodo`, `htmlVideoTutorial`, `htmlTablaVertices` y
  `htmlResultadoFinal`.
- En la pestaña Simplex: formulario con botones "＋ Variable" / "－ Variable"
  y "＋ Restricción" / "－ Restricción"; botón "Resolver" invoca
  `simplexEstandar()`, inserta HTML de descripción, video,
  `htmlResumenIteraciones` y `htmlResultadoFinal`. **Sin canvas.**
- En la pestaña Dual: igual que Simplex pero con `simplexDual()`. **Sin canvas.**
- Tres botones de ejemplo, cada uno en su pestaña correspondiente:
  - Ejemplo 1 (Gráfico): MAX Z = 5x₁ + 4x₂, restricciones ≤.
  - Ejemplo 2 (Simplex): MAX Z = 2x₁ + 3x₂ + x₃, 3 restricciones ≤.
  - Ejemplo 3 (Dual): MIN Z = 2x₁ + 3x₂, restricción ≥.
- Al cargar un ejemplo se rellenan los campos del formulario y se ejecuta el
  solver automáticamente.

**Todo List:**
1. Seleccionar elementos del DOM (pestañas, paneles, botones) al cargarse el
   script.
2. Implementar `switchTab(id)` que muestra el panel y activa el botón correcto.
3. Implementar `toggleTema()` y leer `localStorage` al inicio.
4. Implementar `crearFilaRestriccion(n, numVars)` que genera una fila de inputs
   de coeficientes + select de relación + input de RHS + botón de eliminar.
5. Implementar `agregarVariable(metodo)` / `quitarVariable(metodo)`:
   añade/quita una columna en todas las filas de restricciones existentes.
6. Implementar `agregarRestriccion(metodo)` / `quitarRestriccion(metodo)`.
7. Implementar `leerFormulario(metodo)` que extrae el objeto `problema` del DOM.
8. Implementar `resolverGrafico()`, `resolverSimplex()`, `resolverDual()`.
9. Definir el objeto `EJEMPLOS` con los 3 problemas y la función `cargarEjemplo(id)`.
10. Inicializar la app: cargar tema guardado, mostrar pestaña inicial, renderizar
    contenido estático (descripción + video) de cada pestaña.

**Relevant Context:**
- Funciones globales disponibles al ejecutar app.js (cargado después de los
  otros scripts): `Fraccion`, `metodoGrafico`, `simplexEstandar`, `simplexDual`,
  `htmlDescripcionMetodo`, `htmlVideoTutorial`, `htmlTablaVertices`,
  `htmlResumenIteraciones`, `htmlResultadoFinal`, `dibujarGrafica`.
- Objeto `problema` esperado por los solvers:
  `{ tipo: 'MAX'|'MIN', objetivo: number[], restricciones: [{coefs, rel, rhs}] }`.

---

## Sub-tarea 5 — `index.html`
**Estado:** `[ ] pending`

**Intent:**
Único archivo HTML. Declara la estructura estática de la SPA (header, barra
de pestañas, tres paneles, divs de salida) y carga los scripts en el orden
correcto. No contiene JS inline ni CSS inline de lógica.

**Expected Outcomes:**
- `<head>` enlaza `estilos.css`.
- `<body>` contiene header con título "Guía de Optimización Lineal",
  botón de tema, barra `.tab-nav` con 3 botones.
- Tres `.tab-panel`: `#panel-grafico`, `#panel-simplex`, `#panel-dual`.
- Dentro de `#panel-grafico`: div de formulario, `<canvas id="canvas-grafico">`,
  div de resultado.
- Dentro de `#panel-simplex` y `#panel-dual`: div de formulario, div de resultado
  (sin canvas).
- Scripts al final del `<body>` en orden:
  `fracciones.js` → `algebraLineal.js` → `contenido.js` →
  `graficador.js` → `app.js`.
- `lang="es"`, charset UTF-8, viewport meta, título de página.

**Todo List:**
1. Escribir el `<head>` completo con meta tags y `<link>` a `estilos.css`.
2. Escribir el `<header>` con título, subtítulo y botón `#btn-tema`.
3. Escribir la `<nav class="tab-nav">` con tres `<button class="tab-btn">`.
4. Escribir los tres `<section class="tab-panel">` con sus contenidos internos:
   formularios, `<canvas>` donde corresponde, divs de salida.
5. Añadir los 5 `<script src="">` en el orden correcto al cierre de `<body>`.

**Relevant Context:**
- IDs de elementos que `app.js` selecciona: `btn-tema`, `tab-btn-grafico`,
  `tab-btn-simplex`, `tab-btn-dual`, `panel-grafico`, `panel-simplex`,
  `panel-dual`, `canvas-grafico`, `form-grafico`, `form-simplex`, `form-dual`,
  `resultado-grafico`, `resultado-simplex`, `resultado-dual`.

---

## Sub-tarea 6 — `LEEME.md`
**Estado:** `[ ] pending`

**Intent:**
Documentación de usuario en español: cómo abrir el proyecto, cómo usar
cada método, descripción de los 3 ejemplos y referencia de los archivos.

**Expected Outcomes:**
- Sección "Uso rápido": abrir `index.html` en un navegador moderno.
- Sección "Métodos disponibles" con resumen de cada uno.
- Sección "Ejemplos precargados" describiendo los 3 problemas.
- Sección "Estructura de archivos" con tabla de los 7 archivos JS/CSS/HTML.
- Sección "Convenciones de entrada" (cómo escribir coeficientes, relaciones, RHS).

**Todo List:**
1. Redactar las 5 secciones en Markdown.
2. Incluir tabla de estructura de archivos.

---

## Orden de implementación recomendado

```
Sub-tarea 1 → Sub-tarea 2 → Sub-tarea 3 → Sub-tarea 4 → Sub-tarea 5 → Sub-tarea 6
```
Sub-tarea 1 debe completarse primero porque los demás archivos dependen de los
globales que expone. Sub-tarea 5 (index.html) puede escribirse en paralelo con
3 y 4 ya que sólo referencia IDs; se coloca al final para validar la integración.
