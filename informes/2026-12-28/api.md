# Superficie HTTP
Generado 2026-12-28T12:16:05.607Z · main `f86c66e6d`

- Prefijos montados en `app.ts`: 68 (+3)
- Endpoints declarados: 630 (+15) (338 mutan estado)

## Altas desde ayer · 15
- `POST /:id/despertar` en `apps/server/src/agenda-routes.ts`
- `PUT /` en `apps/server/src/antesala.ts`
- `GET /api/antesala` en `apps/server/src/app.ts`
- `GET /` en `apps/server/src/gestoria-fichas.ts`
- `POST /:modulo` en `apps/server/src/gestoria-fichas.ts`
- `GET /` en `apps/server/src/skills/learning-review-routes.ts`
- `GET /:id/draft` en `apps/server/src/skills/learning-review-routes.ts`
- `POST /:id/decision` en `apps/server/src/skills/learning-review-routes.ts`
- `GET /voces` en `apps/server/src/worlds.ts`
- `POST /habla` en `apps/server/src/worlds.ts`
- `POST /personaje` en `apps/server/src/worlds.ts`
- `POST /sala/:code` en `apps/server/src/worlds.ts`
- `POST /sala/:code/voz` en `apps/server/src/worlds.ts`
- `GET /sala/:code/voz` en `apps/server/src/worlds.ts`
- `GET /sala/:code` en `apps/server/src/worlds.ts`

## Bajas desde ayer · 0
- ninguna

## Prefijos montados
| Prefijo | Fábrica |
| --- | --- |
| `/api/resend` | `resendDeliveryRoutes` |
| `/api/whatsapp` | `whatsappWebhookRoutes` |
| `/api/billing` | `billingWebhookRoutes` |
| `/` | `installationWebRoutes` |
| `/api/transversal` | `transversalRoutes` |
| `/api/cognition-v2` | `cognitionV2Routes` |
| `/api/observer` | `observerRoutes` |
| `/api/agent` | `agentRoutes` |
| `/api/events` | `eventsRoutes` |
| `/api/skills` | `skillsRoutes` |
| `/api/chat-sop-catalog` | `chatSopCatalogRoutes` |
| `/api/sops/learning` | `learningReviewRoutes` |
| `/api/sops` | `sopRoutes` |
| `/api/auth` | `authRoutes` |
| `/api/auth/oauth` | `oauthLoginRoutes` |
| `/api/auth` | `signupRoutes` |
| `/api/rag` | `ragRoutes` |
| `/api/buscador` | `searchRoutes` |
| `/api/mediateca` | `mediaRoutes` |
| `/api/correo` | `mailRoutes` |
| `/api/hojas` | `sheetRoutes` |
| `/api/fichas` | `fichasRoutes` |
| `/api/gestoria` | `gestoriaRoutes` |
| `/api/portal` | `portalRoutes` |
| `/api/drive` | `driveRoutes` |
| `/api/perfil` | `profileRoutes` |
| `/api/auth/agntia` | `accountEntryRoutes` |
| `/api/cuenta` | `accountRoutes` |
| `/api/mundos` | `worldRoutes` |
| `/api/antesala` | `antesalaRoutes` |
| `/api/motores` | `motoresRoutes` |
| `/api/elia` | `eliaRoutes` |
| `/api/agenda` | `agendaRoutes` |
| `/api/profesionales` | `professionalRoutes` |
| `/api/chat-views` | `chatViewsRoutes` |
| `/api/threads` | `threadRoutes` |
| `/api/portfolio` | `portfolioRoutes` |
| `/api/projects` | `projectRoutes` |
| `/api/auth/regalo` | `giftEntryRoutes` |
| `/api/regalo` | `giftRoutes` |
| `/api/observation` | `observationRoutes` |
| `/api/operations` | `authorityRoutes` |
| `/api/agent-personas` | `personasRoutes` |
| `/api/company` | `companyRoutes` |
| `/api/assignments` | `assignRoutes` |
| `/api/computer` | `computerRoutes` |
| `/api/admin` | `adminRoutes` |
| `/api/admin/clients` | `adminClientsRoutes` |
| `/metrics` | `metricsRoutes` |
| `/api/admin/tenants` | `adminTenantsRoutes` |
| `/api/notifications` | `notificationsStreamRoutes` |
| `/api/notifications` | `notificationPrefsRoutes` |
| `/api/forms` | `formRoutes` |
| `/api/whatsapp` | `whatsappRoutes` |
| `/api/billing` | `billingRoutes` |
| `/api/gmb` | `gmbRoutes` |
| `/api/social` | `socialRoutes` |
| `/api/voice` | `voiceRoutes` |
| `/api/leads` | `leadsRoutes` |
| `/api/analytics` | `analyticsRoutes` |
| `/api/cognition` | `cognitionRoutes` |
| `/api/kernel` | `kernelRoutes` |
| `/api/views` | `viewsRoutes` |
| `/api/workspaces` | `workspacesRoutes` |
| `/api/business` | `businessRoutes` |
| `/api/documents` | `documentReadRoutes` |
| `/api/calls` | `callsRoutes` |
| `/modelos-voz` | `voiceModelRoutes` |

## Ficheros con más endpoints
| Fichero | Endpoints |
| --- | --- |
| `apps/server/src/app.ts` | 64 |
| `apps/server/src/engine/routes.ts` | 54 |
| `apps/server/src/espacio/rutas.ts` | 43 |
| `apps/server/src/code/bridge.ts` | 38 |
| `apps/server/src/cognition-v2-routes.ts` | 32 |
| `apps/server/src/kernel-routes.ts` | 24 |
| `apps/server/src/mail/routes.ts` | 22 |
| `apps/server/src/admin-routes.ts` | 19 |
| `apps/server/src/engine/observation/routes.ts` | 19 |
| `apps/server/src/business-routes.ts` | 18 |
| `apps/server/src/worlds.ts` | 15 |
| `apps/server/src/threads-routes.ts` | 14 |
| `apps/server/src/code/terminal-host.ts` | 13 |
| `apps/server/src/projects-routes.ts` | 13 |
| `apps/server/src/auth-routes.ts` | 12 |
| `apps/server/src/whatsapp-routes.ts` | 12 |
| `apps/server/src/calls.ts` | 11 |
| `apps/server/src/company-routes.ts` | 11 |
| `apps/server/src/computer-routes.ts` | 11 |
| `apps/server/src/elia.ts` | 11 |
| `apps/server/src/espacio/cuenta.ts` | 11 |
| `apps/server/src/admin-tenants.ts` | 10 |
| `apps/server/src/engine/agents/personas/routes.ts` | 9 |
| `apps/server/src/fichas.ts` | 8 |
| `apps/server/src/routes/workspaces.ts` | 8 |
