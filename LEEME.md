# Guía de Optimización Lineal

Aplicación web interactiva que resuelve problemas de Programación Lineal
paso a paso mediante tres métodos: Gráfico, Simplex Estándar y Simplex Dual.

---

## Uso rápido

1. Abre el archivo `index.html` directamente en tu navegador (doble clic).
2. No requiere servidor web, instalación, ni conexión a internet.
3. Funciona en cualquier navegador moderno (Chrome, Edge, Firefox, Safari).

---

## Métodos disponibles

### 📐 Método Gráfico
- Para problemas con **exactamente 2 variables de decisión** (x₁, x₂).
- Dibuja las rectas de cada restricción en un plano cartesiano.
- Sombrea la **región factible** y marca todos los vértices.
- Evalúa Z en cada vértice y resalta el óptimo en la gráfica y en la tabla.

### 📊 Simplex Estándar
- Para problemas con **n variables y m restricciones** (≤, ≥, =).
- Muestra el **tablero inicial** y cada iteración paso a paso.
- Registra la variable que entra, la que sale y las **operaciones elementales
  de renglón** realizadas (Gauss-Jordan) con valores en fracciones exactas.
- No genera gráfica; toda la vista es matricial y tabular.

### 🔄 Simplex Dual
- Especialmente indicado cuando las restricciones son del tipo **≥**, lo que
  produce un Lado Derecho (LD) negativo en la forma estándar.
- Parte de una solución que cumple la **optimalidad dual** pero es
  primal-infactible, y la restaura iterativamente.
- Muestra cada iteración con la misma notación de tablero que el Simplex.
- No genera gráfica.

---

## Ejemplos precargados

Cada pestaña incluye un botón de ejemplo que carga datos y resuelve
automáticamente:

| # | Método | Problema |
|---|--------|---------|
| 1 | Gráfico | **MAX** Z = 5x₁ + 4x₂ &nbsp;s.a.&nbsp; 6x₁+4x₂ ≤ 24, x₁+2x₂ ≤ 6 |
| 2 | Simplex Estándar | **MAX** Z = 2x₁ + 3x₂ + x₃ &nbsp;s.a.&nbsp; x₁+x₂+x₃ ≤ 40, 2x₁+x₂ ≤ 60, x₂+x₃ ≤ 30 |
| 3 | Simplex Dual | **MIN** Z = 2x₁ + 3x₂ &nbsp;s.a.&nbsp; x₁+x₂ ≥ 4, x₁ ≥ 1 |

---

## Formularios dinámicos

- **Tipo:** elige MAX o MIN antes de ingresar los coeficientes.
- **Función objetivo:** ingresa el coeficiente de cada variable (xᵢ).
- **Restricciones:** ingresa los coeficientes, selecciona la relación
  (`<=`, `>=`, `=`) y el Lado Derecho (RHS).
- **＋ / － Variable** (Simplex y Dual): agrega o quita columnas de variables
  en todas las restricciones existentes.
- **＋ / － Restricción** (todos los métodos): agrega o quita la última fila.

---

## Convenciones de entrada

| Campo | Tipo esperado | Notas |
|-------|--------------|-------|
| Coeficientes objetivo / restricciones | Número decimal | Acepta negativos y decimales (p.ej. `-1.5`) |
| RHS | Número decimal | El Lado Derecho de cada restricción |
| Relación | Selector | `<=`, `>=` o `=` |
| Tipo | Selector | `MAX` o `MIN` |

> Las condiciones de no negatividad **x₁, x₂, … ≥ 0** siempre se
> asumen implícitamente; no es necesario ingresarlas como restricciones.

---

## Estructura de archivos

| Archivo | Rol |
|---------|-----|
| `index.html` | Página principal; estructura HTML de la SPA |
| `estilos.css` | Estilos (modo claro/oscuro, layout, tablas) |
| `fracciones.js` | Aritmética exacta de fracciones racionales |
| `algebraLineal.js` | Tres solvers: `metodoGrafico`, `simplexEstandar`, `simplexDual` |
| `contenido.js` | Generadores de HTML: descripciones, videos, tableros, tabla de vértices |
| `graficador.js` | Dibuja la gráfica cartesiana en `<canvas>` (solo Método Gráfico) |
| `app.js` | Controlador SPA: pestañas, tema, formularios, orquestación |
| `LEEME.md` | Esta documentación |
| `AGENTS.md` | Guía para agentes de IA que trabajen en el repositorio |
| `skills.md` | Especificaciones algorítmicas de los cuatro skills |

---

## Modo claro / oscuro

El botón 🌙 / ☀ en la esquina superior derecha alterna entre los dos temas.
La preferencia se guarda en `localStorage` y persiste entre recargas.

---

## Limitaciones conocidas

- El Método Gráfico requiere exactamente 2 variables; si se necesitan más,
  usar Simplex Estándar.
- Para problemas muy grandes (más de ~10 variables y restricciones), el Simplex
  con variables artificiales usa un valor **M = 1 000 000** en la función
  objetivo (método de la Gran M). En casos extremos esto puede afectar la
  precisión numérica.
- La aplicación no valida si un problema de Simplex Dual tiene la condición
  dual inicial satisfecha; si se ingresan datos incorrectos, el resultado
  puede ser INFACTIBLE o OPTIMO con valor incorrecto.
