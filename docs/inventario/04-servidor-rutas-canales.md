# 04 · Servidor: rutas, composición, chat V1, canales (Agntia Code, voz, observer, WhatsApp) y plataforma

> 2026-12-09 · `main` `de7378c3` · 148 ficheros, 22.718 líneas.
> Profundidad: ficha e importadores de los 148; lectura detallada del proxy de
> Agntia Code (`app.ts`), registro de modelos y motores, rutas de voz, montaje
> del observer, interruptores de entorno, autorización forzada (`config.ts`),
> stubs de integraciones, rutas y esquema de WhatsApp. **No leído línea a
> línea**: `code/bridge.ts`, `engine/conversation.ts` (solo herramientas),
> `engine/model.ts`, `computer.ts`, `browser.ts`, auth/OAuth, admin, backups.
> **Agntia Code, voz y observer se conservan** (decisión del founder): aquí se
> documenta qué funciona y qué les falta, no se propone retirarlos.

## 1. Composición del servidor

- `index.ts` → `createApp` (`app.ts`, 1.607 líneas): raíz de composición. Monta
  ~60 grupos de rutas, PEP, PDP, stores (crudo y por empresa), Cognition V2,
  kernel V1, observer, Code, workers. Es el único sitio donde se ve el wiring
  completo.
- `worker-entry.ts` y `cognition-worker-entry.ts`: procesos separados
  opcionales; en Fly todo corre embebido en la app.
- **204 variables de entorno** distintas leídas por el servidor. Las de
  seguridad están protegidas: fuera de `sample`, autorización y clasificación
  de campos son **siempre activas** (`config.ts:263-264`); auditoría activa
  salvo `AUDIT_TRAIL_ENABLED=false`.
- Interruptores de funcionalidad relevantes y su valor en `fly.toml`:

| Interruptor | Controla | En `fly.toml` |
| --- | --- | --- |
| `COGNITION_V2_PERSONA_TENANTS` | Chat V2 para profesionales gobernados | sí (las 3 empresas) |
| `COGNITION_V2_TENANTS` | Chat V2 completo por empresa | no |
| `COGNITION_V2_LONGITUDINAL_ENABLED` | Memoria longitudinal | no (apagada) |
| `VIVA_DOMAIN_PUBLICATION_REQUIRED`, `TENANT_CAPABILITY_BUNDLES`, `CAPABILITY_RUNNER_PROFILE` | Modo gobernado de capacidades/SOPs | no (legacy salvo secretos) |
| `OBSERVER_LLM_ENABLED` | Observer | no |
| `CODE_PROXY_ENABLED`, `CODE_EXECUTION_CERTIFIED`, `CODE_RUN_ENABLED`, `CODE_ATTACHMENT_*` | Agntia Code | no (secretos o apagado) |
| `VOICE_OUTBOUND_ENABLED`, `WHATSAPP_OUTBOUND_ENABLED` | Llamadas y envío de WhatsApp | no (secretos o apagado) |
| `COMPUTER_ENABLED` | Sandbox Computer | `false` |
| `TASK_WORKER_ENABLED` | Worker de tareas | `true` |

El estado real de los que no están en `fly.toml` depende de los secretos
(Doppler/Fly), que no son visibles desde el repo.

## 2. Agntia Code (se conserva)

| Pieza | Qué hace | Estado |
| --- | --- | --- |
| Proxy `/api/code/*` (`app.ts`) | Solo el fundador (tenant canónico, email de dueño, rol owner, admin del registro). Lista cerrada de rutas GET/POST hacia el bridge privado (dirección fija de Fly, token de servidor, sin credenciales del navegador). Ejecuciones bloqueadas sin `CODE_EXECUTION_CERTIFIED=1`; adjuntos con transferencia propia y límites | vivo, bien acotado |
| Bridge privado `code/bridge.ts` (proceso aparte, `pnpm code:bridge`, `Dockerfile.code-service`) | Sesiones, chats, historial, ejecuciones, salida, eventos, avisos, bucles/sprints, controles, política y decisión de herramientas, terminal | vivo (proceso separado) |
| Motores y modelos (`code/providers.ts`) | `pi`, `opencode`, OpenHands opcional; modelos vía OpenRouter (Qwen Coder, DeepSeek, GPT-6…) y Muse | vivo, configurable |
| Cognición de Code (`code/cognition/*`) | Diario de sesión, avisos, progreso, contexto y prompt | vivo; `focus.ts` muerto |
| Puerta de herramientas (`code/tool-gateway.ts`) | Aprobación de operaciones de herramientas | vivo |
| Capacidad `code_run` (`engine/execution/code-run.ts`) | Un SOP lanza trabajo de código con claim y recibo; aprobación de operaciones | vivo, apagado sin `CODE_RUN_ENABLED=1` |
| CLI (`code/cli.ts`, `inspect.ts`, `mcp-probe.mjs`) | Uso local por terminal | herramientas de desarrollo |

