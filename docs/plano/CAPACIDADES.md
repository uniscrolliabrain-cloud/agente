# Registro de capacidades (contrato C1)

> Lo que el sistema sabe hacer, cada cosa con un test que lo demuestra.
> **Puerta de todo cambio**: `pnpm test:capacidades` debe seguir verde.
> Arnés común: `tests/capacidades/harness.ts` (app real, dos empresas, sin
> proveedores externos). El aspecto A01 completa esta tabla.

## Cubiertas

| Id | Qué hace | Superficie | Test |
| --- | --- | --- | --- |
| `proyectos.crear-y-listar` | Crear un proyecto en la empresa activa y verlo en Cartera; nunca en otra empresa | Cartera, API | `tests/capacidades/proyectos.test.ts` |
| `tareas.tablero` | Leer el tablero de tareas de la empresa (paginado, sin caché) | Tareas | `tests/capacidades/tareas.test.ts` |

## Tests escritos en A01 (certificación pendiente)

No se consideran cubiertos hasta obtener la salida verde de CI del commit que los contiene.

| Id | Qué hace | Superficie | Test |
| --- | --- | --- | --- |
| `documentos.subir` | Subir PNG real y leer sus bytes en su empresa | `/api/files` | `tests/capacidades/espacios.test.ts` |
| `documentos.listar` | Metadatos de documento propio, sin enlaces firmados ni cruces | `/api/documents` | `tests/capacidades/espacios.test.ts` |
| `analitica.resumen` | Proyectos reales por empresa y cobertura de consulta | `/api/analytics/overview` | `tests/capacidades/espacios.test.ts` |
| `empresa.resumen` | Identidad, rol y miembros de la empresa activa | `/api/company` | `tests/capacidades/espacios.test.ts` |
| `empresas.cambiar` | Tokens de dos empresas y rechazo de cabecera incompatible | `/api/auth/switch-tenant`, `/api/company` | `tests/capacidades/espacios.test.ts` |
| `empresa.compilacion` | Estado descriptivo sin autoridad ni activación inventada | `/api/company/compilation-status` | `tests/capacidades/espacios.test.ts` |
| `apps.catalogo` | Catálogo registrado y detalle, con sesión | `/api/workspaces` | `tests/capacidades/espacios.test.ts` |

## Por cubrir (A01)

Fuente: inventario (`docs/inventario/02`, `04` §5, `06` §3). Cada fila pasa a
"Cubiertas" con su test.

| Id propuesto | Qué hace | Dónde vive hoy |
| --- | --- | --- |
| `chat.v2.persona` | Conversar con un profesional gobernado, con recibo | `engine/cognition/v2/runtime.ts` |
| `chat.v1.search_mail` | Buscar correo | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.read_mail_thread` | Leer hilo de correo | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.prepare_email` | Preparar borrador de correo para revisión | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.check_availability` | Consultar disponibilidad | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.prepare_event` | Preparar evento para revisión | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.browse_web` | Leer una web | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.delegate_task` | Delegar tarea | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.agent_status` | Consultar estado del agente | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.search_drive_files` | Buscar archivos Drive | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.read_drive_file` | Leer archivo Drive | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.create_goal` | Crear objetivo | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.watch_page` | Programar vigilancia de página | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.remember_fact` | Guardar hecho | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.prepare_whatsapp` | Preparar borrador WhatsApp | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.list_pending_approvals` | Listar aprobaciones pendientes | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.recent_events` | Consultar eventos recientes | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.system_health` | Consultar salud del sistema | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.who_is_doing_what` | Consultar coordinación del trabajo | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.explain_previous_day` | Explicar actividad previa | `engine/conversation.ts` (chat V1; migración A10) |
| `chat.v1.create_briefing` | Guardar briefing y memoria | `engine/conversation.ts` (chat V1; migración A10) |
| `acciones.aprobar-y-ejecutar` | Propuesta Google → revisión con hash → ejecución → recibo | `actions.ts` |
| `whatsapp.bandeja`, `whatsapp.borrador-aprobacion-envio`, `whatsapp.reconciliar` | Bandeja, borradores, aprobación, envío, reconciliación | `whatsapp-routes.ts`, `engine/whatsapp-outbound.ts` |
| `sop.ejecutar` (una por SOP de cada empresa) | Ejecutar los SOPs de agntia, agntia-iadev, agntia-sevende | `engine/sop-executor.ts`, `clientes/*/sops.ts` |
| `sop.disparar.cron`, `sop.disparar.email` | Disparadores de SOP | `engine/sop-triggers.ts` |
| `reacciones.evento-a-sop` | Un evento lanza un SOP | `engine/reactions/*` |
| `apps.vista-modulo` | Vista ejecutada y normalizada; catálogo por separado | `routes/workspaces.ts` |
| `rag.ingestar`, `rag.buscar` | Conocimiento documental | `rag-routes.ts` |
| `voz.llamada` | Llamada Vapi | `voice-routes.ts` |
| `code.sesion`, `code.run` | Agntia Code (fundador) y capacidad `code_run` | `/api/code/*`, `engine/execution/code-run.ts` |
| `observer.diagnostico` | Diagnóstico con consentimiento | `engine/observer/*` |
| `leads.buscar-aceptar` | Pipeline de leads con Places | `engine/leads.ts` |
| `tareas.monitor`, `tareas.finanzas-csv`, `ideas.gmail` | Legado de asistente personal (decisión en J05) | `engine/service.ts` |

