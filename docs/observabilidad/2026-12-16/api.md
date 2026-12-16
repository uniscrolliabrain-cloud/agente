# Superficie HTTP
Generado 2026-12-16T14:49:44.287Z · main `410be41a`

- Prefijos montados en `app.ts`: 43 (+1)
- Endpoints declarados: 403 (+14) (199 mutan estado)

## Altas desde ayer · 15
- `GET /reviews` en `apps/server/src/engine/authority/routes.ts`
- `GET /reviews/:reviewId` en `apps/server/src/engine/authority/routes.ts`
- `GET /sops` en `apps/server/src/engine/observation/routes.ts`
- `GET /sops/:id` en `apps/server/src/engine/observation/routes.ts`
- `POST /snapshots` en `apps/server/src/engine/observation/routes.ts`
- `GET /snapshots` en `apps/server/src/engine/observation/routes.ts`
- `GET /bus` en `apps/server/src/engine/observation/routes.ts`
- `GET /events/:id/chain` en `apps/server/src/engine/observation/routes.ts`
- `GET /slow/:jobId` en `apps/server/src/engine/observation/routes.ts`
- `GET /jev` en `apps/server/src/engine/observation/routes.ts`
- `GET /thoughts` en `apps/server/src/engine/observation/routes.ts`
- `GET /graph/:id` en `apps/server/src/engine/observation/routes.ts`
- `POST /webhook` en `apps/server/src/resend-delivery.ts`
- `GET /:id/presence` en `apps/server/src/threads-routes.ts`
- `POST /:id/messages` en `apps/server/src/threads-routes.ts`

## Bajas desde ayer · 1
- `ALL /api/code/*` en `apps/server/src/app.ts`

## Prefijos montados
| Prefijo | Fábrica |
| --- | --- |
| `/api/resend` | `resendDeliveryRoutes` |
| `/api/whatsapp` | `whatsappWebhookRoutes` |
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

## Ficheros con más endpoints
| Fichero | Endpoints |
| --- | --- |
| `apps/server/src/engine/routes.ts` | 49 |
| `apps/server/src/app.ts` | 47 |
| `apps/server/src/code/bridge.ts` | 30 |
| `apps/server/src/cognition-v2-routes.ts` | 25 |
| `apps/server/src/kernel-routes.ts` | 24 |
| `apps/server/src/admin-routes.ts` | 19 |
| `apps/server/src/business-routes.ts` | 18 |
| `apps/server/src/engine/observation/routes.ts` | 18 |
| `apps/server/src/projects-routes.ts` | 13 |
| `apps/server/src/threads-routes.ts` | 12 |
| `apps/server/src/whatsapp-routes.ts` | 12 |
| `apps/server/src/auth-routes.ts` | 11 |
| `apps/server/src/computer-routes.ts` | 11 |
| `apps/server/src/admin-tenants.ts` | 10 |
| `apps/server/src/engine/agents/personas/routes.ts` | 9 |
| `apps/server/src/routes/workspaces.ts` | 8 |
| `apps/server/src/engine/assignments/routes.ts` | 7 |
| `apps/server/src/events-routes.ts` | 7 |
| `apps/server/src/skills/sop-routes.ts` | 7 |
| `apps/server/src/company-routes.ts` | 6 |
| `apps/server/src/rag-routes.ts` | 6 |
| `apps/server/src/skills/routes.ts` | 6 |
| `apps/server/src/engine/authority/routes.ts` | 4 |
| `apps/server/src/maitreya-signup.ts` | 4 |
| `apps/server/src/voice-routes.ts` | 4 |