Le falta para el concepto: que Slow pueda **proponer** trabajo de código
(hoy lo lanza el fundador o un SOP); que los resultados de Code entren como
memoria (hoy `code-work.ts` solo los lee para Fast); la certificación de
aislamiento que exige `CODE_EXECUTION_CERTIFIED`.

## 3. Voz (se conserva)

| Pieza | Qué hace | Estado |
| --- | --- | --- |
| `/api/voice` (`voice-routes.ts` + `packages/integrations/src/vapi.ts`) | Llamadas telefónicas con Vapi: estado, listar, crear, consultar | vivo (salida tras `VOICE_OUTBOUND_ENABLED`) |
| Voz V2 (`engine/voice-v2/contracts.ts`, `coordinator.ts`, `fast-adapter.ts`) | Conversación por voz gobernada con la cognición: sesión, consentimiento, transcripción, interrupción, puerto de avatar, adaptador a Fast V2, recibos | **implementada y probada, no montada** (`coordinator.ts` y `fast-adapter.ts` sin uso en producción) |

Le falta: montar la voz V2 (rutas, transporte de audio/STT/TTS, proveedor de
avatar real en lugar de `UnavailableAvatarProvider`) y conectarla a la misma
cognición que el chat. En la web, "Llamadas" está en construcción.

## 4. Observer y observabilidad (se conservan)

| Pieza | Qué hace | Estado |
| --- | --- | --- |
| Observer (`engine/observer/*`, `/api/observer`) | Sesión de diagnóstico con LLM (Gemini) sobre un corpus con consentimiento y política de salida; dossier causal de un turno; historial | vivo en código; **solo se monta con `OBSERVER_LLM_ENABLED=true`** (no está en `fly.toml`) |
| Dossier y journey (`/api/cognition-v2/turn-dossier`, `/journey`, `/telemetry-health`) | Diagnóstico del turno y del trabajo de Slow, salud de telemetría | vivos (la web los usa en piloto) |
| Telemetría (`engine/observability/*`, exportadores OTel/Sentry, `metrics/*`, `alerts/*`) | Etapas del kernel, muestras por lotes, salud de proceso, métricas, alertas por tenant | vivos |

Le falta: encender el observer en producción; que observe también el circuito
Slow → autoridad → runtime cuando exista.

## 5. Chat V1: qué se pierde al borrarlo

`engine/conversation.ts` (1.451 líneas) solo lo importa `agent.ts`; borrarlo
es técnicamente sencillo. Lo que hoy hace y habrá que recolocar:

| Herramienta V1 | Destino en tu arquitectura |
| --- | --- |
| `search_mail`, `read_mail_thread`, `search_drive_files`, `read_drive_file`, `check_availability`, `recent_events`, `agent_status`, `system_health`, `who_is_doing_what`, `list_pending_approvals`, `explain_previous_day` | Lecturas → contexto preparado para Fast (atención/RAG) o capacidades de lectura invocadas por Slow |
| `prepare_email`, `prepare_event`, `prepare_whatsapp` | Propuestas de Slow → aprobación humana (ya existen los circuitos de acciones y WhatsApp) |
| `delegate_task`, `create_goal`, `watch_page` | Propuesta de Slow → lanzar SOP |
| `remember_fact`, `create_briefing` | Memorias V2 / artefactos vía Slow |
| `browse_web` | Capacidad de lectura web |

