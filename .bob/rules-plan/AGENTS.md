# Plan Mode — Architecture Constraints

# Reglas de Arquitectura (Plan Mode)
- Basa cualquier plan en el `AGENTS.md` de la raíz y en `skills.md`.
- Construye en este orden: (1) `contenido.js`, `fracciones.js`, `algebraLineal.js`; (2) `grafico.js`, `simplex.js`, `simplexDual.js`; (3) `index.html`, `estilos.css`, `graficador.js`, `renderizador.js`, `app.js`.

## Status

No architecture exists yet. Once established, document here:
- Hidden coupling between modules
- Forward-only or irreversible operations (e.g. DB migrations)
- Statefulness/statelessness requirements for key components
- Performance bottlenecks discovered through investigation