## Inventario del bootstrap: contratos registrados, no certificación de ejecución

Fuente comprobada: `apps/server/src/engine/capabilities/bootstrap.ts` (main `a3def598`). Son 17 tools y 5 composites. El prefijo documental `bootstrap.` diferencia estos registros de los recorridos V1 y las superficies HTTP; no altera los IDs de producción. Una fila aquí **no** demuestra instalación, autorización ni efecto exitoso. Hay que vincular cada registro con evidencia end-to-end antes de cerrar A01; no duplicar tests de un mismo efecto.

| ID documental | Qué hace | Superficie | Evidencia E2E |
| --- | --- | --- | --- |
| `bootstrap.read_mail_thread` | Leer hilo de correo | SOP | Pendiente |
| `bootstrap.read_workspace` | Leer workspace | SOP | Pendiente |
| `bootstrap.import_pdf` | Importar PDF | SOP | Pendiente |
| `bootstrap.inspect_pdf` | Inspeccionar PDF | SOP | Pendiente |
| `bootstrap.fill_pdf` | Rellenar formulario PDF | SOP | Pendiente |
| `bootstrap.prepare_email` | Preparar propuesta local de correo | SOP | Pendiente |
| `bootstrap.prepare_event` | Preparar propuesta local de evento | SOP | Pendiente |
| `bootstrap.read_web` | Leer web | SOP | Pendiente |
| `bootstrap.save_artifact` | Persistir artefacto | SOP | Pendiente |
| `bootstrap.ask_user` | Solicitar entrada humana | SOP | Pendiente |
| `bootstrap.computer_command` | Ejecutar comando de VM | SOP | Pendiente |
| `bootstrap.query_business` | Consultar negocio | SOP | Pendiente |
| `bootstrap.recall_memory` | Consultar memoria | SOP | Pendiente |
| `bootstrap.llm_generate` | Generar en paso explícito | SOP | Pendiente |
| `bootstrap.transition_entity` | Transición de entidad | SOP | Pendiente |
| `bootstrap.code_run` | Lanzar trabajo de código | Runtime | Pendiente |
| `bootstrap.code_await` | Consultar estado durable de trabajo de código | Runtime | Pendiente |
| `bootstrap.run_sop` | Ejecutar SOP registrado | Runtime | Pendiente |
| `bootstrap.investigar-leads` | Cualificar fichas aceptadas | Runtime | Pendiente |
| `bootstrap.send_email` | Enviar correo aprobado | Runtime/acción | Pendiente |
| `bootstrap.send_whatsapp` | Enviar WhatsApp aprobado | Runtime/canal | Pendiente |
| `bootstrap.create_calendar_event` | Crear evento aprobado | Runtime/acción | Pendiente |
