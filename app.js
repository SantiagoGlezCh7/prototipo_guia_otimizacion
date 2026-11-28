/**
 * app.js
 * Controlador principal de la SPA — Guía de Optimización Lineal.
 *
 * Responsabilidades:
 *   - Gestión de pestañas (Gráfico / Simplex / Dual)
 *   - Toggle de tema claro/oscuro (persiste en localStorage)
 *   - Formularios dinámicos: agregar/quitar variables y restricciones
 *   - 3 ejemplos precargados (uno por método)
 *   - Orquestación: leer formulario → llamar solver → renderizar resultado
 *
 * Globals requeridos (cargados antes de este script):
 *   fracciones.js  → Fraccion
 *   algebraLineal.js → metodoGrafico, simplexEstandar, simplexDual
 *   contenido.js   → htmlDescripcionMetodo, htmlVideoTutorial, htmlTablaVertices,
 *                    htmlResumenIteraciones, htmlResultadoFinal
 *   graficador.js  → dibujarGrafica
 */

'use strict';

// ════════════════════════════════════════════════════════════════════════════
// EJEMPLOS PRECARGADOS
// ════════════════════════════════════════════════════════════════════════════

const EJEMPLOS = {
  /**
   * Ejemplo 1 — Método Gráfico
   * MAX Z = 5x₁ + 4x₂
   * s.a. 6x₁ + 4x₂ ≤ 24
   *       x₁ + 2x₂ ≤ 6
   *       x₁, x₂ ≥ 0
   */
  grafico: {
    metodo:   'grafico',
    tipo:     'MAX',
    objetivo: [5, 4],
    restricciones: [
      { coefs: [6, 4], rel: '<=', rhs: 24 },
      { coefs: [1, 2], rel: '<=', rhs: 6  }
    ]
  },

  /**
   * Ejemplo 2 — Simplex Estándar
   * MAX Z = 2x₁ + 3x₂ + x₃
   * s.a.  x₁ +  x₂ +  x₃ ≤ 40
   *      2x₁ +  x₂       ≤ 60
   *            x₂ +  x₃ ≤ 30
   *       x₁, x₂, x₃ ≥ 0
   */
  simplex: {
    metodo:   'simplex',
    tipo:     'MAX',
    objetivo: [2, 3, 1],
    restricciones: [
      { coefs: [1, 1, 1], rel: '<=', rhs: 40 },
      { coefs: [2, 1, 0], rel: '<=', rhs: 60 },
      { coefs: [0, 1, 1], rel: '<=', rhs: 30 }
    ]
  },

  /**
   * Ejemplo 3 — Simplex Dual
   * MIN Z = 2x₁ + 3x₂
   * s.a.  x₁ + x₂ ≥ 4
   *      x₁        ≥ 1
   *       x₁, x₂ ≥ 0
   */
  dual: {
    metodo:   'dual',
    tipo:     'MIN',
    objetivo: [2, 3],
    restricciones: [
      { coefs: [1, 1], rel: '>=', rhs: 4 },
      { coefs: [1, 0], rel: '>=', rhs: 1 }
    ]
  }
};

// ════════════════════════════════════════════════════════════════════════════
// ESTADO DE LA APP
// ════════════════════════════════════════════════════════════════════════════

/** Número actual de variables por método */
const numVars = { grafico: 2, simplex: 2, dual: 2 };

