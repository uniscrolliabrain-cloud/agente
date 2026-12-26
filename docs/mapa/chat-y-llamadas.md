# Chat y llamadas

Parte del [mapa de Agntia](../MAPA.md). 83 piezas, con enlaces fijados a [`a33b6f0e9`](https://github.com/uniscrolliabrain-cloud/agente/tree/a33b6f0e96af85fb079904fc21a17d84df312006) (26-12-2026). Sin marca, el código usa la pieza; no significa que se haya probado a mano. «Sin pantalla»: la app no llama a esa ruta. «Sin etiqueta»: la variable no está explicada en ningún manual.

## Funciones

- Editar un trozo de respuesta · [response-edit.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/execution/response-edit.ts) y [response-edit-patch.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/response-edit-patch.ts): Señalar una parte y pedir que la cambie. Falta unirlo al chat. **A medias.**
- Ronda con varios profesionales · [round-plan.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/transversal/briefing/round-plan.ts): Varios agentes en un mismo turno. Falta conectarlo. **A medias.**

## Cajones: dónde se guarda

- `agent-messages` · [service.ts:37](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/handoff/service.ts#L37): Mensajes que se dicen los agentes entre ellos.
- `automation-threads` · [automation-thread.ts:120](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/automation-thread.ts#L120): La conversación que abre cada automatización.
- `callFaces` · [gift.ts:164](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gift.ts#L164) y [calls.ts:160](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/calls.ts#L160): La cara que se ve en cada llamada.
- `chat-browsers` · [browser.ts:206](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/browser.ts#L206): El navegador abierto dentro de un chat.
- `chat-views` · [chat-views.ts:43](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/views/chat-views.ts#L43): Lo que se te ha enseñado en una conversación.
- `conversation-settings` · [app.ts:1872](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1872): Ajustes de cada conversación.
- `conversation-summaries` · [conversation-summary.ts:78](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/conversation-summary.ts#L78): Resumen de las conversaciones largas.
- `conversations` · [threads-routes.ts:99](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/threads-routes.ts#L99) y [app.ts:1880](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1880) y [recall-tools.ts:23](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/recall-tools.ts#L23): Las conversaciones.
- `handoffs` · [service.ts:17](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/handoff/service.ts#L17): Cuando un profesional pasa la conversación a otro.
- `response-revisions` · [threads-routes.ts:216](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/threads-routes.ts#L216) y [response-edit.ts:72](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/execution/response-edit.ts#L72) y [response-edit-reader.ts:26](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/response-edit-reader.ts#L26): Versiones corregidas de una respuesta.
- `threads` · [threads-routes.ts:98](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/threads-routes.ts#L98) y [response-edit-reader.ts:23](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/response-edit-reader.ts#L23) y [response-edit.ts:43](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/execution/response-edit.ts#L43): Los hilos de chat.
- `view-declarations` · [build-applier.ts:160](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/build-applier.ts#L160): Qué vistas puede enseñar el chat.
- `voice-calls` · [voice-routes.ts:131](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/voice-routes.ts#L131): Las llamadas hechas.
- `waiting-cards` · [waiting-cards.ts:96](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/views/waiting-cards.ts#L96): Tarjetas que salen mientras esperas.

## Avisos: qué ha pasado

- `message.edited` · [types.ts:133](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/events/types.ts#L133): Mensaje editado. **A medias.**
- `conversation.routed` · [index.ts:77](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/transversal/thread/index.ts#L77): Conversación llevada a quien toca.
- `transversal.delivery.created` · [index.ts:40](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/transversal/deliveries/index.ts#L40): Entrega de un encargo.
- `transversal.errand.updated` · [index.ts:139](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/transversal/errands/index.ts#L139): Encargo actualizado.
- `transversal.human_message.sent` · [index.ts:84](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/transversal/humans/index.ts#L84): Mensaje entre personas.
- `transversal.transfer.decided` · [decision-store.ts:34](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/transversal/authority/decision-store.ts#L34): Paso de conversación decidido.

## Rutas: lo que la app pide

### Hilos de chat

- `DELETE /api/threads/:id` · [threads-routes.ts:377](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/threads-routes.ts#L377)
- `GET /api/threads` · [threads-routes.ts:68](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/threads-routes.ts#L68)
- `GET /api/threads/:id` · [threads-routes.ts:157](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/threads-routes.ts#L157)
- `GET /api/threads/:id/conflict` · [threads-routes.ts:142](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/threads-routes.ts#L142) **Sin pantalla.**
- `GET /api/threads/:id/presence` · [threads-routes.ts:119](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/threads-routes.ts#L119)
- `GET /api/threads/:id/response-revisions` · [threads-routes.ts:169](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/threads-routes.ts#L169)
- `GET /api/threads/:id/state` · [threads-routes.ts:149](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/threads-routes.ts#L149)
- `PATCH /api/threads/:id` · [threads-routes.ts:341](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/threads-routes.ts#L341)
- `POST /api/threads` · [threads-routes.ts:76](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/threads-routes.ts#L76)
- `POST /api/threads/:id/messages` · [threads-routes.ts:228](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/threads-routes.ts#L228)
- `POST /api/threads/:id/presence` · [threads-routes.ts:106](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/threads-routes.ts#L106)
- `POST /api/threads/:id/presence/leave` · [threads-routes.ts:128](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/threads-routes.ts#L128)
- `POST /api/threads/:id/response-revisions` · [threads-routes.ts:179](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/threads-routes.ts#L179)
- `PUT /api/threads/:id` · [threads-routes.ts:286](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/threads-routes.ts#L286)

### Llamadas dentro de la app

- `GET /api/calls` · [calls.ts:125](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/calls.ts#L125)
- `GET /api/calls/options` · [calls.ts:128](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/calls.ts#L128)
- `POST /api/calls/ahead` · [calls.ts:251](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/calls.ts#L251)
- `POST /api/calls/brief` · [calls.ts:200](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/calls.ts#L200)
- `POST /api/calls/ear` · [calls.ts:235](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/calls.ts#L235)
- `POST /api/calls/face` · [calls.ts:209](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/calls.ts#L209)
- `POST /api/calls/hear` · [calls.ts:271](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/calls.ts#L271)
- `POST /api/calls/hearing` · [calls.ts:244](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/calls.ts#L244)
- `POST /api/calls/sample` · [calls.ts:191](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/calls.ts#L191)
- `POST /api/calls/speech` · [calls.ts:165](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/calls.ts#L165)
- `PUT /api/calls/agents/:key` · [calls.ts:156](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/calls.ts#L156)

### Vistas dentro del chat

- `GET /api/chat-views` · [chat-views.ts:15](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/routes/chat-views.ts#L15)
- `GET /api/chat-views/espera/:id` · [chat-views.ts:23](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/routes/chat-views.ts#L23)
- `GET /api/chat-views/espera/:id/vista` · [chat-views.ts:27](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/routes/chat-views.ts#L27)

### Conversación antigua

- `GET /api/conversation` · [app.ts:1887](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1887) **Sin pantalla.**
- `PUT /api/conversation` · [app.ts:1892](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1892) **Sin pantalla.**

### Hilo principal

- `GET /api/main-thread` · [app.ts:1877](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1877) **Sin pantalla.**

### Llamadas de teléfono

- `GET /api/voice/calls` · [voice-routes.ts:84](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/voice-routes.ts#L84)
- `GET /api/voice/calls/:id` · [voice-routes.ts:183](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/voice-routes.ts#L183)
- `GET /api/voice/status` · [voice-routes.ts:75](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/voice-routes.ts#L75)
- `POST /api/voice/calls` · [voice-routes.ts:92](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/voice-routes.ts#L92)

### Vistas

- `POST /api/views/resolve` · [views.ts:34](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/routes/views.ts#L34)

## Interruptores y ajustes

### Encienden una función

- `TRANSVERSAL_V3` · [estado.ts:27](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/estado.ts#L27): Pasar la conversación entre profesionales. **Enciende algo.**
- `TRANSVERSAL_V3_TENANTS` · [estado.ts:27](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/estado.ts#L27): En qué empresas se permite ese paso. **Enciende algo.**
- `VOICE_OUTBOUND_ENABLED` · [voice-routes.ts:80](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/voice-routes.ts#L80): Llamar por teléfono. Cuesta dinero. **Enciende algo.**

### Chat, voz y llamadas

- `AGNTIA_OIDO` · [config.ts:234](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L234)
- `AGNTIA_OIDO_KEY` · [config.ts:234](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L234)
- `AGNTIA_OIDO_URL` · [config.ts:234](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L234)
- `AGNTIA_VOZ` · [config.ts:233](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L233)
- `AGNTIA_VOZ_KEY` · [config.ts:233](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L233)
- `AGNTIA_VOZ_URL` · [config.ts:233](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L233)
- `ANAM_API_KEY` · [config.ts:235](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L235)
- `ANAM_AVATAR_ID` · [config.ts:239](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L239)
- `ANAM_AVATAR_ID_2` · [config.ts:239](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L239)
- `CALLS_AHEAD` · [anticipation.ts:9](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/anticipation.ts#L9)
- `CHAT_FIRST_BYTE_MS` · [conversation.ts:884](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/conversation.ts#L884) **Sin etiqueta.**
- `CHAT_MAIL_LIMIT` · [reading-tools.ts:31](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/reading-tools.ts#L31)
- `CHAT_RAG_HISTORY` · [conversation.ts:570](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/conversation.ts#L570)
- `CHAT_TOTAL_MS` · [conversation.ts:885](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/conversation.ts#L885) **Sin etiqueta.**
- `ELEVENLABS_API_KEY` · [config.ts:232](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L232)
- `ELEVENLABS_VOICE_ID` · [config.ts:236](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L236)
- `SIMLI_API_KEY` · [config.ts:237](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L237)
- `SIMLI_FACE_ID` · [config.ts:238](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L238)
- `VAPI_API_KEY` · [config.ts:241](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L241)
- `VAPI_ASSISTANT_ID` · [config.ts:242](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L242)
- `VAPI_PHONE_NUMBER_ID` · [voice-routes.ts:71](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/voice-routes.ts#L71)
- `VITE_CHAT_UX_V2` · [ChatPanel.tsx:19](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/web/src/components/ChatPanel.tsx#L19) **Sin etiqueta.**
