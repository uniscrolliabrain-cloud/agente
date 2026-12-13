# J09 · Un solo circuito de aprobación

> Campaña de jardinería · Depende de: A06 · Rama: `jardineria/j09-unificar-aprobaciones` · Informe: `docs/plano/jardineria/informes/J09.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Si A06 no lo cerró: WhatsApp y acciones con el mismo patrón de propuesta → revisión con hash → ejecución → recibo.

## Qué revisar

- apps/server/src/actions.ts
- apps/server/src/engine/whatsapp-outbound.ts
- propuestas de A05

## Patchsets

- PS1: comparar ambos circuitos y fijar comportamiento con tests.
- PS2: llevar WhatsApp al circuito común sin perder reconciliación ni revisión.

## Aceptación

- Un solo circuito; WhatsApp intacto para el usuario.
- Capacidades verdes.

## Prohibido

- Romper el envío real de WhatsApp.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J09.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
