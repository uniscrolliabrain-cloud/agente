# Registro de capacidades (contrato C1)

> Lo que el sistema sabe hacer, cada cosa con un test que lo demuestra.
> **Puerta de todo cambio**: `pnpm test:capacidades` debe seguir verde.
> Arnés común: `tests/capacidades/harness.ts` (app real, dos empresas, sin
> proveedores externos). El aspecto A01 completa esta tabla.

## Cubiertas

CI MT05 [48560071239](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48560071239)
(head `313458a5`): 1571 pass, 0 fail, 25 skip y 5 TODO. Total: 21 capacidades C1
verificadas. La denegación de reacción no acredita el recorrido positivo.

CI MT04 [48547979796](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48547979796) (head `c2e0feb3`):
1566 pass, 0 fail, 25 skip y 5 TODO. Total: 18 capacidades C1 verificadas.

CI MT03 `48541574220` (head `396fe9cb`): 1594 tests, 1564 pass, 0 fail,
25 skip y 5 todo. Casos 308–310 verdes: SOP API/worker, cron y correo.
Total: 15 capacidades C1 verificadas dentro de su alcance sample/legacy.
[CI MT03](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48541574220).

CI MT02 `48539552869` (head `84c1a0eb`): 1591 tests, 1561 pass, 0 fail, 25 skip, 5 todo. Casos 299–301: acciones, vista y bandeja WhatsApp en verde. Total 12 capacidades C1 verificadas. [Evidencia](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48539552869).

CI del PR #51, run `48536900391` (head `3fb94a45`): los siete tests del arnés incluidos en la suite general pasaron; 1558 pass, 0 fail, 25 skip, 5 todo. [Evidencia](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48536900391).

| Id | Qué hace | Superficie | Test | Modo |
| --- | --- | --- | --- | --- |
| `proyectos.crear-y-listar` | Crear un proyecto en la empresa activa y verlo en Cartera; nunca en otra empresa | Cartera, API | `tests/capacidades/proyectos.test.ts` | legacy |
| `tareas.tablero` | Leer el tablero de tareas de la empresa (paginado, sin caché) | Tareas | `tests/capacidades/tareas.test.ts` | legacy |
| `documentos.subir` | Subir PNG real y leer sus bytes en su empresa | `/api/files` | `tests/capacidades/espacios.test.ts` | legacy |
| `documentos.listar` | Metadatos de documento propio, sin enlaces firmados ni cruces | `/api/documents` | `tests/capacidades/espacios.test.ts` | legacy |
| `analitica.resumen` | Proyectos reales por empresa y cobertura de consulta | `/api/analytics/overview` | `tests/capacidades/espacios.test.ts` | legacy |
| `empresa.resumen` | Identidad, rol y miembros de la empresa activa | `/api/company` | `tests/capacidades/espacios.test.ts` | legacy |
| `empresas.cambiar` | Tokens de dos empresas y rechazo de cabecera incompatible | `/api/auth/switch-tenant`, `/api/company` | `tests/capacidades/espacios.test.ts` | legacy |
| `empresa.compilacion` | Estado descriptivo sin autoridad ni activación inventada | `/api/company/compilation-status` | `tests/capacidades/espacios.test.ts` | legacy |
| `apps.catalogo` | Catálogo registrado y detalle, con sesión | `/api/workspaces` | `tests/capacidades/espacios.test.ts` | legacy |
| `acciones.aprobar-y-ejecutar` | Propuesta, revisión exacta, aislamiento, ejecución sample, replay | `/api/actions` | `tests/capacidades/circuitos.test.ts` | legacy |
| `apps.vista-modulo` | Vista normalizada, procedencia, identidad, sin escritura | `/api/workspaces/:id/view` | `tests/capacidades/circuitos.test.ts` | legacy |
| `whatsapp.bandeja` | Bandeja con mensaje persistido local, aislamiento, sin envío | `/api/whatsapp/inbox` | `tests/capacidades/circuitos.test.ts` | legacy |
| `sop.ejecutar.api` | Admisión API, idempotencia, worker, evidencia estructural y artefacto persistido; aislamiento | `/api/sops/:id/run`, `/api/agent/tasks/:id` | `tests/capacidades/sops-runtime.test.ts` | legacy |
| `sop.disparar.cron` | Evaluador real, deduplicación del minuto y estado durable | `SOPTriggerEvaluator` | `tests/capacidades/sops-runtime.test.ts` | legacy |
| `sop.disparar.email` | Match del cuerpo, procedencia y deduplicación de mensajes locales | `SOPTriggerEvaluator` | `tests/capacidades/sops-runtime.test.ts` | legacy |
| `chat.v2.persona` | Personas publicadas, recibos separados y Fast sin herramientas | Chat V2 | `tests/capacidades/chat-v2.test.ts` | gobernado (persona V2; composición híbrida) |
| `whatsapp.borrador-aprobacion-envio` | Revisión, efecto único y aislamiento | WhatsApp | `tests/capacidades/whatsapp.test.ts` | legacy (circuito propio de aprobación; proveedor simulado) |
| `whatsapp.reconciliar` | Resultado incierto, evidencia y no reenvío | WhatsApp | `tests/capacidades/whatsapp.test.ts` | legacy (circuito propio) |
| `sop.ejecutar.agntia.revisar-pipeline` | Consulta de negocio e informe de pipeline | SOP API y worker | `tests/capacidades/sops-agntia.test.ts` | legacy |
| `sop.ejecutar.agntia-iadev.plan-dia-challenge` | Temario de la empresa y plan de la cohorte | SOP API y worker | `tests/capacidades/sops-agntia-iadev.test.ts` | legacy |
| `sop.ejecutar.agntia-sevende.revisar-entrega-encargo` | Recuperación de alcance y revisión de entrega | SOP API y worker | `tests/capacidades/sops-agntia-sevende.test.ts` | legacy |

