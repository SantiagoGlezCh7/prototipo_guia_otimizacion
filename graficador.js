/**
 * graficador.js
 * Dibuja la gráfica cartesiana del Método Gráfico en un elemento <canvas>.
 *
 * API pública:
 *   dibujarGrafica(canvas, resultado, restricciones, objetivo, tipo)
 *
 * Dependencias: ninguna (usa solo CanvasRenderingContext2D nativo).
 * Solo se usa en la pestaña Método Gráfico; NO se llama desde Simplex ni Dual.
 */

'use strict';

// ════════════════════════════════════════════════════════════════════════════
// PALETA (sincronizada con las variables CSS del modo claro/oscuro)
// ════════════════════════════════════════════════════════════════════════════
function obtenerPaleta() {
  const dark = document.documentElement.classList.contains('dark');
  return {
    fondo:        dark ? '#0f1117' : '#ffffff',
    ejes:         dark ? '#8b93a7' : '#374151',
    cuadricula:   dark ? '#2e3340' : '#e5e7eb',
    texto:        dark ? '#e4e7ef' : '#1a1d23',
    textoMuted:   dark ? '#8b93a7' : '#56606e',
    regionFact:   dark ? 'rgba(59,130,246,.18)' : 'rgba(37,99,235,.12)',
    bordeFact:    dark ? '#3b82f6' : '#2563eb',
    recta:        ['#e11d48','#d97706','#059669','#7c3aed','#0891b2','#b45309'],
    vertice:      dark ? '#94a3b8' : '#6b7280',
    optimo:       dark ? '#22c55e' : '#16a34a',
    optimoBg:     dark ? 'rgba(34,197,94,.22)' : 'rgba(22,163,74,.15)',
  };
}

// ════════════════════════════════════════════════════════════════════════════
// UTILIDADES DE TRANSFORMACIÓN COORDENADAS
// ════════════════════════════════════════════════════════════════════════════

/**
 * Calcula el viewport del mundo a partir de los vértices y cortes de eje.
 * @returns {{ xMin, xMax, yMin, yMax }}
 */
function calcularViewport(resultado, cortesEje) {
  const pts = [];

  // Añadir todos los vértices factibles
  if (resultado.verticesFact) {
    for (const v of resultado.verticesFact) pts.push([v.x1, v.x2]);
  }

  // Añadir cortes de eje de cada restricción
  if (cortesEje) {
    for (const c of cortesEje) {
      if (c.corteX1 !== null && isFinite(c.corteX1) && c.corteX1 >= 0) pts.push([c.corteX1, 0]);
      if (c.corteX2 !== null && isFinite(c.corteX2) && c.corteX2 >= 0) pts.push([0, c.corteX2]);
    }
  }

  let xMax = 6, yMax = 6;
  for (const [x, y] of pts) {
    if (isFinite(x)) xMax = Math.max(xMax, x);
    if (isFinite(y)) yMax = Math.max(yMax, y);
  }

  // Margen del 25%
  xMax *= 1.25;
  yMax *= 1.25;

  // Redondear hacia arriba al múltiplo de escalaBase
  const escalaBase = xMax > 50 ? 10 : xMax > 20 ? 5 : xMax > 10 ? 2 : 1;
  xMax = Math.ceil(xMax / escalaBase) * escalaBase;
  yMax = Math.ceil(yMax / escalaBase) * escalaBase;

  return { xMin: 0, xMax, yMin: 0, yMax };
}

/**
 * Fábrica de funciones de transformación mundo → canvas.
 */
function crearTransforma(viewport, margen, ancho, alto) {
  const { xMin, xMax, yMin, yMax } = viewport;
  const areaW = ancho - 2 * margen;
  const areaH = alto  - 2 * margen;

  function cx(x) { return margen + (x - xMin) / (xMax - xMin) * areaW; }
  function cy(y) { return alto - margen - (y - yMin) / (yMax - yMin) * areaH; }

  return { cx, cy };
}

// ════════════════════════════════════════════════════════════════════════════
// SUBRUTINAS DE DIBUJO
// ════════════════════════════════════════════════════════════════════════════

