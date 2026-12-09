# J18 · Higiene de código

> Campaña de jardinería · Depende de: J00 · Rama: `jardineria/j18-higiene-codigo` · Informe: `docs/plano/jardineria/informes/J18.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Limpiar lo transversal: codificación, marcadores, dependencias y exports muertos.

## Qué revisar

- ~30 ficheros con texto mal codificado (scripts/fix-mojibake.mjs)
- 2.044 marcadores NOMBRE_V1 en comentarios
- dependencias de package.json (root y apps)
- exports sin uso (knip/ts-prune)

## Patchsets

- PS1: corregir codificación en todo el repo.
- PS2: política de marcadores (propuesta: conservar solo los que explican una decisión vigente; el resto al historial de git) y aplicarla por carpetas.
- PS3: retirar dependencias y exports sin uso.

## Aceptación

- Sin mojibake; sin dependencias huérfanas.
- Suite verde.

## Prohibido

- Reformatear todo el repo en un solo commit.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J18.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