// ════════════════════════════════════════════════════════════════════════════
// INICIALIZACIÓN
// ════════════════════════════════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', function () {
  // ── Tema ────────────────────────────────────────────────────────────────
  const temaGuardado = localStorage.getItem('tema');
  if (temaGuardado === 'dark') {
    document.documentElement.classList.add('dark');
  }
  actualizarIconoTema();
  document.getElementById('btn-tema').addEventListener('click', toggleTema);

  // ── Pestañas ─────────────────────────────────────────────────────────────
  document.getElementById('tab-btn-grafico').addEventListener('click', function () { switchTab('grafico'); });
  document.getElementById('tab-btn-simplex').addEventListener('click', function () { switchTab('simplex'); });
  document.getElementById('tab-btn-dual').addEventListener('click',    function () { switchTab('dual'); });

  // ── Contenido estático (descripción + video) por pestaña ─────────────────
  ['grafico', 'simplex', 'dual'].forEach(function (m) {
    var el = document.getElementById('info-' + m);
    if (el) {
      el.innerHTML = htmlDescripcionMetodo(m) + htmlVideoTutorial(m);
    }
  });

  // ── Inicializar formularios con estado por defecto ────────────────────────
  inicializarFormulario('grafico', 2, 2);
  inicializarFormulario('simplex', 2, 2);
  inicializarFormulario('dual',    2, 2);

  // Encabezados de columnas de variables en restricciones
  ['grafico', 'simplex', 'dual'].forEach(function (m) { actualizarEncabezadoRest(m); });

  // ── Botones Resolver ─────────────────────────────────────────────────────
  document.getElementById('btn-resolver-grafico').addEventListener('click', resolverGrafico);
  document.getElementById('btn-resolver-simplex').addEventListener('click', resolverSimplex);
  document.getElementById('btn-resolver-dual').addEventListener('click',    resolverDual);

  // ── Botones agregar/quitar variables ─────────────────────────────────────
  ['simplex', 'dual'].forEach(function (m) {
    document.getElementById('btn-mas-var-' + m).addEventListener('click',   function () { agregarVariable(m); });
    document.getElementById('btn-menos-var-' + m).addEventListener('click', function () { quitarVariable(m); });
  });

  // ── Botones agregar/quitar restricciones ─────────────────────────────────
  ['grafico', 'simplex', 'dual'].forEach(function (m) {
    document.getElementById('btn-mas-rest-' + m).addEventListener('click',   function () { agregarRestriccion(m); });
    document.getElementById('btn-menos-rest-' + m).addEventListener('click', function () { quitarRestriccion(m); });
  });

  // ── Botones de ejemplos ───────────────────────────────────────────────────
  document.getElementById('btn-ejemplo-grafico').addEventListener('click', function () { cargarEjemplo('grafico'); });
  document.getElementById('btn-ejemplo-simplex').addEventListener('click', function () { cargarEjemplo('simplex'); });
  document.getElementById('btn-ejemplo-dual').addEventListener('click',    function () { cargarEjemplo('dual'); });

  // Pestaña inicial
  switchTab('grafico');
});

// ════════════════════════════════════════════════════════════════════════════
// GESTIÓN DE PESTAÑAS
// ════════════════════════════════════════════════════════════════════════════

function switchTab(id) {
  ['grafico', 'simplex', 'dual'].forEach(function (m) {
    document.getElementById('panel-' + m).classList.toggle('activo', m === id);
    document.getElementById('tab-btn-' + m).classList.toggle('activo', m === id);
  });
}

// ════════════════════════════════════════════════════════════════════════════
// TEMA CLARO / OSCURO
// ════════════════════════════════════════════════════════════════════════════

function toggleTema() {
  const dark = document.documentElement.classList.toggle('dark');
  localStorage.setItem('tema', dark ? 'dark' : 'light');
  actualizarIconoTema();
}

function actualizarIconoTema() {
  var btn = document.getElementById('btn-tema');
  if (btn) {
    btn.textContent = document.documentElement.classList.contains('dark') ? '☀' : '🌙';
    btn.title       = document.documentElement.classList.contains('dark')
      ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
  }
}

// ════════════════════════════════════════════════════════════════════════════
// FORMULARIOS DINÁMICOS
// ════════════════════════════════════════════════════════════════════════════

/**
 * Construye el formulario inicial de un método.
 * @param {string} metodo  'grafico' | 'simplex' | 'dual'
 * @param {number} nVars   Número de variables de decisión
 * @param {number} nRest   Número de restricciones
 */
