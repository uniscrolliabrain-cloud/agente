# Contexto vivo para agentes

> v1 · 2026-12-08 · Estado: current

Es la memoria del proyecto para cualquier agente: Agntia Code, Claude Code, Codex o los agentes de campaña. Son pocos ficheros, con fecha, y se mantienen vivos. **Es evidencia, no autoridad: manda el código.**

| Fichero | Para qué | Cuándo se actualiza |
|---|---|---|
| [`ESTADO.md`](ESTADO.md) | Qué hay en `main`, en cada rama y en producción | Con cada rama nueva, merge o activación |
| [`PLAN-MES.md`](PLAN-MES.md) | Por qué se hace lo que se hace y qué no se empieza | Cuando el founder repriorice |
| [`LECCIONES.md`](LECCIONES.md) | Trampas conocidas, una línea cada una con su origen | Cuando el founder apruebe una lección propuesta en un informe |
| [`MODOS.md`](MODOS.md) | Auditor, implementador, certificador, integrador y dogfooding | Rara vez |

Las instrucciones fijas están en [`/AGENTS.md`](../../AGENTS.md). Qué documentos del repo están vigentes y cuáles son históricos está en [`../00-MAPA-DOCS.md`](../00-MAPA-DOCS.md); no se duplica aquí.

## Cómo se usa en un encargo

1. El agente lee `AGENTS.md`. OpenCode lo carga solo desde la raíz del checkout; con otros motores, el encargo debe pedir que lo lean.
2. Lee `ESTADO.md` y la ficha de su modo en `MODOS.md`.
3. Consulta `LECCIONES.md` antes de ejecutar comandos o tocar las áreas que menciona.
4. Al terminar, su informe propone cambios a `ESTADO.md` y lecciones nuevas. El founder decide.
