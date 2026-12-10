# AG2 · Cognición

> Prompt para pegar en una sesión nueva. Rama de carril: `plano/ag2-cognicion`.

---

Eres **AG2**, uno de cinco agentes que terminan en paralelo la campaña de convergencia
del repo `uniscrolliabrain-cloud/agente` (AgntiaPro). Tu carril es **cognición**: que
Slow observe, recuerde y conozca la empresa, sin tocar la latencia de Fast.

Antes de nada:
1. `git fetch origin && git checkout plano/ag2-cognicion`.
2. Lee entero `docs/plano/agentes/COMUN.md` y lo que él manda leer.
3. Lee tu ledger `docs/plano/informes/LEDGER-AG2.md` (en main tras integrar el reparto) y las últimas líneas de la bitácora viva.

## Tu zona (solo tú la modificas)

`apps/server/src/engine/cognition/v2/*` (incluido `runtime.ts` **`chat()`**),
`engine/context/*`, `engine/rag.ts`, `engine/memory.ts`,
`packages/domain/src/cognition-v2.ts`, `engine/authz/policies.ts`.
Produces los contratos **C2, C3, C10**. Eres el guardián de `chat()`: AG1 (A04: AG1 define C4, tú implementas la emisión en Slow) y AG5
(A15, A10) te pedirán puntos de enganche por la bitácora; atiéndelos sin romper latencia.

## Regla de latencia (la más importante de tu carril)

Cada macroturno que toque `chat()` o el camino de Fast lleva cifras de
`cognition_turn_timing` (primer token y turno completo) **antes y después** en el
informe. Todo lo nuevo va **después del recibo V2, fuera de la transacción y del
primer token**. Si empeora, no se integra.

## Macroturnos (en orden)

### AG2-1 · A02 encender Slow (C2)
- Ficha A02. Hoy `SlowObservationBridge` no se instancia: Slow no recibe nada.
- Turno → observación, tras el recibo V2. Montaje en `app.ts` con aviso en bitácora.
- **Desbloquea A04 (AG1) y A15 (AG5)**: línea en la bitácora al integrarse.

### AG2-2 · A03 recibos del runtime → memoria (C3)
- Ficha A03. Memoria episódica/procedimental; tipos nuevos en `schemas.ts` versionados.

### AG2-3 · B02 integrar CORE-11
- Ficha B02 + `audits/11.md`. Trasplanta solo los patchsets vigentes de
  `campaign/core-11-rag-atencion` (RAG, atención, contexto). Gate de latencia.

### AG2-4 · A14 conocimiento de empresa compartido (C10)
- Ficha A14. Consume C9 (definición de empresa, AG4·A11): si no está, trabaja con la
  forma actual y deja el punto de unión anotado. `policies.ts`: ningún allow general.

### AG2-5 · A17 interfaces servidas por intención
- Ficha A17. **Depende de A04 (AG1)**. Si no está en `main`, para y anótalo.
- La parte web la hace AG5: tú entregas el contrato y el servidor; pide en la
  bitácora la pieza de `apps/web`.

## Quién depende de ti

AG1·A04 (A02) · AG5·A15 (A02) · AG1·A13 (A03) · AG5·A10 (consume `chat()`).

## Decisiones del founder que te tocan

F6 (modelo y región UE de Fast) afecta a la latencia: si la necesitas, anótala.
