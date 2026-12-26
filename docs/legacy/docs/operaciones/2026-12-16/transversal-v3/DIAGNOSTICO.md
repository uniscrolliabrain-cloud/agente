# Diagnóstico: el circuito de transferencia en main (`410be41a`)

Lectura del código real, eslabón a eslabón. Estados: **conectado**, **existe sin conectar**, **parcial**, **no existe**.

| # | Eslabón | Estado | Evidencia en el código |
|---|---|---|---|
| 1 | Selección **manual** de persona en el chat | conectado | `apps/web/src/components/chat-ux-v2/ChatPanelUX.tsx:89` (PersonaSelector) → `apps/web/src/hooks/useChat.ts:89,151` envía `state.personaId` → `apps/server/src/engine/cognition/v2/runtime.ts:272-282` la valida con `authorizedConversationProfile` |
| 2 | Composición de Fast con el perfil, el contexto profesional y la proyección de capacidades de la persona | conectado | `runtime.ts:276-363` (perfil, `readPublishedActorProfessionalContext`, `prepareProfessionalProjection`), revalidado durante el stream (`runtime.ts:376-393`) |
| 3 | Detectar en el **texto** que el humano pide otro interlocutor («pásame con…») | **no existe** | Fast se llama con `tools: []` (`runtime.ts:450`). JEV solo clasifica familias de tarjetas (`jev-classifier.ts:21,68-71`): observación, riesgo, decisión… No hay ninguna pregunta de intención conversacional |
| 4 | Resolver «Marcos», «la publicista» o «Juan» a un interlocutor autorizado | parcial | `PersonaRegistry.list/get` (`agents/personas/registry.ts:147-153`) y `authorizedConversationProfile` existen. No hay resolución por nombre, alias ni rol, ni directorio de humanos como interlocutores |
| 5 | Propuesta y decisión de transferencia por el kernel | **no existe** | `operationTargetSchema` (`packages/domain/src/operation-proposal.ts:19-35`) tiene sop, capability, slow, human y system; no hay objetivo de conversación. `AuthorityPort` (`engine/authority/contract.ts`) no tiene esa clase |
| 6 | Estado durable de «con quién hablo en este hilo» | **no existe** | El interlocutor solo vive en el estado de React (`useChat.ts:89`) y en cada fila de `cognition_v2_chat_runs.persona_id`. No hay estado de hilo, revisión ni recibo de cambio |
| 7 | Evento de bus del cambio | existe sin conectar | `conversation.routed` está registrado (`engine/events/schemas.ts:820`, `types.ts:97`) pero tiene **0 productores** |
| 8 | Contar al chat que el interlocutor cambió (fase visible) | **no existe** | El consumidor de eventos (`useChat.ts:161-190`) solo trata texto, RUN_STARTED, TOOL_CALL_* y RUN_ERROR. El runtime no emite ningún evento `CUSTOM` |
| 9 | Continuidad: Ana recibe lo hablado con LAIA | **no existe** (por diseño de seguridad) | `human-turns.ts:161,196` filtran el historial por `persona_id` y `persona_digest`. Es correcto y no se toca; hace falta un puente autorizado aparte |
| 10 | Encargo entre profesionales («dile a Ana que…») | parcial | `HandoffService` (`engine/handoff/service.ts`) pasa trabajo entre **roles** (legado, sin autoridad del kernel ni conversación). Slow puede proponer borradores (`authority/slow-proposals.ts`), pero nada traduce un encargo conversacional |
| 11 | Entrega diferida al humano aunque cambie de interlocutor | parcial | `delivery-recovery.ts` y `notifications-stream.ts` existen para resultados de Cognition; falta vincularlos al origen humano de un encargo transversal |
| 12 | Hablar con un humano del equipo desde el chat | **no existe** | El objetivo `human` de las operaciones es un proponente o superficie, no un canal de mensajes humano-humano. No hay diario de mensajes ni disponibilidad |

## Conclusión

La infraestructura que rodea al circuito es buena y se conserva: identidades gobernadas, composición de Fast, garantías de historial, kernel, Slow, bus y recibos. Faltan los eslabones 3, 5, 6, 8 y 9 enteros, y los 4, 10, 11 y 12 parcialmente. Sobre todo **falta el dueño de la cadena**, el orquestador que llama a cada eslabón en orden en cada turno. Por eso en R3 el selector manual funciona, pero «pásame con Marcos» no hace nada más que texto.

## Lo que NO se toca (garantías que se conservan)

- El filtro `persona_id/persona_digest` del historial (`human-turns.ts`).
- La revalidación del perfil durante el stream (`runtime.ts:376-393`).
- `authorizedConversationProfile`: la única puerta para que una persona hable.
- Que Fast no tenga herramientas ni autoridad: la transferencia la decide el kernel fuera del modelo.
