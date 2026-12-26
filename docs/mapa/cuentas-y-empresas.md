# Cuentas y empresas

Parte del [mapa de Agntia](../MAPA.md). 164 piezas, con enlaces fijados a [`a33b6f0e9`](https://github.com/uniscrolliabrain-cloud/agente/tree/a33b6f0e96af85fb079904fc21a17d84df312006) (26-12-2026). Sin marca, el código usa la pieza; no significa que se haya probado a mano. «Sin pantalla»: la app no llama a esa ruta. «Sin etiqueta»: la variable no está explicada en ningún manual.

## Cajones: dónde se guarda

- `agntia-accounts` · [cuenta.ts:75](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/cuenta.ts#L75): Cuentas de Agntia.
- `auth-provider-index` · [users.ts:126](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/users.ts#L126): Con qué cuenta entra cada uno.
- `credentials` · [google-auth.ts:148](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/google-auth.ts#L148) y [db.ts:611](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/db.ts#L611): Llaves guardadas y cifradas.
- `dedupe-state` · [bus.ts:479](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/events/bus.ts#L479): Evita contar dos veces lo mismo.
- `oauth` · [google-auth.ts:211](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/google-auth.ts#L211): Permiso de Google a medio dar.
- `oauth-login-state` · [oauth-login.ts:255](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/oauth-login.ts#L255): Entrada con Google o GitHub a medio hacer.
- `profile-images` · [perfil.ts:21](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/perfil.ts#L21): Fotos de perfil.
- `profile-posts` · [perfil.ts:44](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/perfil.ts#L44): Publicaciones del perfil.
- `profiles` · [perfil.ts:27](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/perfil.ts#L27): Perfiles.
- `sessions` · [auth.ts:31](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth.ts#L31) y [auth-routes.ts:114](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-routes.ts#L114) y [cuenta.ts:53](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/cuenta.ts#L53): Quién tiene la sesión abierta.
- `settings` · [workspace.ts:447](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/workspace.ts#L447) y [app.ts:1959](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L1959): Ajustes.
- `signup-tokens` · [auth-signup.ts:81](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-signup.ts#L81): Códigos de alta.
- `tenant-membership` · [tenant.ts:131](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/tenant.ts#L131) y [acme-owner.ts:55](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/acme-owner.ts#L55) y [canonical-owner.ts:37](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/canonical-owner.ts#L37): Quién pertenece a qué empresa.
- `tenant-membership-mode` · [tenant.ts:180](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/tenant.ts#L180) y [gift.ts:154](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gift.ts#L154) y [admin-tenants.ts:269](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-tenants.ts#L269): Cómo se comprueba esa pertenencia.
- `tenant-state` · [admin-tenants.ts:115](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-tenants.ts#L115) y [tenant.ts:192](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/tenant.ts#L192) y [activation.ts:32](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/agents/personas/activation.ts#L32): Empresa activa o suspendida.
- `user-presence` · [user-presence.ts:41](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/user-presence.ts#L41): Quién está conectado.
- `user-tenants` · [tenant.ts:282](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/tenant.ts#L282) y [canonical-owner.ts:51](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/canonical-owner.ts#L51) y [gift.ts:155](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gift.ts#L155): Empresas de cada persona.
- `users` · [users.ts:152](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/users.ts#L152) y [gift.ts:212](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gift.ts#L212) y [auth-signup.ts:154](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-signup.ts#L154): Personas con cuenta.

## Avisos: qué ha pasado

- `auth.login` · [auth-routes.ts:111](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-routes.ts#L111): Alguien entra.
- `auth.login_failed` · [auth-routes.ts:164](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-routes.ts#L164): Alguien no consigue entrar.

## Rutas: lo que la app pide

### Administrar empresas y personas

- `DELETE /api/admin/tenants/:tenantId` · [admin-tenants.ts:251](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-tenants.ts#L251)
- `DELETE /api/admin/tenants/:tenantId/members/:userId` · [admin-tenants.ts:233](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-tenants.ts#L233)
- `DELETE /api/admin/tenants/:tenantId/roles/:roleId` · [admin-routes.ts:210](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L210)
- `GET /api/admin/clients` · [admin-clients.ts:67](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-clients.ts#L67) **Sin pantalla.**
- `GET /api/admin/clients/:name` · [admin-clients.ts:137](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-clients.ts#L137) **Sin pantalla.**
- `GET /api/admin/system/capabilities` · [admin-routes.ts:94](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L94)
- `GET /api/admin/system/status` · [admin-routes.ts:265](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L265)
- `GET /api/admin/tenants` · [admin-tenants.ts:59](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-tenants.ts#L59)
- `GET /api/admin/tenants/:tenantId` · [admin-tenants.ts:96](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-tenants.ts#L96)
- `GET /api/admin/tenants/:tenantId/approvals` · [admin-routes.ts:102](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L102) **Sin pantalla.**
- `GET /api/admin/tenants/:tenantId/audit-export` · [admin-routes.ts:182](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L182) **Sin pantalla.**
- `GET /api/admin/tenants/:tenantId/business-schema` · [admin-routes.ts:132](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L132)
- `GET /api/admin/tenants/:tenantId/feedback` · [admin-routes.ts:48](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L48)
- `GET /api/admin/tenants/:tenantId/feedback/aggregate` · [admin-routes.ts:79](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L79)
- `GET /api/admin/tenants/:tenantId/members` · [admin-tenants.ts:181](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-tenants.ts#L181)
- `GET /api/admin/tenants/:tenantId/onboarding` · [admin-routes.ts:163](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L163)
- `GET /api/admin/tenants/:tenantId/roles` · [admin-routes.ts:202](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L202)
- `GET /api/admin/tenants/:tenantId/roles/:roleId/activity` · [admin-routes.ts:219](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L219)
- `GET /api/admin/tenants/:tenantId/usage` · [admin-routes.ts:39](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L39) **Sin pantalla.**
- `GET /api/admin/tenants/:tenantId/verification-stats` · [admin-routes.ts:233](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L233) **Sin pantalla.**
- `GET /api/admin/tenants/:tenantId/workspace` · [admin-routes.ts:141](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L141)
- `PATCH /api/admin/tenants/:tenantId` · [admin-tenants.ts:277](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-tenants.ts#L277)
- `POST /api/admin/guardrails/:tenantId/quota` · [admin-routes.ts:278](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L278)
- `POST /api/admin/tenants` · [admin-tenants.ts:143](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-tenants.ts#L143)
- `POST /api/admin/tenants/:tenantId/builds/:buildId/apply` · [admin-routes.ts:255](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L255)
- `POST /api/admin/tenants/:tenantId/feedback` · [admin-routes.ts:57](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L57)
- `POST /api/admin/tenants/:tenantId/members` · [admin-tenants.ts:198](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-tenants.ts#L198)
- `POST /api/admin/tenants/:tenantId/resume` · [admin-tenants.ts:126](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-tenants.ts#L126) **Sin pantalla.**
- `POST /api/admin/tenants/:tenantId/suspend` · [admin-tenants.ts:107](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-tenants.ts#L107) **Sin pantalla.**
- `POST /api/admin/views/resolve` · [admin-routes.ts:152](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L152)
- `PUT /api/admin/tenants/:tenantId/business-schema` · [admin-routes.ts:111](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/admin-routes.ts#L111)

### Entrar, salir y darse de alta

- `DELETE /api/auth/users/:id` · [auth-routes.ts:435](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-routes.ts#L435)
- `GET /api/auth/me` · [auth-routes.ts:312](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-routes.ts#L312)
- `GET /api/auth/oauth/:provider/callback` · [oauth-login.ts:283](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/oauth-login.ts#L283)
- `GET /api/auth/oauth/:provider/start` · [oauth-login.ts:223](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/oauth-login.ts#L223)
- `GET /api/auth/users` · [auth-routes.ts:376](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-routes.ts#L376)
- `GET /api/auth/users/:id/tasks` · [auth-routes.ts:444](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-routes.ts#L444)
- `GET /api/auth/verify` · [auth-signup.ts:116](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-signup.ts#L116)
- `PATCH /api/auth/me` · [auth-routes.ts:331](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-routes.ts#L331)
- `PATCH /api/auth/users/:id` · [auth-routes.ts:413](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-routes.ts#L413)
- `POST /api/auth/agntia/enlace` · [cuenta.ts:113](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/cuenta.ts#L113)
- `POST /api/auth/agntia/entrar` · [cuenta.ts:107](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/cuenta.ts#L107)
- `POST /api/auth/agntia/estrenar` · [cuenta.ts:114](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/cuenta.ts#L114)
- `POST /api/auth/login` · [auth-routes.ts:145](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-routes.ts#L145)
- `POST /api/auth/logout` · [auth-routes.ts:242](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-routes.ts#L242)
- `POST /api/auth/regalo/abrir` · [gift.ts:195](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gift.ts#L195)
- `POST /api/auth/regalo/crear` · [gift.ts:200](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/gift.ts#L200)
- `POST /api/auth/register` · [auth-routes.ts:199](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-routes.ts#L199) **Sin pantalla.**
- `POST /api/auth/signup` · [auth-signup.ts:45](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-signup.ts#L45) **Sin pantalla.**
- `POST /api/auth/switch-tenant` · [auth-routes.ts:262](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-routes.ts#L262)
- `POST /api/auth/users` · [auth-routes.ts:394](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-routes.ts#L394)

### Perfil

- `DELETE /api/perfil/muro/:id` · [rutas.ts:129](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L129)
- `DELETE /api/perfil/muro/:id/comentarios/:comentario` · [rutas.ts:128](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L128)
- `GET /api/perfil` · [rutas.ts:130](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L130)
- `GET /api/perfil/:id` · [rutas.ts:132](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L132)
- `GET /api/perfil/imagen/:id` · [rutas.ts:122](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L122) **Sin pantalla.**
- `GET /api/perfil/muro` · [rutas.ts:123](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L123)
- `GET /api/perfil/personas` · [rutas.ts:121](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L121)
- `PATCH /api/perfil` · [rutas.ts:131](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L131)
- `POST /api/perfil/muro` · [rutas.ts:124](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L124)
- `POST /api/perfil/muro/:id/comentarios` · [rutas.ts:127](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L127)
- `POST /api/perfil/muro/pedir` · [rutas.ts:125](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L125)
- `PUT /api/perfil/muro/:id/gusta` · [rutas.ts:126](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/rutas.ts#L126)

### Tu cuenta

- `GET /api/cuenta` · [cuenta.ts:130](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/cuenta.ts#L130)
- `GET /api/cuenta/personas` · [cuenta.ts:154](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/cuenta.ts#L154)
- `PATCH /api/cuenta/personas/:direccion` · [cuenta.ts:174](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/cuenta.ts#L174)
- `POST /api/cuenta/cerrar-sesiones` · [cuenta.ts:152](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/cuenta.ts#L152)
- `POST /api/cuenta/clave` · [cuenta.ts:142](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/cuenta.ts#L142)
- `POST /api/cuenta/direccion` · [cuenta.ts:136](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/cuenta.ts#L136)
- `POST /api/cuenta/personas` · [cuenta.ts:160](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/cuenta.ts#L160)
- `POST /api/cuenta/personas/:direccion/enlace` · [cuenta.ts:173](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/espacio/cuenta.ts#L173)

### Tu sesión

- `POST /api/session` · [app.ts:885](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L885)

## Interruptores y ajustes

### Encienden una función

- `SIGNUP_ENABLED` · [auth-signup.ts:46](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-signup.ts#L46): Que cualquiera pueda darse de alta. **Enciende algo.**
- `TENANT_CAPABILITY_BUNDLES` · [registry.ts:8](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/registry.ts#L8): Aprobar capacidades empresa por empresa. **Enciende algo.**
- `VIVA_DOMAIN_PUBLICATION_REQUIRED` · [registry.ts:7](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/capabilities/registry.ts#L7): Exigir áreas publicadas. **Enciende algo.**

### Cuentas, empresas y seguridad

- `ACME_ADMIN_PASSWORD` · [provision-acme-tenant.ts:37](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/provision-acme-tenant.ts#L37) **Sin etiqueta.**
- `ACME_OWNER_GITHUB` · [acme-owner.ts:4](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/acme-owner.ts#L4)
- `ACME_USER_PASSWORD` · [seed-acme.ts:28](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/seed-acme.ts#L28) **Sin etiqueta.**
- `ACME_WHATSAPP_KEY` · [seed-acme.ts:774](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/seed-acme.ts#L774) **Sin etiqueta.**
- `ADMIN_EMAIL` · [app.ts:234](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L234)
- `ADMIN_NAME` · [app.ts:2111](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2111)
- `ADMIN_PASSWORD` · [app.ts:2110](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/app.ts#L2110)
- `AGENTE_ACCESS_KEY` · [config.ts:206](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L206)
- `AGENTE_EMAIL` · [seed-sops-agency.ts:17](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/seed-sops-agency.ts#L17)
- `AGENTE_PASSWORD` · [seed-sops-agency.ts:17](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/seed-sops-agency.ts#L17)
- `AGNTIA_PERSONAL_EMAIL` · [config.ts:310](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L310)
- `AGNTIA_PERSONAL_LAUNCH_KEY` · [config.ts:311](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L311)
- `AGNTIA_PERSONAL_TENANT` · [config.ts:312](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L312)
- `AUTHZ_ENABLED` · [config.ts:294](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L294)
- `AUTH_PROVIDER` · [config.ts:286](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L286)
- `FIELD_CLASSIFICATION_ENABLED` · [config.ts:295](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L295)
- `MULTI_TENANT_SHARED` · [db.ts:56](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/db.ts#L56)
- `OAUTH_ACCOUNT_ALIASES` · [oauth-login.ts:134](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/oauth-login.ts#L134)
- `OAUTH_ALLOWED_EMAILS` · [oauth-login.ts:17](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/oauth-login.ts#L17)
- `SESSION_TTL_MS` · [auth.ts:36](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth.ts#L36)
- `SMOKE_EMAIL` · [smoke-deploy.ts:12](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/smoke-deploy.ts#L12)
- `SMOKE_PASSWORD` · [smoke-deploy.ts:12](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/smoke-deploy.ts#L12)
- `SMOKE_TENANT` · [smoke-deploy.ts:30](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/smoke-deploy.ts#L30)
- `SUPABASE_JWT_AUD` · [config.ts:293](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L293)
- `SUPABASE_JWT_SECRET` · [config.ts:141](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L141)
- `SUPABASE_URL` · [config.ts:287](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L287)
- `TENANT_CACHE_TTL_MS` · [tenant.ts:51](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/tenant.ts#L51)
- `TENANT_CONFIG_TTL_MS` · [env-resolver.ts:55](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/config/env-resolver.ts#L55)
- `TOKEN_ENCRYPTION_KEY` · [config.ts:207](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L207)
- `VERIFY_TTL_HOURS` · [auth-signup.ts:28](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/auth-signup.ts#L28)

### Servidor y arranque

- `AGENTE_CLIENTS_DIR` · [personas-bootstrap.ts:154](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/kernel/personas-bootstrap.ts#L154)
- `AGENTE_PROCESS_ROLE` · [index.ts:35](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/index.ts#L35)
- `AGENTE_URL` · [beta-smoke.ts:1](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/beta-smoke.ts#L1)
- `AGNTIA_BUSCADOR_DIR` · [store.ts:17](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/engine/search/store.ts#L17)
- `AGNTIA_MEDIA_MAX_MB` · [files.ts:20](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/files.ts#L20)
- `ALLOWED_ORIGINS` · [config.ts:277](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L277)
- `ALLOW_NETWORK` · [verify-vertical-slice.ts:63](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/scripts/verify-vertical-slice.ts#L63)
- `BACKUP_INTERVAL_HOURS` · [config.ts:252](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L252)
- `BACKUP_RETENTION_DAYS` · [config.ts:253](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L253)
- `BASE_URL` · [Task.tsx:9](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/web/src/workspaces/agenda-v1/Task.tsx#L9) **Sin etiqueta.**
- `BUSINESS_DATABASE_URL` · [config.ts:205](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L205)
- `COPILOTKIT_TELEMETRY_DISABLED` · [config.ts:8](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L8)
- `DATABASE_CA_FILE` · [db.ts:621](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/db.ts#L621) **Sin etiqueta.**
- `DATABASE_POOL_CONNECTION_TIMEOUT_MS` · [db.ts:623](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/db.ts#L623)
- `DATABASE_POOL_MAX` · [db.ts:622](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/db.ts#L622)
- `DATABASE_URL` · [config.ts:50](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L50)
- `DATA_DIR` · [config.ts:197](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L197)
- `DEMO_ALLOWED_ORIGINS` · [entry.ts:84](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/demo/entry.ts#L84)
- `DEMO_API_PORT` · [entry.ts:12](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/demo/entry.ts#L12)
- `DEMO_MODEL_CHUNK_DELAY_MS` · [entry.ts:38](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/demo/entry.ts#L38)
- `DEMO_MODEL_FIRST_BYTE_DELAY_MS` · [entry.ts:39](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/demo/entry.ts#L39)
- `DEMO_WORKER_TOKEN` · [entry.ts:17](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/demo/entry.ts#L17)
- `DEMO_WORKER_URL` · [entry.ts:16](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/demo/entry.ts#L16)
- `DEV` · [client.ts:7](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/web/src/api/client.ts#L7) **Sin etiqueta.**
- `DO_NOT_TRACK` · [config.ts:7](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L7)
- `HOME` · [tool-gateway.ts:26](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/code/tool-gateway.ts#L26)
- `HOST` · [config.ts:195](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L195)
- `NODE_ENV` · [config.ts:314](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L314) **Sin etiqueta.**
- `PATH` · [entry.ts:51](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/demo/entry.ts#L51)
- `PORT` · [config.ts:188](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L188)
- `PROD` · [main.tsx:36](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/web/src/main.tsx#L36) **Sin etiqueta.**
- `PUBLIC_API_URL` · [config.ts:191](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L191)
- `SHUTDOWN_DRAIN_MS` · [index.ts:297](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/index.ts#L297)
- `TMPDIR` · [entry.ts:53](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/demo/entry.ts#L53)
- `VITE_BUILD_SHA` · [MobileSheetDiagnostics.tsx:40](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/web/src/components/MobileSheetDiagnostics.tsx#L40) **Sin etiqueta.**
- `VITE_PUBLIC_DEMO` · [client.ts:4](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/web/src/api/client.ts#L4) **Sin etiqueta.**
- `VITE_PUBLIC_SITE_URL` · [publicSite.ts:30](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/web/src/config/publicSite.ts#L30) **Sin etiqueta.**
- `VITE_UI_LAB` · [SettingsMenu.tsx:68](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/web/src/components/SettingsMenu.tsx#L68) **Sin etiqueta.**
- `WORKSPACE_MODE` · [config.ts:179](https://github.com/uniscrolliabrain-cloud/agente/blob/a33b6f0e96af85fb079904fc21a17d84df312006/apps/server/src/config.ts#L179)