/** Dibuja cuadrícula suave y ejes con flechas y marcas numéricas. */
function dibujarEjes(ctx, viewport, t, paleta, ancho, alto, margen) {
  const { xMin, xMax, yMin, yMax } = viewport;
  const { cx, cy } = t;

  // Cuadrícula
  ctx.strokeStyle = paleta.cuadricula;
  ctx.lineWidth   = 1;
  const paso = calcularPasoMarca(xMax - xMin);

  for (let x = Math.ceil(xMin / paso) * paso; x <= xMax + 1e-9; x += paso) {
    ctx.beginPath(); ctx.moveTo(cx(x), margen * 0.4); ctx.lineTo(cx(x), alto - margen * 0.4); ctx.stroke();
  }
  for (let y = Math.ceil(yMin / paso) * paso; y <= yMax + 1e-9; y += paso) {
    ctx.beginPath(); ctx.moveTo(margen * 0.4, cy(y)); ctx.lineTo(ancho - margen * 0.4, cy(y)); ctx.stroke();
  }

  // Ejes
  ctx.strokeStyle = paleta.ejes;
  ctx.lineWidth   = 2;
  const flecha = 10;

  // Eje X
  ctx.beginPath();
  ctx.moveTo(cx(xMin), cy(0));
  ctx.lineTo(cx(xMax) + flecha, cy(0));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx(xMax) + flecha, cy(0));
  ctx.lineTo(cx(xMax) + flecha - 7, cy(0) - 4);
  ctx.lineTo(cx(xMax) + flecha - 7, cy(0) + 4);
  ctx.closePath(); ctx.fillStyle = paleta.ejes; ctx.fill();

  // Eje Y
  ctx.beginPath();
  ctx.moveTo(cx(0), cy(yMin));
  ctx.lineTo(cx(0), cy(yMax) - flecha);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx(0), cy(yMax) - flecha);
  ctx.lineTo(cx(0) - 4, cy(yMax) - flecha + 7);
  ctx.lineTo(cx(0) + 4, cy(yMax) - flecha + 7);
  ctx.closePath(); ctx.fillStyle = paleta.ejes; ctx.fill();

  // Etiquetas de eje
  ctx.fillStyle  = paleta.textoMuted;
  ctx.font       = `13px -apple-system, Segoe UI, sans-serif`;
  ctx.textAlign  = 'center';
  ctx.textBaseline = 'top';
  ctx.fillText('x₁', cx(xMax) + flecha + 10, cy(0) - 7);
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText('x₂', cx(0) - 8, cy(yMax) - flecha - 4);

  // Marcas numéricas
  ctx.fillStyle    = paleta.textoMuted;
  ctx.font         = '11px -apple-system, Segoe UI, sans-serif';
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'top';
  for (let x = paso; x <= xMax + 1e-9; x += paso) {
    if (Math.abs(x) < 1e-9) continue;
    const lbl = Number.isInteger(x) ? String(x) : x.toFixed(1);
    ctx.fillText(lbl, cx(x), cy(0) + 4);
  }
  ctx.textAlign    = 'right';
  ctx.textBaseline = 'middle';
  for (let y = paso; y <= yMax + 1e-9; y += paso) {
    if (Math.abs(y) < 1e-9) continue;
    const lbl = Number.isInteger(y) ? String(y) : y.toFixed(1);
    ctx.fillText(lbl, cx(0) - 4, cy(y));
  }
}

function calcularPasoMarca(rango) {
  if (rango <= 5)  return 1;
  if (rango <= 10) return 2;
  if (rango <= 25) return 5;
  if (rango <= 50) return 10;
  return 20;
}

/**
 * Traza las rectas de restricción dentro del viewport y las etiqueta.
 * @param {Array}  restricciones  Array de {coefs, rel, rhs}
 * @param {Object} cortesEje      Array de {corteX1, corteX2}
 */