function inicializarFormulario(metodo, nVars, nRest) {
  numVars[metodo] = nVars;

  // ── Función objetivo ──────────────────────────────────────────────────────
  var contenedorObj = document.getElementById('obj-' + metodo);
  if (contenedorObj) {
    contenedorObj.innerHTML = '';
    var fila = document.createElement('div');
    fila.className = 'form-fila';
    for (var j = 1; j <= nVars; j++) {
      var inp = document.createElement('input');
      inp.type = 'number';
      inp.step = 'any';
      inp.name = 'obj_x' + j;
      inp.id   = metodo + '_obj_x' + j;
      inp.placeholder = 'c' + j;
      inp.value = '';
      fila.appendChild(inp);
      if (j < nVars) {
        var sep = document.createElement('span');
        sep.style.color  = 'var(--text-muted)';
        sep.style.margin = '0 2px';
        sep.textContent  = '+';
        fila.appendChild(sep);
      }
    }
    contenedorObj.appendChild(fila);
  }

  // ── Restricciones ─────────────────────────────────────────────────────────
  var contenedorRest = document.getElementById('restricciones-' + metodo);
  if (contenedorRest) {
    contenedorRest.innerHTML = '';
    for (var i = 0; i < nRest; i++) {
      contenedorRest.appendChild(crearFilaRestriccion(metodo, i, nVars));
    }
  }
}

/**
 * Crea y devuelve un elemento div correspondiente a una fila de restricción.
 */
function crearFilaRestriccion(metodo, idx, nVars) {
  var fila = document.createElement('div');
  fila.className    = 'restriccion-row';
  fila.dataset.idx  = idx;

  var lbl = document.createElement('span');
  lbl.className   = 'lbl-idx';
  lbl.textContent = 'R' + (idx + 1);
  fila.appendChild(lbl);

  for (var j = 1; j <= nVars; j++) {
    var inp = document.createElement('input');
    inp.type        = 'number';
    inp.step        = 'any';
    inp.name        = 'r' + idx + '_x' + j;
    inp.id          = metodo + '_r' + idx + '_x' + j;
    inp.placeholder = 'a' + idx + j;
    inp.value       = '';
    fila.appendChild(inp);

    if (j < nVars) {
      var sep = document.createElement('span');
      sep.style.color  = 'var(--text-muted)';
      sep.style.margin = '0 2px';
      sep.style.fontSize = '0.85rem';
      sep.textContent  = '+';
      fila.appendChild(sep);
    }
  }

  var sel = document.createElement('select');
  sel.name = 'r' + idx + '_rel';
  sel.id   = metodo + '_r' + idx + '_rel';
  ['<=', '>=', '='].forEach(function (op) {
    var opt = document.createElement('option');
    opt.value = op;
    opt.textContent = op;
    sel.appendChild(opt);
  });
  // Default: Dual uses >= for first restriction
  if (metodo === 'dual') sel.value = '>=';
  fila.appendChild(sel);

  var rhs = document.createElement('input');
  rhs.type        = 'number';
  rhs.step        = 'any';
  rhs.name        = 'r' + idx + '_rhs';
  rhs.id          = metodo + '_r' + idx + '_rhs';
  rhs.placeholder = 'b' + (idx + 1);
  rhs.value       = '';
  fila.appendChild(rhs);

  return fila;
}

/** Regenera el encabezado de columnas de variables encima de las restricciones. */
function actualizarEncabezadoRest(metodo) {
  var n = numVars[metodo];
  var hdr = document.getElementById('header-rest-' + metodo);
  if (!hdr) return;
  hdr.innerHTML = '';

  var spIdx = document.createElement('span');
  spIdx.style.minWidth = '28px';
  hdr.appendChild(spIdx);

  for (var j = 1; j <= n; j++) {
    var sp = document.createElement('span');
    sp.style.width     = '70px';
    sp.style.textAlign = 'center';
    sp.style.fontSize  = '0.8rem';
    sp.style.fontWeight = '600';
    sp.style.color     = 'var(--text-muted)';
    sp.textContent     = 'x' + j;
    hdr.appendChild(sp);
  }

  var spRel = document.createElement('span');
  spRel.style.width    = '60px';
  spRel.style.textAlign = 'center';
  spRel.style.fontSize = '0.8rem';
  spRel.style.color    = 'var(--text-muted)';
  spRel.textContent    = 'Rel.';
  hdr.appendChild(spRel);

  var spRhs = document.createElement('span');
  spRhs.style.width    = '70px';
  spRhs.style.textAlign = 'center';
  spRhs.style.fontSize = '0.8rem';
  spRhs.style.color    = 'var(--text-muted)';
  spRhs.textContent    = 'RHS';
  hdr.appendChild(spRhs);
}