Modo = recorrido demostrado por el test, no estado de producción.
Pendiente = sin evidencia C1; no se presume modo gobernado.
Las filas cubiertas de MT01–03 son legacy/sample, aunque aplican permisos.
El chat V2 híbrido no acredita C5/C7 ni el dominio publicado completo.

## Gate de integración parcial (guías §9)

- [x] Acciones aprobadas y disparadores cron/email (legacy).
- [x] Chat V2 con persona y recibo (CI MT04).
- [x] WhatsApp envío y reconciliación (CI MT04).
- [x] Un SOP empresarial real por empresa (CI MT05 en modo legacy).
- [ ] Reacción evento a SOP: denegación probada localmente, recorrido positivo bloqueado (A05/A07).
- [x] CI MT05 y scripts dedicados verdes.
- [ ] Integración por founder, pendiente del recorrido positivo de reacción.

El resto continúa en A01-bis tras integrar este mínimo. No activar
el catálogo de 100 SOPs ni modificar C4/C5/C7/C8 desde A01.

## Por cubrir (A01)

Fuente: inventario (`docs/inventario/02`, `04` §5, `06` §3). Cada fila pasa a
"Cubiertas" con su test.

| Id propuesto | Qué hace | Dónde vive hoy | Modo |
| --- | --- | --- | --- |
| `chat.v1.search_mail` | Buscar correo | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.read_mail_thread` | Leer hilo de correo | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.prepare_email` | Preparar borrador de correo para revisión | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.check_availability` | Consultar disponibilidad | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.prepare_event` | Preparar evento para revisión | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.browse_web` | Leer una web | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.delegate_task` | Delegar tarea | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.agent_status` | Consultar estado del agente | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.search_drive_files` | Buscar archivos Drive | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.read_drive_file` | Leer archivo Drive | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.create_goal` | Crear objetivo | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.watch_page` | Programar vigilancia de página | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.remember_fact` | Guardar hecho | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.prepare_whatsapp` | Preparar borrador WhatsApp | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.list_pending_approvals` | Listar aprobaciones pendientes | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.recent_events` | Consultar eventos recientes | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.system_health` | Consultar salud del sistema | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.who_is_doing_what` | Consultar coordinación del trabajo | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.explain_previous_day` | Explicar actividad previa | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `chat.v1.create_briefing` | Guardar briefing y memoria | `engine/conversation.ts` (chat V1; migración A10) | pendiente |
| `sop.ejecutar.*` | Véase inventario individual de 35 definiciones más abajo | `engine/sop-executor.ts`, `clientes/*/sops.ts` | pendiente |
| `reacciones.evento-a-sop` | Un evento lanza un SOP | `engine/reactions/*` | pendiente |
| `rag.ingestar`, `rag.buscar` | Conocimiento documental | `rag-routes.ts` | pendiente |
| `voz.llamada` | Llamada Vapi | `voice-routes.ts` | pendiente |
| `code.sesion`, `code.run` | Agntia Code (fundador) y capacidad `code_run` | `/api/code/*`, `engine/execution/code-run.ts` | pendiente |
| `observer.diagnostico` | Diagnóstico con consentimiento | `engine/observer/*` | pendiente |
| `leads.buscar-aceptar` | Pipeline de leads con Places | `engine/leads.ts` | pendiente |
| `tareas.monitor`, `tareas.finanzas-csv`, `ideas.gmail` | Legado de asistente personal (decisión en J05) | `engine/service.ts` | pendiente |

