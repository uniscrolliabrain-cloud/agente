# 06 · Web (apps/web): API, sesión, estructura y espacios

> 2026-12-09 · `main` `de7378c3` · 407 ficheros, 39.206 líneas.
> Profundidad: ficha e importadores de los 407; inventario de los 59
> endpoints que llama la web, **comprobados contra la app real** (todos
> existen; los de `cognition-v2` y `observer` se montan solo con V2 u
> `OBSERVER_LLM_ENABLED`); enrutado de vistas en `App.tsx`; capa de sesión
> (`api/client.ts`, revisada a fondo en la campaña de conexión). **No leído
> línea a línea**: los componentes de cada espacio, `demo/router.ts`.
> Agrupa los bloques 06 y 07 previstos.

## 1. Estructura

| Zona | Líneas | Qué es |
| --- | --- | --- |
| `App.tsx`, `main.tsx`, `components/SidebarV2`, `TopBarV2`, `DockRail` | ~1.500 | Shell: navegación, selector de empresa, dock, perfil, metaapps |
| `api/*` (26) | 1.846 | Cliente: sesión, empresa activa, demo, cabecera `X-Tenant-Id`, `no-store`, validación de rutas |
| `demo/*` | 2.273 | Router de demo en el navegador (fixtures) |
| `components/*` | 8.688 | Chat, centro de mando (actual y legado), equipo, legal, login, Code |
| `workspaces/*` | ~15.000 | Espacios (ver §3) |
| `hooks/*`, `lib/*`, `ux/*`, `templates/*`, `view/*` | ~2.000 | Hooks de chat/hilos, registro de espacios conectados, plantillas de vistas servidas |

## 2. Sesión y datos

- `apiFetch` es la única puerta: ruta canónica bajo `/api/`, empresa de la
  sesión en `X-Tenant-Id`, rechaza `tenantId` ajeno en query o cabecera,
  `no-store` y `redirect:error` en rutas con ámbito de empresa, y aserción de
  que la respuesta pertenece a la misma sesión (`captureSession` /
  `assertCurrent`).
- Demo: `isDemoSession()` → `demo/router.ts` responde en el navegador; nunca
  se mezcla con real.
- Chat: `api/chat.ts` + `chat-stream.ts` (SSE AG-UI); exige cabecera de
  empresa en la respuesta.
- **Los 59 endpoints que usa la web existen en el servidor.** Detalle:
  `rag-routes.ts` registra `POST /reingest/:id` dos veces (D-06-04).

## 3. Espacios (sesión real)

| Espacio | Componente | Fuente real | Estado |
| --- | --- | --- | --- |
| Centro de mando | `CommandCenterEditorialView` (+ `RealityJourney`) | `/api/company`, `/api/actions` | conectado; recorridos listos pero sin lector RC9 montado |
| Chat | `ChatPanel` + `chat-ux-v2` | `/api/copilotkit/run` (V1 o V2 según persona), hilos | conectado |
| WhatsApp | `comunicaciones` | `/api/whatsapp/*` | conectado (lectura y borradores) |
| Formación | `formation-v4` | contenido común | conectado |
| Tareas | `tasks-automations-v1` (`LiveTaskBoard`) | `/api/agent/tasks` | conectado (lectura) |
| Cartera | `cartera-v1` (`LivePortfolio`) | `/api/portfolio/projects` | conectado (lectura) |
| Documentos | `documents-explorer` | `/api/documents` | conectado (metadatos) |
| Apps | `apps-launcher` (`LiveAppsLauncher`) | `/api/workspaces` | conectado (catálogo, "instalación sin verificar") |
| Analítica | `analytics-v1` | `/api/analytics/overview` | conectado (métricas operativas) |
| Mi Empresa (metaapp) | `company-v2` (`RealCompany`) | `/api/company`, `/compilation-status` | conectada |
| Conocimiento | `knowledge-v1` | `/api/cognition-v2/memories`, `graph`, `references` | piloto (requiere V2 completo) |
| Observabilidad (metaapp) | `observability-v1` | `turn-dossier`, `journey`, `telemetry-health` | piloto |
| Equipo | `components/team` | — (fixtures) | **no conectado**; lector de pantallas de actor bloqueado |
| Estudio | `business-command-studio` | demo ACME | no conectado |
| Agntia Code (metaapp) | `code-v1` | `/api/code/*` | vivo, solo fundador |
| Observer (app) | `observer/ObserverApp.tsx` | `/api/observer/*` | requiere `OBSERVER_LLM_ENABLED` |
| Workspaces 01–34 | carpetas `workspaces/NN-*` | — | 31 son un `index.ts` vacío (9 l); solo WhatsApp (02), Zendesk (14) y Centro de mando (35) tienen interfaz |

**Ningún espacio escribe** en sesión real salvo WhatsApp (borradores y
aprobación), chat e hilos.

## 4. Sin uso en producción (24 ficheros, 1.827 l)

Vistas antiguas completas: `components/ControlCenterView.tsx`,
`VerticalSliceOperationsView.tsx`, `UsersView.tsx`, `WhatsAppView.tsx`,
`Login.tsx`, `LiveItem.tsx`; `workspaces/WorkspaceShell.tsx`,
`forms/FormRenderer.tsx`, `api/events.ts`, `api/index.ts`,
`hooks/useWorkspaces.ts`, 5 subvistas de `code-v1`, `02-whatsapp/ChatWorkspace.tsx`,
y otros menores. Además 31 carpetas `workspaces/NN-*` con solo un `index.ts`.

Duplicados: `components/command-center` (1.320 l) y
`components/command-center-editorial-legacy` (1.334 l) conviven con
`command-center-editorial` (1.726 l).

## 5. Fallos y desviaciones

| ID | Nivel | Dónde | Qué pasa | Arreglo propuesto |
| --- | --- | --- | --- | --- |
| D-06-01 | D | 24 ficheros + 31 carpetas | Código sin uso | Borrar |
| D-06-02 | D | `components/command-center*` | Tres versiones del centro de mando | Quedarse con la editorial |
| A-06-03 | A | Todos los espacios | Ninguna escritura gobernada desde los espacios | Escrituras vía propuesta → aprobación → runtime |
| D-06-04 | D | `apps/server/src/rag-routes.ts` | `POST /reingest/:id` registrado dos veces | Quitar el duplicado |
| A-06-05 | A | Equipo | Sin conectar (lector de pantallas de actor bloqueado) | Conectar con personas publicadas de la empresa |
| D-06-06 | D | Conocimiento, Observabilidad | Pilotos dependientes de V2 completo | Se resuelven con A-03-04 |
