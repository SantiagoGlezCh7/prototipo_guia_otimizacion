### 2. Archivo `skills.md` (Habilidades Específicas por Algoritmo)

# skills.md - Especificaciones Algorítmicas de Optimización Lineal

## Skill 1: Método Gráfico (2 Variables de Decisión)
**Objetivo:** Resolver problemas de Programación Lineal de 2 variables ($x_1, x_2$) mediante intersección de semiplanos y evaluación de vértices.
- **Entrada:** Función objetivo ($c_1x_1 + c_2x_2$), tipo (`MAX` o `MIN`), y $m$ restricciones lineales de la forma $a_{i1}x_1 + a_{i2}x_2 \{\le, \ge, =\} b_i$ más condiciones de no negatividad ($x_1, x_2 \ge 0$).
- **Procedimiento Matemático Requerido:**
  1. Calcular los puntos de corte con los ejes para trazar cada recta.
  2. Encontrar todas las intersecciones pares entre las rectas de restricción y los ejes coordenados mediante la Regla de Cramer o eliminación Gaussiana $2 \times 2$.
  3. Filtrar los puntos que satisfacen simultáneamente **todas** las restricciones (vértices de la región factible).
  4. Ordenar los vértices en sentido antihorario (usando el ángulo respecto al centroide) para dibujar el polígono de la **región factible** sombreada.
  5. Evaluar $Z$ en cada vértice factible, tabular los resultados (Vértice, Coordenadas $(x_1, x_2)$, Valor de $Z$) y resaltar el óptimo.
- **Salida Visual:** Gráfica cartesiana interactiva con rectas etiquetadas, región factible sombreada, puntos extremos marcados y tabla de iteración/evaluación de vértices.

---

## Skill 2: Método Simplex Estándar (Sin Gráfica)
**Objetivo:** Resolver problemas de $n$ variables mediante álgebra lineal matricial, mostrando cada tablero y operación elemental de renglón.
- **Entrada:** Función objetivo de $n$ variables (`MAX` o `MIN`) y $m$ restricciones independientes.
- **Procedimiento Matemático Requerido:**
  1. **Estandarización:** Convertir restricciones $\le$ sumando variables de holgura ($s_i$), $\ge$ restando variables de exceso ($e_i$) y sumando artificiales ($a_i$), e $=$ sumando artificiales ($a_i$). Si es `MIN`, multiplicar $Z$ por $-1$ o aplicar criterio de optimalidad inverso (documentarlo explícitamente).
  2. **Construcción del Tablero Inicial:** Generar matriz aumentada con encabezados de variables básicas ($VB$), variables no básicas, renglón $Z$ y lado derecho ($LD$).
  3. **Bucle de Iteraciones (Álgebra Lineal):**
     - **Prueba de Optimalidad:** Identificar variable de entrada (columna pivote) según el coeficiente más negativo en $Z$ (para MAX).
     - **Prueba del Cociente Mínimo:** Calcular $\theta_i = \frac{LD_i}{a_{ij}}$ para $a_{ij} > 0$ para determinar la variable de salida (renglón pivote).
     - **Operaciones Elementales de Renglón (Gauss-Jordan):**
       - Normalizar renglón pivote: $R_{\text{pivote}} \leftarrow \frac{1}{\text{pivote}} R_{\text{pivote}}$.
       - Hacer ceros arriba y abajo: $R_k \leftarrow R_k - (a_{kj}) R_{\text{pivote}}$ para todo $k \neq \text{pivote}$.
  4. **Documentación por Iteración:** Para cada paso, renderizar:
     - Número de iteración.
     - Variable que entra y variable que sale.
     - Las operaciones algebraicas exactas realizadas en cada fila (ej. $R_2 \leftarrow R_2 - \frac{3}{2}R_1$).
     - El tablero completo actualizado en fracciones exactas.
- **Restricción de Interfaz:** NO renderizar gráficas cartesianas en esta sección; enfocar toda la vista en el desarrollo matricial y tabular.

---

## Skill 3: Método Simplex Dual (Sin Gráfica)
**Objetivo:** Resolver problemas donde la solución básica inicial es infactible ($LD_i < 0$) pero cumple con la condición de optimalidad dual (renglón $Z$ óptimo), soportando tanto Maximización como Minimización.
- **Entrada:** Función objetivo (`MAX` o `MIN`) y restricciones independientes (frecuentemente con desigualdades $\ge$ que al multiplicarse por $-1$ generan términos independientes negativos).
- **Procedimiento Matemático Requerido:**
  1. **Preparación del Sistema:** Convertir restricciones $\ge$ a $\le$ multiplicando toda la desigualdad por $-1$, y agregar variables de holgura $s_i$ para obtener una base inicial con valores negativos en el Lado Derecho ($LD$).
  2. **Verificar Condición Dual:** Asegurar que los costos reducidos en el renglón $Z$ sean no negativos (para MAX) o no positivos (para MIN).
  3. **Bucle de Iteraciones Duales:**
     - **Criterio de Factibilidad (Variable de Salida):** Seleccionar el renglón pivote correspondiente al valor más negativo en la columna $LD$ ($b_i < 0$). Si todos los $LD_i \ge 0$, se alcanzó la solución óptima factible.
     - **Criterio de Optimalidad Dual (Variable de Entrada):** Para los elementos estrictamente negativos ($a_{ij} < 0$) del renglón pivote, calcular la razón $\left| \frac{Z_j}{a_{ij}} \right|$ y elegir el mínimo. (Si no hay $a_{ij} < 0$, el problema es infactible).
     - **Pivoteo Gauss-Jordan:** Ejecutar operaciones elementales de renglón y registrar cada transformación algebraica.
  4. **Salida Tabular:** Mostrar iteración por iteración en tabla HTML con explicación de la selección de renglón/columna pivote y operaciones de renglón hasta lograr factibilidad primal.

---

## Skill 4: Integración de Contenido Teórico y Multimedia
**Objetivo:** Enriquecer cada módulo con contexto académico y recursos audiovisuales.
- **Componentes obligatorios en el HTML de cada sección:**
  - Tarjeta de **Descripción del Método**: Explicación concisa (3-4 párrafos) sobre el fundamento geométrico o algebraico, condiciones de aplicación y casos especiales.
  - Componente de **Video Tutorial (YouTube)**: Incluir un contenedor responsivo (`aspect-ratio: 16/9`) o enlace directo estilizado apuntando a búsquedas/videos educativos de referencia para:
    - *Método Gráfico:* `https://www.youtube.com/results?search_query=metodo+grafico+programacion+lineal+paso+a+paso` (o ID de video específico configurable en `app.js`).
    - *Método Simplex:* `https://www.youtube.com/results?search_query=metodo+simplex+paso+a+paso+algebra+lineal`
    - *Método Simplex Dual:* `https://www.youtube.com/results?search_query=metodo+simplex+dual+paso+a+paso`