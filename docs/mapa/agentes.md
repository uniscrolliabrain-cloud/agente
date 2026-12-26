# Agentes

Parte del [mapa de Agntia](../MAPA.md). 78 piezas, con enlaces fijados a [`a33b6f0e9`](https://github.com/uniscrolliabrain-cloud/agente/tree/a33b6f0e96af85fb079904fc21a17d84df312006) (26-12-2026). Sin marca, el código usa la pieza; no significa que se haya probado a mano. «Sin pantalla»: la app no llama a esa ruta. «Sin etiqueta»: la variable no está explicada en ningún manual.

## Agentes

- LAIA · [persona.json](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/clientes/agntia/personas/laia/persona.json): Coordina tu día y atiende.
- Marcos · [persona.json](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/clientes/agntia/personas/marcos/persona.json): Comercial: oportunidades y propuestas.
- Pedro · [persona.json](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/clientes/agntia/personas/pedro/persona.json): Tecnología: implanta los pilotos.
- Juan · [persona.json](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/clientes/agntia/personas/juan/persona.json): Administración y legal.
- Antonio · [persona.json](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/clientes/agntia/personas/antonio/persona.json): Finanzas: cobros y margen.
- Carla · [persona.json](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/clientes/agntia/personas/carla/persona.json): Redes y comunidad.
- Ana · [persona.json](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/clientes/agntia/personas/ana-publicista/persona.json): Publicidad y lanzamientos.
- Gonzo · [persona.json](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/clientes/agntia/personas/lucas/persona.json): Creación de videojuegos. Su carpeta se llama lucas.

## Capacidades: lo que saben hacer

- `sprint_context` · [bootstrap.ts:58](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/bootstrap.ts#L58): Preparar el contexto de un sprint.
- `sprint_model` · [bootstrap.ts:59](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/bootstrap.ts#L59): Pensar un sprint.
- `sprint_check` · [bootstrap.ts:60](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/bootstrap.ts#L60): Revisar un sprint.
- `sprint_save` · [bootstrap.ts:61](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/bootstrap.ts#L61): Guardar un sprint.

## Cajones: dónde se guarda

- `actor-organizations` · [graph.ts:143](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/graph.ts#L143): Organigrama de los profesionales. **A medias.**
- `human-professional-profiles` · [professional-profile.ts:68](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/actors/professional-profile.ts#L68): Ficha profesional de una persona. **A medias.**
- `runtime-checkpoints` · [runtime.ts:134](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/runtime.ts#L134): Punto guardado para seguir tras un corte. **A medias.**
- `actor-activation-heads` · [activation.ts:165](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/activation.ts#L165) y [actor-knowledge.ts:73](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/actor-knowledge.ts#L73) y [viva-actor-publication.ts:64](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/lib/viva-actor-publication.ts#L64): Qué versión de cada profesional está activa.
- `actor-activation-receipts` · [activation.ts:179](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/activation.ts#L179) y [actor-knowledge.ts:74](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/actor-knowledge.ts#L74) y [viva-actor-publication.ts:65](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/lib/viva-actor-publication.ts#L65): Prueba de cada activación.
- `actor-import-plans` · [actor-knowledge.ts:72](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/actor-knowledge.ts#L72) y [viva-actor-publication.ts:27](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/lib/viva-actor-publication.ts#L27) y [provision-vertical-slice.ts:494](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/provision-vertical-slice.ts#L494): Plan para dar de alta profesionales.
- `actor-professional-context-history` · [viva-actor-publication.ts:80](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/lib/viva-actor-publication.ts#L80): Versiones anteriores de la ficha de un profesional.
- `actor-professional-contexts` · [activation.ts:158](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/activation.ts#L158) y [gift.ts:123](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gift.ts#L123) y [actor-knowledge.ts:75](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/actor-knowledge.ts#L75): Lo que sabe de sí mismo cada profesional.
- `actor-professional-rag-bindings` · [professional-rag-bindings.ts:99](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/professional-rag-bindings.ts#L99): Qué documentos son de cada profesional.
- `actor-publications` · [activation.ts:66](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/activation.ts#L66) y [actor-knowledge.ts:71](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/actor-knowledge.ts#L71) y [viva-actor-publication.ts:38](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/lib/viva-actor-publication.ts#L38): Profesionales publicados.
- `agent-artifacts` · [service.ts:2249](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/service.ts#L2249) y [projects-routes.ts:138](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/projects-routes.ts#L138) y [seed-acme.ts:299](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/seed-acme.ts#L299): Cosas producidas por los agentes.
- `agent-roles` · [knowledge-capture.ts:50](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/knowledge-capture.ts#L50) y [build-applier.ts:160](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/build-applier.ts#L160) y [routes.ts:520](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/routes.ts#L520): Los roles y lo que permite cada uno.
- `agent-settings` · [service.ts:1115](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/service.ts#L1115) y [routes.ts:536](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/routes.ts#L536) y [model.ts:438](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/model.ts#L438): Ajustes de cada agente.
- `persona-instances` · [activation.ts:157](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/activation.ts#L157) y [personas-bootstrap.ts:63](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/personas-bootstrap.ts#L63) y [gift.ts:66](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gift.ts#L66): Los agentes dados de alta en la empresa.
- `professional-days` · [professional-brief.ts:99](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/professional-brief.ts#L99) y [professional-routes.ts:42](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/professional-routes.ts#L42) y [cargar-historias.ts:51](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/cargar-historias.ts#L51): El día de trabajo de cada profesional.
- `professional-dossiers` · [knowledge.ts:143](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/cognition/v2/knowledge.ts#L143) y [team-tool.ts:24](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/team-tool.ts#L24): Carpeta de cada profesional.
- `professional-memories` · [professional-memories.ts:39](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/professional-memories.ts#L39) y [professional-brief.ts:101](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/professional-brief.ts#L101) y [sprint-runtime.ts:203](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/sprint-runtime.ts#L203): Recuerdos de cada profesional.
- `professional-sprints` · [sprint-proposals.ts:146](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/sprint-proposals.ts#L146) y [professional-brief.ts:100](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/professional-brief.ts#L100) y [waiting-cards.ts:40](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/views/waiting-cards.ts#L40): Los sprints.
- `professional-stories` · [professional-routes.ts:105](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/professional-routes.ts#L105) y [professional-brief.ts:98](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/professional-brief.ts#L98): La historia de cada profesional.
- `skill-packages` · [marketplace.ts:31](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/skills/marketplace.ts#L31): Paquetes de habilidades.
- `skills` · [routes.ts:40](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/skills/routes.ts#L40) y [model.ts:477](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/model.ts#L477) y [sop-executor.ts:1388](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/sop-executor.ts#L1388): Habilidades.
- `sprint-proposals` · [sprint-proposals.ts:99](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/sprint-proposals.ts#L99): Propuestas que salen de un sprint.
- `sprint-vivido` · [professional-memories.ts:72](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/professional-memories.ts#L72) y [sprint-runtime.ts:211](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/sprint-runtime.ts#L211): Lo que un agente vivió en un sprint.

## Avisos: qué ha pasado

- `actor.activation.changed` · [activation.ts:258](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/activation.ts#L258): Un profesional se activa o se apaga.
- `agent.runtime_completed` · [runtime.ts:80](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/runtime.ts#L80): Un agente termina.
- `agent.runtime_failed` · [runtime.ts:99](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/runtime.ts#L99): Un agente falla.
- `agent.runtime_spawned` · [runtime.ts:58](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/runtime.ts#L58): Un agente empieza.

## Rutas: lo que la app pide

### Habilidades

- `DELETE /api/skills/:id` · [routes.ts:56](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/skills/routes.ts#L56)
- `GET /api/skills` · [routes.ts:29](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/skills/routes.ts#L29)
- `GET /api/skills/:id` · [routes.ts:31](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/skills/routes.ts#L31)
- `POST /api/skills` · [routes.ts:37](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/skills/routes.ts#L37)
- `POST /api/skills/:id/install` · [routes.ts:64](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/skills/routes.ts#L64)
- `PUT /api/skills/:id` · [routes.ts:44](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/skills/routes.ts#L44)

### Los profesionales

- `GET /api/agent-personas` · [routes.ts:100](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/routes.ts#L100)
- `GET /api/agent-personas/:a/attention-pairs/:b` · [routes.ts:242](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/routes.ts#L242) **Sin pantalla.**
- `GET /api/agent-personas/:id` · [routes.ts:130](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/routes.ts#L130)
- `GET /api/agent-personas/:id/activity` · [routes.ts:279](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/routes.ts#L279) **Sin pantalla.**
- `GET /api/agent-personas/:id/attention` · [routes.ts:217](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/routes.ts#L217)
- `GET /api/agent-personas/:id/node` · [routes.ts:262](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/routes.ts#L262)
- `GET /api/agent-personas/all/nodes` · [routes.ts:170](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/routes.ts#L170) **Sin pantalla.**
- `POST /api/agent-personas/laia/automations/:automationId/chat` · [routes.ts:49](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/routes.ts#L49)
- `POST /api/agent-personas/refresh-stats` · [routes.ts:194](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/routes.ts#L194) **Sin pantalla.**

### Informes, sprints e historia de cada profesional

- `GET /api/profesionales` · [professional-routes.ts:38](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/professional-routes.ts#L38)
- `GET /api/profesionales/:person` · [professional-routes.ts:67](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/professional-routes.ts#L67)
- `GET /api/profesionales/:person/informes/:id` · [professional-routes.ts:90](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/professional-routes.ts#L90)
- `GET /api/profesionales/propuestas` · [professional-routes.ts:54](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/professional-routes.ts#L54)
- `POST /api/profesionales/:person/historia/validar` · [professional-routes.ts:111](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/professional-routes.ts#L111)
- `POST /api/profesionales/propuestas/:id/:decision{guardar|descartar|deshacer}` · [professional-routes.ts:60](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/professional-routes.ts#L60)
- `PUT /api/profesionales/:person/historia` · [professional-routes.ts:100](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/professional-routes.ts#L100)

### Activar profesionales

- `POST /api/actor-activation/apply` · [app.ts:1596](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1596)
- `POST /api/actor-activation/decisions` · [app.ts:1591](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1591)
- `POST /api/actor-activation/requests` · [app.ts:1586](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1586)

## Interruptores y ajustes

### Encienden una función

- `SPRINTS_RUNTIME` · [professional-sprints.ts:12](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/professional-sprints.ts#L12): Los agentes lanzan sus sprints a su hora. **Enciende algo.**

### Agentes

- `AGENT_BACKEND` · [config.ts:182](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L182)
- `AGENT_MAX_STEPS` · [conversation.ts:873](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/conversation.ts#L873)
- `AGENT_PAUSE_AFTER_MINUTES` · [user-presence.ts:1](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/user-presence.ts#L1)
- `AGENT_TOKEN` · [config.ts:212](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L212)
- `AGENT_URL` · [config.ts:211](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L211)
- `EXAMEN_DATABASE_URL` · [examen-real.ts:3](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/examen-real.ts#L3) **Sin etiqueta.**
- `EXAMEN_INFORME` · [examen-real.ts:56](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/examen-real.ts#L56) **Sin etiqueta.**
- `EXAMEN_TOPE_TOKENS` · [examen-real.ts:5](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/examen-real.ts#L5) **Sin etiqueta.**
- `PMV_DATA_DIR` · [pmv-agentes.ts:55](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/pmv-agentes.ts#L55) **Sin etiqueta.**
- `PMV_EMAIL` · [pmv-agentes.ts:178](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/pmv-agentes.ts#L178) **Sin etiqueta.**
- `PMV_EMPRESA` · [pmv-agentes.ts:12](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/pmv-agentes.ts#L12) **Sin etiqueta.**
- `PMV_PORT` · [pmv-agentes.ts:91](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/pmv-agentes.ts#L91) **Sin etiqueta.**
- `PMV_TENANT` · [pmv-agentes.ts:57](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/pmv-agentes.ts#L57) **Sin etiqueta.**
