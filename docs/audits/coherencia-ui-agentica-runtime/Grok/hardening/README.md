# Grok — Árbol de hardening y refactoring

**Base:** rama `audit/coherencia-ui-agentica-runtime-reframed` + hallazgos CAP-01…CAP-10 de `audit/runtime-capability-operability`.

Este árbol no es un backlog de cambios. Es un mapa de problemas y debilidades observados, organizado por frontera, para poder ejecutar más adelante refactoring y hardening con evidencia.

## Enfoque

Hardening por circuito y frontera, no por vertical clásica. Los síntomas de la UI (chat opaco, “ya lo he hecho” sin correlación, fallos genéricos) y las brechas de capacidades (planner sin esquemas, SOPs admitidos que fallan después, censo engañoso) son el mismo problema: se pierde la correlación entre lo que se propone, lo que se autoriza, lo que se puede ejecutar y lo que se presenta.

## Carpetas

- `01-presentacion-chat/` — lo que el usuario ve y lo que el sistema sabe.
- `02-capacidades-descubrimiento/` — qué sabe el planner y qué se pierde en el cableado.
- `03-admision-ejecucion/` — puertas que no coinciden (SOP, workspace, patrones).
- `04-observabilidad-censo/` — censo, readiness y lo que se puede diagnosticar.
- `05-correlacion-evidencia/` — recibos, estados inciertos y afirmaciones del modelo.

Cada carpeta tiene un `PROBLEMAS.md` con hechos, riesgos y preguntas abiertas. Los fixes se describen como cambios mínimos posibles, no como implementación.

## Regla

No modificar código productivo desde aquí. Cualquier cambio necesita evidencia reproducible y autorización.
