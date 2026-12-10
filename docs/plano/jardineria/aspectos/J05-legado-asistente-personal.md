# J05 · Legado de asistente personal

> Campaña de jardinería · Depende de: J00 · Rama: `jardineria/j05-legado-asistente-personal` · Informe: `docs/plano/jardineria/informes/J05.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Decidir y aplicar: funciones del producto anterior que se convierten en capacidades o se borran.

## Qué revisar

- engine/service.ts: refreshIdeas/decideIdea (ideas desde Gmail), kind 'finance' (CSV de gastos), kind 'monitor' (vigilar webs), kind 'document'
- engine/worker.ts (LEAD_INVESTIGATION_*)
- engine/leads.ts, engine/finance.ts, engine/form-builder.ts
- apps/server/src/workspace.ts (instantánea Gmail/Calendar/Drive)

## Patchsets

- PS1: tabla para el founder: función → ¿capacidad de empresa (a repo hijo/registro) o borrar?
- PS2: convertir a capacidades lo marcado (una por patchset).
- PS3: borrar lo marcado y sus tests.

## Aceptación

- El runtime no contiene lógica de negocio concreta.
- Capacidades verdes.

## Prohibido

- Decidir sin el founder.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J05.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
