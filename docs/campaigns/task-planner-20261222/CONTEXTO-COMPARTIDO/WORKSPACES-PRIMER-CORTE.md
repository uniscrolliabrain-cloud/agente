# Interfaces — primer contraste estático
Fuente: agente@fc6ff100232ca15ce87bfc9c38760f3509e4aad2, apps/web/src/. No certificación en OPPO. El registro histórico workspaces/registry.ts tiene 35 entradas; no representa por sí solo las superficies activas.
| Superficie | Fuente | Uso y límite |
|---|---|---|
| Agenda | workspaces/agenda-v1/AgendaWorkspace.tsx, model.ts, api/agenda.ts | Semana, pendientes, siete personas, edición versionada, recurrencias, rutinas. Marcar hecha no prueba ejecución. ROTA anterior al calendario de campaña; no importar ambas agendas sin reconciliar. Ana usa ana-publicista. |
| Task Planner | workspaces/tasks-automations-v1/LiveTaskBoard.tsx, live-task-model.ts | GET /api/agent/tasks, paginación, filtro responsable, Kanban/calendario/detalle; cobertura parcial, sin cambios de estado desde tablero. |
| Automatizaciones | workspaces/tasks-automations-v1/TasksAutomationsWorkspace.tsx | ProcedureLibrary en real, AutomationStudio en demo. |
| Cartera | workspaces/cartera-v1/PortfolioWorkspace.tsx | LivePortfolio separado de demo; relaciones comerciales, verificar proyecciones antes de diseñar escrituras. |
| Analítica | workspaces/analytics-v1/AnalyticsWorkspace.tsx | RealAnalytics separado de escenario sintético; no usar cifras demo. |
| Comunicaciones | workspaces/comunicaciones/ComunicacionesWorkspace.tsx | WhatsApp real solo lectura en esta pantalla; llamadas/SMS/Slack sin integración activa aquí. |
| Conocimiento | workspaces/knowledge-v1/KnowledgeWorkspace.tsx | RealKnowledge, Mediateca, BuscadorTodo; editor demo no prueba persistencia. |
| Equipo | workspaces/team-v1/TeamWorkspace.tsx | TeamDirectory y demo separados; no inventar carga o disponibilidad. |
| Formación | workspaces/formation-v4/FormationV4Workspace.tsx | Catálogo, búsqueda, biblioteca; audiovisual en preparación, no progreso ficticio. |
Resolver contextual: hooks/useViewResolver.ts llama /api/views/resolve, valida sesión y solicitud vigente, cancela solicitudes anteriores. No otorga autoridad.
Cada sprint propone agenda (intención), tareas (ejecución), procedimientos (composición), proyecciones (resultados), memoria y bitácora. Una fuente canónica; no duplicar datos. Pendiente completar inventario de montaje y fichas de todas las superficies.
