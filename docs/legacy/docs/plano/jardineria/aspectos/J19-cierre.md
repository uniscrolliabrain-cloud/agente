# J19 · Cierre y métricas

> Campaña de jardinería · Depende de: J01–J18 · Rama: `jardineria/j19-cierre` · Informe: `docs/plano/jardineria/informes/J19.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Medir, comparar con la línea base y dejar el repo listo para la fase de capacidades.

## Qué revisar

- docs/plano/jardineria/00-CAMPANA.md (línea base)
- informes J00–J18

## Patchsets

- PS1: medir las mismas métricas y comparar.
- PS2: informe final con lo que queda abierto.
- PS3: mover docs/plano/ a legacy/plano/ (la docu nueva ya lo sustituye).

## Aceptación

- Capacidades verdes; métricas antes/después publicadas.
- Founder aprueba el cierre.

## Prohibido

- Cerrar con capacidades rojas.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J19.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
