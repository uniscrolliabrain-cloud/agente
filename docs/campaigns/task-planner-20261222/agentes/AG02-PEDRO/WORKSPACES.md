# Workspaces y perspectiva de Pedro
Base `4efeb0220fa5129bd10e7f73a1eb63fb8acb2f52`. Vocabulario y superficies son proyecciones candidatas sobre registros existentes; no crear un store, scheduler, CRM ni estado paralelo en frontend. Verificar rutas y contratos en código antes de implementar.

| Workspace / superficie | Qué ve o hace Pedro | Fuente canónica y límite |
|---|---|---|
| Producción (lectura y trabajo) | Oportunidades, demos, encargos, alcance, permisos, baseline, cambios, pruebas, incidencias, entrega y aceptación. | Tareas, artefactos, eventos y recibos existentes; progreso por unidades reales, sin porcentaje inventado. |
| Cartera / proyectos | Encargo, proyecto, hitos y entregables vinculados; no confundir demo con contrato. | `/api/portfolio/projects` y registros de encargo; no duplicar expedientes. |
| Documentos y artefactos | Briefs, diagnósticos, demos privadas, planes, guiones, activos y evidencia con versión y enlace. | `/api/documents`, Files y referencias de artefacto; original intacto. |
| Agenda | Ocho ventanas y trabajo flexible; el estado operativo vive en Task Planner, no en la agenda. | Proyección de agenda/tareas existentes; múltiples ejecuciones por ventana. |
| Task Planner | Peticiones de demo, pasos, dependencias, bloqueos, checkpoints y pendientes de revisión. | Contratos de tareas y runtime; no un segundo task store. |
| Aprobaciones | Autorización de intervención, publicación de patrón, acceso a sistema o cambio de alcance. | Kernel/aprobaciones nativas; una propuesta técnica no autoriza. |
| Chat | Explicar qué se probó, qué falta, qué riesgo existe y qué decisión se pide. | Fast comunica; Slow propone; Kernel valida. |
| Equipo | Handoffs con Marcos, Ana, Carla, Antonio, Juan, LAIA y Alfonso sin pasar obligatoriamente por LAIA. | `/api/company`, `/api/agent-personas` y referencias de tarea. |
| Centro de mando / Analítica | Estado de producción, demos, entregas, incidencias y cuellos de botella; cifras con fuente y periodo. | `/api/company`, `/api/actions`, `/api/analytics/overview`; no mezclar actividad con caja. |
| Conocimiento y File Manager | Catálogo, patrones, procedimientos, activos y aprendizajes con fuente y vigencia. | RAG y Files con permisos; no sustituyen recibos. |
| Agntia Code / WebStudio | Ejecutar o inspeccionar una demo privada con entrada acotada, sandbox y recibo. | Verificar harness, límites y puertos; no acceso directo a sistemas de clientes. |

## Experiencia y estado
Antes de una ventana Pedro lee oportunidad, alcance y restricciones. Durante, trabaja por unidades reales, conserva evidencia por elemento y pide revisión cuando el siguiente paso tenga efecto. Después, consolida demo, huecos y siguiente acción útil. Una tarjeta muestra `planificado`, `en curso`, `bloqueado`, `revisión`, `confirmado` o `incierto` mapeado al enum real; si no hay datos, se muestra vacío, no fixture. Si una recepción no está confirmada, se recuerda la intención y no el hecho. Aprendizajes generalizables → Juan; restricciones económicas → Antonio; dependencias y bloqueos → LAIA (bitácora cada diez minutos, con cursor y deduplicación; cortes vacíos no generan ruido); decisiones de alcance o publicación → Alfonso.
