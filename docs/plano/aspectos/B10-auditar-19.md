# B10 · Auditar y ejecutar el 19 (observer, observabilidad, infraestructura, resiliencia)

> Grupo B (audits pendientes integrados en el plano) · Depende de: — · Rama: `plano/b10-auditar-19` · Informe: `docs/plano/informes/B10.md`

## Encaje en el plano

- Fase 1 · oleada 6 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: app.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A21.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), el [plano](../00-PLANO-CONCEPTO-FINAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. **El plano manda sobre los audits.** Los hallazgos de un audit son evidencia; si una recomendación contradice los principios del plano (p. ej. que un LLM ejecute), no se aplica: se anota como decisión para el founder.
3. Verifica cada hallazgo contra el código actual: muchos pueden estar ya resueltos.

## Objetivo

Hacer la auditoría 19 y sus patchsets. Observer se conserva.

## Qué leer

- docs/plano/audits/19.md
- docs/inventario/04 §4
- engine/observer/*, engine/observability/*, metrics/*, alerts/*, backup*.ts, rollback.ts
- aspecto A21

## Patchsets

- PS1: ejecutar el prompt del audit 19 y escribir el informe.
- PS2: patchsets coordinados con A21.

## Aceptación

- Informe 19; patchsets con tests.

## Prohibido

- Tocar Fly o secretos.
- Todo lo de §7 del contexto transversal.

## Al terminar

Informe `docs/plano/informes/B10.md` (commits, tests, pendientes, decisiones). Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
