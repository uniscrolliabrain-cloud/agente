# B01 · Cerrar los residuales de CORE 01–10

> Grupo B (audits pendientes integrados en el plano) · Depende de: — · Rama: `plano/b01-residuales-core-01-10` · Informe: `docs/plano/informes/B01.md`

## Encaje en el plano

- Fase 1 · oleada 1 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: policies.ts, app.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: todos los A (muchos residuales se solapan).
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), el [plano](../00-PLANO-CONCEPTO-FINAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. **El plano manda sobre los audits.** Los hallazgos de un audit son evidencia; si una recomendación contradice los principios del plano (p. ej. que un LLM ejecute), no se aplica: se anota como decisión para el founder.
3. Verifica cada hallazgo contra el código actual: muchos pueden estar ya resueltos.

## Objetivo

Verificar y cerrar los 59 residuales que dejaron los informes de CORE 01–10 (en `main`), sin rehacer lo ya resuelto por el plano.

## Qué leer

- docs/plano/audits/RESIDUALES-CORE-01-10.md (copia literal de los residuales)
- docs/campaigns/core-20/*.md en main (informes completos)
- docs/plano/audits/01.md..10.md (audits originales)

## Patchsets

- PS1: tabla en el informe: residual → ¿sigue reproduciéndose hoy? (prueba o lectura) → ¿lo cubre ya un aspecto A? (cuál) → acción.
- PS2: P0 que sigan vivos y no cubiertos por un aspecto A (prioridad: R01–R03 y R05 del aspecto 01, frontera de autoridad; RLS del 02): un patchset cada uno, test rojo→verde.
- PS3: el resto: o se asigna a un aspecto A/J (añadirlo en su informe) o queda como decisión del founder.

## Aceptación

- Cada residual con estado: cerrado, asignado a un aspecto o decisión del founder.
- Suite verde.

## Prohibido

- Rehacer trabajo que un aspecto A ya cubre.
- Aplicar recomendaciones que contradigan los principios del plano.
- Todo lo de §7 del contexto transversal.

## Al terminar

Informe `docs/plano/informes/B01.md` (commits, tests, pendientes, decisiones). Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
