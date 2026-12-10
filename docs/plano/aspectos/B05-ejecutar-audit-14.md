# B05 · Ejecutar el audit 14 (objetivos, programación, coordinación, evolución)

> Grupo B (audits pendientes integrados en el plano) · Depende de: B01 · Rama: `plano/b05-ejecutar-audit-14` · Informe: `docs/plano/informes/B05.md`

## Encaje en el plano

- Fase 1 · oleada 5 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1, C4, C5 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: — — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A16, J04.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), el [plano](../00-PLANO-CONCEPTO-FINAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. **El plano manda sobre los audits.** Los hallazgos de un audit son evidencia; si una recomendación contradice los principios del plano (p. ej. que un LLM ejecute), no se aplica: se anota como decisión para el founder.
3. Verifica cada hallazgo contra el código actual: muchos pueden estar ya resueltos.

## Objetivo

Implementar la secuencia mínima del audit 14 **alineada con el plano**.

## Qué leer

- docs/plano/audits/14.md (informe con taxonomía, circuitos, secuencia mínima y gates)
- engine/orchestrator/*, engine/service.ts createGoal (orquestador LLM: el plano lo retira, J04)
- aspectos A16 (agenda), A05 (autoridad)

## Patchsets

- PS1: tabla: cada punto de la secuencia mínima del audit → ¿coherente con el plano? Objetivos, programación y coordinación deben resolverse con SOPs, disparadores, agenda y propuestas de Slow, **no** con un LLM que planifica y ejecuta.
- PS2: implementar lo coherente, un patchset por punto, con sus gates.
- PS3: lo incoherente, como decisión para el founder.

## Aceptación

- Gates del audit que apliquen, verdes.
- Ningún LLM ejecutor nuevo.

## Prohibido

- Reforzar el orquestador LLM.
- Todo lo de §7 del contexto transversal.

## Al terminar

Informe `docs/plano/informes/B05.md` (commits, tests, pendientes, decisiones). Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
