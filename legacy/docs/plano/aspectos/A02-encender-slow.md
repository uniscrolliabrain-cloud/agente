# A02 · Encender Slow: turno → observación

> Capa del plano: 4 · Depende de: A01 · Rama: `plano/a02-encender-slow` · Informe: `docs/plano/informes/A02.md`

## Encaje en el plano

- Fase 1 · oleada 2 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: C2 · que **consume**: C1, C11 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: runtime.ts (chat), app.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: A03, A04, A14, A15.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Que cada turno de chat V2 cerrado con recibo encole una observación para Slow, de modo que Slow produzca cards con evidencia.

## Qué leer en el código (existe, no lo reescribas)

- `apps/server/src/engine/cognition/v2/slow-observation.ts` (SlowObservationBridge, sin instanciar)
- `apps/server/src/engine/cognition/v2/runtime.ts` (chat(): recibo final)
- `apps/server/src/engine/cognition/v2/slow.ts` (enqueue, tick, verifyOrigin)
- `apps/server/src/engine/cognition/v2/workers.ts`
- `apps/server/src/cognition-v2-routes.ts` (POST /slow, única entrada hoy)
- `docs/inventario/03-servidor-cognicion.md`

## Patchsets (uno por commit, test rojo → verde)

- PS1: test rojo: tras un turno V2 completado, existe un job en cognition_v2_slow_jobs para ese turno (hoy no).
- PS2: instanciar SlowObservationBridge en la composición (app.ts, donde se crea cognitionV2) y llamarlo tras el recibo del turno (fuera de la transacción del recibo; idempotente por clave del turno).
- PS3: presupuesto: respetar SLOW_CALLS_PER_HOUR y no encolar si el turno no tiene evidencia utilizable; test de que no encola en ese caso.
- PS4: test de aislamiento: el job lleva la identidad del actor y tenant del turno; otra empresa no lo ve.

## Aceptación

- Turno V2 → job de Slow encolado una sola vez.
- Worker slow lo procesa y produce card proyectada (test con proveedor simulado).
- Suite verde.

## Prohibido en este aspecto

- Que Slow ejecute nada: solo produce cards.
- Encolar desde V1.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A02.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
