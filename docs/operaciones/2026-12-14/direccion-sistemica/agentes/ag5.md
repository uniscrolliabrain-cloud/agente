# ag5 · RAG empresarial con fuentes verificables

Rama `campaign/direccion-sistemica-ag5`. Punto de partida común `campaign/direccion-sistemica-contexto`.

Lee el [encargo](../README.md) y el [protocolo](../PROTOCOLO.md). Deja cada informe de macroturno en `informes/ag5/` dentro de esta campaña.

## Archivos y coordinación

Posees `apps/server/src/engine/cognition/v2/rag.ts`, `apps/server/src/engine/cognition/v2/attention.ts` y adaptaciones focales en el recuperador existente. Coordina el consumidor en `context.ts` con ag4, y confirmación de método con ag6.

## Macroturnos

1. **MT01 · Primer incremento.** Ubica indexación, ACL y recuperación actuales. Traza cómo llegar al documento del cuaderno o workspace, su revisión y su origen sin duplicar RAG ni el grafo. Conecta el primer camino verificable.
2. **MT02 · Cableado.** Recupera fuentes autorizadas por sesión, propósito y revisión. Da prioridad al recurso abierto y a fuentes fijadas cuando corresponda. Cita documento, revisión y fragmento permitido. Respeta retirada, sustitución y aislamiento en cache. Prepara casos de acceso revocado, fuente insuficiente y dos empresas con IDs coincidentes.
3. **MT03 · Entrega.** Completa la evidencia de entrega. Lleva todo tu historial de commits y el registro `recepcion/ag5.md` a `campaign/direccion-sistemica-entrega` siguiendo la recepción del protocolo. Si necesitas un cruce más, resuélvelo en MT03 y haz esta entrega como MT04.

## Evidencia para la certificación

Cuando LAIA explica un método, la fuente se puede abrir en su revisión correcta. Tras cambiar o retirar la fuente, el turno posterior consulta el estado vigente. Una fuente fuera del ámbito no se recupera.

Los tests, el typecheck, la convergencia funcional y la CI se ejecutan después de la recepción por founder y Codex.