`kernel/` no desaparece con `conversation.ts`: lo usan también `model.ts`,
`service.ts`, `sop-executor.ts`, rutas de personas y `kernel-routes.ts`
(bloques 01–02).

## 6. WhatsApp

`whatsapp-routes.ts` + `engine/whatsapp-outbound.ts` (404 l) +
`whatsapp-inbound.ts`: webhook Meta, bandeja, borradores, aprobación de una
revisión concreta, envío, rechazo y reconciliación. Circuito gobernado
**propio**, distinto de `ActionService`. `whatsapp-pilot-provision.ts` sin uso.

## 7. Plataforma (resumen)

| Área | Estado |
| --- | --- |
| Auth: `auth*.ts`, `oauth-login.ts`, `google-auth.ts`, `engine/auth/*`, `users.ts`, `auth-signup.ts` | vivos |
| Multiempresa: `engine/tenant.ts`, `canonical-owner.ts`, `db-rls.ts` (RLS en `index.ts`), `acme-owner.ts` | vivos |
| Admin: `admin-routes.ts`, `admin-tenants.ts`, `admin-clients.ts` | vivos |
| Ficheros, Computer, navegador: `files.ts`, `computer*.ts`, `browser*.ts` | vivos; Computer apagado en Fly |
| Copias y rollback: `backup*.ts`, `rollback.ts` | vivos |
| Facturación: `billing-routes.ts` (webhook Stripe con firma) + `/api/billing/*` en `app.ts` sobre `stubs/stripe.ts` | **stub**: responde 503 |
| `social-routes.ts`, `gmb-routes.ts` | stubs (503) |
| `demo/entry.ts`, `middleware/user-header.ts`, `notifications-stream.ts` (raíz de engine), `skills/professional-skills.ts`, `engine/provenance.ts`, `log-reexport.ts` | **muertos** |
| Personas y agentes: `engine/agents/*`, `engine/actors/*` | vivos; `organization-instances.ts`, `actors/professional-profile.ts` muertos |

## 8. Fallos y desviaciones

| ID | Nivel | Dónde | Qué pasa | Arreglo propuesto |
| --- | --- | --- | --- | --- |
| A-04-01 | A | `engine/voice-v2/*` | Voz gobernada con la cognición implementada y probada, sin montar | Montar rutas + transporte + proveedor de avatar; misma cognición que el chat |
| D-04-02 | D | `app.ts`, `fly.toml` | Observer apagado en producción | Activar con su presupuesto (`OBSERVER_LLM_*`) |
| D-04-03 | D | 204 variables de entorno | La configuración real depende de secretos no visibles; difícil saber qué está encendido | Endpoint de diagnóstico (solo fundador) con el estado efectivo de los interruptores |
| B-04-04 | B | `packages/integrations/src/stubs/README.md` vs `app.ts:991-1009` | El README dice que nadie importa los stubs; `/api/billing/*` sí usa `stubs/stripe.ts` y responde siempre 503 | Corregir el README; decidir Stripe real |
| D-04-05 | D | `app.ts` (1.607 l) | Raíz de composición enorme con lógica de rutas dentro (proxy de Code, ficheros, billing) | Extraer rutas a módulos al retirar legado |
| D-04-06 | D | 9 ficheros | Código muerto en plataforma y agentes | Borrar |
| A-04-07 | A | `engine/conversation.ts` | Chat V1 (ver §5) | Borrar tras recolocar sus funciones |
| B-00-01 | B | `threads-routes.ts` | Historial de chat por usuario, no por empresa | Montar con el store por empresa (como `PROJECTS_TENANT_STORE_V1`) |

## 9. La pieza que enseña el camino de los repos hijos

`@agntia/ciberseguridad` está instalado como **tarball versionado**
(`vendor/agntia-ciberseguridad-0.1.0-alpha.2.tgz`, `package.json:83`) y se
usa desde `engine/security-v2/sdk-adapter.ts` con permisos de lectura
gobernados. El relé de eventos del hijo (`event-relay.ts`: outbox del hijo →
ACK → proyección) está implementado pero no montado. Es el único ejemplo
real, y funciona como modelo para instalar los demás repos hijos.