function agregarVariable(metodo) {
  var datos = leerFormularioRaw(metodo);
  numVars[metodo]++;
  datos.objetivo.push(0);
  datos.restricciones.forEach(function (r) { r.coefs.push(0); });
  reconstruirFormulario(metodo, datos);
}

function quitarVariable(metodo) {
  if (numVars[metodo] <= 1) return;
  var datos = leerFormularioRaw(metodo);
  numVars[metodo]--;
  datos.objetivo.pop();
  datos.restricciones.forEach(function (r) { r.coefs.pop(); });
  reconstruirFormulario(metodo, datos);
}

function agregarRestriccion(metodo) {
  var contenedor = document.getElementById('restricciones-' + metodo);
  if (!contenedor) return;
  var idx = contenedor.children.length;
  contenedor.appendChild(crearFilaRestriccion(metodo, idx, numVars[metodo]));
}

function quitarRestriccion(metodo) {
  var contenedor = document.getElementById('restricciones-' + metodo);
  if (!contenedor || contenedor.children.length <= 1) return;
  contenedor.removeChild(contenedor.lastElementChild);
}

/** Lee los valores actuales del formulario sin validar. */
function leerFormularioRaw(metodo) {
  var n       = numVars[metodo];
  var objEl   = document.getElementById('obj-' + metodo);
  var restEl  = document.getElementById('restricciones-' + metodo);
  var tipoEl  = document.getElementById('tipo-' + metodo);

  var objetivo = [];
  for (var j = 1; j <= n; j++) {
    var inp = document.getElementById(metodo + '_obj_x' + j);
    objetivo.push(inp ? parseFloat(inp.value) || 0 : 0);
  }

  var restricciones = [];
  var filas = restEl ? Array.from(restEl.querySelectorAll('.restriccion-row')) : [];
  filas.forEach(function (fila, i) {
    var coefs = [];
    for (var j = 1; j <= n; j++) {
      var inp = document.getElementById(metodo + '_r' + i + '_x' + j);
      coefs.push(inp ? parseFloat(inp.value) || 0 : 0);
    }
    var selRel = document.getElementById(metodo + '_r' + i + '_rel');
    var inpRhs = document.getElementById(metodo + '_r' + i + '_rhs');
    restricciones.push({
      coefs: coefs,
      rel:   selRel ? selRel.value : '<=',
      rhs:   inpRhs ? parseFloat(inpRhs.value) || 0 : 0
    });
  });

  return {
    tipo:    tipoEl ? tipoEl.value : 'MAX',
    objetivo,
    restricciones
  };
}

/** Reconstruye el formulario manteniendo los valores actuales. */
function reconstruirFormulario(metodo, datos) {
  var n    = numVars[metodo];
  var nRst = datos.restricciones.length;

  inicializarFormulario(metodo, n, nRst);
  actualizarEncabezadoRest(metodo);

  // Re-inyectar valores
  for (var j = 1; j <= n; j++) {
    var inp = document.getElementById(metodo + '_obj_x' + j);
    if (inp) inp.value = datos.objetivo[j - 1] !== 0 ? datos.objetivo[j - 1] : '';
  }
  datos.restricciones.forEach(function (r, i) {
    for (var j = 1; j <= n; j++) {
      var inp = document.getElementById(metodo + '_r' + i + '_x' + j);
      if (inp) inp.value = r.coefs[j - 1] !== 0 ? r.coefs[j - 1] : '';
    }
    var sel = document.getElementById(metodo + '_r' + i + '_rel');
    if (sel) sel.value = r.rel;
    var rhs = document.getElementById(metodo + '_r' + i + '_rhs');
    if (rhs) rhs.value = r.rhs !== 0 ? r.rhs : '';
  });
}

// ════════════════════════════════════════════════════════════════════════════
// LECTURA VALIDADA DEL FORMULARIO
// ════════════════════════════════════════════════════════════════════════════

/**
 * Lee y valida el formulario de un método; devuelve el objeto `problema`
 * o null si hay errores (mostrando un mensaje de error).
 */
function leerFormulario(metodo) {
  var datos = leerFormularioRaw(metodo);

  if (datos.objetivo.every(function (c) { return c === 0; })) {
    mostrarError(metodo, 'La función objetivo no puede tener todos los coeficientes en 0.');
    return null;
  }

  if (datos.restricciones.length === 0) {
    mostrarError(metodo, 'Debes ingresar al menos una restricción.');
    return null;
  }

  return datos;
}

