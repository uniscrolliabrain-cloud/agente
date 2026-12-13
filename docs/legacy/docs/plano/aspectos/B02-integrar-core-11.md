# B02 · Integrar CORE-11 (RAG, atención, contexto)

> Grupo B (audits pendientes integrados en el plano) · Depende de: B01 · Rama: `plano/b02-integrar-core-11` · Informe: `docs/plano/informes/B02.md`

## Encaje en el plano

- Fase 1 · oleada 2 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1, C11 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: runtime.ts (contexto), app.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A02, A14.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), el [plano](../00-PLANO-CONCEPTO-FINAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. **El plano manda sobre los audits.** Los hallazgos de un audit son evidencia; si una recomendación contradice los principios del plano (p. ej. que un LLM ejecute), no se aplica: se anota como decisión para el founder.
3. Verifica cada hallazgo contra el código actual: muchos pueden estar ya resueltos.

## Objetivo

Llevar a `main` el trabajo ya hecho en `campaign/core-11-rag-atencion` (11 commits, 90 por detrás de main), revalidado contra el código actual y el plano.

## Qué leer

- rama origin/campaign/core-11-rag-atencion
- docs/plano/audits/11.md (audit)
- informe de la rama (docs/campaigns/core-20/ en esa rama)
- aspectos A02 y A14 (encender Slow, conocimiento de empresa)

## Patchsets

- PS1: rebase (o reaplicación commit a commit) sobre main actual en `plano/b02-core-11`; resolver conflictos a favor del estado actual de main cuando ya esté resuelto.
- PS2: cada patchset con su test verde sobre main; descartar (con nota) los que ya no apliquen.
- PS3: medir latencia de Fast antes/después si toca el contexto (contexto transversal §5.9).

## Aceptación

- Rama lista para que el founder la integre, CI verde.
- Sin regresión de latencia.

## Prohibido

- Merge sin revalidar.
- Empeorar el primer token de Fast.
- Todo lo de §7 del contexto transversal.

## Al terminar

Informe `docs/plano/informes/B02.md` (commits, tests, pendientes, decisiones). Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
