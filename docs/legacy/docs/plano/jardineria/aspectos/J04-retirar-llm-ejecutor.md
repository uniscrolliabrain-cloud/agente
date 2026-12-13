# J04 · Retirar los caminos donde un LLM ejecuta

> Campaña de jardinería · Depende de: J00, A05, A07 · Rama: `jardineria/j04-retirar-llm-ejecutor` · Informe: `docs/plano/jardineria/informes/J04.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Quitar el orquestador LLM y las tareas genéricas en las que un LLM ejecuta con herramientas, una vez que propuestas + SOPs cubren sus usos.

## Qué revisar

- engine/orchestrator/*, engine/planner/*, engine/verification/llm-verifier.ts
- engine/model.ts (executeModelTask)
- engine/service.ts (createGoal → runGoal en background)
- engine/reactions/executor.ts (create_task por defecto 'agent', create_goal)

## Patchsets

- PS1: inventario de quién crea tareas 'agent'/'plan' y objetivos hoy.
- PS2: redirigir a propuestas/SOPs; reacciones solo run_sop, notify, handoff.
- PS3: borrar orquestador/planner/verifier LLM y executeModelTask tras confirmación.

## Aceptación

- Ninguna tarea ejecuta un LLM con herramientas.
- Capacidades verdes.

## Prohibido

- Retirar llm_generate como paso declarado de SOP.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J04.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
