/**
 * fracciones.js
 * Aritmética exacta de fracciones racionales.
 * Requerido por algebraLineal.js para representar los tableros Simplex
 * con valores exactos (sin pérdida de precisión de punto flotante).
 */

'use strict';

/**
 * Calcula el Máximo Común Divisor de dos enteros (algoritmo de Euclides).
 * @param {number} a
 * @param {number} b
 * @returns {number}
 */
function mcd(a, b) {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b !== 0) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a === 0 ? 1 : a;
}

/**
 * Clase Fraccion: representa el número racional num/den en forma reducida.
 * El denominador siempre es positivo; el signo vive en el numerador.
 */
class Fraccion {
  /**
   * @param {number} num  Numerador (entero)
   * @param {number} den  Denominador (entero ≠ 0)
   */
  constructor(num, den = 1) {
    if (den === 0) throw new RangeError('Fraccion: denominador no puede ser cero.');
    num = Math.round(num);
    den = Math.round(den);
    if (den < 0) { num = -num; den = -den; }
    const g = mcd(Math.abs(num), den);
    this.num = num / g;
    this.den = den / g;
  }

  /** Crea una Fraccion a partir de un número decimal aproximando con denominador hasta 1e6. */
  static desdeDecimal(valor, maxDen = 1000000) {
    if (!isFinite(valor)) throw new RangeError('Fraccion.desdeDecimal: valor no finito.');
    const signo = valor < 0 ? -1 : 1;
    valor = Math.abs(valor);
    let mejorNum = Math.round(valor);
    let mejorDen = 1;
    let mejorError = Math.abs(valor - mejorNum);
    for (let d = 2; d <= maxDen; d++) {
      const n = Math.round(valor * d);
      const error = Math.abs(valor - n / d);
      if (error < mejorError) {
        mejorError = error;
        mejorNum = n;
        mejorDen = d;
        if (mejorError < 1e-10) break;
      }
    }
    return new Fraccion(signo * mejorNum, mejorDen);
  }

  // ── Operaciones básicas ──────────────────────────────────────────────────

  /** Suma: this + otra */
  sumar(otra) {
    return new Fraccion(
      this.num * otra.den + otra.num * this.den,
      this.den * otra.den
    );
  }

  /** Resta: this - otra */
  restar(otra) {
    return new Fraccion(
      this.num * otra.den - otra.num * this.den,
      this.den * otra.den
    );
  }

  /** Multiplicación: this * otra */
  multiplicar(otra) {
    return new Fraccion(this.num * otra.num, this.den * otra.den);
  }

  /** División: this / otra */
  dividir(otra) {
    if (otra.num === 0) throw new RangeError('Fraccion.dividir: división por cero.');
    return new Fraccion(this.num * otra.den, this.den * otra.num);
  }

  /** Negativo: -this */
  negar() {
    return new Fraccion(-this.num, this.den);
  }

  /** Valor absoluto */
  abs() {
    return new Fraccion(Math.abs(this.num), this.den);
  }

  // ── Comparación ─────────────────────────────────────────────────────────

  /** Devuelve true si this < otra */
  menorQue(otra) {
    return this.num * otra.den < otra.num * this.den;
  }

  /** Devuelve true si this === otra */
  igual(otra) {
    return this.num === otra.num && this.den === otra.den;
  }

  /** Devuelve el valor numérico como número de punto flotante */
  aDecimal() {
    return this.num / this.den;
  }

  // ── Representación ──────────────────────────────────────────────────────

  /**
   * Representación en cadena:
   *   - Entero si den === 1  → "3"
   *   - Fracción si den > 1  → "3/4"  o  "-3/4"
   */
  toString() {
    if (this.den === 1) return String(this.num);
    return `${this.num}/${this.den}`;
  }

  /**
   * Representación HTML con etiqueta <sup>/<sub> para render en tableros.
   * Ejemplo: <span class="frac"><sup>3</sup>⁄<sub>4</sub></span>
   */
  toHTML() {
    if (this.den === 1) return `<span class="frac-entero">${this.num}</span>`;
    return `<span class="frac"><sup>${this.num}</sup>&#8260;<sub>${this.den}</sub></span>`;
  }
}

// Constantes de uso frecuente
Fraccion.CERO = new Fraccion(0);
Fraccion.UNO  = new Fraccion(1);
Fraccion.MENOS_UNO = new Fraccion(-1);

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Fraccion, mcd };
} else {
  window.Fraccion = Fraccion;
  window.mcd = mcd;
}
