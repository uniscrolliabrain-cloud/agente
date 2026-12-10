# A21 · Observer encendido y diagnóstico de interruptores

> Capa del plano: 6 · Depende de: — · Rama: `plano/a21-observer-diagnostico` · Informe: `docs/plano/informes/A21.md`

## Encaje en el plano

- Fase 1 · oleada 1 ([hoja de ruta](../02-INDICE-ASPECTOS.md)).
- Contratos que **produce**: — · que **consume**: C1 ([04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md)).
- Ficheros calientes: app.ts — anótalo en la [bitácora](../informes/BITACORA.md) antes de tocarlos ([05-COORDINACION](../05-COORDINACION.md)).
- Aspectos relacionados: B10.
- Informe con la [plantilla](../PLANTILLA-INFORME.md); definición de hecho en 05-COORDINACION §4.

## Antes de empezar (obligatorio)

1. Lee [README](../README.md), [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md), [04-CONTRATOS-COMPARTIDOS](../04-CONTRATOS-COMPARTIDOS.md) y [05-COORDINACION](../05-COORDINACION.md).
2. Lee el plano [00-PLANO-CONCEPTO-FINAL.md](../00-PLANO-CONCEPTO-FINAL.md) (§1–§5).
3. Comprueba que las dependencias están en `main` o en su rama; si no, para y avisa.
4. Crea tu rama desde `main` actualizado.

## Objetivo

Encender el observer con presupuesto y dar al founder una vista del estado efectivo de los interruptores de entorno.

## Qué leer en el código (existe, no lo reescribas)

- `apps/server/src/app.ts` (montaje observer: OBSERVER_LLM_ENABLED)
- `apps/server/src/config.ts`
- `fly.toml`

## Patchsets (uno por commit, test rojo → verde)

- PS1: endpoint solo fundador (mismo control que /api/code) que devuelve el estado efectivo de los flags (sin valores secretos).
- PS2: instrucciones para el founder para encender OBSERVER_LLM_ENABLED (no tocar Fly tú).

## Aceptación

- Founder ve qué está encendido en producción.
- Suite verde.

## Prohibido en este aspecto

- Exponer valores de secretos.
- Tocar Fly.
- Todo lo de §7 del contexto transversal.

## Al terminar

Escribe `docs/plano/informes/A21.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. Integra directamente tras certificar según 05-COORDINACION; sin despliegue no autorizado.
