# B03 · Integrar CORE-12 (compilador empresarial)

> Grupo B (audits pendientes integrados en el plano) · Depende de: B01 · Rama: `plano/b03-integrar-core-12` · Informe: `docs/plano/informes/B03.md`

## Encaje en el plano

- Fase 1 · oleada 5 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: app.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A11, A12.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), el [plano](../00-PLANO-CONCEPTO-FINAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. **El plano manda sobre los audits.** Los hallazgos de un audit son evidencia; si una recomendación contradice los principios del plano (p. ej. que un LLM ejecute), no se aplica: se anota como decisión para el founder.
3. Verifica cada hallazgo contra el código actual: muchos pueden estar ya resueltos.

## Objetivo

Llevar a `main` `campaign/core-12-compilador` (15 commits) revalidado, como base de A12.

## Qué leer

- rama origin/campaign/core-12-compilador
- docs/plano/audits/12.md
- aspectos A11 y A12

## Patchsets

- PS1: reaplicar sobre main en `plano/b03-core-12`.
- PS2: tests verdes; anotar qué del audit 12 queda para A12.
- PS3: revisar con BuildApplier (bug B-02-03) para no duplicar el arreglo.

## Aceptación

- Rama lista, CI verde, informe de lo que pasa a A12.

## Prohibido

- Merge sin revalidar.
- Todo lo de §7 del contexto transversal.

## Al terminar

Informe `docs/plano/informes/B03.md` (commits, tests, pendientes, decisiones). Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