function dibujarRectas(ctx, restricciones, viewport, t, paleta) {
  const { xMin, xMax, yMin, yMax } = viewport;
  const { cx, cy } = t;

  restricciones.forEach((r, i) => {
    const [a1, a2] = r.coefs;
    const b = r.rhs;
    const color = paleta.recta[i % paleta.recta.length];

    // Encontrar dos puntos de la recta dentro del viewport
    const puntos = [];

    // Intersección con x1=0  → x2 = b/a2
    if (a2 !== 0) {
      const y0 = b / a2;
      if (y0 >= yMin - 1e-9 && y0 <= yMax + 1e-9) puntos.push([0, y0]);
    }
    // Intersección con x2=0  → x1 = b/a1
    if (a1 !== 0) {
      const x0 = b / a1;
      if (x0 >= xMin - 1e-9 && x0 <= xMax + 1e-9) puntos.push([x0, 0]);
    }
    // Intersección con x1=xMax
    if (a2 !== 0) {
      const y0 = (b - a1 * xMax) / a2;
      if (y0 >= yMin - 1e-9 && y0 <= yMax + 1e-9) puntos.push([xMax, y0]);
    }
    // Intersección con x2=yMax
    if (a1 !== 0) {
      const x0 = (b - a2 * yMax) / a1;
      if (x0 >= xMin - 1e-9 && x0 <= xMax + 1e-9) puntos.push([x0, yMax]);
    }

    if (puntos.length < 2) return;

    // Trazar la recta (usar primero y último punto para evitar duplicados)
    const p0 = puntos[0], p1 = puntos[puntos.length - 1];
    ctx.beginPath();
    ctx.moveTo(cx(p0[0]), cy(p0[1]));
    ctx.lineTo(cx(p1[0]), cy(p1[1]));
    ctx.strokeStyle = color;
    ctx.lineWidth   = 1.8;
    ctx.setLineDash([5, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Etiqueta de la restricción al punto medio de la recta visible
    const mx = (p0[0] + p1[0]) / 2;
    const my = (p0[1] + p1[1]) / 2;
    const relSym = r.rel === '<=' ? '≤' : r.rel === '>=' ? '≥' : '=';
    ctx.fillStyle    = color;
    ctx.font         = 'bold 11px -apple-system, Segoe UI, sans-serif';
    ctx.textAlign    = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`R${i + 1}`, cx(mx) + 4, cy(my) - 2);
  });
}

/** Dibuja el polígono de la región factible (relleno semitransparente + borde). */
function dibujarRegionFactible(ctx, verticesOrden, t, paleta) {
  if (!verticesOrden || verticesOrden.length < 2) return;
  const { cx, cy } = t;

  ctx.beginPath();
  ctx.moveTo(cx(verticesOrden[0].x1), cy(verticesOrden[0].x2));
  for (let i = 1; i < verticesOrden.length; i++) {
    ctx.lineTo(cx(verticesOrden[i].x1), cy(verticesOrden[i].x2));
  }
  ctx.closePath();
  ctx.fillStyle   = paleta.regionFact;
  ctx.fill();
  ctx.strokeStyle = paleta.bordeFact;
  ctx.lineWidth   = 2;
  ctx.stroke();
}

/** Dibuja los puntos extremos y etiquetas. El óptimo se destaca. */
function dibujarVertices(ctx, evaluaciones, optimo, t, paleta) {
  const { cx, cy } = t;

  for (const ev of evaluaciones) {
    const esOptimo = optimo
      && Math.abs(ev.x1 - optimo.x1) < 1e-8
      && Math.abs(ev.x2 - optimo.x2) < 1e-8;

    const px = cx(ev.x1), py = cy(ev.x2);

    // Círculo de vértice
    ctx.beginPath();
    ctx.arc(px, py, esOptimo ? 7 : 5, 0, Math.PI * 2);
    ctx.fillStyle = esOptimo ? paleta.optimo : paleta.vertice;
    ctx.fill();
    ctx.strokeStyle = paleta.fondo;
    ctx.lineWidth   = 2;
    ctx.stroke();

    // Halo para el óptimo
    if (esOptimo) {
      ctx.beginPath();
      ctx.arc(px, py, 13, 0, Math.PI * 2);
      ctx.strokeStyle = paleta.optimo;
      ctx.lineWidth   = 1.5;
      ctx.stroke();
    }

    // Etiqueta de coordenadas
    const x1Lbl = Number.isInteger(ev.x1) ? ev.x1 : +ev.x1.toFixed(3);
    const x2Lbl = Number.isInteger(ev.x2) ? ev.x2 : +ev.x2.toFixed(3);
    const lbl   = `(${x1Lbl}, ${x2Lbl})`;
    ctx.font         = esOptimo ? 'bold 11px -apple-system, Segoe UI, sans-serif'
                                : '10px -apple-system, Segoe UI, sans-serif';
    ctx.fillStyle    = esOptimo ? paleta.optimo : paleta.texto;
    ctx.textAlign    = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(lbl, px + 10, py - 2);
  }
}

// ════════════════════════════════════════════════════════════════════════════
// FUNCIÓN PRINCIPAL PÚBLICA
// ════════════════════════════════════════════════════════════════════════════

/**
 * Dibuja la gráfica completa del Método Gráfico en el canvas dado.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {Object}            resultado     Retorno de metodoGrafico()
 * @param {Array}             restricciones Array de {coefs, rel, rhs} del formulario
 * @param {number[]}          objetivo      Coeficientes de Z (no usado para dibujar, reservado)
 * @param {string}            tipo          'MAX' | 'MIN'
 */
function dibujarGrafica(canvas, resultado, restricciones, objetivo, tipo) {
  const ctx    = canvas.getContext('2d');
  const ancho  = canvas.width;
  const alto   = canvas.height;
  const margen = 60;
  const paleta = obtenerPaleta();

  // Limpiar
  ctx.clearRect(0, 0, ancho, alto);
  ctx.fillStyle = paleta.fondo;
  ctx.fillRect(0, 0, ancho, alto);

  // Si no hay vértices, no hay nada que dibujar (sólo ejes)
  const sinRegion = !resultado.verticesFact || resultado.verticesFact.length === 0;

  const viewport = calcularViewport(resultado, resultado.cortesEje);
  const t        = crearTransforma(viewport, margen, ancho, alto);

  dibujarEjes(ctx, viewport, t, paleta, ancho, alto, margen);
  dibujarRectas(ctx, restricciones, viewport, t, paleta);

  if (!sinRegion) {
    dibujarRegionFactible(ctx, resultado.verticesOrden, t, paleta);
    dibujarVertices(ctx, resultado.evaluaciones, resultado.optimo, t, paleta);
  }
}

// ── Exportar / exponer global ────────────────────────────────────────────────
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { dibujarGrafica };
} else {
  window.dibujarGrafica = dibujarGrafica;
}
