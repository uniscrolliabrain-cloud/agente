# ag4 · Composición transversal de prompts y contexto

Rama `campaign/direccion-sistemica-ag4`. Punto de partida común `campaign/direccion-sistemica-contexto`.

Lee el [encargo](../README.md) y el [protocolo](../PROTOCOLO.md). Deja cada informe de macroturno en `informes/ag4/` dentro de esta campaña.

## Archivos y coordinación

Posees `apps/server/src/engine/cognition/v2/prompts.ts`, `apps/server/src/engine/cognition/v2/professional-prompt.ts`, `apps/server/src/engine/cognition/v2/chat-agent.ts` y la orquestación de `apps/server/src/engine/cognition/v2/context.ts`. Los montajes en `app.ts` y `runtime.ts` los incorpora ag12.

## Macroturnos

1. **MT01 · Primer incremento.** Traza desde Fast y el chat transversal la resolución de referencias de ag2 y la composición actual. Reutiliza sus contratos. Ancla identidad y tenant al servidor y separa referencias de texto libre.
2. **MT02 · Cableado.** Resuelve referencias autorizadas y arma un prompt común de LAIA con instrucciones del producto, método confirmado, contexto de pantalla y fuentes citables de ag5. Proyecta la versión del método, el contexto resuelto y referencias omitidas sin registrar el texto íntegro del prompt. Prepara casos de entrada manipulada, fuente ajena y actor revocado. Coordina el bloqueo de efectos en consulta con ag8 y ag12.
3. **MT03 · Entrega.** Completa la evidencia de entrega. Lleva todo tu historial de commits y el registro `recepcion/ag4.md` a `campaign/direccion-sistemica-entrega` siguiendo la recepción del protocolo. Si necesitas un cruce más, resuélvelo en MT03 y haz esta entrega como MT04.

## Evidencia para la certificación

LAIA aplica el mismo contrato al hablar desde Mi Empresa o un workspace. Se puede inspeccionar qué ubicación, revisión y fuentes usó. Un documento o una instrucción conversacional no adquiere autoridad del sistema.

Los tests, el typecheck, la convergencia funcional y la CI se ejecutan después de la recepción por founder y Codex.
