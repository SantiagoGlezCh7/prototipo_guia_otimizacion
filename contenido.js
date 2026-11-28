/**
 * contenido.js
 * Skill 4 — Integración de Contenido Teórico y Multimedia.
 *
 * Genera el HTML estático (descripciones, videos, tableros y tablas de vértices)
 * para cada sección de la guía de Optimización Lineal.
 *
 * Funciones exportadas:
 *   htmlDescripcionMetodo(metodo)          → string HTML (tarjeta descriptiva)
 *   htmlVideoTutorial(metodo)              → string HTML (contenedor YouTube)
 *   htmlTablaVertices(evaluaciones,optimo) → string HTML (tabla de vértices Skill 1)
 *   htmlTablaSimplex(iteracion)            → string HTML (tablero Simplex Skills 2 y 3)
 *   htmlResumenIteraciones(iteraciones)    → string HTML (todas las iteraciones)
 *   htmlResultadoFinal(resultado, tipo)    → string HTML (sección de solución óptima)
 *
 * No tiene dependencias externas: recibe los datos calculados por algebraLineal.js
 * y devuelve cadenas HTML listas para insertar en el DOM.
 */

(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory();
  } else {
    var exp = factory();
    root.htmlDescripcionMetodo  = exp.htmlDescripcionMetodo;
    root.htmlVideoTutorial      = exp.htmlVideoTutorial;
    root.htmlTablaVertices      = exp.htmlTablaVertices;
    root.htmlTablaSimplex       = exp.htmlTablaSimplex;
    root.htmlResumenIteraciones = exp.htmlResumenIteraciones;
    root.htmlResultadoFinal     = exp.htmlResultadoFinal;
  }
}(typeof window !== 'undefined' ? window : this, function () {
  'use strict';

// ════════════════════════════════════════════════════════════════════════════
// CONSTANTES DE CONFIGURACIÓN
// ════════════════════════════════════════════════════════════════════════════

const URLS_VIDEO = {
  grafico: 'https://www.youtube.com/results?search_query=metodo+grafico+programacion+lineal+paso+a+paso',
  simplex: 'https://www.youtube.com/results?search_query=metodo+simplex+paso+a+paso+algebra+lineal',
  dual:    'https://www.youtube.com/results?search_query=metodo+simplex+dual+paso+a+paso'
};

const ETIQUETAS_METODO = {
  grafico: 'Método Gráfico',
  simplex: 'Método Simplex Estándar',
  dual:    'Método Simplex Dual'
};

// ════════════════════════════════════════════════════════════════════════════
// DESCRIPCIONES TEÓRICAS (Skill 4 — Tarjeta de Descripción)
// ════════════════════════════════════════════════════════════════════════════

const DESCRIPCIONES = {
  grafico: `
    <p>
      El <strong>Método Gráfico</strong> es la técnica fundamental para resolver problemas de
      Programación Lineal (PL) con exactamente dos variables de decisión (x₁, x₂).
      Cada restricción lineal define un semiplano en el plano cartesiano; la intersección de
      todos los semiplanos —incluyendo las condiciones de no negatividad— forma la
      <em>región factible</em>, un polígono convexo (que puede ser vacío, acotado o no acotado).
    </p>
    <p>
      La base geométrica del método radica en el <strong>Teorema Fundamental de la PL</strong>:
      si existe una solución óptima, se alcanza siempre en algún <em>punto extremo (vértice)</em>
      de la región factible. Por ello, basta con evaluar la función objetivo Z = c₁x₁ + c₂x₂ en
      cada vértice para identificar el máximo o mínimo global.
    </p>
    <p>
      Los vértices se calculan resolviendo sistemas 2×2 de ecuaciones lineales (Regla de Cramer
      o eliminación Gaussiana) entre pares de rectas de restricción, incluyendo los ejes
      coordenados. Después se filtran únicamente los puntos que satisfacen simultáneamente
      <em>todas</em> las restricciones (puntos factibles).
    </p>
    <p>
      <strong>Casos especiales:</strong> Si la región factible es vacía, el problema es
      <em>infactible</em>. Si es no acotada en la dirección de optimización, el problema es
      <em>no acotado</em> (Z → ∞ para MAX). Cuando dos vértices consecutivos producen el mismo
      valor óptimo de Z, existe un segmento completo de soluciones óptimas.
    </p>`,

  simplex: `
    <p>
      El <strong>Método Simplex Estándar</strong>, desarrollado por George Dantzig en 1947,
      es un algoritmo algebraico-matricial que permite resolver problemas de PL con
      <em>n</em> variables de decisión y <em>m</em> restricciones sin necesidad de
      representación gráfica. Opera sobre la forma estándar del problema mediante
      operaciones elementales de renglón (pivoteo Gauss-Jordan).
    </p>
    <p>
      El procedimiento parte de una <strong>solución básica factible inicial</strong> (SBF)
      obtenida al estandarizar las restricciones: se suman <em>variables de holgura</em> (s_i)
      a las desigualdades ≤, se restan <em>variables de exceso</em> (e_i) y se agregan
      <em>variables artificiales</em> (a_i) para las ≥ e igualdades. El tablero inicial
      es la matriz aumentada con el renglón Z incorporado.
    </p>
    <p>
      En cada iteración se selecciona la <strong>variable de entrada</strong> (columna pivote)
      según el coeficiente más negativo en el renglón Z, y la <strong>variable de salida</strong>
      (renglón pivote) mediante la prueba del cociente mínimo θ = LD/a_ij para a_ij &gt; 0.
      El pivoteo transforma el tablero hasta que no queden coeficientes negativos en Z, lo que
      garantiza la optimalidad.
    </p>
    <p>
      <strong>Casos especiales:</strong> Si en la prueba del cociente mínimo no hay a_ij &gt; 0,
      el problema es <em>no acotado</em>. Si una variable artificial permanece en la base con
      valor positivo al alcanzar la optimalidad, el problema es <em>infactible</em>.
    </p>`,

  dual: `
    <p>
      El <strong>Método Simplex Dual</strong> es una variante del Simplex diseñada para
      situaciones donde la solución básica inicial satisface la condición de optimalidad
      (costos reducidos no negativos en renglón Z para MAX) pero es <em>infactible</em>
      (algún LD &lt; 0). Es especialmente útil cuando las restricciones son del tipo ≥ y se
      multiplican por −1 para convertirlas a ≤, generando lados derechos negativos.
    </p>
    <p>
      El método mantiene la optimalidad dual en cada paso mientras trabaja para restaurar
      la factibilidad primal. En cada iteración, la <strong>variable de salida</strong>
      se elige como la fila con el LD más negativo, y la <strong>variable de entrada</strong>
      se determina calculando la razón |Z_j / a_ij| mínima sobre los elementos estrictamente
      negativos de esa fila (criterio de optimalidad dual).
    </p>
    <p>
      El pivoteo Gauss-Jordan se aplica de igual forma que en el Simplex primal, pero la
      lógica de selección está invertida: primero sale la variable de la fila más infactible,
      luego entra la que preserve la optimalidad del renglón Z.
    </p>
    <p>
      <strong>Casos especiales:</strong> Si en el renglón pivote seleccionado no existe ningún
      elemento a_ij &lt; 0, el problema es <em>infactible</em> (no hay solución que satisfaga
      todas las restricciones simultáneamente). La convergencia está garantizada bajo la
      hipótesis de no degeneración.
    </p>`
};

// ════════════════════════════════════════════════════════════════════════════
// FUNCIONES PÚBLICAS DE RENDER
// ════════════════════════════════════════════════════════════════════════════

/**
 * Genera la tarjeta HTML de descripción teórica de un método.
 * @param {'grafico'|'simplex'|'dual'} metodo
 * @returns {string} HTML
 */
function htmlDescripcionMetodo(metodo) {
  const titulo = ETIQUETAS_METODO[metodo] || metodo;
  const cuerpo = DESCRIPCIONES[metodo]   || '<p>Descripción no disponible.</p>';
  return `
<section class="descripcion-metodo" aria-labelledby="desc-titulo-${metodo}">
  <h2 id="desc-titulo-${metodo}" class="metodo-titulo">${titulo}</h2>
  <div class="metodo-descripcion">
    ${cuerpo}
  </div>
</section>`;
}

/**
 * Genera el contenedor responsivo con enlace al video tutorial de YouTube.
 * Usa aspect-ratio 16/9 según lo especificado en Skill 4.
 * @param {'grafico'|'simplex'|'dual'} metodo
 * @returns {string} HTML
 */
function htmlVideoTutorial(metodo) {
  const url    = URLS_VIDEO[metodo]        || '#';
  const titulo = ETIQUETAS_METODO[metodo]  || metodo;
  return `
<section class="video-tutorial" aria-label="Video tutorial ${titulo}">
  <h3 class="video-titulo">📹 Video Tutorial — ${titulo}</h3>
  <div class="video-wrapper" style="position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;background:#000;border-radius:6px;">
    <a
      href="${url}"
      target="_blank"
      rel="noopener noreferrer"
      class="video-link"
      style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;color:#fff;text-decoration:none;font-size:1.1rem;gap:8px;"
    >
      <span style="font-size:3rem;" aria-hidden="true">▶</span>
      <span>Ver tutorial en YouTube: <strong>${titulo}</strong></span>
    </a>
  </div>
  <p class="video-nota" style="font-size:0.85rem;color:#666;margin-top:4px;">
    Se abrirá en YouTube en una nueva pestaña.
  </p>
</section>`;
}

/**
 * Genera la tabla HTML de evaluación de vértices (Skill 1 — Método Gráfico).
 * @param {Array<{x1:number, x2:number, z:number}>} evaluaciones
 * @param {{x1:number, x2:number, z:number}} optimo
 * @returns {string} HTML
 */
function htmlTablaVertices(evaluaciones, optimo) {
  if (!evaluaciones || evaluaciones.length === 0) {
    return '<p class="sin-datos">No se encontraron vértices factibles.</p>';
  }

  const filas = evaluaciones.map((ev, i) => {
    const esOptimo = optimo && Math.abs(ev.z - optimo.z) < 1e-9
                            && Math.abs(ev.x1 - optimo.x1) < 1e-9
                            && Math.abs(ev.x2 - optimo.x2) < 1e-9;
    const clase = esOptimo ? ' class="fila-optima"' : '';
    return `
    <tr${clase}>
      <td>${i + 1}</td>
      <td>(${_fmt(ev.x1)}, ${_fmt(ev.x2)})</td>
      <td>${_fmt(ev.x1)}</td>
      <td>${_fmt(ev.x2)}</td>
      <td><strong>${_fmt(ev.z)}</strong></td>
      ${esOptimo ? '<td>✔ Óptimo</td>' : '<td></td>'}
    </tr>`;
  }).join('');

  return `
<div class="tabla-vertices-wrapper" style="overflow-x:auto;">
  <h3>Evaluación de Vértices de la Región Factible</h3>
  <table class="tabla-vertices">
    <thead>
      <tr>
        <th>#</th>
        <th>Punto Extremo</th>
        <th>x₁</th>
        <th>x₂</th>
        <th>Z</th>
        <th>Observación</th>
      </tr>
    </thead>
    <tbody>
      ${filas}
    </tbody>
  </table>
</div>`;
}

/**
 * Genera el HTML de un tablero Simplex para UNA iteración.
 * Las celdas usan Fraccion.toHTML() para mostrar fracciones exactas.
 * @param {{
 *   numero:      number,
 *   varEntra:    string,
 *   varSale:     string,
 *   ops:         string[],
 *   tabla:       Fraccion[][],
 *   vb:          string[],
 *   encabezados: string[]
 * }} iteracion
 * @returns {string} HTML
 */
function htmlTablaSimplex(iteracion) {
  const { numero, varEntra, varSale, ops, tabla, vb, encabezados } = iteracion;
  const m = tabla.length - 1; // filas de restricción (sin renglón Z)

  // Encabezado de columnas
  const thCols = encabezados.map(h => `<th>${h}</th>`).join('');

  // Filas de la tabla
  const filas = tabla.map((fila, i) => {
    const etVB  = i < m ? vb[i] : 'Z';
    const clase = i === m ? ' class="fila-z"' : '';
    const celdas = fila.map(c => `<td>${c.toHTML()}</td>`).join('');
    return `<tr${clase}><td class="col-vb"><strong>${etVB}</strong></td>${celdas}</tr>`;
  }).join('');

  // Operaciones algebraicas realizadas
  const listaOps = ops.map(op => `<li>${op}</li>`).join('');

  return `
<div class="iteracion-bloque" id="iter-${numero}">
  <h4 class="iter-titulo">Iteración ${numero}</h4>
  <div class="iter-detalle">
    <p><strong>Variable que entra:</strong> <code>${varEntra}</code> &nbsp;|&nbsp;
       <strong>Variable que sale:</strong> <code>${varSale}</code></p>
    <details class="iter-ops">
      <summary>Operaciones elementales de renglón</summary>
      <ol>${listaOps}</ol>
    </details>
  </div>
  <div style="overflow-x:auto;">
    <table class="tablero-simplex">
      <thead>
        <tr><th>VB</th>${thCols}</tr>
      </thead>
      <tbody>
        ${filas}
      </tbody>
    </table>
  </div>
</div>`;
}

/**
 * Genera el HTML con el resumen completo de todas las iteraciones Simplex.
 * @param {Array}  iteraciones  Array devuelto por simplexEstandar o simplexDual
 * @param {string} estado       'OPTIMO' | 'NO_ACOTADO' | 'INFACTIBLE' | 'MAX_ITER'
 * @returns {string} HTML
 */
function htmlResumenIteraciones(iteraciones, estado) {
  if (!iteraciones || iteraciones.length === 0) {
    return '<p class="sin-datos">La solución inicial ya es óptima (0 iteraciones).</p>';
  }

  const bloques = iteraciones.map(htmlTablaSimplex).join('');

  const mensajeEstado = {
    OPTIMO:      '<p class="estado-optimo">✔ Se alcanzó la solución óptima.</p>',
    NO_ACOTADO:  '<p class="estado-error">⚠ El problema es NO ACOTADO: Z tiende a infinito.</p>',
    INFACTIBLE:  '<p class="estado-error">⚠ El problema es INFACTIBLE: no existe solución.</p>',
    MAX_ITER:    '<p class="estado-error">⚠ Se alcanzó el límite máximo de iteraciones.</p>'
  }[estado] || '';

  return `
<section class="iteraciones-simplex">
  <h3>Desarrollo del Tablero Simplex</h3>
  ${mensajeEstado}
  ${bloques}
</section>`;
}

/**
 * Genera el HTML del bloque de resultado final (solución óptima).
 * Compatible con la salida de simplexEstandar, simplexDual y metodoGrafico.
 * @param {Object} resultado  Objeto devuelto por cualquiera de los tres solvers
 * @param {string} tipo       'MAX' | 'MIN'
 * @returns {string} HTML
 */
function htmlResultadoFinal(resultado, tipo) {
  // Método gráfico devuelve `optimo` como {x1, x2, z}
  if (resultado.optimo !== undefined) {
    if (resultado.optimo === null) {
      return '<p class="estado-error">⚠ La región factible es vacía. Problema infactible.</p>';
    }
    const { x1, x2, z } = resultado.optimo;
    return `
<section class="resultado-final">
  <h3>Solución Óptima</h3>
  <table class="tabla-solucion">
    <tbody>
      <tr><td><strong>x₁</strong></td><td>${_fmt(x1)}</td></tr>
      <tr><td><strong>x₂</strong></td><td>${_fmt(x2)}</td></tr>
      <tr class="fila-z"><td><strong>Z (${tipo})</strong></td><td><strong>${_fmt(z)}</strong></td></tr>
    </tbody>
  </table>
</section>`;
  }

  // Simplex: solucion es { x1: Fraccion, x2: Fraccion, ... }
  const { solucion, z, estado } = resultado;

  if (estado === 'NO_ACOTADO') {
    return '<p class="estado-error">⚠ El problema es NO ACOTADO.</p>';
  }
  if (estado === 'INFACTIBLE') {
    return '<p class="estado-error">⚠ El problema es INFACTIBLE.</p>';
  }
  if (!solucion) {
    return '<p class="sin-datos">No se pudo determinar una solución.</p>';
  }

  const filasSol = Object.entries(solucion)
    .map(([nombre, valor]) => `<tr><td><strong>${nombre}</strong></td><td>${valor.toHTML()}</td></tr>`)
    .join('');

  return `
<section class="resultado-final">
  <h3>Solución Óptima</h3>
  <table class="tabla-solucion">
    <tbody>
      ${filasSol}
      <tr class="fila-z">
        <td><strong>Z (${tipo})</strong></td>
        <td><strong>${z.toHTML()}</strong></td>
      </tr>
    </tbody>
  </table>
</section>`;
}

// ════════════════════════════════════════════════════════════════════════════
// UTILIDADES PRIVADAS
// ════════════════════════════════════════════════════════════════════════════

/** Formatea un número decimal para mostrar en HTML (máx. 6 decimales). */
function _fmt(n) {
  if (typeof n === 'number') {
    return Number.isInteger(n) ? String(n) : n.toFixed(6).replace(/\.?0+$/, '');
  }
  // Si ya tiene toHTML (Fraccion), usar toString
  if (n && typeof n.toString === 'function') return n.toString();
  return String(n);
}

  // ════════════════════════════════════════════════════════════════════════════
  // RETORNO DE LA FACTORY
  // ════════════════════════════════════════════════════════════════════════════
  return {
    htmlDescripcionMetodo:  htmlDescripcionMetodo,
    htmlVideoTutorial:      htmlVideoTutorial,
    htmlTablaVertices:      htmlTablaVertices,
    htmlTablaSimplex:       htmlTablaSimplex,
    htmlResumenIteraciones: htmlResumenIteraciones,
    htmlResultadoFinal:     htmlResultadoFinal
  };

})); // fin de la IIFE UMD
