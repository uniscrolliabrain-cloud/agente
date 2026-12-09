# A21 · Observer encendido y diagnóstico de interruptores

> Capa del plano: 6 · Depende de: — · Rama: `plano/a21-observer-diagnostico` · Informe: `docs/plano/informes/A21.md`

## Antes de empezar (obligatorio)

1. Lee entero [01-CONTEXTO-TRANSVERSAL.md](../01-CONTEXTO-TRANSVERSAL.md).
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

Escribe `docs/plano/informes/A21.md`: commits, tests con su salida, qué quedó pendiente y qué decisiones necesita el founder. No hagas merge a `main` ni despliegues.
