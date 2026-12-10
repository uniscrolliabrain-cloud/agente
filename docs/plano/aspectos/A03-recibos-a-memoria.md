# A03 · Recibos del runtime → memoria episódica/procedimental

> Capa del plano: 4 · Depende de: A01 · Rama: `plano/a03-recibos-a-memoria` · Informe: `docs/plano/informes/A03.md`

## Encaje en el plano

- Fase 1 · oleada 2 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: C3 · que **consume**: C1, C2 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: schemas.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A13, A14.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Que lo que la empresa hizo de verdad (pasos de SOP completados, acciones ejecutadas con recibo) se convierta en memoria V2 con evidencia.

## Qué leer en el código (existe, no lo reescribas)

- `apps/server/src/engine/cognition/v2/memory.ts` (fromEvent: episodic/procedural, sin llamador)
- `apps/server/src/engine/cognition/v2/kernel-receipts.ts` (hoy solo auditoría y notificaciones)
- `apps/server/src/engine/events/schemas.ts` (sop.step_completed, action.*)
- `apps/server/src/engine/cognition/v2/storage.ts` (DurableProjector)

## Patchsets (uno por commit, test rojo → verde)

- PS1: test rojo: un evento sop.step_completed de una empresa V2 produce una memoria procedural para el actor (hoy no).
- PS2: proyector durable (mismo patrón que KernelReceiptProjector, consumidor propio) que llama a memories.fromEvent para tipos permitidos (lista cerrada).
- PS3: idempotencia (mismo evento → misma memoria) y revocación (fuente revocada → no memoria): tests.

## Aceptación

- Recibos → memorias con evidencia, idempotente, por empresa.
- Suite verde.

## Prohibido en este aspecto

- Convertir inferencias en hechos: solo eventos con recibo.
- Nuevo bus o store.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A03.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
