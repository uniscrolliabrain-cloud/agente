# A05 · Fachada única de autoridad: Kernel.authorize

> Capa del plano: 3 · Depende de: A04 · Rama: `plano/a05-kernel-authorize` · Informe: `docs/plano/informes/A05.md`

## Encaje en el plano

- Fase 1 · oleada 3 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: C5 · que **consume**: C1, C4 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: capability-runner.ts, app.ts, schemas.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A06, A07, A10, A18, B05.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

**Ya existe la interfaz**: `apps/server/src/engine/authority/contract.ts` (`AuthorityPort`). Impleméntala delegando en PDP, runner, ejecutor de SOPs y revisión con hash; no cambies la firma sin actualizar a los consumidores.

Una puerta única que recibe propuestas (de Slow o de un botón de un espacio) y decide delegando en lo existente: PDP, aprobación humana y runner gobernado.

## Qué leer en el código (existe, no lo reescribas)

- `apps/server/src/engine/authz/pdp.ts`
- `apps/server/src/engine/execution/capability-runner.ts` (authorize, assertApprovalBinding, runWithResult)
- `apps/server/src/actions.ts` (propose/decide)
- `apps/server/src/engine/sop-executor.ts`
- `apps/server/src/kernel/kernel.ts` (hoy registro de turnos, no autoridad)

## Patchsets (uno por commit, test rojo → verde)

- PS1: módulo engine/authority/ (nombre a elegir) con authorize(proposal, ctx): permite → crea tarea SOP o ejecuta capacidad vía runner; requiere aprobación → crea revisión humana; deniega → auditoría.
- PS2: ruta para que el humano apruebe/rechace propuestas (reutiliza el patrón de hash de revisión de actions.ts).
- PS3: tests: propuesta con requiresApproval queda pendiente; aprobada se ejecuta una vez con recibo; denegada por PDP no ejecuta; otra empresa no puede aprobar.

## Aceptación

- Toda ejecución que nace de una propuesta pasa por esta puerta.
- Suite verde.

## Prohibido en este aspecto

- Duplicar la lógica del runner o del PDP.
- Saltarse la aprobación humana en capacidades con requiresApproval.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A05.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
