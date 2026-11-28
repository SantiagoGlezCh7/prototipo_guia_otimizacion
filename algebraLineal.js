/**
 * algebraLineal.js
 * Motores de resolución para los tres métodos de Programación Lineal.
 *
 * Exporta (browser):  window.metodoGrafico, window.simplexEstandar, window.simplexDual
 * Exporta (Node.js):  module.exports = { metodoGrafico, simplexEstandar, simplexDual }
 *
 * Dependencia: fracciones.js (Fraccion), que debe cargarse antes en el browser.
 *
 * Convención de entrada (objeto `problema`):
 * {
 *   tipo: 'MAX' | 'MIN',
 *   objetivo: [c1, c2, ...],
 *   restricciones: [{ coefs: [a1, a2, ...], rel: '<='|'>='|'=', rhs: b }]
 * }
 */

(function (root, factory) {
  // Detectar entorno: Node.js vs browser
  if (typeof module !== 'undefined' && module.exports) {
    // Node.js: Fraccion viene de require()
    module.exports = factory(require('./fracciones.js').Fraccion);
  } else {
    // Browser: Fraccion ya está en window, expuesta por fracciones.js
    var exp = factory(root.Fraccion);
    root.metodoGrafico   = exp.metodoGrafico;
    root.simplexEstandar = exp.simplexEstandar;
    root.simplexDual     = exp.simplexDual;
  }
}(typeof window !== 'undefined' ? window : this, function (Fraccion) {
  'use strict';

  // ════════════════════════════════════════════════════════════════════════════
  // UTILIDADES INTERNAS
  // ════════════════════════════════════════════════════════════════════════════

  /** Convierte un número a Fraccion (si ya es Fraccion lo devuelve tal cual). */
  function f(v) {
    return v instanceof Fraccion ? v : new Fraccion(v);
  }

  /** Clona una fila de Fracciones. */
  function clonarFila(fila) {
    return fila.map(function (x) { return new Fraccion(x.num, x.den); });
  }

  /** Clona una matriz de Fracciones (array de arrays). */
  function clonarMatriz(mat) {
    return mat.map(clonarFila);
  }

  // ════════════════════════════════════════════════════════════════════════════
  // SKILL 1 — MÉTODO GRÁFICO (2 variables)
  // ════════════════════════════════════════════════════════════════════════════

  /**
   * Resuelve un problema de PL de 2 variables por el método gráfico.
   * @param {{ tipo: string, objetivo: number[], restricciones: Array }} problema
   * @returns {{ verticesFact, verticesOrden, evaluaciones, optimo, pasos, cortesEje }}
   */
  function metodoGrafico(problema) {
    var tipo = problema.tipo;
    var objetivo = problema.objetivo;
    var restricciones = problema.restricciones;

    if (objetivo.length !== 2) {
      throw new RangeError('metodoGrafico: sólo soporta exactamente 2 variables de decisión.');
    }

    var c1 = objetivo[0], c2 = objetivo[1];
    var pasos = [];

    // ── Paso 1: Puntos de corte con ejes ───────────────────────────────────
    pasos.push('Paso 1: Calcular puntos de corte de cada restricción con los ejes.');
    var cortesEje = restricciones.map(function (r, i) {
      var a1 = r.coefs[0], a2 = r.coefs[1], rhs = r.rhs;
      var corteX1 = a1 !== 0 ? rhs / a1 : null;
      var corteX2 = a2 !== 0 ? rhs / a2 : null;
      pasos.push('  R' + (i + 1) + ': x1-corte = ' + (corteX1 !== null ? corteX1 : '∞') +
                 ', x2-corte = ' + (corteX2 !== null ? corteX2 : '∞'));
      return { corteX1: corteX1, corteX2: corteX2 };
    });

    // ── Paso 2: Intersecciones entre pares de rectas (Cramer 2×2) ──────────
    pasos.push('Paso 2: Intersecciones entre pares de restricciones (Regla de Cramer).');
    var candidatos = [];

    for (var i = 0; i < restricciones.length; i++) {
      var a1 = restricciones[i].coefs[0], a2 = restricciones[i].coefs[1], rhs = restricciones[i].rhs;
      if (a2 !== 0) candidatos.push({ x1: 0, x2: rhs / a2 });
      if (a1 !== 0) candidatos.push({ x1: rhs / a1, x2: 0 });
    }
    candidatos.push({ x1: 0, x2: 0 });

    for (var i = 0; i < restricciones.length; i++) {
      for (var j = i + 1; j < restricciones.length; j++) {
        var ra1 = restricciones[i].coefs[0], ra2 = restricciones[i].coefs[1], rb1 = restricciones[i].rhs;
        var rc1 = restricciones[j].coefs[0], rc2 = restricciones[j].coefs[1], rb2 = restricciones[j].rhs;
        var det = ra1 * rc2 - ra2 * rc1;
        if (Math.abs(det) < 1e-12) continue;
        var ix = (rb1 * rc2 - ra2 * rb2) / det;
        var iy = (ra1 * rb2 - rb1 * rc1) / det;
        pasos.push('  R' + (i + 1) + ' ∩ R' + (j + 1) + ': x1=' + ix.toFixed(4) + ', x2=' + iy.toFixed(4));
        candidatos.push({ x1: ix, x2: iy });
      }
    }

    // ── Paso 3: Filtrar vértices factibles ─────────────────────────────────
    pasos.push('Paso 3: Filtrar puntos que satisfacen TODAS las restricciones.');
    var EPS = 1e-8;

    function cumpleRestricciones(x1, x2) {
      if (x1 < -EPS || x2 < -EPS) return false;
      for (var k = 0; k < restricciones.length; k++) {
        var lhs = restricciones[k].coefs[0] * x1 + restricciones[k].coefs[1] * x2;
        if (restricciones[k].rel === '<=' && lhs > restricciones[k].rhs + EPS) return false;
        if (restricciones[k].rel === '>=' && lhs < restricciones[k].rhs - EPS) return false;
        if (restricciones[k].rel === '='  && Math.abs(lhs - restricciones[k].rhs) > EPS) return false;
      }
      return true;
    }

    var verticesFact = candidatos.filter(function (p) { return cumpleRestricciones(p.x1, p.x2); });
    pasos.push('  Vértices factibles encontrados: ' + verticesFact.length);

    if (verticesFact.length === 0) {
      return { verticesFact: [], verticesOrden: [], evaluaciones: [], optimo: null, pasos: pasos, cortesEje: cortesEje };
    }

    // ── Paso 4: Ordenar en sentido antihorario respecto al centroide ────────
    pasos.push('Paso 4: Ordenar vértices en sentido antihorario.');
    var cx = verticesFact.reduce(function (s, p) { return s + p.x1; }, 0) / verticesFact.length;
    var cy = verticesFact.reduce(function (s, p) { return s + p.x2; }, 0) / verticesFact.length;
    var verticesOrden = verticesFact.slice().sort(function (a, b) {
      return Math.atan2(a.x2 - cy, a.x1 - cx) - Math.atan2(b.x2 - cy, b.x1 - cx);
    });

    // ── Paso 5: Evaluar Z en cada vértice ──────────────────────────────────
    pasos.push('Paso 5: Evaluar Z en cada vértice factible.');
    var evaluaciones = verticesOrden.map(function (p) {
      return { x1: p.x1, x2: p.x2, z: c1 * p.x1 + c2 * p.x2 };
    });

    var optimo = evaluaciones[0];
    for (var k = 0; k < evaluaciones.length; k++) {
      var ev = evaluaciones[k];
      if (tipo === 'MAX' && ev.z > optimo.z) optimo = ev;
      if (tipo === 'MIN' && ev.z < optimo.z) optimo = ev;
      pasos.push('  Z(' + ev.x1.toFixed(4) + ', ' + ev.x2.toFixed(4) + ') = ' + ev.z.toFixed(4));
    }
    pasos.push('  Óptimo (' + tipo + '): Z = ' + optimo.z.toFixed(4) +
               ' en (' + optimo.x1.toFixed(4) + ', ' + optimo.x2.toFixed(4) + ')');

    return { verticesFact: verticesFact, verticesOrden: verticesOrden, evaluaciones: evaluaciones,
             optimo: optimo, pasos: pasos, cortesEje: cortesEje };
  }

  // ════════════════════════════════════════════════════════════════════════════
  // UTILIDAD COMPARTIDA: pivote Gauss-Jordan
  // ════════════════════════════════════════════════════════════════════════════

  function pivotearGaussJordan(tabla, filaPiv, colPiv) {
    var ops = [];
    var pivote = tabla[filaPiv][colPiv];
    var invPiv = Fraccion.UNO.dividir(pivote);
    tabla[filaPiv] = tabla[filaPiv].map(function (x) { return x.multiplicar(invPiv); });
    ops.push('R' + (filaPiv + 1) + ' ← (1/' + pivote + ') · R' + (filaPiv + 1));

    for (var k = 0; k < tabla.length; k++) {
      if (k === filaPiv) continue;
      var factor = tabla[k][colPiv];
      if (factor.num === 0) continue;
      ops.push('R' + (k + 1) + ' ← R' + (k + 1) + ' − (' + factor + ') · R' + (filaPiv + 1));
      for (var j = 0; j < tabla[k].length; j++) {
        tabla[k][j] = tabla[k][j].restar(factor.multiplicar(tabla[filaPiv][j]));
      }
    }
    return ops;
  }

  // ════════════════════════════════════════════════════════════════════════════
  // SKILL 2 — MÉTODO SIMPLEX ESTÁNDAR
  // ════════════════════════════════════════════════════════════════════════════

  function simplexEstandar(problema) {
    var tipo = problema.tipo;
    var objetivo = problema.objetivo;
    var restricciones = problema.restricciones;
    var n = objetivo.length;
    var m = restricciones.length;

    var vars = [];
    for (var i = 1; i <= n; i++) vars.push('x' + i);

    var colExtra = 0;
    var filasRaw = restricciones.map(function (r) {
      var fila = r.coefs.map(function (a) { return f(a); });
      if (r.rel === '<=') {
        fila._holgura = colExtra++;
        fila._tipo = 'holgura';
      } else if (r.rel === '>=') {
        fila._exceso     = colExtra++;
        fila._artificial = colExtra++;
        fila._tipo = 'exceso+artificial';
      } else {
        fila._artificial = colExtra++;
        fila._tipo = 'artificial';
      }
      return fila;
    });

    var nomExtra = [];
    var colHol = {}, colArt = {};
    var idx = n;
    for (var i = 0; i < m; i++) {
      var tipo_r = filasRaw[i]._tipo;
      if (tipo_r === 'holgura') {
        nomExtra.push('s' + (i + 1));
        colHol[i] = idx++;
      } else if (tipo_r === 'exceso+artificial') {
        nomExtra.push('e' + (i + 1));
        colHol[i] = idx++;
        nomExtra.push('a' + (i + 1));
        colArt[i] = idx++;
      } else {
        nomExtra.push('a' + (i + 1));
        colArt[i] = idx++;
      }
    }

    var totalCols = n + nomExtra.length + 1;
    var encabezados = vars.concat(nomExtra).concat(['LD']);
    var tabla = [], vb = [];

    for (var i = 0; i < m; i++) {
      var fila = new Array(totalCols).fill(null).map(function () { return Fraccion.CERO; });
      var r = restricciones[i];
      for (var j = 0; j < n; j++) fila[j] = f(r.coefs[j]);

      if (filasRaw[i]._tipo === 'holgura') {
        fila[colHol[i]] = Fraccion.UNO;
        vb.push(nomExtra[nomExtra.indexOf('s' + (i + 1))]);
      } else if (filasRaw[i]._tipo === 'exceso+artificial') {
        fila[colHol[i]] = new Fraccion(-1);
        fila[colArt[i]] = Fraccion.UNO;
        vb.push('a' + (i + 1));
      } else {
        fila[colArt[i]] = Fraccion.UNO;
        vb.push('a' + (i + 1));
      }
      fila[totalCols - 1] = f(r.rhs);
      tabla.push(fila);
    }

    var filaZ = new Array(totalCols).fill(null).map(function () { return Fraccion.CERO; });
    var signoZ = tipo === 'MIN' ? 1 : -1;
    for (var j = 0; j < n; j++) filaZ[j] = f(signoZ * objetivo[j]);

    var M = 1000000;
    for (var i = 0; i < m; i++) {
      if (filasRaw[i]._tipo !== 'holgura') filaZ[colArt[i]] = f(M);
    }
    tabla.push(filaZ);
    vb.push('Z');

    for (var i = 0; i < m; i++) {
      if (filasRaw[i]._tipo !== 'holgura') {
        var factorZ = tabla[m][colArt[i]];
        if (factorZ.num !== 0) {
          for (var j = 0; j < totalCols; j++) {
            tabla[m][j] = tabla[m][j].restar(factorZ.multiplicar(tabla[i][j]));
          }
        }
      }
    }

    var iteraciones = [];
    var MAX_ITER = 100;
    var estado = 'MAX_ITER';

    for (var iter = 0; iter < MAX_ITER; iter++) {
      var colPiv = -1;
      var minCoef = new Fraccion(-1e-9);
      for (var j = 0; j < totalCols - 1; j++) {
        if (tabla[m][j].menorQue(minCoef)) { minCoef = tabla[m][j]; colPiv = j; }
      }
      if (colPiv === -1) { estado = 'OPTIMO'; break; }

      var filaPiv = -1, minTheta = null;
      for (var i = 0; i < m; i++) {
        var aij = tabla[i][colPiv];
        if (aij.num <= 0) continue;
        var theta = tabla[i][totalCols - 1].dividir(aij);
        if (minTheta === null || theta.menorQue(minTheta)) { minTheta = theta; filaPiv = i; }
      }
      if (filaPiv === -1) { estado = 'NO_ACOTADO'; break; }

      var varEntra = encabezados[colPiv];
      var varSale  = vb[filaPiv];
      var ops = pivotearGaussJordan(tabla, filaPiv, colPiv);
      vb[filaPiv] = varEntra;

      iteraciones.push({
        numero: iter + 1, varEntra: varEntra, varSale: varSale,
        ops: ops, tabla: clonarMatriz(tabla), vb: vb.slice(), encabezados: encabezados
      });
    }

    var solucion = {};
    for (var j = 0; j < n; j++) solucion['x' + (j + 1)] = Fraccion.CERO;
    for (var i = 0; i < m; i++) {
      if (vb[i].charAt(0) === 'x') solucion[vb[i]] = tabla[i][totalCols - 1];
    }
    var zRaw = tabla[m][totalCols - 1];
    var z = tipo === 'MIN' ? zRaw.negar() : zRaw;

    return { encabezados: encabezados, iteraciones: iteraciones, solucion: solucion,
             z: z, estado: estado, vb: vb.slice(0, m) };
  }

  // ════════════════════════════════════════════════════════════════════════════
  // SKILL 3 — MÉTODO SIMPLEX DUAL
  // ════════════════════════════════════════════════════════════════════════════

  function simplexDual(problema) {
    var tipo = problema.tipo;
    var objetivo = problema.objetivo;
    var restricciones = problema.restricciones;
    var n = objetivo.length;
    var m = restricciones.length;

    var restriccionesPrep = restricciones.map(function (r) {
      if (r.rel === '>=') {
        return { coefs: r.coefs.map(function (a) { return -a; }), rel: '<=', rhs: -r.rhs };
      }
      return { coefs: r.coefs.slice(), rel: r.rel, rhs: r.rhs };
    });

    var vars = [];
    for (var i = 1; i <= n; i++) vars.push('x' + i);

    var totalCols = n + m + 1;
    var encabezados = vars.slice();
    for (var i = 1; i <= m; i++) encabezados.push('s' + i);
    encabezados.push('LD');

    var tabla = [], vb = [];
    for (var i = 0; i < m; i++) {
      var fila = new Array(totalCols).fill(null).map(function () { return Fraccion.CERO; });
      var r = restriccionesPrep[i];
      for (var j = 0; j < n; j++) fila[j] = f(r.coefs[j]);
      fila[n + i] = Fraccion.UNO;
      fila[totalCols - 1] = f(r.rhs);
      tabla.push(fila);
      vb.push('s' + (i + 1));
    }

    var filaZ = new Array(totalCols).fill(null).map(function () { return Fraccion.CERO; });
    var signoZ = tipo === 'MIN' ? 1 : -1;
    for (var j = 0; j < n; j++) filaZ[j] = f(signoZ * objetivo[j]);
    tabla.push(filaZ);
    vb.push('Z');

    var iteraciones = [];
    var MAX_ITER = 100;
    var estado = 'MAX_ITER';

    for (var iter = 0; iter < MAX_ITER; iter++) {
      var filaPiv = -1;
      var minLD = new Fraccion(-1e-9);
      for (var i = 0; i < m; i++) {
        var ld = tabla[i][totalCols - 1];
        if (ld.menorQue(minLD)) { minLD = ld; filaPiv = i; }
      }
      if (filaPiv === -1) { estado = 'OPTIMO'; break; }

      var colPiv = -1, minRazon = null;
      for (var j = 0; j < totalCols - 1; j++) {
        var aij = tabla[filaPiv][j];
        if (aij.num >= 0) continue;
        var razon = tabla[m][j].abs().dividir(aij.abs());
        if (minRazon === null || razon.menorQue(minRazon)) { minRazon = razon; colPiv = j; }
      }
      if (colPiv === -1) { estado = 'INFACTIBLE'; break; }

      var varSale  = vb[filaPiv];
      var varEntra = encabezados[colPiv];
      var ops = pivotearGaussJordan(tabla, filaPiv, colPiv);
      vb[filaPiv] = varEntra;

      iteraciones.push({
        numero: iter + 1, varEntra: varEntra, varSale: varSale,
        ops: ops, tabla: clonarMatriz(tabla), vb: vb.slice(), encabezados: encabezados
      });
    }

    var solucion = {};
    for (var j = 0; j < n; j++) solucion['x' + (j + 1)] = Fraccion.CERO;
    for (var i = 0; i < m; i++) {
      if (vb[i].charAt(0) === 'x') solucion[vb[i]] = tabla[i][totalCols - 1];
    }
    var zRaw = tabla[m][totalCols - 1];
    var z = tipo === 'MIN' ? zRaw.negar() : zRaw;

    return { encabezados: encabezados, iteraciones: iteraciones, solucion: solucion,
             z: z, estado: estado, vb: vb.slice(0, m) };
  }

  // ════════════════════════════════════════════════════════════════════════════
  // RETORNO DE LA FACTORY
  // ════════════════════════════════════════════════════════════════════════════
  return { metodoGrafico: metodoGrafico, simplexEstandar: simplexEstandar, simplexDual: simplexDual };

})); // fin de la IIFE UMD