## Inventario del bootstrap: contratos registrados, no certificación de ejecución

Fuente comprobada: `apps/server/src/engine/capabilities/bootstrap.ts` (main `a3def598`). Son 17 tools y 5 composites. El prefijo documental `bootstrap.` diferencia estos registros de los recorridos V1 y las superficies HTTP; no altera los IDs de producción. Una fila aquí **no** demuestra instalación, autorización ni efecto exitoso. Hay que vincular cada registro con evidencia end-to-end antes de cerrar A01; no duplicar tests de un mismo efecto.

| ID documental | Qué hace | Superficie | Evidencia E2E | Modo |
| --- | --- | --- | --- | --- |
| `bootstrap.read_mail_thread` | Leer hilo de correo | SOP | Pendiente | pendiente |
| `bootstrap.read_workspace` | Leer workspace | SOP | Pendiente | pendiente |
| `bootstrap.import_pdf` | Importar PDF | SOP | Pendiente | pendiente |
| `bootstrap.inspect_pdf` | Inspeccionar PDF | SOP | Pendiente | pendiente |
| `bootstrap.fill_pdf` | Rellenar formulario PDF | SOP | Pendiente | pendiente |
| `bootstrap.prepare_email` | Preparar propuesta local de correo | SOP | Pendiente | pendiente |
| `bootstrap.prepare_event` | Preparar propuesta local de evento | SOP | Pendiente | pendiente |
| `bootstrap.read_web` | Leer web | SOP | Pendiente | pendiente |
| `bootstrap.save_artifact` | Persistir artefacto | SOP | Evidencia MT03 verde: `tests/capacidades/sops-runtime.test.ts` (sample/legacy; runner gobernado pendiente) | legacy |
| `bootstrap.ask_user` | Solicitar entrada humana | SOP | Pendiente | pendiente |
| `bootstrap.computer_command` | Ejecutar comando de VM | SOP | Pendiente | pendiente |
| `bootstrap.query_business` | Consultar negocio | SOP | Pendiente | pendiente |
| `bootstrap.recall_memory` | Consultar memoria | SOP | Pendiente | pendiente |
| `bootstrap.llm_generate` | Generar en paso explícito | SOP | Pendiente | pendiente |
| `bootstrap.transition_entity` | Transición de entidad | SOP | Pendiente | pendiente |
| `bootstrap.code_run` | Lanzar trabajo de código | Runtime | Pendiente | pendiente |
| `bootstrap.code_await` | Consultar estado durable de trabajo de código | Runtime | Pendiente | pendiente |
| `bootstrap.run_sop` | Ejecutar SOP registrado | Runtime | Evidencia MT03 verde: recorrido API/worker; invocación por registro de capacidades pendiente | legacy |
| `bootstrap.investigar-leads` | Cualificar fichas aceptadas | Runtime | Pendiente | pendiente |
| `bootstrap.send_email` | Enviar correo aprobado | Runtime/acción | Pendiente | pendiente |
| `bootstrap.send_whatsapp` | Enviar WhatsApp aprobado | Runtime/canal | Pendiente | pendiente |
| `bootstrap.create_calendar_event` | Crear evento aprobado | Runtime/acción | Pendiente | pendiente |

## SOPs por empresa

Fuentes: `clientes/agntia/sops.ts` (12 exportados), `clientes/agntia-iadev/sops.ts` (12), `clientes/agntia-sevende/sops.ts` (11); las dos academias expanden `clientes/_academia/sops-academia.ts` (10 comunes por empresa). Los IDs de empresa forman parte de la clave documental, no del ID real del SOP. No se afirma que estén publicados o ejecutables en producción; el test debe probar el recorrido autorizado con adaptadores locales.

