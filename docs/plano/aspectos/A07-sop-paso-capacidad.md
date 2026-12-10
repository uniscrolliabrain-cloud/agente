# A07 · Paso de SOP = capacidad del bundle

> Capa del plano: 2-3 · Depende de: A05 · Rama: `plano/a07-sop-paso-capacidad` · Informe: `docs/plano/informes/A07.md`

## Encaje en el plano

- Fase 1 · oleada 3 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: C7 · que **consume**: C1, C5 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: sop.ts, sop-executor.ts, sop-fence.ts, capability-runner.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A08, A09, A13, A16, B06.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Que un paso de SOP pueda usar cualquier capacidad registrada en el bundle de la empresa, ejecutada siempre por el runner gobernado, incluida llm_generate como paso declarado.

## Qué leer en el código (existe, no lo reescribas)

- `packages/domain/src/sop.ts` (sopStepSchema.tool: 17 herramientas fijas)
- `apps/server/src/engine/sop-executor.ts` (runStep switch, ruta strict)
- `apps/server/src/engine/execution/sop-fence.ts` (solo 9 pasos permitidos en gobernado)
- `clientes/agntia/sops.ts` (usa llm_generate y prepare_email)

## Patchsets (uno por commit, test rojo → verde)

- PS1: test rojo: SOP de clientes/agntia en modo gobernado falla con SOP_GOVERNED_ADAPTER_REQUIRED.
- PS2: sopStepSchema acepta capabilityId del registro (mantener compatibilidad con los 17 ids actuales).
- PS3: cada una de las 17 herramientas como adaptador gobernado del runner (claim + recibo), una por patchset, empezando por llm_generate (sin efectos, con presupuesto y registro de prompt) y prepare_email.
- PS4: los SOPs de las 3 empresas ejecutan en modo gobernado (tests).

## Aceptación

- SOPs de las tres empresas pasan en modo gobernado.
- Suite verde.

## Prohibido en este aspecto

- Quitar las vallas del ejecutor de SOPs.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A07.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
