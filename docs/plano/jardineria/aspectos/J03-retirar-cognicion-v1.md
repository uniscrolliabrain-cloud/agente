# J03 · Retirar la cognición V1 restante

> Campaña de jardinería · Depende de: J00, A10 · Rama: `jardineria/j03-retirar-cognicion-v1` · Informe: `docs/plano/jardineria/informes/J03.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

**Agntia Code depende de piezas V1 (no romperlo).** La cognición propia de Code
(`apps/server/src/code/cognition/`: sesión, diario, avisos, progreso; 2026-12-01..06)
arma el contexto de los prompts con piezas V1: `kernel/observers/meta.ts`,
`kernel/graph/progress.ts`, `kernel/graph/thought.ts`, `kernel/graph/attention.ts`,
`kernel/cognition/card-store.ts`, `engine/context/cognition-cards.ts`
(`code/cognition/context.ts`, `observer.ts`, `focus.ts`). La integración de Code con
V2 (2026-12-07/08: `engine/cognition/v2/code-work.ts`, `code_run`, delegación desde el
chat) ya está en `main` y es la buena. Antes de retirar cualquiera de esas piezas V1:
migrar el contexto de Code a Cognition V2 (snapshot/contexto preparado) con
`pnpm test:code-pmv` y los tests de `code-run` en verde, y confirmación del founder.

Quitar lo que queda de la primera cognición tras borrar el chat V1, migrando sus consumidores al bus/V2.

## Qué revisar

- apps/server/src/kernel/ (authors, cognition, graph/promote|rules|consolidate, observers)
- engine/context/*, engine/memory.ts, engine/feedback/*
- consumidores: engine/model.ts, engine/service.ts (runMetaLoop, runConsolidateLoop), engine/sop-executor.ts (openSopTurn/writeSopThought), engine/agents/personas/node.ts, routes.ts, kernel-routes.ts, code/cognition/focus.ts

## Patchsets

- PS0: migrar el contexto de Agntia Code (`code/cognition/context.ts`, `observer.ts`, `focus.ts`) a Cognition V2; `pnpm test:code-pmv` y tests de code-run verdes.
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
