# ag1 · ChatFast disponible

Rama `campaign/direccion-sistemica-ag1`. Punto de partida común `campaign/direccion-sistemica-contexto`.

Lee el [encargo](../README.md) y el [protocolo](../PROTOCOLO.md). Deja cada informe de macroturno en `informes/ag1/` dentro de esta campaña.

## Archivos y coordinación

Trabaja en `apps/web/src/hooks/useThreads.ts`, `apps/web/src/api/chat-stream.ts` y el transporte del chat existente. Coordina `useChat.ts` y `api/chat.ts` con ag2, y cualquier montaje de servidor con ag12.

## Macroturnos

1. **MT01 · Primer incremento.** Partiendo de la recuperación de hilo ya incluida en la base, rastrea apertura, envío, stream y persistencia desde el chat completo y Mi Empresa. Corrige el primer fallo vigente que puedas identificar en el recorrido normal.
2. **MT02 · Cableado.** Cierra los errores de transporte que impidan conversar o retomar un hilo. Conserva cabecera de empresa, recibo correlacionado, recuperación del borrador y reintento sin duplicación. Prepara casos de escritorio, móvil, hilo borrado, stream interrumpido y cambio de empresa.
3. **MT03 · Entrega.** Completa la evidencia de entrega. Lleva todo tu historial de commits y el registro `recepcion/ag1.md` a `campaign/direccion-sistemica-entrega` siguiendo la recepción del protocolo. Si necesitas un cruce más, resuélvelo en MT03 y haz esta entrega como MT04.

## Evidencia para la certificación

El chat abre y responde desde las dos entradas y tiene una salida recuperable ante error. Entrega a ag2 las condiciones de envío, los errores y la forma de correlacionar el turno y su contexto.

Los tests, el typecheck, la convergencia funcional y la CI se ejecutan después de la recepción por founder y Codex.
