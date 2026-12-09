# J17 · Configuración y flags

> Campaña de jardinería · Depende de: J00 · Rama: `jardineria/j17-configuracion` · Informe: `docs/plano/jardineria/informes/J17.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Reducir y catalogar las 204 variables de entorno.

## Qué revisar

- apps/server/src/config.ts
- grep process.env en apps/server/src
- fly.toml
- endpoint de diagnóstico de A21

## Patchsets

- PS1: catálogo generado: variable → quién la lee, valor por defecto, si es secreto, si sigue viva.
- PS2: retirar flags muertos y flags de migración ya cerrada; centralizar lecturas en config.
- PS3: tabla generada en docs/OPERACION.

## Aceptación

- Catálogo completo y al día (test).
- Sin flags muertos.

## Prohibido

- Cambiar valores de producción.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J17.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
