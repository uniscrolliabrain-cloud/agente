# A04 · Contrato de propuesta operativa de Slow

> Capa del plano: 3 · Depende de: A02 · Rama: `plano/a04-propuesta-operativa-slow` · Informe: `docs/plano/informes/A04.md`

## Encaje en el plano

- Fase 1 · oleada 3 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: C4 · que **consume**: C1, C2 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: cognition-v2.ts, schemas.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A05, A10, A17, A18.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

**Ya existe el contrato**: `packages/domain/src/operation-proposal.ts` (`operationProposalSchema`, `authorityDecisionSchema`) con tests en `tests/contratos/`. Tu trabajo es que Slow lo produzca y registrarlo; si necesitas cambiar el esquema, cambia también los tests y avisa en la bitácora (lo consumen 6 aspectos).

Que Slow, además de cards, pueda producir propuestas operativas tipadas que solo apunten a un SOP publicado, una capacidad del bundle de la empresa o una acción con aprobación.

## Qué leer en el código (existe, no lo reescribas)

- `packages/domain/src/cognition-v2.ts` (slowOutputSchema)
- `apps/server/src/engine/cognition/v2/slow.ts`
- `apps/server/src/engine/capabilities/registry.ts` (TenantScopedCapabilityRegistry.resolveBundle)
- `apps/server/src/actions.ts`
- `docs/plano/00-PLANO-CONCEPTO-FINAL.md` capa 3

## Patchsets (uno por commit, test rojo → verde)

- PS1: esquema en domain: operationProposalSchema = { target: {kind:'sop',sopId,version} | {kind:'capability',capabilityId,contractDigest} | {kind:'action',...}, input, rationale, evidence[] } (strict).
- PS2: slowOutputSchema acepta propuestas opcionales; validación: target existe en el bundle/publicación de la empresa en el momento; si no, se descarta con auditoría.
- PS3: las propuestas se guardan como eventos cognition.v2.operation.proposed (nuevo tipo en schemas.ts) con estado 'proposed'; NO se ejecutan aquí.
- PS4: tests: propuesta a capacidad inexistente rechazada; a otra empresa rechazada; válida queda registrada.

## Aceptación

- Slow produce propuestas tipadas registradas, nunca ejecutadas.
- Suite verde.

## Prohibido en este aspecto

- Ejecutar la propuesta en este aspecto (es A05).
- Propuestas de texto libre.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A04.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
