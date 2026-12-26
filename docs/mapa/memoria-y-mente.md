# Memoria y mente

Parte del [mapa de Agntia](../MAPA.md). 137 piezas, con enlaces fijados a [`a33b6f0e9`](https://github.com/uniscrolliabrain-cloud/agente/tree/a33b6f0e96af85fb079904fc21a17d84df312006) (26-12-2026). Sin marca, el código usa la pieza; no significa que se haya probado a mano. «Sin pantalla»: la app no llama a esa ruta. «Sin etiqueta»: la variable no está explicada en ningún manual.

## Capacidades: lo que saben hacer

- `recall_memory` · [bootstrap.ts:42](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/bootstrap.ts#L42): Recordar.
- `llm_generate` · [bootstrap.ts:43](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/bootstrap.ts#L43): Escribir con un modelo.
- `extract_knowledge_recording` · [knowledge-recording-runtime.ts:7](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/knowledge-recording-runtime.ts#L7): Sacar conocimiento de un vídeo.

## Funciones

- Historia desde los documentos · [narrative-extraction.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/longitudinal/narrative-extraction.ts): Sacar la historia de alguien de sus papeles. Falta conectarlo. **A medias.**

## Cajones: dónde se guarda

- `company-method-heads` · [learning.ts:28](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/learning.ts#L28) y [notebook.ts:18](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/notebook.ts#L18) y [snapshots.ts:27](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/snapshots.ts#L27): El método de trabajo confirmado de la empresa. **A medias.**
- `company-method-revisions` · [notebook.ts:20](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/observation/notebook.ts#L20): Versiones anteriores de ese método. **A medias.**
- `procedures` · [adapters.ts:68](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/authority/adapters.ts#L68): Recetas que Slow podría proponer. **A medias.**
- `verifier-fewshots` · [llm-verifier.ts:135](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/verification/llm-verifier.ts#L135): Ejemplos para que el verificador juzgue mejor. **A medias.**
- `chromatic-ontology-v2` · [ontology-registry.ts:18](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/chromatic/ontology-registry.ts#L18): Etiquetas de color que ayudan a elegir recuerdos.
- `cognition-cards` · [card-store.ts:90](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/cognition/card-store.ts#L90) y [legacy-backfill.ts:29](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/legacy-backfill.ts#L29): Tarjetas de conocimiento.
- `cognition-v2-business-receipts` · [business-read.ts:44](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/business-read.ts#L44): Prueba de los datos de empresa usados en una respuesta.
- `cognitive-thoughts` · [store-store.ts:124](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/graph/store-store.ts#L124) y [legacy-backfill.ts:111](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/legacy-backfill.ts#L111) y [graph.ts:178](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/graph.ts#L178): Los pensamientos del kernel.
- `cognitive-turn-thought-indexes` · [store-store.ts:169](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/graph/store-store.ts#L169): Índice para encontrar pensamientos rápido.
- `cognitive-turns` · [store-store.ts:73](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/graph/store-store.ts#L73): Cada vuelta de pensar y contestar.
- `failure-lessons` · [observer.ts:100](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/learning/observer.ts#L100): Lo que falló la última vez.
- `kernel-audit-index` · [audit-consumer.ts:18](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/subscribers/audit-consumer.ts#L18) y [status.ts:18](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/subscribers/status.ts#L18) y [kernel-routes.ts:287](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L287): Índice de decisiones del kernel.
- `kernel-operation-lock` · [app.ts:402](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L402): Evita hacer dos veces la misma operación.
- `kernel-promotion-receipts` · [service.ts:3016](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/service.ts#L3016): Prueba de lo que pasó a ser oficial.
- `kernel-thought-index` · [thought-consumer.ts:29](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/subscribers/thought-consumer.ts#L29) y [status.ts:16](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/subscribers/status.ts#L16) y [kernel-routes.ts:285](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L285): Índice de pensamientos.
- `kernel-turn-index` · [turn-consumer.ts:17](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/subscribers/turn-consumer.ts#L17) y [turn-index-query.ts:24](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/subscribers/turn-index-query.ts#L24) y [status.ts:17](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/subscribers/status.ts#L17): Índice de vueltas.
- `learning-confirmed-successes` · [observer.ts:55](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/learning/observer.ts#L55): Trabajos que salieron bien, para aprender.
- `learning-facts` · [observer.ts:83](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/learning/observer.ts#L83) y [engine.ts:143](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/context/engine.ts#L143): Hechos aprendidos.
- `learning-observation` · [observer.ts:42](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/learning/observer.ts#L42): Observaciones para aprender.
- `learning-observations` · [observer.ts:43](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/learning/observer.ts#L43): Repeticiones vistas, para aprender.
- `learning-patterns` · [observer.ts:131](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/learning/observer.ts#L131): Costumbres detectadas.
- `memories` · [memory.ts:402](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/memory.ts#L402) y [conversation.ts:447](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/conversation.ts#L447) y [service.ts:1065](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/service.ts#L1065): Los recuerdos.
- `memory-doubts` · [doubts.ts:29](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/doubts.ts#L29) y [estado.ts:59](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/estado.ts#L59): Dudas que un agente te pregunta antes de recordar.
- `meta-hint-ack` · [meta-hints-store.ts:55](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/feedback/meta-hints-store.ts#L55): Avisos internos ya atendidos.
- `meta-hints` · [meta-hints-store.ts:38](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/feedback/meta-hints-store.ts#L38) y [kernel-routes.ts:289](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L289): Avisos que el sistema se da a sí mismo.
- `ontology-approval-decisions` · [card-ontology.ts:27](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/chromatic/card-ontology.ts#L27): Etiquetas de conocimiento que has aprobado.
- `ontology-approval-revocations` · [card-ontology.ts:20](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/chromatic/card-ontology.ts#L20): Etiquetas que has retirado.
- `pattern-candidate-links` · [pattern-drafts.ts:26](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/execution/pattern-drafts.ts#L26): Une lo repetido con su posible receta.
- `pattern-drafts` · [pattern-drafts.ts:45](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/execution/pattern-drafts.ts#L45) y [pattern-publication.ts:26](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/execution/pattern-publication.ts#L26): Borradores de receta sacados de la repetición.
- `pattern-publications` · [pattern-publication.ts:45](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/execution/pattern-publication.ts#L45) y [service.ts:2857](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/service.ts#L2857) y [sop-executor.ts:297](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/sop-executor.ts#L297): Recetas aprendidas ya publicadas.
- `prepared-knowledge` · [knowledge.ts:95](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/knowledge.ts#L95): Conocimiento listo para usar en una respuesta.
- `private-memories` · [memory.ts:366](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/memory.ts#L366): Recuerdos privados de una persona.
- `procedural-learning` · [observer.ts:163](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/learning/observer.ts#L163) y [pattern-drafts.ts:17](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/execution/pattern-drafts.ts#L17): Aprendizaje de cómo se hacen las cosas.
- `profile-facts` · [memory.ts:110](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/memory.ts#L110): Datos que se saben de ti.
- `rag-chunks` · [rag.ts:416](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/rag.ts#L416) y [memory.ts:469](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/memory.ts#L469) y [rag-routes.ts:26](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/rag-routes.ts#L26): Trozos de documento preparados para buscar.
- `rag-ingest-fences` · [rag.ts:393](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/rag.ts#L393): Evita leer dos veces el mismo documento.
- `rag-sources` · [rag.ts:440](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/rag.ts#L440) y [files.ts:293](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/files.ts#L293) y [media-routes.ts:66](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/media-routes.ts#L66): Documentos que alimentan el conocimiento.

## Avisos: qué ha pasado

- `verification.disagreement` · [types.ts:122](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/events/types.ts#L122): El verificador no está de acuerdo. **A medias.**
- `verification.executed` · [types.ts:121](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/events/types.ts#L121): Se verifica una respuesta. **A medias.**
- `cognition.card.created` · [model.ts:705](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/model.ts#L705): Nueva tarjeta de conocimiento.
- `cognition.card.injected` · [conversation.ts:700](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/conversation.ts#L700): Tarjeta usada en una respuesta.
- `cognition.v2.prompt.rendered` · [prompts.ts:167](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/prompts.ts#L167): Lo que se le dio a leer al modelo.
- `cognition.v2.record.proposed` · [doubts.ts:91](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/doubts.ts#L91): Slow propone un recuerdo.
- `cognition.v2.slow.status` · [slow.ts:88](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/slow.ts#L88): En qué anda Slow.
- `cognition.v2.source.revoked` · [rag.ts:125](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/rag.ts#L125): Una fuente deja de valer.
- `cognition.v2.turn.admitted` · [human-turns.ts:30](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/human-turns.ts#L30): Mensaje tuyo aceptado.
- `context.assembled` · [engine.ts:193](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/context/engine.ts#L193): Contexto preparado para contestar.
- `kernel.thought.action` · [bus-emitter.ts:17](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/subscribers/bus-emitter.ts#L17): Pensamiento: hacer.
- `kernel.thought.critic` · [bus-emitter.ts:20](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/subscribers/bus-emitter.ts#L20): Pensamiento: criticar.
- `kernel.thought.delegation` · [bus-emitter.ts:21](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/subscribers/bus-emitter.ts#L21): Pensamiento: pasar a otro.
- `kernel.thought.reflection` · [bus-emitter.ts:19](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/subscribers/bus-emitter.ts#L19): Pensamiento: repasar.
- `kernel.thought.response` · [bus-emitter.ts:18](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/subscribers/bus-emitter.ts#L18): Pensamiento: contestar.
- `kernel.turn.opened` · [bus-emitter.ts:36](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/subscribers/bus-emitter.ts#L36): Empieza una vuelta.
- `sop.pattern.activated` · [pattern-publication.ts:82](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/execution/pattern-publication.ts#L82): Receta aprendida puesta en marcha.

## Rutas: lo que la app pide

### Buscar en el conocimiento

- `DELETE /api/rag/source/:id` · [rag-routes.ts:121](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/rag-routes.ts#L121)
- `GET /api/rag/search` · [rag-routes.ts:82](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/rag-routes.ts#L82)
- `GET /api/rag/sources` · [rag-routes.ts:23](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/rag-routes.ts#L23)
- `GET /api/rag/status` · [rag-routes.ts:58](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/rag-routes.ts#L58)
- `POST /api/rag/ingest` · [rag-routes.ts:65](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/rag-routes.ts#L65)
- `POST /api/rag/reingest/:id` · [rag-routes.ts:103](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/rag-routes.ts#L103)

### Tarjetas de conocimiento

- `GET /api/cognition/cards` · [cognition-routes.ts:33](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/cognition-routes.ts#L33) **Sin pantalla.**
- `POST /api/cognition/cards/:id/useful` · [cognition-routes.ts:46](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/cognition-routes.ts#L46) **Sin pantalla.**

### Mirar dentro de la mente

- `GET /api/kernel/audit` · [kernel-routes.ts:365](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L365) **Sin pantalla.**
- `GET /api/kernel/audit/by-action/:action` · [kernel-routes.ts:261](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L261) **Sin pantalla.**
- `GET /api/kernel/audit/verify` · [kernel-routes.ts:416](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L416) **Sin pantalla.**
- `GET /api/kernel/graph/neighbors` · [kernel-routes.ts:450](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L450) **Sin pantalla.**
- `GET /api/kernel/indexes/summary` · [kernel-routes.ts:280](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L280) **Sin pantalla.**
- `GET /api/kernel/meta-hints` · [kernel-routes.ts:304](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L304) **Sin pantalla.**
- `GET /api/kernel/meta-hints/by-turn/:turnId` · [kernel-routes.ts:199](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L199) **Sin pantalla.**
- `GET /api/kernel/meta-hints/pending` · [kernel-routes.ts:187](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L187) **Sin pantalla.**
- `GET /api/kernel/metrics-summary` · [kernel-routes.ts:167](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L167) **Sin pantalla.**
- `GET /api/kernel/personas` · [kernel-routes.ts:336](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L336) **Sin pantalla.**
- `GET /api/kernel/personas/count` · [kernel-routes.ts:316](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L316) **Sin pantalla.**
- `GET /api/kernel/snapshot-by-tenant/:tenantId` · [kernel-routes.ts:251](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L251) **Sin pantalla.**
- `GET /api/kernel/snapshot/export` · [kernel-routes.ts:389](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L389) **Sin pantalla.**
- `GET /api/kernel/state-transitions/recent` · [kernel-routes.ts:239](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L239) **Sin pantalla.**
- `GET /api/kernel/subscribers/status` · [kernel-routes.ts:179](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L179) **Sin pantalla.**
- `GET /api/kernel/turns` · [kernel-routes.ts:62](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L62) **Sin pantalla.**
- `GET /api/kernel/turns-index/recent` · [kernel-routes.ts:154](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L154) **Sin pantalla.**
- `GET /api/kernel/turns/:turnId` · [kernel-routes.ts:92](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L92) **Sin pantalla.**
- `GET /api/kernel/turns/:turnId/present` · [kernel-routes.ts:123](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L123) **Sin pantalla.**
- `GET /api/kernel/turns/by-persona/:personaId` · [kernel-routes.ts:353](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L353) **Sin pantalla.**
- `POST /api/kernel/indexes/purge` · [kernel-routes.ts:224](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L224) **Sin pantalla.**
- `POST /api/kernel/meta-hints/:id/consume` · [kernel-routes.ts:211](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L211) **Sin pantalla.**
- `POST /api/kernel/snapshot/import` · [kernel-routes.ts:401](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L401) **Sin pantalla.**
- `POST /api/kernel/turns/reconcile` · [kernel-routes.ts:438](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel-routes.ts#L438) **Sin pantalla.**

## Interruptores y ajustes

### Encienden una función

- `COGNITION_V2_EMBEDDED_WORKER` · [estado.ts:17](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/estado.ts#L17): Slow toma notas de fondo. **Enciende algo.**
- `COGNITION_V2_LONGITUDINAL_ENABLED` · [runtime.ts:237](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/runtime.ts#L237): Guardar tus palabras exactas para citarlas. **Enciende algo.**
- `COGNITION_V2_PERSONA_TENANTS` · [estado.ts:16](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/estado.ts#L16): Los profesionales usan la mente nueva. **Enciende algo.**
- `COGNITION_V2_SLOW_ALONE_PER_DAY` · [runtime.ts:276](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/runtime.ts#L276): Slow trabaja sin ti. Gasta modelo. **Enciende algo.**
- `COGNITION_V2_SLOW_EXECUTORS` · [app.ts:184](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L184): Slow te manda borradores a revisar. **Enciende algo.**
- `COGNITION_V2_TENANTS` · [estado.ts:16](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/estado.ts#L16): LAIA también en la mente nueva. Aún no. **Enciende algo.**
- `JEV_TENANTS` · [estado.ts:29](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/estado.ts#L29): JEV ordena las notas. **Enciende algo.**

### Modelos y memoria

- `AGENTE_KERNEL_STORE` · [index.ts:25](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/index.ts#L25)
- `ANTHROPIC_API_KEY` · [agent.ts:27](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/agent.ts#L27)
- `COGNITION_V2_EXTERNAL_WORKER` · [estado.ts:17](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/estado.ts#L17) **Sin etiqueta.**
- `CONTEXT_EVENT_LIMIT` · [engine.ts:72](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/context/engine.ts#L72)
- `EMBEDDINGS_LLM_API_KEY` · [embeddings.ts:12](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/embeddings.ts#L12)
- `EMBEDDINGS_LLM_BASE_URL` · [embeddings.ts:13](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/embeddings.ts#L13)
- `EMBEDDINGS_LLM_MODEL` · [embeddings.ts:13](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/embeddings.ts#L13)
- `FAST_CALLS_PER_HOUR` · [config.ts:256](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L256)
- `FAST_LLM_API_KEY` · [inference.ts:91](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/inference.ts#L91)
- `FAST_LLM_MODEL` · [inference.ts:91](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/inference.ts#L91)
- `FAST_LLM_PROVIDER` · [inference.ts:91](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/inference.ts#L91)
- `GEMINI_API_KEY` · [config.ts:12](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L12)
- `GEMINI_MODEL` · [config.ts:158](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L158)
- `GOOGLE_API_KEY` · [config.ts:10](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L10)
- `JEV_API_KEY` · [jev-classifier.ts:126](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/jev-classifier.ts#L126)
- `JEV_CALLS_PER_DAY` · [jev-composition.ts:16](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/jev-composition.ts#L16)
- `JEV_MODEL` · [jev-classifier.ts:129](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/jev-classifier.ts#L129)
- `JEV_OPENROUTER_API_KEY` · [jev-classifier.ts:126](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/jev-classifier.ts#L126)
- `KERNEL_AUDIT_MAX_LIST` · [store-store.ts:27](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/audit/store-store.ts#L27)
- `KNOWLEDGE_RECORDING_LLM_API_KEY` · [env-resolver.ts:115](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/config/env-resolver.ts#L115)
- `KNOWLEDGE_RECORDING_LLM_MODEL` · [env-resolver.ts:112](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/config/env-resolver.ts#L112)
- `LEARNING_FACTS_TTL_MS` · [engine.ts:150](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/context/engine.ts#L150)
- `LLM_BULKHEAD_PER_PROVIDER` · [model-chain.ts:170](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/model-chain.ts#L170)
- `LLM_COST_EUR_PER_1K_TOKENS` · [service.ts:2607](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/service.ts#L2607)
- `LLM_FIRST_BYTE_MS` · [config.ts:268](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L268)
- `LLM_GLOBAL_MS` · [config.ts:269](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L269)
- `MODEL` · [config.ts:158](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L158)
- `MODEL_FALLBACK` · [config.ts:167](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L167)
- `OPENAI_API_KEY` · [config.ts:11](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L11)
- `OPENAI_BASE_URL` · [config.ts:11](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L11)
- `OPENROUTER_API_KEY` · [estado.ts:29](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/estado.ts#L29)
- `OPEN_ROUTER_API_KEY` · [config.ts:12](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L12)
- `OPEN_ROUTER_MODEL` · [config.ts:174](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L174)
- `RAG_CHUNK_OVERLAP` · [rag.ts:15](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/rag.ts#L15)
- `RAG_CHUNK_SIZE` · [rag.ts:14](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/rag.ts#L14)
- `RAG_MAX_CHUNKS_PER_SOURCE` · [rag.ts:23](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/rag.ts#L23)
- `RAG_SEARCH_PAGE_SIZE` · [rag.ts:25](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/rag.ts#L25)
- `RAG_VECTOR_DIMENSIONS` · [embeddings.ts:9](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/embeddings.ts#L9)
- `SLOW_CALLS_PER_HOUR` · [config.ts:257](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L257)
- `VITE_KNOWLEDGE_PILOT` · [CommandPalette.tsx:128](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/web/src/components/CommandPalette.tsx#L128) **Sin etiqueta.**
