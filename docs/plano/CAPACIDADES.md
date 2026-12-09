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

## Por cubrir (A01)

Fuente: inventario (`docs/inventario/02`, `04` §5, `06` §3). Cada fila pasa a
"Cubiertas" con su test.

| Id propuesto | Qué hace | Dónde vive hoy |
| --- | --- | --- |
| `chat.v2.persona` | Conversar con un profesional gobernado, con recibo | `engine/cognition/v2/runtime.ts` |
| `chat.v1.*` (una fila por herramienta) | search_mail, read_mail_thread, prepare_email, check_availability, prepare_event, browse_web, delegate_task, agent_status, search_drive_files, read_drive_file, create_goal, watch_page, remember_fact, prepare_whatsapp, list_pending_approvals, recent_events, system_health, who_is_doing_what, explain_previous_day, create_briefing | `engine/conversation.ts` (se retira en A10: sus tests deben pasar por V2) |
| `acciones.aprobar-y-ejecutar` | Propuesta Google → revisión con hash → ejecución → recibo | `actions.ts` |
| `whatsapp.bandeja`, `whatsapp.borrador-aprobacion-envio`, `whatsapp.reconciliar` | Bandeja, borradores, aprobación, envío, reconciliación | `whatsapp-routes.ts`, `engine/whatsapp-outbound.ts` |
| `sop.ejecutar` (una por SOP de cada empresa) | Ejecutar los SOPs de agntia, agntia-iadev, agntia-sevende | `engine/sop-executor.ts`, `clientes/*/sops.ts` |
| `sop.disparar.cron`, `sop.disparar.email` | Disparadores de SOP | `engine/sop-triggers.ts` |
| `reacciones.evento-a-sop` | Un evento lanza un SOP | `engine/reactions/*` |
| `documentos.listar`, `documentos.subir` | Ficheros de la empresa | `/api/documents`, `/api/files` |
| `apps.catalogo`, `apps.vista-modulo` | Catálogo y vistas de workspaces | `/api/workspaces` |
| `analitica.resumen` | Métricas operativas | `/api/analytics/overview` |
| `empresa.resumen`, `empresa.compilacion` | Mi Empresa | `/api/company*` |
| `rag.ingestar`, `rag.buscar` | Conocimiento documental | `rag-routes.ts` |
| `voz.llamada` | Llamada Vapi | `voice-routes.ts` |
| `code.sesion`, `code.run` | Agntia Code (fundador) y capacidad `code_run` | `/api/code/*`, `engine/execution/code-run.ts` |
| `observer.diagnostico` | Diagnóstico con consentimiento | `engine/observer/*` |
| `empresas.cambiar` | Cambiar de empresa en la sesión | `/api/auth/switch-tenant` |
| `leads.buscar-aceptar` | Pipeline de leads con Places | `engine/leads.ts` |
| `tareas.monitor`, `tareas.finanzas-csv`, `ideas.gmail` | Legado de asistente personal (decisión en J05) | `engine/service.ts` |