| ID documental | Definición | Evidencia E2E | Modo |
| --- | --- | --- | --- |
| `sop.ejecutar.agntia.resumen-negocio` | `clientes/agntia/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia.follow-up-3-dias` | `clientes/agntia/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia.primer-contacto` | `clientes/agntia/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia.recordar-pago-vencido` | `clientes/agntia/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia.revisar-pipeline` | `clientes/agntia/sops.ts` | `tests/capacidades/sops-agntia.test.ts` (CI MT05) | legacy |
| `sop.ejecutar.agntia.conciliacion-mensual` | `clientes/agntia/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia.auditar-web-lead` | `clientes/agntia/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia.agendar-discovery-call` | `clientes/agntia/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia.investigar-leads` | `clientes/agntia/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia.preparar-propuesta-piloto` | `clientes/agntia/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia.plan-implementacion-piloto` | `clientes/agntia/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia.verificar-base-contacto` | `clientes/agntia/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-iadev.bienvenida-alumno` | `clientes/agntia-iadev/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-iadev.responder-consulta-alumno` | `clientes/agntia-iadev/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-iadev.resumen-academia` | `clientes/agntia-iadev/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-iadev.responder-interesado` | `clientes/agntia-iadev/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-iadev.resumen-comunidad-semanal` | `clientes/agntia-iadev/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-iadev.preparar-leccion-personalizada` | `clientes/agntia-iadev/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-iadev.feedback-entrevista-practica` | `clientes/agntia-iadev/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-iadev.proponer-encargo-supervisado` | `clientes/agntia-iadev/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-iadev.recordar-cuota-pendiente` | `clientes/agntia-iadev/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-iadev.cuadre-mensual-academia` | `clientes/agntia-iadev/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-iadev.revisar-proyecto-alumno` | `clientes/agntia-iadev/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-iadev.plan-dia-challenge` | `clientes/agntia-iadev/sops.ts` | `tests/capacidades/sops-agntia-iadev.test.ts` (CI MT05) | legacy |
| `sop.ejecutar.agntia-sevende.bienvenida-miembro` | `clientes/agntia-sevende/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-sevende.responder-consulta-miembro` | `clientes/agntia-sevende/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-sevende.resumen-academia` | `clientes/agntia-sevende/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-sevende.responder-interesado` | `clientes/agntia-sevende/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-sevende.resumen-comunidad-semanal` | `clientes/agntia-sevende/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-sevende.preparar-leccion-personalizada` | `clientes/agntia-sevende/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-sevende.feedback-entrevista-practica` | `clientes/agntia-sevende/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-sevende.proponer-encargo-supervisado` | `clientes/agntia-sevende/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-sevende.recordar-cuota-pendiente` | `clientes/agntia-sevende/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-sevende.cuadre-mensual-academia` | `clientes/agntia-sevende/sops.ts` | Pendiente | pendiente |
| `sop.ejecutar.agntia-sevende.revisar-entrega-encargo` | `clientes/agntia-sevende/sops.ts` | `tests/capacidades/sops-agntia-sevende.test.ts` (CI MT05) | legacy |

## Evidencia reutilizable de la suite anterior (no equivale a cobertura del glob C1)

| Capacidad | Test existente revisado | Evidencia run 48536900391 | Límite |
| --- | --- | --- | --- |
| Acciones Google | `tests/api.test.ts`, `tests/c05-shared-actions.test.ts` | ok 164, 266, 268 | Sample local; MT02 incorpora caso de mismo usuario multitenant al arnés |
| WhatsApp envío | `tests/whatsapp-outbound.test.ts` | ok 1526, 1536 | HTTP de rutas y proveedor simulado; no createApp completa |
| WhatsApp reconciliación | `tests/whatsapp-outbound.test.ts` | ok 1522 | Servicio + store real, no HTTP de app completa |
| Vista de workspace | `tests/workspaces-tenant.test.ts` | ok 1567 | Ruta montada con store simulado; MT02 prueba createApp |

Los tests reutilizables deben incorporarse al recorrido C1 o reforzarse sin duplicar la lógica de dominio. No se da por certificada ninguna fila pendiente por esta tabla.

**Alcance MT03:** se prueba un SOP sintético local sobre el runtime existente. No sustituye las pruebas individuales de los 35 SOPs empresariales ni acredita la ejecución gobernada, los efectos externos o la publicación de bundles. Los disparadores comprueban admisión durable, no la finalización de la tarea que crean.
