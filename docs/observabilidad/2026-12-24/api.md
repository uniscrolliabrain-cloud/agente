# Superficie HTTP
Generado 2026-12-24T10:53:04.029Z · main `7a43c80ca`

- Prefijos montados en `app.ts`: 51 (+3)
- Endpoints declarados: 447 (+15) (223 mutan estado)

## Altas desde ayer · 15
- `GET /api/github/status` en `apps/server/src/app.ts`
- `POST /api/github/connect` en `apps/server/src/app.ts`
- `POST /api/github/disconnect` en `apps/server/src/app.ts`
- `GET /` en `apps/server/src/calls.ts`
- `GET /options` en `apps/server/src/calls.ts`
- `PUT /agents/:key` en `apps/server/src/calls.ts`
- `POST /speech` en `apps/server/src/calls.ts`
- `POST /face` en `apps/server/src/calls.ts`
- `POST /hear` en `apps/server/src/calls.ts`
- `GET /propuestas` en `apps/server/src/professional-routes.ts`
- `POST /propuestas/:id/:decision{guardar|descartar|deshacer}` en `apps/server/src/professional-routes.ts`
- `GET /:person/informes/:id` en `apps/server/src/professional-routes.ts`
- `GET /` en `apps/server/src/routes/chat-views.ts`
- `GET /espera/:id` en `apps/server/src/routes/chat-views.ts`
- `GET /espera/:id/vista` en `apps/server/src/routes/chat-views.ts`

## Bajas desde ayer · 0
- ninguna

## Prefijos montados
| Prefijo | Fábrica |
| --- | --- |
| `/api/resend` | `resendDeliveryRoutes` |
| `/api/whatsapp` | `whatsappWebhookRoutes` |
| `/api/billing` | `billingWebhookRoutes` |
| `/api/transversal` | `transversalRoutes` |
| `/api/cognition-v2` | `cognitionV2Routes` |
| `/api/observer` | `observerRoutes` |
| `/api/agent` | `agentRoutes` |
| `/api/events` | `eventsRoutes` |
| `/api/skills` | `skillsRoutes` |
| `/api/chat-sop-catalog` | `chatSopCatalogRoutes` |
| `/api/sops` | `sopRoutes` |
| `/api/auth` | `authRoutes` |
| `/api/auth/oauth` | `oauthLoginRoutes` |
| `/api/auth` | `signupRoutes` |
| `/api/auth` | `maitreyaSignupRoutes` |
| `/api/rag` | `ragRoutes` |
| `/api/buscador` | `searchRoutes` |
| `/api/mediateca` | `mediaRoutes` |
| `/api/agenda` | `agendaRoutes` |
| `/api/profesionales` | `professionalRoutes` |
| `/api/chat-views` | `chatViewsRoutes` |
| `/api/threads` | `threadRoutes` |
| `/api/portfolio` | `portfolioRoutes` |
| `/api/projects` | `projectRoutes` |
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

## Ficheros con más endpoints
| Fichero | Endpoints |
| --- | --- |
| `apps/server/src/engine/routes.ts` | 54 |
| `apps/server/src/app.ts` | 52 |
| `apps/server/src/code/bridge.ts` | 29 |
| `apps/server/src/cognition-v2-routes.ts` | 25 |
| `apps/server/src/kernel-routes.ts` | 24 |
| `apps/server/src/admin-routes.ts` | 19 |
| `apps/server/src/business-routes.ts` | 18 |
| `apps/server/src/engine/observation/routes.ts` | 18 |
| `apps/server/src/threads-routes.ts` | 14 |
| `apps/server/src/projects-routes.ts` | 13 |
| `apps/server/src/auth-routes.ts` | 12 |
| `apps/server/src/whatsapp-routes.ts` | 12 |
| `apps/server/src/computer-routes.ts` | 11 |
| `apps/server/src/admin-tenants.ts` | 10 |
| `apps/server/src/engine/agents/personas/routes.ts` | 9 |
| `apps/server/src/company-routes.ts` | 8 |
| `apps/server/src/routes/workspaces.ts` | 8 |
| `apps/server/src/engine/assignments/routes.ts` | 7 |
| `apps/server/src/events-routes.ts` | 7 |
| `apps/server/src/professional-routes.ts` | 7 |
| `apps/server/src/skills/sop-routes.ts` | 7 |
| `apps/server/src/calls.ts` | 6 |
| `apps/server/src/rag-routes.ts` | 6 |
| `apps/server/src/skills/routes.ts` | 6 |
| `apps/server/src/agenda-routes.ts` | 5 |
