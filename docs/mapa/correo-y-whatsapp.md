# Correo y WhatsApp

Parte del [mapa de Agntia](../MAPA.md). 91 piezas, con enlaces fijados a [`a33b6f0e9`](https://github.com/uniscrolliabrain-cloud/agente/tree/a33b6f0e96af85fb079904fc21a17d84df312006) (26-12-2026). Sin marca, el código usa la pieza; no significa que se haya probado a mano. «Sin pantalla»: la app no llama a esa ruta. «Sin etiqueta»: la variable no está explicada en ningún manual.

## Capacidades: lo que saben hacer

- `read_mail_thread` · [bootstrap.ts:24](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/bootstrap.ts#L24): Leer un correo.
- `prepare_email` · [bootstrap.ts:35](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/bootstrap.ts#L35): Preparar un correo para aprobar.
- `send_email` · [bootstrap.ts:186](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/bootstrap.ts#L186): Enviar un correo aprobado.
- `send_whatsapp` · [bootstrap.ts:187](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/bootstrap.ts#L187): Enviar un WhatsApp aprobado.

## Cajones: dónde se guarda

- `drafts` · [app.ts:1861](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1861): Borradores.
- `mail` · [workspace.ts:284](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/workspace.ts#L284) y [actions.ts:1189](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/actions.ts#L1189) y [sop-triggers.ts:180](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/sop-triggers.ts#L180): Correo de Gmail leído.
- `mail-boxes` · [service.ts:68](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/service.ts#L68): Buzones propios.
- `mail-drafts` · [service.ts:264](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/service.ts#L264): Borradores de correo.
- `mail-files` · [service.ts:225](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/service.ts#L225): Adjuntos.
- `mail-messages` · [service.ts:373](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/service.ts#L373): Mensajes.
- `mail-outbox` · [service.ts:306](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/service.ts#L306): Correos por salir.
- `mail-prefs` · [service.ts:96](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/service.ts#L96): Preferencias del correo.
- `mail-refs` · [service.ts:393](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/service.ts#L393): Enlaza respuestas con su conversación.
- `mail-senders` · [service.ts:201](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/service.ts#L201): Remitentes conocidos.
- `mail-templates` · [service.ts:105](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/service.ts#L105): Plantillas.
- `mail-texts` · [service.ts:395](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/service.ts#L395): Texto de los correos para buscar.
- `mail-threads` · [service.ts:188](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/service.ts#L188): Conversaciones de correo.
- `notification-prefs` · [notification-prefs.ts:49](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/notification-prefs.ts#L49) y [bus.ts:312](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/events/bus.ts#L312) y [notifications.ts:52](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/events/consumers/notifications.ts#L52): Qué avisos quieres.
- `notifications` · [bus.ts:319](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/events/bus.ts#L319) y [notifications-consumer.ts:31](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/subscribers/notifications-consumer.ts#L31) y [notifications.ts:54](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/events/consumers/notifications.ts#L54): Avisos.
- `resend-delivery-event` · [resend-delivery.ts:76](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/resend-delivery.ts#L76): Si un correo llegó o rebotó.
- `resend-delivery-route` · [resend-delivery.ts:30](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/resend-delivery.ts#L30): A quién pertenece cada aviso de entrega.
- `whatsapp-connections` · [whatsapp-outbound.ts:119](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/whatsapp-outbound.ts#L119) y [seed-acme.ts:382](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/seed-acme.ts#L382): Números de WhatsApp conectados.
- `whatsapp-drafts` · [work-tools.ts:75](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/work-tools.ts#L75) y [whatsapp-outbound.ts:157](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/whatsapp-outbound.ts#L157) y [seed-acme.ts:383](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/seed-acme.ts#L383): Borradores de WhatsApp.
- `whatsapp-inbox` · [whatsapp-inbound.ts:147](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/whatsapp-inbound.ts#L147) y [whatsapp-outbound.ts:218](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/whatsapp-outbound.ts#L218) y [seed-acme.ts:384](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/seed-acme.ts#L384): WhatsApp recibidos.
- `whatsapp-outbound-operations` · [whatsapp-outbound.ts:291](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/whatsapp-outbound.ts#L291): WhatsApp por salir.

## Avisos: qué ha pasado

- `email.received` · [commands.ts:46](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/packages/workspaces/01-gmail/src/application/commands.ts#L46): Llega un correo.
- `email.sent` · [commands.ts:57](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/packages/workspaces/01-gmail/src/application/commands.ts#L57): Sale un correo.

## Rutas: lo que la app pide

### Correo propio

- `DELETE /api/correo/:buzon/borradores/:id` · [routes.ts:66](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L66)
- `DELETE /api/correo/:buzon/hilos/:id` · [routes.ts:62](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L62)
- `DELETE /api/correo/plantillas/:id` · [routes.ts:50](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L50)
- `GET /api/correo` · [routes.ts:42](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L42)
- `GET /api/correo/:buzon/adjuntos/:id` · [routes.ts:76](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L76)
- `GET /api/correo/:buzon/hilos/:id` · [routes.ts:60](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L60)
- `GET /api/correo/borradores` · [routes.ts:56](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L56)
- `GET /api/correo/hilos` · [routes.ts:52](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L52)
- `GET /api/correo/plantillas` · [routes.ts:48](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L48)
- `PATCH /api/correo/:buzon/borradores/:id` · [routes.ts:65](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L65)
- `PATCH /api/correo/:buzon/hilos` · [routes.ts:61](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L61)
- `PATCH /api/correo/buzones/:buzon` · [routes.ts:46](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L46)
- `POST /api/correo/:buzon/adjuntos` · [routes.ts:71](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L71)
- `POST /api/correo/:buzon/ayuda` · [routes.ts:69](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L69)
- `POST /api/correo/:buzon/borradores` · [routes.ts:64](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L64)
- `POST /api/correo/:buzon/borradores/:id/deshacer` · [routes.ts:68](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L68)
- `POST /api/correo/:buzon/borradores/:id/enviar` · [routes.ts:67](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L67)
- `POST /api/correo/buzones` · [routes.ts:45](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L45)
- `POST /api/correo/entrada` · [routes.ts:12](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L12)
- `POST /api/correo/preparar` · [routes.ts:43](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L43)
- `PUT /api/correo/asistente` · [routes.ts:44](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L44)
- `PUT /api/correo/plantillas/:id` · [routes.ts:49](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/mail/routes.ts#L49)

### Borradores

- `GET /api/drafts` · [app.ts:1853](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1853) **Sin pantalla.**
- `POST /api/drafts` · [app.ts:1854](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1854) **Sin pantalla.**

### Correo de Gmail

- `GET /api/mail/threads/:id` · [app.ts:1775](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1775) **Sin pantalla.**
- `POST /api/mail/import-attachment` · [app.ts:1948](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1948) **Sin pantalla.**

### Avisos

- `GET /api/notifications/prefs` · [notification-prefs.ts:35](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/notification-prefs.ts#L35) **Sin pantalla.**
- `GET /api/notifications/stream` · [notifications-stream.ts:17](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/notifications-stream.ts#L17) y [notifications-stream.ts:47](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/notifications-stream.ts#L47)
- `PUT /api/notifications/prefs` · [notification-prefs.ts:44](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/notification-prefs.ts#L44) **Sin pantalla.**

### WhatsApp

- `GET /api/whatsapp/connection` · [whatsapp-routes.ts:152](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/whatsapp-routes.ts#L152)
- `GET /api/whatsapp/drafts` · [whatsapp-routes.ts:153](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/whatsapp-routes.ts#L153)
- `GET /api/whatsapp/drafts/:id` · [whatsapp-routes.ts:154](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/whatsapp-routes.ts#L154)
- `GET /api/whatsapp/inbox` · [whatsapp-routes.ts:146](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/whatsapp-routes.ts#L146)
- `GET /api/whatsapp/webhook` · [whatsapp-routes.ts:59](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/whatsapp-routes.ts#L59) **La llaman desde fuera.**
- `POST /api/whatsapp/drafts` · [whatsapp-routes.ts:155](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/whatsapp-routes.ts#L155)
- `POST /api/whatsapp/drafts/:id/reconcile` · [whatsapp-routes.ts:173](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/whatsapp-routes.ts#L173)
- `POST /api/whatsapp/drafts/:id/reject` · [whatsapp-routes.ts:167](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/whatsapp-routes.ts#L167)
- `POST /api/whatsapp/drafts/:id/send` · [whatsapp-routes.ts:160](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/whatsapp-routes.ts#L160)
- `POST /api/whatsapp/inbox/:id/draft` · [whatsapp-routes.ts:147](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/whatsapp-routes.ts#L147)
- `POST /api/whatsapp/incoming` · [whatsapp-routes.ts:88](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/whatsapp-routes.ts#L88) **Sin pantalla.**
- `POST /api/whatsapp/webhook` · [whatsapp-routes.ts:74](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/whatsapp-routes.ts#L74) **La llaman desde fuera.**

### Aviso de entrega de correos

- `POST /api/resend/webhook` · [resend-delivery.ts:40](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/resend-delivery.ts#L40) **La llaman desde fuera.**

## Interruptores y ajustes

### Encienden una función

- `MAIL_DOMAIN` · [cuenta.ts:32](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/cuenta.ts#L32): Correo propio con tu dominio. **Enciende algo.**
- `WHATSAPP_OUTBOUND_ENABLED` · [whatsapp-routes.ts:144](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/whatsapp-routes.ts#L144): Enviar WhatsApp de verdad. **Enciende algo.**

### Correo y WhatsApp

- `EMAIL_FROM` · [config.ts:39](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L39)
- `MAIL_INBOUND_SECRET` · [app.ts:806](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L806)
- `MAIL_TENANT` · [app.ts:782](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L782)
- `RESEND_API_KEY` · [config.ts:230](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L230)
- `RESEND_BUSINESS_SENDERS` · [app.ts:280](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L280)
- `RESEND_WEBHOOK_SECRET` · [app.ts:780](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L780)
- `WHATSAPP_ACCESS_TOKEN` · [provision-whatsapp.ts:42](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/provision-whatsapp.ts#L42)
- `WHATSAPP_API_KEY` · [config.ts:227](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L227)
- `WHATSAPP_APP_SECRET` · [config.ts:248](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L248)
- `WHATSAPP_BASE_URL` · [config.ts:228](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L228)
- `WHATSAPP_BUSINESS_ACCOUNT_ID` · [config.ts:37](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L37)
- `WHATSAPP_GRAPH_VERSION` · [config.ts:249](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L249)
- `WHATSAPP_INSTANCE` · [config.ts:229](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L229)
- `WHATSAPP_PHONE_ID` · [config.ts:36](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L36)
- `WHATSAPP_PROVISION_API_KEY` · [provision-whatsapp.ts:16](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/provision-whatsapp.ts#L16)
- `WHATSAPP_SEND_MS` · [config.ts:273](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L273)
- `WHATSAPP_TOKEN` · [config.ts:35](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L35)
- `WHATSAPP_VERIFY_TOKEN` · [config.ts:247](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L247)
- `WHATSAPP_WEBHOOK_BINDINGS` · [whatsapp-inbound.ts:33](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/whatsapp-inbound.ts#L33)
- `WHATSAPP_WEBHOOK_TOKEN` · [whatsapp-routes.ts:61](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/whatsapp-routes.ts#L61)
