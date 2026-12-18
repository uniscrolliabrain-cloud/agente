# MT01 — Auditoría estática del briefing
Fecha 2026-12-16. Rama agentes/2026-12-16/briefing. Estado: lectura completada de los eslabones principales; ejecución no certificada.

## Hallazgos sobre el código de la rama
- apps/server/src/engine/transversal/orchestrator/index.ts:23-90,145-229: resuelve interlocutor por turno humano, valida transferencia, aplica revisión durable y construye puente. No ejecutar rondas falsificando mensajes humanos.
- apps/server/src/engine/cognition/v2/runtime.ts:314-372: una admisión por runId, identidad autorizada y persona_id/digest. 401-464: contexto y revalidación; 469-589: emisión Fast y cierre. Preservar esta semántica. Una ronda multiintervención requiere verificar un puerto nativo de invocaciones hijas y su causalidad; no usar recursión de chat.
- apps/web/src/hooks/useChat.ts:136-200,230-253: acumula todos los deltas de un run en assistantText y atribuye un único author. Adecuado para F1 dirigida, insuficiente para F2. La solución futura debe asociar cada mensaje AG-UI a identidad acreditada por servidor, no inferir por texto ni por último interlocutor. Mantener el rechazo de persistencia parcial en error, cancelación, control de sesión y CAS de historial.
- useChat.ts:85,274-276: recupera snapshot de interlocutor al cargar y después de interrupción. Reutilizar.
- Los perfiles deben estar publicados y autorizados; no sembrar permisos ni activar catálogo legacy.
- El diagnóstico histórico transversal-v3/DIAGNOSTICO.md describe una base anterior; no asumir que sus faltas siguen vigentes tras el cableado observado.

## Plan F1
Usar el selector y send ya existentes, un turno humano real por intervención; misma conversación y atribución histórica. Verificar primero el almacenamiento de author y representación de mensajes en el chat real. Añadir UI únicamente si falta: acceso discreto a participantes autorizados, sin ruta alternativa. No introducir automatización todavía.

## Pruebas que deben ejecutarse
1. Flag apagada: chat normal sin regresión.
2. Founder autorizado: LAIA, Marcos, Antonio en un hilo; recarga preserva autor y continuidad autorizada.
3. Identidad deshabilitada/revocada y acceso cruzado denegados.
4. Cancelación y fallo de persistencia no muestran ejecución falsa.
5. Concurrencia de ventanas: CAS y revisión de interlocutor.
6. RAG: verificar snapshot por identidad y exclusión de datos laterales.
7. F2 futura: dos mensajes de distinta identidad en un run, límites, interrupción y recibos, sin duplicar turno humano.

## Estado y límites
No se han ejecutado tests ni comprobado despliegue. Acceso mediante API GitHub, no entorno de ejecución del proyecto. Ningún cambio en runtime, contratos, flags, main o producción en este MT. Siguiente paso: inspeccionar componentes de chat y persistencia de autor, localizar suites existentes, preparar prueba de aceptación F1 y cambio mínimo si se acredita necesidad.