// ════════════════════════════════════════════════════════════════════════════
// RESOLVER — MÉTODO GRÁFICO
// ════════════════════════════════════════════════════════════════════════════

function resolverGrafico() {
  var problema = leerFormulario('grafico');
  if (!problema) return;

  // Forzar exactamente 2 variables
  if (numVars.grafico !== 2) {
    mostrarError('grafico', 'El Método Gráfico requiere exactamente 2 variables de decisión.');
    return;
  }

  var resultado;
  try {
    resultado = metodoGrafico(problema);
  } catch (e) {
    mostrarError('grafico', 'Error al resolver: ' + e.message);
    return;
  }

  // ── Gráfica ────────────────────────────────────────────────────────────────
  var canvas = document.getElementById('canvas-grafico');
  if (canvas) {
    canvas.width  = canvas.offsetWidth  || 700;
    canvas.height = Math.round((canvas.width || 700) * 0.65);
    dibujarGrafica(canvas, resultado, problema.restricciones, problema.objetivo, problema.tipo);
  }

  // ── HTML de resultados ─────────────────────────────────────────────────────
  var htmlSalida = '';
  htmlSalida += htmlTablaVertices(resultado.evaluaciones, resultado.optimo);
  htmlSalida += htmlResultadoFinal(resultado, problema.tipo);

  document.getElementById('resultado-grafico').innerHTML = htmlSalida;
}

// ════════════════════════════════════════════════════════════════════════════
// RESOLVER — SIMPLEX ESTÁNDAR
// ════════════════════════════════════════════════════════════════════════════

function resolverSimplex() {
  var problema = leerFormulario('simplex');
  if (!problema) return;

  var resultado;
  try {
    resultado = simplexEstandar(problema);
  } catch (e) {
    mostrarError('simplex', 'Error al resolver: ' + e.message);
    return;
  }

  var htmlSalida = '';
  htmlSalida += htmlResumenIteraciones(resultado.iteraciones, resultado.estado);
  htmlSalida += htmlResultadoFinal(resultado, problema.tipo);

  document.getElementById('resultado-simplex').innerHTML = htmlSalida;
}

// ════════════════════════════════════════════════════════════════════════════
// RESOLVER — SIMPLEX DUAL
// ════════════════════════════════════════════════════════════════════════════

function resolverDual() {
  var problema = leerFormulario('dual');
  if (!problema) return;

  var resultado;
  try {
    resultado = simplexDual(problema);
  } catch (e) {
    mostrarError('dual', 'Error al resolver: ' + e.message);
    return;
  }

  var htmlSalida = '';
  htmlSalida += htmlResumenIteraciones(resultado.iteraciones, resultado.estado);
  htmlSalida += htmlResultadoFinal(resultado, problema.tipo);

  document.getElementById('resultado-dual').innerHTML = htmlSalida;
}

// ════════════════════════════════════════════════════════════════════════════
// CARGAR EJEMPLOS
// ════════════════════════════════════════════════════════════════════════════

function cargarEjemplo(id) {
  var ej = EJEMPLOS[id];
  if (!ej) return;

  var metodo = ej.metodo;
  numVars[metodo] = ej.objetivo.length;

  // Reconstruir formulario con los datos del ejemplo
  reconstruirFormulario(metodo, ej);

  // Poner el tipo (MAX/MIN)
  var tipoEl = document.getElementById('tipo-' + metodo);
  if (tipoEl) tipoEl.value = ej.tipo;

  // Resolver automáticamente
  if (metodo === 'grafico') resolverGrafico();
  else if (metodo === 'simplex') resolverSimplex();
  else if (metodo === 'dual') resolverDual();
}

// ════════════════════════════════════════════════════════════════════════════
// UTILIDADES UI
// ════════════════════════════════════════════════════════════════════════════

function mostrarError(metodo, mensaje) {
  var el = document.getElementById('resultado-' + metodo);
  if (el) {
    el.innerHTML = '<p class="estado-error">⚠ ' + mensaje + '</p>';
  }
}
