# App principal — inventario funcional parcial
Snapshot auditado be4db95e55b6a9b7e4a381b924b797256013fdcd. No autoridad. 16 AppView + Perfil y Ajustes = 18 superficies nominales; no son 18 rutas. Identificadores funcionales nuevos aquí son candidatos, no registros.
| Superficie | Fuente en apps/web/src | Función observada o pendiente | Especialista propuesto |
|---|---|---|---|
| today | App.tsx, CommandCenterView | Resumen y prioridades; detalle pendiente | LAIA |
| command-studio | App.tsx, CommandCenterEditorialView | Estudio demo; no operación verificada | Marcos |
| chat | components/ChatPanel.tsx | Adjuntos, sugerencias por rol, conversación | LAIA |
| tasks | components/TasksView.tsx | Filtros propias/sin asignar/escaladas, detalle, revisión; banner demo | Marcos |
| whatsapp | components/WhatsAppView.tsx | Bandeja, borradores, conexión, respuesta, reconciliación con evidencia | LAIA, Marcos |
| documents | components/DocumentsView.tsx | Estado RAG, búsqueda, fuentes, preview | Marcos, Pedro |
| memory | components/MemoryView.tsx | Búsqueda, categoría, edición, olvido | Todos |
| projects | components/ProjectsView.tsx | Creación, bloques, guardado | Marcos |
| control-center | components/ControlCenterView.tsx | Seguimiento de tareas, detalle | Pedro, Marcos |
| operations | components/VerticalSliceOperationsView.tsx | Propuestas, conexiones, leads | Marcos |
| team | components/TeamView.tsx | Humanos/agentes, búsqueda, alta, detalle; pausa demo | Ana, LAIA |
| workspace | App.tsx, WorkspaceShell | Selección de módulos; detalle pendiente | Todos |
| centro-mando | App.tsx, CentroMandoWorkspace | Analítica; detalle pendiente | Antonio, LAIA |
| apps | SidebarV2.tsx | Acceso condicional demo; detalle pendiente | Todos |
| formation | SidebarV2.tsx | Acceso condicional demo; detalle pendiente | Ana, LAIA |
| users | components/UsersView.tsx | Listado, edición, borrado, tareas por usuario | Ana, Pedro |
| perfil | components/ProfileModal.tsx | Nombre, contraseña, acento, conexión Google read/write y desconexión | Pedro, LAIA |
| ajustes | components/SettingsMenu.tsx | Menú y navegación; detalle pendiente | LAIA, Pedro |
## Superficies transversales
ApprovalModal: decideAction, reconcileAction, cancelAction; nunca aprobación por actor. useViewResolver: POST /api/views/resolve; resolver vista no equivale a permiso. App.tsx: chat móvil, split, paleta, selección de workspace, meta-apps. MemoryView: /api/agent/memories/:id y /forget; no escritura directa desde conocimiento editorial. TeamView: /api/company y /api/agent/roles; alta de miembros y roles, pausa demo. WhatsApp: distinguir provider_accepted y confirmed_not_sent, no reintentar ciegamente.
## Crosswalk preliminar
Chat/WhatsApp: comunicación, atención, COMMUNICATION, messaging.*. Tareas/proyectos: operaciones, AUTOMATION, work.* y project.*. Documentos/conocimiento: DOCUMENTS/DATA, document.* y knowledge.*; memoria protegida separada. Equipo/usuarios/perfil: personas y seguridad, employee.* y principal.* como referencias a contrastar, no equivalencias. Operaciones/aprobación: runtime y gobernanza; no crear SOP para eludir decisión humana. Analítica: ANALYTICS. UI local (split, filtros, tema) no es SOP empresarial.
## Pendientes
Auditar handlers, APIs, permisos, subcomponentes, rutas demo/real y contratos backend. No se ejecutaron tests ni se modificó UI. Próximo: 18 secciones Tu Empresa.
