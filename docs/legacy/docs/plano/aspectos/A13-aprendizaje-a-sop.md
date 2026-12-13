# A13 · Aprendizaje → SOP

> Capa del plano: 4 · Depende de: A07 · Rama: `plano/a13-aprendizaje-a-sop` · Informe: `docs/plano/informes/A13.md`

## Encaje en el plano

- Fase 1 · oleada 5 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1, C3, C7 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: sop-executor.ts, schemas.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A07.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Que los patrones verificados del LearningObserver se conviertan en borradores de SOP que el founder aprueba y se publican.

## Qué leer en el código (existe, no lo reescribas)

- `apps/server/src/engine/learning/observer.ts`
- `apps/server/src/engine/execution/pattern-compiler.ts,` pattern-catalog.ts
- `apps/server/src/engine/execution/pattern-drafts.ts,` pattern-publication.ts (dormidos)

## Patchsets (uno por commit, test rojo → verde)

- PS1: ruta/servicio que lista borradores de patrón por empresa.
- PS2: preparar → aprobar → activar con las dos aprobaciones existentes (stageApprovedPattern, activateApprovedPattern).
- PS3: tests de aislamiento y de aprobación distinta en cada paso.

## Aceptación

- Un patrón verificado acaba en SOP activo solo tras aprobación.
- Suite verde.

## Prohibido en este aspecto

- Publicar sin aprobación humana.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A13.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
