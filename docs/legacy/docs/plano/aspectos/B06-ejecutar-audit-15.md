# B06 · Ejecutar el audit 15 (repos hijos y capacidades verticales)

> Grupo B (audits pendientes integrados en el plano) · Depende de: B01, A07 · Rama: `plano/b06-ejecutar-audit-15` · Informe: `docs/plano/informes/B06.md`

## Encaje en el plano

- Fase 1 · oleada 4 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1, C7, C8 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: sop-executor.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A08.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), el [plano](../00-PLANO-CONCEPTO-FINAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. **El plano manda sobre los audits.** Los hallazgos de un audit son evidencia; si una recomendación contradice los principios del plano (p. ej. que un LLM ejecute), no se aplica: se anota como decisión para el founder.
3. Verifica cada hallazgo contra el código actual: muchos pueden estar ya resueltos.

## Objetivo

Implementar el orden mínimo del audit 15 junto con A08 (instalación de capacidades).

## Qué leer

- docs/plano/audits/15.md
- aspecto A08
- package.json (@agntia/ciberseguridad), engine/security-v2/*, engine/capabilities/child-bindings.ts

## Patchsets

- PS1: cruzar el orden mínimo del audit 15 con A08; no duplicar.
- PS2: implementar lo que A08 no cubra, un patchset por punto.

## Aceptación

- Gates del audit 15 que apliquen, verdes.

## Prohibido

- Instalar código no declarado.
- Todo lo de §7 del contexto transversal.

## Al terminar

Informe `docs/plano/informes/B06.md` (commits, tests, pendientes, decisiones). Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
