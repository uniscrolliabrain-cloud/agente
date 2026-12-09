# J07 · Adelgazar app.ts (raíz de composición)

> Campaña de jardinería · Depende de: J00 · Rama: `jardineria/j07-adelgazar-app` · Informe: `docs/plano/jardineria/informes/J07.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Que app.ts solo componga: extraer las rutas y la lógica que tiene dentro.

## Qué revisar

- apps/server/src/app.ts (1.607 l): proxy /api/code/*, /api/files, /api/billing/*, /api/workspace, conversaciones, montajes condicionales

## Patchsets

- PS1: mover cada bloque de rutas inline a su módulo (code-proxy-routes.ts, files-routes.ts, …) con tests existentes verdes.
- PS2: agrupar el montaje condicional por capa (cognición, canales, talleres).

## Aceptación

- app.ts solo crea dependencias y monta rutas.
- Suite verde.

## Prohibido

- Cambiar el control de acceso del proxy de Code.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J07.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
