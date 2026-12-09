# J12 · Dominio y paquetes

> Campaña de jardinería · Depende de: J00, A11 · Rama: `jardineria/j12-dominio-paquetes` · Informe: `docs/plano/jardineria/informes/J12.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Limpiar packages/domain e integrations según la definición de empresa ya diseñada.

## Qué revisar

- packages/domain/src: 7 esquemas sin uso, marcas PENDING(2027-03-31), actor-screen-catalog.ts (1.533 l), cognición V1 (kernel.ts, cognition-card.ts)
- packages/backends/src/openbot.ts
- packages/integrations/src/stubs/*

## Patchsets

- PS1: borrar esquemas muertos confirmados; resolver o retirar los PENDING.
- PS2: mover el catálogo de pantallas donde corresponda.
- PS3: stubs: o se cablean (Stripe) o se retiran.

## Aceptación

- Dominio sin esquemas huérfanos.
- Suite verde.

## Prohibido

- Tocar esquemas de la lista protegida.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J12.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
