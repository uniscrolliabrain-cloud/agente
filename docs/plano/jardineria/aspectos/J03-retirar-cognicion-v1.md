# J03 · Retirar la cognición V1 restante

> Campaña de jardinería · Depende de: J00, A10 · Rama: `jardineria/j03-retirar-cognicion-v1` · Informe: `docs/plano/jardineria/informes/J03.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Quitar lo que queda de la primera cognición tras borrar el chat V1, migrando sus consumidores al bus/V2.

## Qué revisar

- apps/server/src/kernel/ (authors, cognition, graph/promote|rules|consolidate, observers)
- engine/context/*, engine/memory.ts, engine/feedback/*
- consumidores: engine/model.ts, engine/service.ts (runMetaLoop, runConsolidateLoop), engine/sop-executor.ts (openSopTurn/writeSopThought), engine/agents/personas/node.ts, routes.ts, kernel-routes.ts, code/cognition/focus.ts

## Patchsets

- PS1: tests de capacidad de lo que hoy depende de kernel/ (turnos de SOP, personas, rutas /api/kernel).
- PS2: sustituir escrituras de turnos/pensamientos del ejecutor de SOPs por eventos del bus.
- PS3: retirar bucles Meta/consolidación V1 del mantenimiento.
- PS4: borrar módulos sin consumidores; conservar auditoría (kernel/audit) y lo que el founder decida.

## Aceptación

- Sin dos sistemas cognitivos.
- Capacidades verdes.

## Prohibido

- Borrar kernel/audit o kernel/subscribers sin sustituto.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J03.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
