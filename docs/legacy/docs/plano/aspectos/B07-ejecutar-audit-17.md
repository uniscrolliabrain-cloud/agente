# B07 · Ejecutar el audit 17 (megaapps, workspaces, representación profesional)

> Grupo B (audits pendientes integrados en el plano) · Depende de: B01 · Rama: `plano/b07-ejecutar-audit-17` · Informe: `docs/plano/informes/B07.md`

## Encaje en el plano

- Fase 1 · oleada 6 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: connected-spaces.ts, qa-canonical-web.mjs — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A18, J10.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), el [plano](../00-PLANO-CONCEPTO-FINAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. **El plano manda sobre los audits.** Los hallazgos de un audit son evidencia; si una recomendación contradice los principios del plano (p. ej. que un LLM ejecute), no se aplica: se anota como decisión para el founder.
3. Verifica cada hallazgo contra el código actual: muchos pueden estar ya resueltos.

## Objetivo

Implementar el orden mínimo del audit 17 alineado con el plano.

## Qué leer

- docs/plano/audits/17.md (matriz de entrega por superficie)
- aspectos A18 (escrituras de espacios), J10 (workspaces), Equipo
- apps/web/src/lib/connected-spaces.ts

## Patchsets

- PS1: cruzar la matriz del audit con el estado actual (10 espacios conectados) y con A18/J10.
- PS2: implementar lo que falte, un patchset por superficie, test servidor dos empresas + QA canónica.

## Aceptación

- Superficies del audit cerradas o asignadas.

## Prohibido

- Datos de ejemplo en sesión real.
- Todo lo de §7 del contexto transversal.

## Al terminar

Informe `docs/plano/informes/B07.md` (commits, tests, pendientes, decisiones). Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
