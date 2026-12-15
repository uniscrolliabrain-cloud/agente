# MT06 — Conversaciones, mensajería, eventos y entregas

**Base inspeccionada:** `main`, commit [0ce7b12e](https://github.com/uniscrolliabrain-cloud/agente/commit/0ce7b12e993649201ec151008286ae35d038cafd).

## 1. Ya existe la asignación de conversaciones a humanos y profesionales digitales

He recuperado un contrato que merece especial atención en [`api/threads.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/web/src/api/threads.ts):

```typescript
interface Thread {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  projectId?: string | null;
  assignedTo?: string | null;
  assignedKind?: "human" | "agent" | null;
}
```

También existe `updateThread()`, que permite modificar la asignación y el proyecto sin modificar los mensajes.

Es decir, el sistema ya contempla conversaciones asociadas a proyectos y responsables humanos o digitales.

Tenemos que investigar la semántica de esa asignación antes de utilizarla como mecanismo de transferencia conversacional. Asignar la responsabilidad de un hilo no necesariamente equivale a cambiar de interlocutor.

## 2. Existe una vinculación durable entre conversaciones, automatizaciones y profesionales

En [`automation-thread.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/automation-thread.ts) tenemos `AutomationThreads`.

Este servicio implementa:

| Método | Responsabilidad |
|---|---|
| `open()` | Crear o recuperar una conversación vinculada |
| `get()` | Recuperar su vinculación |
| `execution()` | Resolver la ejecución asociada |
| `references()` | Recuperar referencias contextuales |
| `forget()` | Eliminar la vinculación |

La vinculación incluye el tenant, el humano autorizado, la persona digital, la automatización y, cuando existe, su ejecución.

El servicio tiene consumidores reales en las rutas de conversaciones, las rutas de profesionales digitales y `ConversationAgent`.

Esto es patrimonio directamente aprovechable para relacionar conversaciones y trabajos durables. Antes de extenderlo, hay que comprobar si los contratos de tareas y ejecuciones generales ya ofrecen una vinculación equivalente.

## 3. Hallazgo: actualmente hay dos persistencias del pasado conversacional

| Persistencia | Contenido |
|---|---|
| `conversations` | Historial visible del chat |
| `cognition_v2_chat_runs` y diario humano | Turnos admitidos, respuestas y recibos autorizados |

En el frontend, `useChat.ts` sigue guardando el historial completo cuando termina el streaming:

```typescript
await saveThreadMessages(threadId, finalHistory);
```

Mientras tanto, Cognition V2 registra sus propios turnos y respuestas desde el servidor.

Esto explica una posible discontinuidad: un turno puede haber sido registrado por el backend cognitivo, pero no quedar correctamente reflejado en el historial visible si falla la escritura posterior del frontend.

No he reproducido ese fallo todavía. La separación de las dos escrituras sí está confirmada en código.

Fuentes: [useChat.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/web/src/hooks/useChat.ts#L205), [threads-routes.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/threads-routes.ts#L141).

## 4. El bus de eventos ya dispone de orden durable y recuperación incremental

En [`events/sinks/store.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/events/sinks/store.ts) he encontrado un mecanismo especialmente reutilizable.

Cada evento puede recibir una secuencia por tenant mediante `nextSequence()`. La asignación de secuencia y la persistencia del evento ocurren dentro de la misma transacción.

Además, [`events-routes.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/events-routes.ts) expone:

- Consulta histórica de eventos.
- Recuperación incremental mediante `sinceId`.
- Filtrado por tipo de evento y tarea.
- Streaming SSE.
- Suscripciones limitadas por tenant y propietario.
- Limpieza de suscripciones al desconectarse.

Esto ya proporciona infraestructura para recuperar acontecimientos perdidos durante una desconexión.

Lo que todavía no he acreditado es que el chat combine esta recuperación incremental con la recepción de eventos en directo.

## 5. Las notificaciones operativas ya tienen varios productores

He localizado tres recorridos existentes:

| Productor | Función |
|---|---|
| `AgentService.publishOutcome()` | Comunicar resultados terminales de trabajos |
| `events/consumers/notifications.ts` | Proyectar determinados eventos empresariales |
| `kernel/subscribers/notifications-consumer.ts` | Proyectar eventos del kernel |

También existe `projectKernelNotificationEvent()`, que utiliza identificadores derivados del evento para evitar notificaciones duplicadas.

El backend dispone de streaming de notificaciones, mientras que el hook principal `useNotifications()` consulta periódicamente cada ocho segundos.

He encontrado, además, `subscribeNotificationsSSE()` en el componente de notificaciones de la barra superior.

Por tanto, ya existen tanto los productores como los mecanismos de entrega. Hay que reconciliar sus consumidores y comprobar la entrega en todas las superficies del chat.

## 6. He encontrado una vinculación adicional entre tareas y conversaciones

En `AgentService` existe persistencia de:

```typescript
humanOrigin: {
  threadId,
  runId,
  inputEventId
}
```

También existe un `threadId` incorporado al estado de determinadas tareas.

Esto es fundamental: el runtime ya puede conservar la procedencia conversacional de un encargo.

No sería necesario crear un identificador nuevo para relacionar un trabajo con la conversación que lo originó sin antes estudiar cómo aprovechar estas referencias.

[Ver AgentService, líneas 1317–1487](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/service.ts#L1317).

## 7. El contrato de mensajes ya permite referenciar tareas y adjuntos

En el frontend existe:

```typescript
interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp?: string;
  tools?: [...];
  taskIdRef?: string;
  attachment?: ChatAttachment;
}
```

Por tanto, ya existe `taskIdRef`. Debemos conservarlo e investigar sus consumidores antes de introducir ninguna otra referencia entre mensajes y trabajos.

El contrato de mensajería entre roles también contempla cinco intenciones:

```typescript
"request" | "handoff" | "approval" | "result" | "notification"
```

Encontramos así dos contratos existentes: uno orientado a la representación conversacional y otro a la mensajería operativa.

La arqueología debe determinar cómo reconciliarlos, respetando sus funciones actuales.

## 8. Hallazgo concreto de concurrencia

Al examinar la implementación completa de `PUT /api/threads/:id`, he encontrado tres detalles:

- `expectedUpdatedAt` es opcional.
- `useChat()` no lo envía al guardar los mensajes.
- La llamada a `compareAndSwap()` utiliza un objeto vacío como condición esperada.

```typescript
const swapped = await db.compareAndSwap(
  owner,
  "conversations",
  id,
  {},
  { messages },
);
```

Existe un bloqueo de edición, pero la escritura no compara la revisión anterior del historial.

Por tanto, **hay infraestructura CAS disponible que el recorrido actual del chat no está aprovechando completamente**.

Esto requiere especial atención cuando dos humanos escriban simultáneamente o cuando un resultado del runtime llegue mientras el usuario está conversando.

## 9. Presencia: implementación recuperada y límites verificados

`PresenceService` ya permite registrar, consultar y abandonar la presencia de usuarios sobre hilos y proyectos.

Su almacenamiento es en memoria, con caducidad de 30 segundos.

Además, la ruta de presencia utiliza `x-user-id` cuando está presente, en lugar de derivar siempre el identificador de la sesión autenticada. Hay que comprobar las validaciones del middleware antes de considerar segura esa entrada.

Son cuestiones concretas del código existente que pueden resolverse reutilizando la identidad, persistencia y autorización que ya tenemos.

## 10. Las referencias cruzadas confirman varios componentes todavía infrautilizados

| Componente | Consumidores encontrados |
|---|---|
| `taskIdRef` | Declaración del tipo `ChatMessage` |
| `state.threadId` | Modelo de ejecución |
| `humanOrigin` | Servicio, worker, recibos empresariales y runtime cognitivo |
| `subscribeNotificationsSSE()` | Su propia declaración |
| `sinceId` | Bus, almacenamiento y rutas de eventos |
| `globalEditLock` | Rutas de conversaciones |
| `deliveryRecovery` | Runtime y workers cognitivos |
| `assignedKind` | Backend, sidebar y hook de conversaciones |

Especialmente interesante es `humanOrigin`: ya atraviesa varios componentes críticos del runtime, por lo que debemos conservarlo como referencia causal.

En cambio, `taskIdRef` parece actualmente un contrato declarado sin consumidores localizados.

También he encontrado `middleware/user-header.ts`, que deberá examinarse para cerrar la comprobación de seguridad sobre la identidad de presencia y los bloqueos de edición.

## 11. Patrimonio de pruebas recuperado

| Suite existente | Área |
|---|---|
| `tests/concurrency.test.ts` | Concurrencia |
| `tests/events-sse.test.ts` | Streaming de eventos |
| `tests/core-08/event-stream.test.ts` | Suscripciones |
| `tests/core-08/event-filters.test.ts` | Filtrado |
| `tests/trans01-event-page.test.ts` | Recuperación paginada |
| `tests/trans01-replay-durable.test.ts` | Replay durable |
| `tests/trans01-replay-concurrency.test.ts` | Replay concurrente |
| `tests/core-07/chat-sse.test.ts` | Streaming conversacional |
| `tests/core-02/revocation-streams.test.ts` | Revocación |
| `tests/core-03/maintenance-cursor.test.ts` | Recuperación de resultados |
| `tests/conexion/conversation-storage.test.ts` | Persistencia conversacional |
| `tests/laia-automation-chat.test.ts` | Conversaciones y automatizaciones |
| `tests/viva-composition-boundary.test.ts` | Vinculación causal |

## 12. Balance de MT06

| Infraestructura | Estado encontrado |
|---|---|
| Conversaciones persistentes | Implementada |
| Organización por proyectos | Implementada |
| Asignación a humanos y profesionales | Implementada |
| Conversaciones vinculadas a automatizaciones | Implementada |
| Diario humano autorizado | Implementado |
| Mensajería operativa | Implementada |
| Procedencia conversacional de trabajos | Implementada |
| Bus de eventos | Implementado |
| Secuencias durables | Implementadas |
| Replay incremental | Implementado |
| Notificaciones operativas | Implementadas |
| Streaming de notificaciones | Implementado |
| Presencia | Implementada en memoria |
| Bloqueos de edición | Implementados |
| CAS del historial | Parcialmente aprovechado |
| Referencia mensaje-tarea | Declarada |
| Recepción asíncrona dentro del chat | Recorrido completo no localizado |
| Conversaciones entre varios humanos | Recorrido completo no localizado |
| Reconciliación del historial visible y cognitivo | Pendiente |
| Recuperación de eventos desde el chat | Consumidor no localizado |

---

**6/9 — Investigación acumulada.**

| MT | Investigación | Estado |
|---|---|---|
| MT01 | Arquitectura conversacional | Completado |
| MT02 | Conexiones cognitivas | Completado |
| MT03 | Kernel y ejecución | Completado |
| MT04 | Memorias, tarjetas y prompts | Completado |
| MT05 | Identidades y relaciones | Completado |
| MT06 | Mensajería y eventos | Completado |
| MT07 | Interfaces y contexto situacional | Siguiente |
| MT08 | Capacidades y conectores | Pendiente |
| MT09 | Reconciliación integral | Pendiente |
| MT10 | Diseño de la campaña | Posterior |

**MT06 terminado.** Seguimos encontrando infraestructura reutilizable. No he modificado código, creado contratos ni ejecutado las pruebas. Las ausencias de consumidores identificadas mediante búsquedas siguen pendientes de reconciliación definitiva.

Siguiente: **MT07 — Botón transversal de chat, interfaces, contexto situacional, representaciones, navegación, voz y multimodalidad.**
