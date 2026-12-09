# J08 · Un solo motor de permisos

> Campaña de jardinería · Depende de: J00 · Rama: `jardineria/j08-unificar-permisos` · Informe: `docs/plano/jardineria/informes/J08.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Unificar PolicyEngine (permisos de rol de agente) en el PDP y retirar envoltorios muertos.

## Qué revisar

- engine/policy/engine.ts, expression.ts
- engine/authz/pdp.ts, with-read.ts (muerto), with-write.ts
- engine/agents/governance.ts, capability-runner.ts (usa ambos)

## Patchsets

- PS1: tests de las decisiones actuales para agentes y humanos.
- PS2: mover las reglas de rol al PDP; retirar PolicyEngine.
- PS3: borrar with-read.ts y expression.ts si siguen muertos.

## Aceptación

- Una sola decisión de permisos por petición.
- Capacidades verdes.

## Prohibido

- Añadir allow generales.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J08.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
