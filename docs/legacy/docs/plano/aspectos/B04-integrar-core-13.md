# B04 · Integrar CORE-13 (organización fractal, profesionales, humanos)

> Grupo B (audits pendientes integrados en el plano) · Depende de: B01 · Rama: `plano/b04-integrar-core-13` · Informe: `docs/plano/informes/B04.md`

## Encaje en el plano

- Fase 1 · oleada 5 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1, C9 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: app.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A11, A16.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), el [plano](../00-PLANO-CONCEPTO-FINAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. **El plano manda sobre los audits.** Los hallazgos de un audit son evidencia; si una recomendación contradice los principios del plano (p. ej. que un LLM ejecute), no se aplica: se anota como decisión para el founder.
3. Verifica cada hallazgo contra el código actual: muchos pueden estar ya resueltos.

## Objetivo

Llevar a `main` `campaign/core-13-organizacion` (20 commits; incluye 11 y 12) revalidado.

## Qué leer

- rama origin/campaign/core-13-organizacion (contiene core-11 y core-12)
- docs/plano/audits/13.md
- aspectos A11, A16 y Equipo (A-06-05)

## Patchsets

- PS1: hacerlo después de B02 y B03 (sus commits van dentro); reaplicar solo los propios de 13.
- PS2: tests verdes; anotar lo que pasa a A11/A16.

## Aceptación

- Rama lista, CI verde.

## Prohibido

- Integrar 11/12 dos veces.
- Todo lo de §7 del contexto transversal.

## Al terminar

Informe `docs/plano/informes/B04.md` (commits, tests, pendientes, decisiones). Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
