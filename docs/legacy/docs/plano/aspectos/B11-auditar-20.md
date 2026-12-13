# B11 · Auditar el 20 (convergencia integral, dogfooding y terminación)

> Grupo B (audits pendientes integrados en el plano) · Depende de: A01–A22, B01–B10 · Rama: `plano/b11-auditar-20` · Informe: `docs/plano/informes/B11.md`

## Encaje en el plano

- Fase 1 · oleada 7 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: todos ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: — — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: todos.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), el [plano](../00-PLANO-CONCEPTO-FINAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. **El plano manda sobre los audits.** Los hallazgos de un audit son evidencia; si una recomendación contradice los principios del plano (p. ej. que un LLM ejecute), no se aplica: se anota como decisión para el founder.
3. Verifica cada hallazgo contra el código actual: muchos pueden estar ya resueltos.

## Objetivo

Auditoría final de convergencia antes de la jardinería: ¿el circuito del plano funciona de punta a punta en las tres empresas?

## Qué leer

- docs/plano/audits/20.md
- docs/plano/00-PLANO-CONCEPTO-FINAL.md
- informes de todos los aspectos A y B

## Patchsets

- PS1: ejecutar el prompt del audit 20 contra el estado tras A y B.
- PS2: lista de bloqueos que impiden el dogfooding completo y su asignación.

## Aceptación

- Informe 20 con veredicto y bloqueos asignados.

## Prohibido

- Declarar terminado sin ejecutar los circuitos.
- Todo lo de §7 del contexto transversal.

## Al terminar

Informe `docs/plano/informes/B11.md` (commits, tests, pendientes, decisiones). Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
