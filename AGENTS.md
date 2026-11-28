# AGENTS.md

This file provides guidance to agents when working with code in this repository.

## Project

**Repository:** `prototipo_guia_otimizacion` (GitHub: SantiagoGlezCh7/prototipo_guia_otimizacion)
**Description:** Guía interactiva de Optimización Lineal — soporta Método Gráfico, Simplex Estándar y Simplex Dual.

## Bob-specific files

| File | Purpose |
|------|---------|
| `AGENTS.md` | Loaded automatically into every Bob conversation as project context |
| `skills.md` | Custom Bob skills for this workspace |
| `.bob/rules-agent/AGENTS.md` | Agent-mode-specific coding rules |
| `.bob/rules-ask/AGENTS.md` | Ask-mode-specific documentation context |
| `.bob/rules-plan/AGENTS.md` | Plan-mode-specific architecture constraints |

## Stack

- **Runtime:** Vanilla JavaScript (Node.js-compatible via `module.exports` / `require`)
- **No build tool** — archivos JS planos, incluidos directamente en HTML vía `<script src="...">` o cargados con un bundler futuro.
- **No dependencias externas** — `fracciones.js` → `algebraLineal.js` → `contenido.js` forman la cadena completa.

## Módulos principales

| Archivo | Responsabilidad |
|---------|----------------|
| `fracciones.js` | Aritmética exacta de fracciones (clase `Fraccion`, `mcd`). **Sin dependencias.** |
| `algebraLineal.js` | Tres solvers: `metodoGrafico`, `simplexEstandar`, `simplexDual`. Depende de `fracciones.js`. |
| `contenido.js` | Generación de HTML: descripciones, videos, tableros Simplex, tabla de vértices. Sin dependencias de álgebra (sólo recibe datos ya calculados). |

## Convenciones de código

- `'use strict'` en todos los archivos JS.
- Fracciones exactas en todos los tableros Simplex — **nunca** usar `Number.toFixed()` en celdas de tablero.
- Variables de decisión: `x1`, `x2`, ..., `xn`.
- Variables de holgura: `s1`, `s2`, ..., `sm`.
- Variables de exceso: `e1`, `e2`, ..., `em`.
- Variables artificiales: `a1`, `a2`, ..., `am`.
- El renglón Z siempre es la última fila de la tabla (índice `m`).
- `htmlTablaSimplex` usa `Fraccion.toHTML()` para renderizar celdas con `<sup>`/`<sub>`.
- `htmlDescripcionMetodo` y `htmlVideoTutorial` toman como clave `'grafico'`, `'simplex'` o `'dual'`.

## Commands

```
# Verificar sintaxis de los tres módulos
node -e "require('./fracciones.js'); require('./algebraLineal.js'); require('./contenido.js'); console.log('OK')"
```

## Restricciones de interfaz (Skill 2 y 3)

NO incluir gráficas cartesianas en las secciones Simplex Estándar ni Simplex Dual.
La vista de esas secciones se enfoca exclusivamente en el desarrollo matricial y tabular.
