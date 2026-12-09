# J15 · Tests: limpios, rápidos y fiables

> Campaña de jardinería · Depende de: J03–J14 · Rama: `jardineria/j15-tests` · Informe: `docs/plano/jardineria/informes/J15.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Que la suite pruebe el sistema actual, sea rápida y no falle por el entorno.

## Qué revisar

- tests/ (399 ficheros)
- los 8 fallos en clones parciales (C10, FRACTAL, inventario)
- tests lentos o inestables (code-run)

## Patchsets

- PS1: borrar tests de código borrado (deberían haber salido con él; repasar).
- PS2: arreglar los 8 fallos de entorno (no depender del historial git completo).
- PS3: estructura por capa y tiempos: objetivo suite < 5 min.

## Aceptación

- Suite verde en clon parcial y en CI.
- Tests de capacidades intactos.

## Prohibido

- Borrar tests de capacidades.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J15.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
