<!-- Lo escribe scripts/mapa-codigo.ts. No se edita a mano: los resúmenes se corrigen en docs/mapa/codigo/resumenes.json. -->
# Aplicación: pantallas

Cada pantalla grande: agenda, cartera, correo, hojas, Gaming… 366 archivos, 38.993 líneas. [Volver al mapa](../CODIGO.md).

## apps/web/src/workspaces

Registro de las pantallas grandes de la app.

- [registry.ts](../../../apps/web/src/workspaces/registry.ts) · 67 líneas · lo usa CommandPalette.tsx — Lista de pantallas grandes y cómo se cargan. Dentro: `WORKSPACE_ENTRIES`, `getWorkspace`, `listByFamily`, `WorkspaceFamily`, `WorkspaceFrontendEntry`.

## apps/web/src/workspaces/agenda-v1

Agenda del equipo, tablero del fundador y tarjetas de sprints.

- [AgendaSheet.tsx](../../../apps/web/src/workspaces/agenda-v1/AgendaSheet.tsx) · 78 líneas · lo usa AgendaWorkspace.tsx — Hoja para crear, cambiar, cerrar o borrar una tarea. Dentro: `AgendaSheet`.
- [AgendaWorkspace.tsx](../../../apps/web/src/workspaces/agenda-v1/AgendaWorkspace.tsx) · 256 líneas · lo usa visual-composition.tsx — La semana del equipo, uno a uno, y el tablero de quien dirige la empresa. Dentro: `newId`, `AgendaWorkspace`.
- [ChatCard.tsx](../../../apps/web/src/workspaces/agenda-v1/ChatCard.tsx) · 35 líneas · lo usan 3 — Lo común de las tarjetas que un profesional deja en la conversación: quién, qué y cuándo se leen. Dentro: `ChatCard`, `useTurnEnd`.
- [MemoryDoubts.tsx](../../../apps/web/src/workspaces/agenda-v1/MemoryDoubts.tsx) · 46 líneas · lo usan 2 — La pregunta de memoria con botones: qué vale, lo nuevo o lo de antes. Dentro: `MemoryDoubts`.
- [ProfessionalSheet.tsx](../../../apps/web/src/workspaces/agenda-v1/ProfessionalSheet.tsx) · 141 líneas · lo usan 5 — Su historia, cómo trabaja y qué ha hecho de verdad. Dentro: `ProfessionalSheet`, `ProfessionalFicha`.
- [Task.tsx](../../../apps/web/src/workspaces/agenda-v1/Task.tsx) · 51 líneas · lo usan 8 — La cara y la tarea de la agenda. El chat usa estas mismas piezas en sus tarjetas. Dentro: `Face`, `Task`.
- [agenda.css](../../../apps/web/src/workspaces/agenda-v1/agenda.css) · 223 líneas · lo usan 4 — Usa los tokens CLARO_V3/OSCURO_V3; el movimiento lo pone la dirección de escena.
- [model.ts](../../../apps/web/src/workspaces/agenda-v1/model.ts) · 113 líneas · lo usan 31 · 3 pruebas — Fechas locales, repeticiones y resumen de la semana. Sin efectos. Dentro: `PEOPLE`, `ME`, `setMyPhoto`, `personOf`, `professionalOf`.
- [useSheet.ts](../../../apps/web/src/workspaces/agenda-v1/useSheet.ts) · 21 líneas · lo usan 9 — Foco, Escape y tabulador de las hojas de la agenda. Dentro: `useSheet`.

## apps/web/src/workspaces/agentes-v1

- [PerfilAgente.tsx](../../../apps/web/src/workspaces/agentes-v1/PerfilAgente.tsx) · 71 líneas · lo usa App.tsx — El perfil de un agente en el móvil: su cara, su muro con lo que ha hecho de verdad y su ficha. Dentro: `muroDe`, `PerfilAgente`.
- [perfil-agente.css](../../../apps/web/src/workspaces/agentes-v1/perfil-agente.css) · 19 líneas · lo usa PerfilAgente.tsx — Perfil de un agente: cara grande, muro y ficha.

## apps/web/src/workspaces/analytics-v1

Analítica.

- [AnalyticsWorkspace.tsx](../../../apps/web/src/workspaces/analytics-v1/AnalyticsWorkspace.tsx) · 18 líneas · lo usa visual-composition.tsx — Analítica de demostración. Dentro: `AnalyticsWorkspace`.
- [RealAnalytics.tsx](../../../apps/web/src/workspaces/analytics-v1/RealAnalytics.tsx) · 54 líneas · lo usa AnalyticsWorkspace.tsx — Analítica con datos de la empresa. Dentro: `RealAnalytics`.
- [analytics-read-model.ts](../../../apps/web/src/workspaces/analytics-v1/analytics-read-model.ts) · 13 líneas · lo usa operational.ts · 1 prueba — Recuentos para la analítica. Dentro: `operationalCounts`.
- [analytics.css](../../../apps/web/src/workspaces/analytics-v1/analytics.css) · 2 líneas · lo usa AnalyticsWorkspace.tsx — Estilos de la analítica.

## apps/web/src/workspaces/apps-launcher

Escritorio de aplicaciones de demostración.

- [AppDrawer.tsx](../../../apps/web/src/workspaces/apps-launcher/AppDrawer.tsx) · 123 líneas · lo usa AppsLauncher.tsx — Cajón con todas las aplicaciones. Dentro: `AppDrawer`.
- [AppIcon.tsx](../../../apps/web/src/workspaces/apps-launcher/AppIcon.tsx) · 56 líneas · lo usan 4 — Icono de una aplicación. Dentro: `AppIcon`.
- [AppTransition.tsx](../../../apps/web/src/workspaces/apps-launcher/AppTransition.tsx) · 131 líneas · lo usa AppsLauncher.tsx — Ventana y transición de una aplicación abierta. Dentro: `AppTransition`.
- [AppsLauncher.tsx](../../../apps/web/src/workspaces/apps-launcher/AppsLauncher.tsx) · 234 líneas · lo usa visual-composition.tsx — Escritorio de aplicaciones de demostración completo. Dentro: `AppsLauncher`.
- [DesktopIcons.tsx](../../../apps/web/src/workspaces/apps-launcher/DesktopIcons.tsx) · 95 líneas · lo usa LauncherHome.tsx — Iconos favoritos del escritorio. Dentro: `DesktopIcons`.
- [LauncherDock.tsx](../../../apps/web/src/workspaces/apps-launcher/LauncherDock.tsx) · 59 líneas · lo usa LauncherHome.tsx — Barra inferior del escritorio. Dentro: `LauncherDock`.
- [LauncherFolder.tsx](../../../apps/web/src/workspaces/apps-launcher/LauncherFolder.tsx) · 69 líneas · lo usa AppsLauncher.tsx — Carpeta de aplicaciones. Dentro: `LauncherFolder`.
- [LauncherHome.tsx](../../../apps/web/src/workspaces/apps-launcher/LauncherHome.tsx) · 145 líneas · lo usa AppsLauncher.tsx — Escritorio de aplicaciones. Dentro: `LauncherHome`.
- [LauncherWidgets.tsx](../../../apps/web/src/workspaces/apps-launcher/LauncherWidgets.tsx) · 91 líneas · lo usa LauncherHome.tsx — Piezas del escritorio, con datos de ejemplo. Dentro: `LauncherWidgets`.
- [RecentApps.tsx](../../../apps/web/src/workspaces/apps-launcher/RecentApps.tsx) · 64 líneas · lo usa AppsLauncher.tsx — Aplicaciones recientes. Dentro: `RecentApps`.
- [RestScreen.tsx](../../../apps/web/src/workspaces/apps-launcher/RestScreen.tsx) · 90 líneas · lo usa AppsLauncher.tsx — Pantalla de reposo. Dentro: `RestScreen`.
- [launcher-catalog.ts](../../../apps/web/src/workspaces/apps-launcher/launcher-catalog.ts) · 294 líneas · lo usan 13 — Lista de aplicaciones, categorías y favoritos. Dentro: `APPS`, `APP_BY_ID`, `CATEGORY_ORDER`, `FAVORITES_DEFAULT`, `DOCK_DEFAULT`.
- [launcher-search.ts](../../../apps/web/src/workspaces/apps-launcher/launcher-search.ts) · 68 líneas · lo usa AppDrawer.tsx — Buscador de aplicaciones. Dentro: `SEARCH_SUGGESTIONS`, `searchLauncher`.
- [launcher-state.ts](../../../apps/web/src/workspaces/apps-launcher/launcher-state.ts) · 231 líneas · lo usan 2 — Estado del escritorio de aplicaciones. Dentro: `useInputModality`, `usePrefersReducedMotion`, `useClock`, `useLauncher`, `LauncherScreen`.
- [launcher.css](../../../apps/web/src/workspaces/apps-launcher/launcher.css) · 826 líneas · lo usa AppsLauncher.tsx — Estilos de ese escritorio.

## apps/web/src/workspaces/apps-launcher/workspaces

Contenido de esas demostraciones.

- [WorkspaceDemo.tsx](../../../apps/web/src/workspaces/apps-launcher/workspaces/WorkspaceDemo.tsx) · 293 líneas · lo usan 2 — Demostración de una aplicación. Dentro: `EMPTY_WORKSPACE_STATE`, `WorkspaceDemo`, `WorkspaceActivity`, `DemoWorkspaceState`.
- [intent.ts](../../../apps/web/src/workspaces/apps-launcher/workspaces/intent.ts) · 22 líneas · lo usa WorkspaceDemo.tsx · 1 prueba — Entiende qué se pide en la demostración. Dentro: `resolveDemoWorkspaceIntent`.
- [representation.ts](../../../apps/web/src/workspaces/apps-launcher/workspaces/representation.ts) · 44 líneas · lo usa intent.ts · 1 prueba — Describe las pantallas de demostración. Dentro: `DEMO_INTENT_VERBS`, `demoWorkspaceIdentity`, `demoRepresentation`.
- [scenarios.ts](../../../apps/web/src/workspaces/apps-launcher/workspaces/scenarios.ts) · 226 líneas · lo usan 7 · 1 prueba — Datos inventados de cada demostración. Dentro: `FLOWS`, `WORKSPACE_SCENARIOS`, `WORKSPACES_BY_ID`, `relatedWorkspaceIds`, `DemoRecord`.
- [workspace-demo.css](../../../apps/web/src/workspaces/apps-launcher/workspaces/workspace-demo.css) · 125 líneas · lo usa WorkspaceDemo.tsx — Estilos de las demostraciones.

## apps/web/src/workspaces/bloques-v1

- [Cortina.tsx](../../../apps/web/src/workspaces/bloques-v1/Cortina.tsx) · 53 líneas · lo usan 4 — La cortina que sale de abajo al 60%: enseña un bloque entero y deja pasar al siguiente sin cerrarla. Dentro: `useAsa`, `Cortina`, `Dato`.
- [Mazo.tsx](../../../apps/web/src/workspaces/bloques-v1/Mazo.tsx) · 56 líneas · lo usan 4 — Un bloque de la pantalla como una notificación: a la derecha sale el siguiente, a la izquierda importa menos y tocar abre su cortina. Dentro: `useMazo`, `Mazo`, `Carta`, `Barajado`.
- [bloques.css](../../../apps/web/src/workspaces/bloques-v1/bloques.css) · 48 líneas · lo usan 2 — Bloques como notificaciones, su mazo y la cortina de abajo.

## apps/web/src/workspaces/business-command-studio

Estudio de operaciones.

- [BusinessCommandStudio.tsx](../../../apps/web/src/workspaces/business-command-studio/BusinessCommandStudio.tsx) · 229 líneas · lo usan 2 — Estudio de operaciones de demostración. Dentro: `BusinessCommandStudio`.
- [Inspector.tsx](../../../apps/web/src/workspaces/business-command-studio/Inspector.tsx) · 314 líneas · lo usa BusinessCommandStudio.tsx — Panel de detalle del Estudio. Dentro: `Inspector`.
- [Preview.tsx](../../../apps/web/src/workspaces/business-command-studio/Preview.tsx) · 23 líneas · se arranca aparte — Página suelta para revisar el Estudio.
- [Timeline.tsx](../../../apps/web/src/workspaces/business-command-studio/Timeline.tsx) · 286 líneas · lo usa BusinessCommandStudio.tsx — Línea de tiempo de la jornada. Dentro: `Timeline`.
- [Visualizer.tsx](../../../apps/web/src/workspaces/business-command-studio/Visualizer.tsx) · 300 líneas · lo usan 3 — Mapa visual de actividades y relaciones. Dentro: `Avatar`, `Visualizer`, `SelectionPreview`.
- [model.ts](../../../apps/web/src/workspaces/business-command-studio/model.ts) · 335 líneas · lo usan 4 · 1 prueba — Datos inventados del Estudio. Dentro: `DAY_START`, `DAY_END`, `PRESENT`, `stages`, `actors`.
- [preview.css](../../../apps/web/src/workspaces/business-command-studio/preview.css) · 83 líneas · lo usa Preview.tsx — Estilos de la página de revisión.
- [studio.css](../../../apps/web/src/workspaces/business-command-studio/studio.css) · 1449 líneas · lo usa BusinessCommandStudio.tsx — Estilos del Estudio.

## apps/web/src/workspaces/cartera-v1

Oportunidades, y cómo se leen los proyectos de la versión anterior.

- [LeadShelf.tsx](../../../apps/web/src/workspaces/cartera-v1/LeadShelf.tsx) · 41 líneas · lo usa Proyectos.tsx — Los negocios que la empresa ha aceptado, listos para trabajar con Marcos. Dentro: `LeadShelf`.
- [live-portfolio-model.ts](../../../apps/web/src/workspaces/cartera-v1/live-portfolio-model.ts) · 13 líneas · lo usan 2 · 1 prueba — Comprueba los datos reales de Cartera. Dentro: `validatePortfolioPage`, `relatedProjects`, `PortfolioProject`, `PortfolioCursor`, `PortfolioPage`.

## apps/web/src/workspaces/chat-transversal-v3

Chat que acompaña en todas las pantallas.

- [ChatDock.tsx](../../../apps/web/src/workspaces/chat-transversal-v3/ChatDock.tsx) · 137 líneas · lo usa KnowledgeWorkspace.tsx — Chat a la izquierda en escritorio. Dentro: `dockWidths`, `ChatDock`.
- [ChatSheet.tsx](../../../apps/web/src/workspaces/chat-transversal-v3/ChatSheet.tsx) · 231 líneas · lo usa KnowledgeWorkspace.tsx — Hoja del chat en el móvil. Dentro: `ChatSheet`.
- [chat-v3.css](../../../apps/web/src/workspaces/chat-transversal-v3/chat-v3.css) · 1719 líneas · lo usa KnowledgeWorkspace.tsx — Capa visual aislada bajo .ctv (y sus diálogos). No toca tokens globales ni otros workspaces.

## apps/web/src/workspaces/command-center-editorial

Centro de mando actual.

- [CommandCenterEditorial.tsx](../../../apps/web/src/workspaces/command-center-editorial/CommandCenterEditorial.tsx) · 326 líneas · lo usa CommandCenterSpatial.tsx — Composición editorial del Centro de Mando. Dentro: `CommandCenterEditorial`, `CommandCenterEditorialProps`.
- [EditorialFrame.tsx](../../../apps/web/src/workspaces/command-center-editorial/EditorialFrame.tsx) · 15 líneas · lo usan 2 — Marco del Centro de mando. Dentro: `EditorialFrame`.
- [PresentationChanges.tsx](../../../apps/web/src/workspaces/command-center-editorial/PresentationChanges.tsx) · 47 líneas · lo usan 8 — Señala qué dato acaba de cambiar. Dentro: `PresentationChanges`, `ChangeMark`.
- [RealityJourney.tsx](../../../apps/web/src/workspaces/command-center-editorial/RealityJourney.tsx) · 31 líneas · lo usan 2 — Recorrido de planes y conocimiento. Dentro: `RealityJourney`, `JourneyRead`.
- [command-center-editorial.css](../../../apps/web/src/workspaces/command-center-editorial/command-center-editorial.css) · 710 líneas · lo usa EditorialFrame.tsx — Estilos del Centro de mando.
- [editorial-motion.css](../../../apps/web/src/workspaces/command-center-editorial/editorial-motion.css) · 51 líneas · lo usa EditorialFrame.tsx — Movimiento del Centro de mando.
- [editorial-motion.ts](../../../apps/web/src/workspaces/command-center-editorial/editorial-motion.ts) · 144 líneas · lo usan 2 — Animaciones de entrada y de la hoja. Dentro: `useEditorialEntrance`, `useSheetSpring`.
- [information-presentation.css](../../../apps/web/src/workspaces/command-center-editorial/information-presentation.css) · 43 líneas · lo usa EditorialFrame.tsx — Colores según el estado de cada dato.
- [motion-spring.ts](../../../apps/web/src/workspaces/command-center-editorial/motion-spring.ts) · 21 líneas · lo usa editorial-motion.ts — Resorte críticamente amortiguado, solución analítica (m=1, c=2w, k=w²). Tiempo en segundos; posición y velocidad se conservan al cambiar el objetivo. Dentro: `advanceSpring`, `springSettled`, `SpringState`.
- [perceptual-precision.css](../../../apps/web/src/workspaces/command-center-editorial/perceptual-precision.css) · 113 líneas · lo usa EditorialFrame.tsx — Ajustes finos de tamaño y contraste.
- [presentation-diff.ts](../../../apps/web/src/workspaces/command-center-editorial/presentation-diff.ts) · 73 líneas · lo usa PresentationChanges.tsx — Calcula qué cambios se ven. Dentro: `presentationSnapshot`, `changedPresentationKeys`, `presentationDeadlines`, `PresentationSnapshot`.
- [reality-journey-model.ts](../../../apps/web/src/workspaces/command-center-editorial/reality-journey-model.ts) · 15 líneas · lo usa RealityJourney.tsx · 1 prueba — Junta las páginas de ese recorrido. Dentro: `mergeJourneyPage`, `selectedJourney`, `candidateReference`, `JourneyItem`, `JourneyPage`.
- [surface-materials.css](../../../apps/web/src/workspaces/command-center-editorial/surface-materials.css) · 149 líneas · lo usa EditorialFrame.tsx — Fondos, bordes y sombras.

## apps/web/src/workspaces/command-center-editorial/components

Bloques del Centro de mando.

- [EditorialAttention.tsx](../../../apps/web/src/workspaces/command-center-editorial/components/EditorialAttention.tsx) · 117 líneas · lo usan 2 — Requiere tu atención. Una decisión se revisa con el flujo existente (`onReviewTask`, ApprovalInbox): aquí no se aprueba nada directamente. Dentro: `AttentionCard`, `EditorialAttention`.
- [EditorialBriefing.tsx](../../../apps/web/src/workspaces/command-center-editorial/components/EditorialBriefing.tsx) · 37 líneas · lo usa CommandCenterEditorial.tsx — Briefing de LAIA como pieza protagonista. Dentro: `EditorialBriefing`.
- [EditorialFeed.tsx](../../../apps/web/src/workspaces/command-center-editorial/components/EditorialFeed.tsx) · 74 líneas · lo usan 2 — "Lo que te has perdido": feed cronológico construido con las tareas recientes del tenant, ordenadas por `updatedAt` verificable. Dentro: `EditorialFeed`.
- [EditorialFilters.tsx](../../../apps/web/src/workspaces/command-center-editorial/components/EditorialFilters.tsx) · 39 líneas · lo usa CommandCenterEditorial.tsx — Perspectivas del día. Mismos cinco filtros que la vista original, con el mismo estado y las mismas etiquetas: solo cambia la lectura visual. Dentro: `EditorialFilters`.
- [EditorialHero.tsx](../../../apps/web/src/workspaces/command-center-editorial/components/EditorialHero.tsx) · 87 líneas · lo usa CommandCenterEditorial.tsx — Cabecera editorial: identidad de la empresa, rol, alta de personas/agentes y actualización. Dentro: `EditorialHero`.
- [EditorialKpis.tsx](../../../apps/web/src/workspaces/command-center-editorial/components/EditorialKpis.tsx) · 72 líneas · lo usa CommandCenterEditorial.tsx — Cifras abiertas con separadores. Cada KPI escribe el mismo estado de filtro que la vista original: no hay dos verdades sobre qué se está mirando. Dentro: `EditorialKpis`.
- [EditorialOperational.tsx](../../../apps/web/src/workspaces/command-center-editorial/components/EditorialOperational.tsx) · 190 líneas · lo usan 2 — Estado operativo: seis bloques con el mismo contenido que producción (agentes, en marcha, aprobaciones, equipo, incidencias, actividad). Dentro: `EditorialOperational`.
- [EditorialPanels.tsx](../../../apps/web/src/workspaces/command-center-editorial/components/EditorialPanels.tsx) · 107 líneas · lo usan 2 — Equipo y agentes: mismos datos, mismos permisos y mismos enlaces de salida que la vista original. Dentro: `EditorialPanels`.
- [EditorialSheet.tsx](../../../apps/web/src/workspaces/command-center-editorial/components/EditorialSheet.tsx) · 103 líneas · lo usa EditorialOperational.tsx — Hoja inferior para móvil: mismo contenido que el detalle de escritorio, con foco inicial, Escape, cierre por fondo y devolución del foco al disparador. Dentro: `EditorialSheet`.
- [EditorialStates.tsx](../../../apps/web/src/workspaces/command-center-editorial/components/EditorialStates.tsx) · 113 líneas · lo usan 7 — Piezas compartidas del Centro de Mando editorial. Solo presentación: reciben datos y callbacks ya resueltos por la vista. Dentro: `SectionHeader`, `Notice`, `SampleBanner`, `ErrorState`, `LoadingState`.
- [EditorialWork.tsx](../../../apps/web/src/workspaces/command-center-editorial/components/EditorialWork.tsx) · 105 líneas · lo usan 2 — Trabajo en marcha y terminado. Dentro: `EditorialRunning`, `EditorialDone`.
- [task-presentation.ts](../../../apps/web/src/workspaces/command-center-editorial/components/task-presentation.ts) · 15 líneas · lo usan 3 — Color de cada tarea. Dentro: `taskToneClass`.

## apps/web/src/workspaces/command-center-spatial

Centro de mando en vista espacial.

- [CommandCenterSpatial.tsx](../../../apps/web/src/workspaces/command-center-spatial/CommandCenterSpatial.tsx) · 445 líneas · lo usa visual-composition.tsx — Composición del Centro de Mando con el lenguaje de la portada de Agntia Code: un protagonista, una acción principal y objetos 3D. Dentro: `CommandCenterSpatial`.
- [InicioBloques.tsx](../../../apps/web/src/workspaces/command-center-spatial/InicioBloques.tsx) · 73 líneas · lo usa CommandCenterSpatial.tsx — El Inicio del móvil: cada parte es un bloque como una notificación, con su mazo detrás. Dentro: `InicioBloques`, `Grupo`.
- [command-center-spatial.css](../../../apps/web/src/workspaces/command-center-spatial/command-center-spatial.css) · 147 líneas · lo usa CommandCenterSpatial.tsx — Materiales de los iconos 3D (marfil, violeta, oro) y profundidad con sombra, no con bordes ni brillos.
- [spatial-copy.ts](../../../apps/web/src/workspaces/command-center-spatial/spatial-copy.ts) · 45 líneas · lo usa CommandCenterSpatial.tsx · 1 prueba — Textos del Centro de Mando espacial. Solo frases derivadas de CompanyOverview. Tipos estructurales mínimos: no depende del cliente HTTP (se prueba en Node). Dentro: `greetingFor`, `attentionSentence`, `nextTask`.

## apps/web/src/workspaces/company-v2

Mi Empresa: cuaderno, datos y equipo.

- [CompanyNotebook.tsx](../../../apps/web/src/workspaces/company-v2/CompanyNotebook.tsx) · 253 líneas · lo usa visual-composition.tsx — Cuaderno de Mi Empresa. Dentro: `CompanyNotebook`, `CompanyNotebookProps`.
- [NotebookCanvas.tsx](../../../apps/web/src/workspaces/company-v2/NotebookCanvas.tsx) · 93 líneas · lo usa CompanyNotebook.tsx — Editor de bloques del cuaderno. Dentro: `NotebookCanvas`, `NotebookCanvasProps`.
- [company-exercise-guides.ts](../../../apps/web/src/workspaces/company-v2/company-exercise-guides.ts) · 517 líneas · lo usa CompanyNotebook.tsx · 1 prueba — Guías y preguntas de los ejercicios. Dentro: `exerciseGuides`, `ExerciseGuide`.
- [company-exercises.ts](../../../apps/web/src/workspaces/company-v2/company-exercises.ts) · 3 líneas · lo usa CompanyNotebook.tsx · 1 prueba — Los ejercicios son contrato común: la web los pinta y los agentes los leen.
- [company-notebook.css](../../../apps/web/src/workspaces/company-v2/company-notebook.css) · 59 líneas · lo usa CompanyNotebook.tsx — Estilos de Mi Empresa.
- [notebook-canvas.css](../../../apps/web/src/workspaces/company-v2/notebook-canvas.css) · 41 líneas · lo usa NotebookCanvas.tsx — Estilos del editor.
- [notebook-dictation-target.ts](../../../apps/web/src/workspaces/company-v2/notebook-dictation-target.ts) · 33 líneas · lo usa CompanyNotebook.tsx — En qué bloque cae lo dictado. Dentro: `resolveNotebookDrop`.
- [notebook-model.ts](../../../apps/web/src/workspaces/company-v2/notebook-model.ts) · 38 líneas · lo usan 4 · 2 pruebas — Páginas y bloques del cuaderno. Dentro: `blockKinds`, `newBlock`, `initialPage`, `reorderBlocks`, `insertDictation`.

## apps/web/src/workspaces/comunicacion-v1

Comunicación: correo, WhatsApp y teléfono.

- [Comunicacion.tsx](../../../apps/web/src/workspaces/comunicacion-v1/Comunicacion.tsx) · 31 líneas · lo usan 2 — Un solo sitio para hablar con la gente: correo, WhatsApp y teléfono. Dentro: `ponCanal`, `Comunicacion`, `Channel`.
- [DraftCard.tsx](../../../apps/web/src/workspaces/comunicacion-v1/DraftCard.tsx) · 21 líneas · lo usan 2 — Un borrador por aprobar o programado. Sale en la bandeja y dentro de su conversación. Dentro: `DraftCard`.
- [Mail.tsx](../../../apps/web/src/workspaces/comunicacion-v1/Mail.tsx) · 176 líneas · lo usa Comunicacion.tsx — La bandeja de correo. Todo sale de api/correo.ts: aquí solo se enseña y se elige. Dentro: `Mail`.
- [MailThread.tsx](../../../apps/web/src/workspaces/comunicacion-v1/MailThread.tsx) · 83 líneas · lo usan 2 — Una conversación de correo: leer, resumir y contestar. Dentro: `BackButton`, `MailThread`.
- [WhatsApp.tsx](../../../apps/web/src/workspaces/comunicacion-v1/WhatsApp.tsx) · 49 líneas · lo usa Comunicacion.tsx — WhatsApp con la misma lista que el correo. En una empresa real solo se lee: responder aún no está abierto. Dentro: `WhatsApp`.
- [comunicacion.css](../../../apps/web/src/workspaces/comunicacion-v1/comunicacion.css) · 182 líneas · lo usa Comunicacion.tsx — Tokens CLARO_V3/OSCURO_V3. Letra grande, aire y una sola cosa cada vez.
- [model.ts](../../../apps/web/src/workspaces/comunicacion-v1/model.ts) · 67 líneas · lo usan 4 · 1 prueba — Fechas, nombres y direcciones. Sin efectos ni imágenes. Dentro: `TABS`, `MORE`, `placeOf`, `dayGroup`, `shortTime`.
- [parts.tsx](../../../apps/web/src/workspaces/comunicacion-v1/parts.tsx) · 40 líneas · lo usan 5 — Piezas pequeñas: caras, hojas y avisos. Las caras del equipo son las de la Agenda. Dentro: `teammate`, `Avatar`, `BoxFace`, `Sheet`, `Empty`.

## apps/web/src/workspaces/comunicaciones

Comunicaciones anterior y bandeja real de WhatsApp.

- [ComunicacionesWorkspace.tsx](../../../apps/web/src/workspaces/comunicaciones/ComunicacionesWorkspace.tsx) · 68 líneas · ningún archivo lo importa — Comunicaciones de demostración, con lo real en construcción. Dentro: `ComunicacionesWorkspace`.
- [RealWhatsAppInbox.tsx](../../../apps/web/src/workspaces/comunicaciones/RealWhatsAppInbox.tsx) · 104 líneas · lo usa ComunicacionesWorkspace.tsx — Bandeja real de WhatsApp, solo lectura. Dentro: `RealWhatsAppInbox`.
- [comunicaciones.css](../../../apps/web/src/workspaces/comunicaciones/comunicaciones.css) · 1 línea · lo usa ComunicacionesWorkspace.tsx — Estilos de Comunicaciones.
- [whatsapp-read-model.ts](../../../apps/web/src/workspaces/comunicaciones/whatsapp-read-model.ts) · 15 líneas · lo usan 2 · 1 prueba — Nombres de estado de los borradores. Dentro: `draftStatusLabel`.

## apps/web/src/workspaces/comunicaciones/telefono

Teléfono de demostración.

- [TelefonoWorkspace.tsx](../../../apps/web/src/workspaces/comunicaciones/telefono/TelefonoWorkspace.tsx) · 63 líneas · lo usa ComunicacionesWorkspace.tsx — Teléfono con datos inventados, sin llamadas reales. Dentro: `TelefonoWorkspace`.
- [telefono.css](../../../apps/web/src/workspaces/comunicaciones/telefono/telefono.css) · 1 línea · lo usa TelefonoWorkspace.tsx — Estilos del teléfono.

## apps/web/src/workspaces/correo-v1

Correo propio.

- [ComposeWorkspace.tsx](../../../apps/web/src/workspaces/correo-v1/ComposeWorkspace.tsx) · 239 líneas · lo usa visual-composition.tsx — «Nuevo correo»: redactar y revisar. El agente propone; enviar es siempre de una persona. Dentro: `ComposeWorkspace`.
- [correo.css](../../../apps/web/src/workspaces/correo-v1/correo.css) · 41 líneas · lo usa ComposeWorkspace.tsx — Estilos del correo.
- [texto.ts](../../../apps/web/src/workspaces/correo-v1/texto.ts) · 24 líneas · lo usa ComposeWorkspace.tsx — Texto con formato mínimo. Solo pasan negrita, cursiva, listas y saltos: nada con atributos. Dentro: `clean`, `fromText`, `richOrNothing`, `addressIn`, `localInput`.

## apps/web/src/workspaces/documents-explorer

Explorador de documentos.

- [DocumentPreview.tsx](../../../apps/web/src/workspaces/documents-explorer/DocumentPreview.tsx) · 14 líneas · lo usa DocumentsExplorer.tsx — Vista previa de ejemplo. Dentro: `DocumentPreview`.
- [DocumentsExplorer.tsx](../../../apps/web/src/workspaces/documents-explorer/DocumentsExplorer.tsx) · 36 líneas · lo usa visual-composition.tsx — Explorador de documentos de demostración. Dentro: `DocumentsExplorer`.
- [ExplorerParts.tsx](../../../apps/web/src/workspaces/documents-explorer/ExplorerParts.tsx) · 6 líneas · lo usa DocumentsExplorer.tsx — Carpetas y filas del explorador. Dentro: `FolderTile`, `FileRow`.
- [LiveDocumentsExplorer.tsx](../../../apps/web/src/workspaces/documents-explorer/LiveDocumentsExplorer.tsx) · 86 líneas · lo usa DocumentsExplorer.tsx — Explorador con los documentos de la empresa. Dentro: `LiveDocumentsExplorer`.
- [explorer.css](../../../apps/web/src/workspaces/documents-explorer/explorer.css) · 56 líneas · lo usa DocumentsExplorer.tsx — Estilos del explorador.
- [live-document-model.ts](../../../apps/web/src/workspaces/documents-explorer/live-document-model.ts) · 10 líneas · lo usan 3 · 1 prueba — Comprueba los documentos que llegan. Dentro: `validateDocumentPage`, `DocumentRow`, `DocumentCursor`, `DocumentPage`.
- [model.ts](../../../apps/web/src/workspaces/documents-explorer/model.ts) · 22 líneas · lo usan 4 — Carpetas y documentos inventados. Dentro: `folders`, `initialDocs`, `pathOf`, `normalize`, `size`.
- [useExplorer.ts](../../../apps/web/src/workspaces/documents-explorer/useExplorer.ts) · 21 líneas · lo usa DocumentsExplorer.tsx — Estado del explorador de demostración. Dentro: `useExplorer`, `Explorer`.

## apps/web/src/workspaces/drive-v1

Drive propio.

- [Cara.tsx](../../../apps/web/src/workspaces/drive-v1/Cara.tsx) · 33 líneas · lo usan 2 — La foto pequeña de cada archivo en las listas de Drive: la suya si se puede enseñar; si no, una bonita de su tema. Dentro: `Cara`.
- [Documento.tsx](../../../apps/web/src/workspaces/drive-v1/Documento.tsx) · 122 líneas · lo usa Drive.tsx — Escribir como en un procesador de textos, con la IA dentro. Se guarda solo. Dentro: `Documento`.
- [Drive.tsx](../../../apps/web/src/workspaces/drive-v1/Drive.tsx) · 159 líneas · lo usan 3 — Los archivos de cada persona: subir, ordenar, buscar, compartir. Lo que hace un dedo, lo hace la IA. Dentro: `download`, `Drive`, `Nombre`, `Seguro`, `Only`.
- [Firma.tsx](../../../apps/web/src/workspaces/drive-v1/Firma.tsx) · 32 líneas · lo usa LectorPdf.tsx — La firma se hace con el dedo. Vive solo en la memoria de esta pestaña: ni se guarda aparte ni la usa la IA. Dentro: `trim`, `Firma`, `Trazo`.
- [Icono.tsx](../../../apps/web/src/workspaces/drive-v1/Icono.tsx) · 8 líneas · lo usan 2 — El dibujo de cada tipo de archivo. Dentro: `ICONS`, `Icono`.
- [LectorPdf.tsx](../../../apps/web/src/workspaces/drive-v1/LectorPdf.tsx) · 76 líneas · lo usa Drive.tsx — Leer, subrayar, escribir encima, rellenar y firmar a mano (EmbedPDF, MIT). Todo pasa en el navegador: nada sale a otras webs. Dentro: `viewerConfig`, `LectorPdf`.
- [Versiones.tsx](../../../apps/web/src/workspaces/drive-v1/Versiones.tsx) · 37 líneas · lo usa Drive.tsx — Las versiones guardadas de un archivo: encenderlas, subir una nueva, verlas y volver a una. Dentro: `Versiones`.
- [editor.ts](../../../apps/web/src/workspaces/drive-v1/editor.ts) · 21 líneas · lo usa Documento.tsx · 1 prueba — Qué sabe hacer el editor (Tiptap, MIT). Es lo mismo que el servidor acepta guardar. Dentro: `extensions`, `tidy`, `webLink`.
- [enviar.ts](../../../apps/web/src/workspaces/drive-v1/enviar.ts) · 20 líneas · lo usan 2 · 1 prueba — Prepara un archivo o un documento de Drive para mandarlo a un agente, a redes o a la mediateca. Dentro: `escritoDe`, `envioDe`.
- [hojas.tsx](../../../apps/web/src/workspaces/drive-v1/hojas.tsx) · 55 líneas · lo usan 3 — Hojas de compartir, elegir y mover. Dentro: `Compartir`, `Mover`, `Elegir`.
- [miniaturas.ts](../../../apps/web/src/workspaces/drive-v1/miniaturas.ts) · 83 líneas · lo usan 2 — Hace la foto pequeña de una foto, un vídeo o un PDF en el propio navegador. Nada sale a otras webs. Dentro: `conMini`, `miniDe`.
- [modelo.ts](../../../apps/web/src/workspaces/drive-v1/modelo.ts) · 21 líneas · lo usan 13 · 1 prueba — Lo que no depende de la pantalla. Dentro: `lookOf`, `sizeOf`, `dayOf`, `lineOf`, `sorted`.
- [temas.ts](../../../apps/web/src/workspaces/drive-v1/temas.ts) · 64 líneas · lo usa Cara.tsx · 1 prueba — De qué tema es un archivo que no se puede enseñar en pequeño, por su nombre y su tipo. Dentro: `temasDe`, `fotoDe`, `porTemas`.

## apps/web/src/workspaces/elia-v1

- [Elia.tsx](../../../apps/web/src/workspaces/elia-v1/Elia.tsx) · 121 líneas · lo usa visual-composition.tsx — La charla con Elia, que vive en Agntia World. Lo que recuerda de ti se ve y se borra aquí. Dentro: `Elia`.
- [elia.css](../../../apps/web/src/workspaces/elia-v1/elia.css) · 24 líneas · lo usa Elia.tsx — La charla con Elia. Usa los colores de piel.css.

## apps/web/src/workspaces/escritorio-v1

Escritorio de aplicaciones actual.

- [Escritorio.tsx](../../../apps/web/src/workspaces/escritorio-v1/Escritorio.tsx) · 177 líneas · lo usa AppsLauncher.tsx — Las aplicaciones como en un móvil: páginas que se deslizan, carpetas, buscador y orden propio. Dentro: `Escritorio`.
- [Icono.tsx](../../../apps/web/src/workspaces/escritorio-v1/Icono.tsx) · 12 líneas · lo usa Escritorio.tsx — El icono de cada aplicación: en claro, su dibujo sobre blanco; en oscuro, su logo si lo tiene. Dentro: `logoDe`, `Icono`.
- [catalogo.ts](../../../apps/web/src/workspaces/escritorio-v1/catalogo.ts) · 81 líneas · lo usan 7 · 2 pruebas — Qué aplicaciones hay, qué abre cada una y dónde empieza. Dentro: `falta`, `APPS`, `APP`, `CARPETAS`, `CARPETA`.
- [escritorio.css](../../../apps/web/src/workspaces/escritorio-v1/escritorio.css) · 53 líneas · lo usa Escritorio.tsx — Usa los colores de piel.css. --ed-x es la página en la que está el dedo, con decimales.

## apps/web/src/workspaces/estudio-v1

- [Estudio.tsx](../../../apps/web/src/workspaces/estudio-v1/Estudio.tsx) · 57 líneas · lo usa App.tsx — La puerta del Estudio Creativo: sus herramientas y lo último hecho. Se trabaja dentro de Agntia Code. Dentro: `Estudio`.

## apps/web/src/workspaces/estudio-v1/render

La pantalla de Render 3D dentro del Estudio: visor, objetos, piezas y permisos.

- [Encargar.tsx](../../../apps/web/src/workspaces/estudio-v1/render/Encargar.tsx) · 49 líneas · lo usa Render3D.tsx — Pedir una pieza 3D sin montarla: con palabras o con una foto. La hacen los modelos de este servidor, sin gastar. Dentro: `DesdePalabras`, `DesdeFoto`.
- [Gpu.tsx](../../../apps/web/src/workspaces/estudio-v1/render/Gpu.tsx) · 42 líneas · lo usa Render3D.tsx — Conectar Blender en una máquina con GPU (Kaggle o alquilada) para que Agntia Code lo maneje. Dentro: `useGpu`, `FilaGpu`, `HojaGpu`.
- [Render3D.tsx](../../../apps/web/src/workspaces/estudio-v1/render/Render3D.tsx) · 162 líneas · lo usa Estudio.tsx — Render 3D, dentro del Estudio: crear, tocar y mandar hacer piezas en 3D, tú o un agente con tu permiso. Dentro: `Render3D`.
- [recorta.ts](../../../apps/web/src/workspaces/estudio-v1/render/recorta.ts) · 34 líneas · lo usa Encargar.tsx · 1 prueba — Quita el fondo liso de una foto, en el propio móvil, y deja el objeto centrado. Lo usa Render 3D antes de mandar la foto al modelo. Dentro: `LADO`, `quitaFondo`, `caja`, `Foto`.
- [render3d.css](../../../apps/web/src/workspaces/estudio-v1/render/render3d.css) · 31 líneas · lo usa Render3D.tsx — La mesa de trabajo 3D del Estudio. Usa los colores y las piezas de piel.css.
- [visor3d.ts](../../../apps/web/src/workspaces/estudio-v1/render/visor3d.ts) · 91 líneas · lo usa Render3D.tsx — El visor de Render 3D: enseña la escena mientras se edita, se gira con el dedo y se elige o arrastra un objeto tocándolo. Dentro: `Visor3D`.

## apps/web/src/workspaces/fichas-v1

Clientes, compras, gastos, inventario, contratos y personal.

- [Extras.tsx](../../../apps/web/src/workspaces/fichas-v1/Extras.tsx) · 39 líneas · lo usan 2 — Lo que hace especial a cada sitio: avanzar, repetir, seguir pasos, recordar, publicar y enseñar al cliente. Dentro: `Avance`, `Extras`, `Contacto`.
- [Fichas.tsx](../../../apps/web/src/workspaces/fichas-v1/Fichas.tsx) · 123 líneas · lo usa visual-composition.tsx — Lo que guarda la empresa. Cada aplicación abre con su propia pantalla (Vistas.tsx); la lista y la ficha son comunes. Dentro: `Fichas`.
- [Gestoria.tsx](../../../apps/web/src/workspaces/fichas-v1/Gestoria.tsx) · 23 líneas · lo usa Fichas.tsx — El repaso de la gestoría de cada aplicación. Solo aparece si la gestoría está unida a la empresa. Dentro: `Gestoria`.
- [VistaPiezas.tsx](../../../apps/web/src/workspaces/fichas-v1/VistaPiezas.tsx) · 15 líneas · lo usan 3 — Piezas que comparten las pantallas de cada aplicación, y lo que cada una recibe. Dentro: `Bloque`, `Nada`, `Aviso`, `VistaProps`.
- [Vistas.tsx](../../../apps/web/src/workspaces/fichas-v1/Vistas.tsx) · 123 líneas · lo usa Fichas.tsx — Cada aplicación con la pantalla que pide su trabajo. Los datos y la ficha son los de siempre; «Lista» sigue a un toque. Dentro: `nombreVista`, `Vista`.
- [VistasDinero.tsx](../../../apps/web/src/workspaces/fichas-v1/VistasDinero.tsx) · 73 líneas · lo usa Vistas.tsx — Las pantallas del dinero: el IVA del trimestre, la curva de la caja, quién te debe y en qué se va. Dentro: `Facturas`, `Tesoreria`, `Cobros`, `Gastos`.
- [fichas.css](../../../apps/web/src/workspaces/fichas-v1/fichas.css) · 15 líneas · lo usa Fichas.tsx — Solo lo que no está ya en piel.css y espacio.css.
- [modelo.ts](../../../apps/web/src/workspaces/fichas-v1/modelo.ts) · 67 líneas · lo usan 4 · 2 pruebas — Leer y escribir los datos como los escribiría una persona. Dentro: `euros`, `numero`, `escrito`, `busca`, `total`.
- [vistas.css](../../../apps/web/src/workspaces/fichas-v1/vistas.css) · 70 líneas · lo usan 2 — La forma de cada aplicación. Los colores salen de piel.css; los de estado siempre llevan texto.
- [vistas.ts](../../../apps/web/src/workspaces/fichas-v1/vistas.ts) · 76 líneas · lo usan 2 · 1 prueba — Las cuentas que hay detrás de cada pantalla. Solo salen de lo apuntado; nada se inventa ni se estima en silencio. Dentro: `HOY`, `num`, `fecha`, `faltan`, `mas`.

## apps/web/src/workspaces/formation

Lista de cursos.

- [catalog.ts](../../../apps/web/src/workspaces/formation/catalog.ts) · 3 líneas · lo usan 2 · 1 prueba — Lista de cursos. Dentro: `formationCourses`, `FormationCourse`.

## apps/web/src/workspaces/formation-v4

Pantalla de Formación.

- [FormationV4Workspace.tsx](../../../apps/web/src/workspaces/formation-v4/FormationV4Workspace.tsx) · 63 líneas · lo usa visual-composition.tsx — Formación. Los vídeos están por hacer: ver el tema 12 del mapa. Dentro: `FormationV4Workspace`.
- [formation-v4.css](../../../apps/web/src/workspaces/formation-v4/formation-v4.css) · 3 líneas · lo usa FormationV4Workspace.tsx — Estilos de Formación.

## apps/web/src/workspaces/hojas-v1

Hojas de cálculo.

- [SheetWorkspace.tsx](../../../apps/web/src/workspaces/hojas-v1/SheetWorkspace.tsx) · 169 líneas · lo usa visual-composition.tsx — La hoja de cálculo abierta: cuadrícula, fórmulas, pestañas y guardado automático. Dentro: `SheetWorkspace`.
- [hojas.css](../../../apps/web/src/workspaces/hojas-v1/hojas.css) · 41 líneas · lo usa SheetWorkspace.tsx — Estilos de las hojas de cálculo.

## apps/web/src/workspaces/knowledge-v1

Conocimiento: biblioteca, mediateca, memoria y buscador.

- [ArticleEditor.tsx](../../../apps/web/src/workspaces/knowledge-v1/ArticleEditor.tsx) · 23 líneas · lo usa KnowledgeWorkspace.tsx — Editor de artículos de demostración. Dentro: `ArticleEditor`.
- [BuscadorTodo.tsx](../../../apps/web/src/workspaces/knowledge-v1/BuscadorTodo.tsx) · 60 líneas · lo usa KnowledgeWorkspace.tsx — "Buscar en todo": repositorios, chats y mediateca en una sola caja. Dentro: `BuscadorTodo`.
- [KnowledgeWorkspace.tsx](../../../apps/web/src/workspaces/knowledge-v1/KnowledgeWorkspace.tsx) · 76 líneas · lo usa visual-composition.tsx — Conocimiento: biblioteca, búsqueda y mediateca. Dentro: `KnowledgeWorkspace`.
- [LibraryHome.tsx](../../../apps/web/src/workspaces/knowledge-v1/LibraryHome.tsx) · 18 líneas · lo usa KnowledgeWorkspace.tsx — Portada de la biblioteca. Dentro: `recentIds`, `notebookIds`, `attentionIds`, `LibraryHero`, `LibraryHome`.
- [Mediateca.tsx](../../../apps/web/src/workspaces/knowledge-v1/Mediateca.tsx) · 223 líneas · lo usa KnowledgeWorkspace.tsx — Biblioteca de Conocimiento: vídeos, reels, fotos, marca, audio y documentos. Dentro: `Mediateca`.
- [RealKnowledge.tsx](../../../apps/web/src/workspaces/knowledge-v1/RealKnowledge.tsx) · 66 líneas · lo usa KnowledgeWorkspace.tsx — Conocimiento guardado por los agentes. Dentro: `RealKnowledge`.
- [StudyPanel.tsx](../../../apps/web/src/workspaces/knowledge-v1/StudyPanel.tsx) · 23 líneas · lo usa RealKnowledge.tsx — Relaciones entre recuerdos. Dentro: `StudyPanel`.
- [knowledge-read-model.ts](../../../apps/web/src/workspaces/knowledge-v1/knowledge-read-model.ts) · 19 líneas · lo usan 3 · 1 prueba — Comprueba y nombra los recuerdos que llegan. Dentro: `memoryKinds`, `memoryLabels`, `validRef`, `validateList`, `validateDetail`.
- [knowledge.css](../../../apps/web/src/workspaces/knowledge-v1/knowledge.css) · 55 líneas · lo usa KnowledgeWorkspace.tsx — Estilos de Conocimiento.
- [mediateca.css](../../../apps/web/src/workspaces/knowledge-v1/mediateca.css) · 94 líneas · lo usa Mediateca.tsx — Conocimiento: pestañas, mediateca y buscador. Paleta claro-v3 / oscuro-v3.
- [model.ts](../../../apps/web/src/workspaces/knowledge-v1/model.ts) · 10 líneas · lo usan 3 — Páginas inventadas. Dentro: `initial`, `Block`, `Page`.
- [study-read-model.ts](../../../apps/web/src/workspaces/knowledge-v1/study-read-model.ts) · 27 líneas · lo usa StudyPanel.tsx · 1 prueba — Comprueba el grafo que llega. Dentro: `validateStudyGraph`, `studyNeighbors`, `StudyNode`, `StudyGraph`.

## apps/web/src/workspaces/libro-v1

- [Libro.tsx](../../../apps/web/src/workspaces/libro-v1/Libro.tsx) · 119 líneas · lo usa visual-composition.tsx — El libro de Agntia: se busca, se navega por enlaces, se ve el código y se pregunta a LAIA. Dentro: `Libro`.
- [Texto.tsx](../../../apps/web/src/workspaces/libro-v1/Texto.tsx) · 37 líneas · lo usa Libro.tsx — Pinta el texto de una página: títulos, listas, tablas, código y enlaces a otras páginas. Dentro: `Texto`.
- [libro.css](../../../apps/web/src/workspaces/libro-v1/libro.css) · 32 líneas · lo usa Libro.tsx — La piel de siempre, con texto cómodo de leer.

## apps/web/src/workspaces/modelos-v1

- [Hojas.tsx](../../../apps/web/src/workspaces/modelos-v1/Hojas.tsx) · 89 líneas · lo usa Modelo.tsx — La lista de chats y proyectos de un modelo, y la ventana de sus ajustes. Dentro: `Lista`, `dinero`, `Ajustes`.
- [Modelo.tsx](../../../apps/web/src/workspaces/modelos-v1/Modelo.tsx) · 135 líneas · lo usa visual-composition.tsx — La aplicación de un modelo: se habla con él directamente, con sus chats, sus proyectos y sus ajustes. Dentro: `Modelo`.
- [modelos.css](../../../apps/web/src/workspaces/modelos-v1/modelos.css) · 33 líneas · lo usa Modelo.tsx — Las aplicaciones de cada modelo. Usa los colores de piel.css.

## apps/web/src/workspaces/observability-v1

Observabilidad.

- [AlertsPanel.tsx](../../../apps/web/src/workspaces/observability-v1/AlertsPanel.tsx) · 27 líneas · lo usa RealObservability.tsx — Alertas de la empresa. Dentro: `AlertsPanel`.
- [CensusPanel.tsx](../../../apps/web/src/workspaces/observability-v1/CensusPanel.tsx) · 114 líneas · lo usa RealObservability.tsx — Recuento de lo que hay y se usa. Dentro: `CensusPanel`, `CensusLens`.
- [CircuitPanel.tsx](../../../apps/web/src/workspaces/observability-v1/CircuitPanel.tsx) · 69 líneas · lo usa RealObservability.tsx — Circuito por dentro: bus, JEV, pensamientos y grafo. Dentro: `CircuitPanel`, `CircuitMode`.
- [CodePanel.tsx](../../../apps/web/src/workspaces/observability-v1/CodePanel.tsx) · 18 líneas · lo usa RealObservability.tsx — Desarrollo del codigo. El informe diario lo genera el workflow observe-code en GitHub Actions; traerlo aqui necesita un token de GitHub en el servidor (pendiente). Dentro: `CodePanel`.
- [ContextPanel.tsx](../../../apps/web/src/workspaces/observability-v1/ContextPanel.tsx) · 65 líneas · lo usa RealObservability.tsx — Qué contexto recibió el modelo, sin el texto. Dentro: `ContextPanel`.
- [FactoryPanel.tsx](../../../apps/web/src/workspaces/observability-v1/FactoryPanel.tsx) · 19 líneas · lo usa RealObservability.tsx — Embudo de la fábrica de integraciones (APIs, SDK, Composio, MCP, webhooks). La fábrica aún está en diseño: se muestra el embudo vacío como "sin fuente", nunca como cero. Dentro: `FactoryPanel`.
- [IntelligencePanel.tsx](../../../apps/web/src/workspaces/observability-v1/IntelligencePanel.tsx) · 37 líneas · lo usa RealObservability.tsx — Cada pieza de la inteligencia, con su color y su motivo en palabras. Dentro: `IntelligencePanel`.
- [ObservabilityApp.tsx](../../../apps/web/src/workspaces/observability-v1/ObservabilityApp.tsx) · 583 líneas · lo usa visual-composition.tsx — Observabilidad de demostración. Dentro: `ObservabilityApp`, `ObservabilitySectionId`.
- [OverviewPanel.tsx](../../../apps/web/src/workspaces/observability-v1/OverviewPanel.tsx) · 132 líneas · lo usa RealObservability.tsx — Informe de entrada con hallazgos. Dentro: `OverviewPanel`.
- [RealObservability.tsx](../../../apps/web/src/workspaces/observability-v1/RealObservability.tsx) · 69 líneas · lo usa ObservabilityApp.tsx — Observabilidad real. Dentro: `RealObservability`.
- [ReplayPanel.tsx](../../../apps/web/src/workspaces/observability-v1/ReplayPanel.tsx) · 41 líneas · lo usa RealObservability.tsx — Recorrido de un turno paso a paso. Dentro: `ReplayPanel`.
- [ReportsPanel.tsx](../../../apps/web/src/workspaces/observability-v1/ReportsPanel.tsx) · 29 líneas · lo usa RealObservability.tsx — Informes a petición. Dentro: `ReportsPanel`.
- [SopsPanel.tsx](../../../apps/web/src/workspaces/observability-v1/SopsPanel.tsx) · 32 líneas · lo usa RealObservability.tsx — Procedimientos y su ensayo. Dentro: `SopsPanel`.
- [observability-read-model.ts](../../../apps/web/src/workspaces/observability-v1/observability-read-model.ts) · 22 líneas · lo usan 2 · 1 prueba — Comprueba el recorrido que llega. Dentro: `validateJourney`, `mergeJourney`, `Phase`, `Journey`.
- [observability.css](../../../apps/web/src/workspaces/observability-v1/observability.css) · 836 líneas · lo usa ObservabilityApp.tsx — Estilos de Observabilidad.
- [workspace-registry.ts](../../../apps/web/src/workspaces/observability-v1/workspace-registry.ts) · 43 líneas · lo usan 2 · 1 prueba — Una sola lista de los 30 espacios de diagnostico y su fuente. Debe coincidir con OVERVIEW_WORKSPACES del servidor (overview.ts); un test lo comprueba. Dentro: `WORKSPACE_CATALOG`, `WORKSPACE_TOTALS`, `WorkspaceAvailability`.

## apps/web/src/workspaces/patrimonio-v1

Patrimonio: archivos juntos, grafo, Neo, Sala, fichas, historial, siete versiones de un documento y propuestas de cambio.

- [AccionesPiezas.tsx](../../../apps/web/src/workspaces/patrimonio-v1/AccionesPiezas.tsx) · 19 líneas · lo usan 2 — El botón de crear, editar, borrar y enviar para las piezas del patrimonio: las de Drive y las de la empresa. Dentro: `AccionesPiezas`.
- [Archivos.tsx](../../../apps/web/src/workspaces/patrimonio-v1/Archivos.tsx) · 73 líneas · lo usa Patrimonio.tsx — Todos los archivos: por tipo, en lista o en cuadrícula, ordenados y con buscador a pantalla completa. Dentro: `Archivos`.
- [Cara.tsx](../../../apps/web/src/workspaces/patrimonio-v1/Cara.tsx) · 9 líneas · lo usan 3 — La cara de un agente en el taller: su foto o su inicial, con su color. Dentro: `Cara`.
- [EditarFicha.tsx](../../../apps/web/src/workspaces/patrimonio-v1/EditarFicha.tsx) · 57 líneas · lo usan 2 — La ficha de un archivo: a mano o con IA. Enseña las tarjetas en las que se convierte para que los agentes la encuentren. Dentro: `lista`, `EditarFicha`.
- [Grafo.tsx](../../../apps/web/src/workspaces/patrimonio-v1/Grafo.tsx) · 24 líneas · lo usa Patrimonio.tsx — El grafo del patrimonio: el emblema en el centro y alrededor lo que hay. Tocar un nudo abre sus archivos. Dentro: `Grafo`.
- [Montar.tsx](../../../apps/web/src/workspaces/patrimonio-v1/Montar.tsx) · 29 líneas · lo usa Taller.tsx — Montar una versión con lo mejor de cada agente: se toca un párrafo y se elige de quién es. Dentro: `Montar`.
- [Neo.tsx](../../../apps/web/src/workspaces/patrimonio-v1/Neo.tsx) · 66 líneas · lo usa Patrimonio.tsx — Viajar por lo que sabe la empresa: algo en el centro, lo que está unido a ello alrededor. Dentro: `Neo`.
- [Patrimonio.tsx](../../../apps/web/src/workspaces/patrimonio-v1/Patrimonio.tsx) · 96 líneas · lo usa visual-composition.tsx — La portada del patrimonio: grafo, colecciones, historial, lo reciente y las propuestas de cambio. Dentro: `Patrimonio`.
- [Propuesta.tsx](../../../apps/web/src/workspaces/patrimonio-v1/Propuesta.tsx) · 61 líneas · lo usa Patrimonio.tsx — Una propuesta de cambio: qué cambia, qué comprueba el kernel y la decisión de la persona. Dentro: `DICHO`, `Propuesta`.
- [Recorrido.tsx](../../../apps/web/src/workspaces/patrimonio-v1/Recorrido.tsx) · 47 líneas · lo usa Taller.tsx — El flujo como un plano de metro: siete líneas salen del original, pasan por sus SOP y por JEV, y solo llegan las que dan la nota. Dentro: `Recorrido`.
- [Sala.tsx](../../../apps/web/src/workspaces/patrimonio-v1/Sala.tsx) · 118 líneas · lo usa Patrimonio.tsx — La sala del patrimonio: explorar todo lo que sabe la empresa, decidir lo propuesto, hacer mapas y expedientes, y poner al equipo a trabajar con una frase. Dentro: `Sala`.
- [SalaEquipo.tsx](../../../apps/web/src/workspaces/patrimonio-v1/SalaEquipo.tsx) · 34 líneas · lo usa Sala.tsx — Encargar algo al equipo con una frase, ver cómo va cada agente, su nota y elegir entre las mejores. Dentro: `Encargar`, `SalaEquipo`.
- [SalaMapa.tsx](../../../apps/web/src/workspaces/patrimonio-v1/SalaMapa.tsx) · 32 líneas · lo usa Sala.tsx — Un mapa que se toca: mover, añadir, unir, borrar y guardar. Cada guardado es una versión. Dentro: `SalaMapa`.
- [SalaTaller.tsx](../../../apps/web/src/workspaces/patrimonio-v1/SalaTaller.tsx) · 44 líneas · lo usa Sala.tsx — Repasos, archivos de golpe y versiones guardadas del patrimonio. Dentro: `Repasar`, `Golpe`, `Versiones`.
- [Taller.tsx](../../../apps/web/src/workspaces/patrimonio-v1/Taller.tsx) · 89 líneas · lo usa Patrimonio.tsx — El taller de un archivo: siete versiones, una por agente. Notas, comparar, montar y flujo. Dentro: `Taller`.
- [ficha.css](../../../apps/web/src/workspaces/patrimonio-v1/ficha.css) · 10 líneas · lo usa EditarFicha.tsx — El editor de la ficha y sus tarjetas.
- [modelo.ts](../../../apps/web/src/workspaces/patrimonio-v1/modelo.ts) · 63 líneas · lo usan 13 · 1 prueba — Junta lo de Drive y lo de la mediateca en una sola lista, y la filtra, ordena y agrupa. Dentro: `TIPOS`, `nombreTipo`, `ORDENES`, `extension`, `tipoDe`.
- [neo.css](../../../apps/web/src/workspaces/patrimonio-v1/neo.css) · 28 líneas · lo usan 2 — Siempre de noche: un cielo, lo que miras en el centro y lo unido en órbita.
- [patrimonio.css](../../../apps/web/src/workspaces/patrimonio-v1/patrimonio.css) · 80 líneas · lo usan 2 — Archivos, grafo y propuestas. Usa los colores de piel.css; el dorado, uno por pantalla.
- [piezas.tsx](../../../apps/web/src/workspaces/patrimonio-v1/piezas.tsx) · 85 líneas · lo usan 6 — Lo que se repite: cabecera, dibujo de cada archivo, su tarjeta, sus opciones y las pestañas. Dentro: `Cabeza`, `Pestanas`, `Dibujo`, `medida`, `Tarjeta`.
- [sala-piezas.tsx](../../../apps/web/src/workspaces/patrimonio-v1/sala-piezas.tsx) · 78 líneas · lo usan 5 — Lo que se repite en la sala del patrimonio: filas, notas, pruebas y el detalle de una idea. Dentro: `UNE`, `EST`, `Fila`, `usePide`, `Mal`.
- [sala.css](../../../apps/web/src/workspaces/patrimonio-v1/sala.css) · 18 líneas · lo usan 2 — La sala del patrimonio. Usa los colores y las piezas de patrimonio.css.
- [taller.css](../../../apps/web/src/workspaces/patrimonio-v1/taller.css) · 57 líneas · lo usa Taller.tsx — El taller de siete versiones: una escena ciruela arriba y papel debajo.
- [taller.ts](../../../apps/web/src/workspaces/patrimonio-v1/taller.ts) · 29 líneas · lo usan 7 · 1 prueba — Las cuentas del taller: quién pasa, los pétalos, qué palabras cambian y el montaje. Dentro: `AGENTES`, `quien`, `pasa`, `enNota`, `radio`.
- [viaje.ts](../../../apps/web/src/workspaces/patrimonio-v1/viaje.ts) · 24 líneas · lo usa Neo.tsx · 1 prueba — Cuentas de la pantalla de Neo: la red a partir de las fichas, dónde cae cada cosa alrededor del centro y qué hay en el tiempo. Dentro: `redDeFichas`, `EN_ORBITA`, `orbita`, `enElTiempo`, `Astro`.

## apps/web/src/workspaces/perfil-v1

Perfil y cuenta.

- [Cuenta.tsx](../../../apps/web/src/workspaces/perfil-v1/Cuenta.tsx) · 59 líneas · lo usa Perfil.tsx — Tu dirección y contraseña de Agntia y, si diriges la empresa, las de tu equipo. Dentro: `Cuenta`.
- [Memoria.tsx](../../../apps/web/src/workspaces/perfil-v1/Memoria.tsx) · 73 líneas · lo usa Perfil.tsx — Lo que los agentes recuerdan de ti: verlo, corregirlo, tenerlo a mano y olvidarlo. Dentro: `Memoria`.
- [Perfil.tsx](../../../apps/web/src/workspaces/perfil-v1/Perfil.tsx) · 107 líneas · lo usa visual-composition.tsx — La página de cada persona y el muro de la empresa. Solo se ve dentro de ella. Dentro: `Cara`, `Perfil`.

## apps/web/src/workspaces/permisos-v1

La ventana de permisos: qué puede hacer cada agente con cada archivo.

- [Permisos.tsx](../../../apps/web/src/workspaces/permisos-v1/Permisos.tsx) · 55 líneas · lo usan 5 — La ventana de permisos: qué puede hacer cada agente con un archivo, una carpeta o con todo. Dentro: `operacionesEn`, `Pedidos`, `Permisos`.
- [permisos.css](../../../apps/web/src/workspaces/permisos-v1/permisos.css) · 20 líneas · lo usa Permisos.tsx — La ventana de permisos. Usa los colores de piel.css.

## apps/web/src/workspaces/piel-v1

Aspecto común de los espacios propios.

- [Abajo.tsx](../../../apps/web/src/workspaces/piel-v1/Abajo.tsx) · 10 líneas · lo usan 12 — En el móvil baja lo que envuelve (pestañas o botones) a la barra del pulgar; en el ordenador lo deja en su sitio. Dentro: `Abajo`.
- [Acciones.tsx](../../../apps/web/src/workspaces/piel-v1/Acciones.tsx) · 134 líneas · lo usan 13 — Un solo botón redondo que flota delante de la pantalla: al deslizarlo pasa por crear, editar, borrar y enviar. Dentro: `Acciones`, `Cosa`, `AccionesProps`.
- [Enviar.tsx](../../../apps/web/src/workspaces/piel-v1/Enviar.tsx) · 43 líneas · lo usa Acciones.tsx — La ventana «Enviar»: a un agente, a una red social o a una zona de la mediateca. Nada sale sin que la persona lo toque. Dentro: `Enviar`.
- [Papelera.tsx](../../../apps/web/src/workspaces/piel-v1/Papelera.tsx) · 35 líneas · lo usan 2 — La ventana de la papelera de archivos: recuperar uno o borrarlo para siempre. Dentro: `Papelera`.
- [Pedir.tsx](../../../apps/web/src/workspaces/piel-v1/Pedir.tsx) · 54 líneas · lo usan 36 — «Pídeselo a la IA»: la misma barra en Drive, documentos, PDF y perfil. Escribiendo o dictando. Dentro: `said`, `Pedir`, `Hecho`, `useAsk`.
- [Piel.tsx](../../../apps/web/src/workspaces/piel-v1/Piel.tsx) · 59 líneas · lo usan 56 — Piezas comunes de las pantallas con la piel de la marca: ola, cabecera, foto y hoja inferior. Dentro: `Pantalla`, `Cabecera`, `Foto`, `Hoja`, `Saving`.
- [acciones.css](../../../apps/web/src/workspaces/piel-v1/acciones.css) · 34 líneas · lo usan 2 — El botón de crear, editar, borrar y enviar, y la ventana de enviar.
- [cuadros.css](../../../apps/web/src/workspaces/piel-v1/cuadros.css) · 31 líneas · lo usan 8 — Grupos, tarjetas y etiquetas de Tareas, Proyectos, Equipo, Analítica, Archivos, Conocimiento y Estudio.
- [envio.ts](../../../apps/web/src/workspaces/piel-v1/envio.ts) · 45 líneas · lo usan 6 · 1 prueba — Lo que se puede enviar y a dónde: redes, zonas de la mediateca y el texto que recibe un agente. Dentro: `REDES`, `dicho`, `enlaceRed`, `zonas`, `paraAgente`.
- [espacio.css](../../../apps/web/src/workspaces/piel-v1/espacio.css) · 74 líneas · lo usan 18 — Piezas de Drive, documentos, PDF y perfil. Usa los colores de piel.css.
- [piel.css](../../../apps/web/src/workspaces/piel-v1/piel.css) · 68 líneas · lo usan 2 — Piel de «Nuevo correo» y de las hojas de cálculo. Claro y oscuro solo cambian los valores.

## apps/web/src/workspaces/proyectos-v1

Proyectos: su tablero, lo que guardan y sus aplicaciones.

- [Proyecto.tsx](../../../apps/web/src/workspaces/proyectos-v1/Proyecto.tsx) · 135 líneas · lo usa Proyectos.tsx — Un proyecto por dentro: sus aplicaciones a mano, el tablero, lo que guarda y lo último que ha pasado. Dentro: `Proyecto`.
- [Proyectos.tsx](../../../apps/web/src/workspaces/proyectos-v1/Proyectos.tsx) · 94 líneas · lo usa visual-composition.tsx — La lista de proyectos: los que están en marcha, los terminados y las oportunidades. Dentro: `Proyectos`.
- [proyectos.css](../../../apps/web/src/workspaces/proyectos-v1/proyectos.css) · 16 líneas · lo usan 2 — Solo lo que no está ya en piel, cuadros, sala y vistas.
- [quien.ts](../../../apps/web/src/workspaces/proyectos-v1/quien.ts) · 9 líneas · lo usan 2 — Quién puede ver un proyecto: solo yo, toda la empresa o un departamento. Dentro: `ambitos`, `useDepartamentos`.

## apps/web/src/workspaces/smart-ux

Accesos rápidos y lista de chats con gestos.

- [MetaChats.tsx](../../../apps/web/src/workspaces/smart-ux/MetaChats.tsx) · 41 líneas · lo usan 2 — Lista de conversaciones con gestos. Dentro: `MetaChats`, `MetaChat`.
- [MetaDock.tsx](../../../apps/web/src/workspaces/smart-ux/MetaDock.tsx) · 345 líneas · lo usa ObservabilityApp.tsx — Barra de accesos rápidos. Dentro: `MetaDock`.
- [meta-chats.css](../../../apps/web/src/workspaces/smart-ux/meta-chats.css) · 51 líneas · lo usa MetaChats.tsx — Estilos de esa lista.
- [meta-dock.css](../../../apps/web/src/workspaces/smart-ux/meta-dock.css) · 181 líneas · lo usa MetaDock.tsx — Estilos de la barra de accesos.
- [smart-ux.css](../../../apps/web/src/workspaces/smart-ux/smart-ux.css) · 485 líneas · lo usa smart-ux.tsx — Paleta de comandos y hoja de atajos. Vive dentro de cada meta-app, así que hereda su papel, su tinta y su acento.
- [smart-ux.tsx](../../../apps/web/src/workspaces/smart-ux/smart-ux.tsx) · 515 líneas · lo usa ObservabilityApp.tsx — Buscador, atajos y gestos comunes de las pantallas. Dentro: `useSmartNav`, `SmartCommandPalette`, `SmartShortcuts`, `SmartTone`, `SmartCommand`.

## apps/web/src/workspaces/tasks-automations-v1

Tareas y automatizaciones.

- [AutomationStudio.tsx](../../../apps/web/src/workspaces/tasks-automations-v1/AutomationStudio.tsx) · 6 líneas · lo usa TasksAutomationsWorkspace.tsx — Editor de automatizaciones de demostración. Dentro: `AutomationStudio`.
- [LiveTaskBoard.tsx](../../../apps/web/src/workspaces/tasks-automations-v1/LiveTaskBoard.tsx) · 96 líneas · lo usa TasksAutomationsWorkspace.tsx — Tablero de tareas reales. Dentro: `LiveTaskBoard`.
- [NodeIcon.tsx](../../../apps/web/src/workspaces/tasks-automations-v1/NodeIcon.tsx) · 3 líneas · lo usa AutomationStudio.tsx — Icono de un paso. Dentro: `NodeIcon`.
- [TaskBoard.tsx](../../../apps/web/src/workspaces/tasks-automations-v1/TaskBoard.tsx) · 5 líneas · lo usa TasksAutomationsWorkspace.tsx — Tablero de demostración. Dentro: `TaskBoard`.
- [TasksAutomationsWorkspace.tsx](../../../apps/web/src/workspaces/tasks-automations-v1/TasksAutomationsWorkspace.tsx) · 24 líneas · lo usa visual-composition.tsx — Tareas y automatizaciones. Dentro: `TasksAutomationsWorkspace`.
- [live-task-model.ts](../../../apps/web/src/workspaces/tasks-automations-v1/live-task-model.ts) · 19 líneas · lo usa LiveTaskBoard.tsx · 1 prueba — Comprueba y agrupa las tareas que llegan. Dentro: `lanes`, `laneFor`, `validatePage`, `TaskRow`, `TaskCursor`.
- [model.ts](../../../apps/web/src/workspaces/tasks-automations-v1/model.ts) · 12 líneas · lo usan 3 — Tareas y pasos inventados. Dentro: `kinds`, `labels`, `asset`, `statuses`, `seed`.
- [workspace.css](../../../apps/web/src/workspaces/tasks-automations-v1/workspace.css) · 4 líneas · lo usa TasksAutomationsWorkspace.tsx — Estilos de tareas.

## apps/web/src/workspaces/team-v1

Equipo.

- [TeamCard.tsx](../../../apps/web/src/workspaces/team-v1/TeamCard.tsx) · 7 líneas · lo usan 2 — Tarjeta de una persona del equipo. Dentro: `Portrait`, `Status`, `TeamCard`.
- [TeamDrawer.tsx](../../../apps/web/src/workspaces/team-v1/TeamDrawer.tsx) · 7 líneas · lo usa TeamWorkspace.tsx — Ficha de una persona del equipo. Dentro: `TeamDrawer`.
- [TeamWorkspace.tsx](../../../apps/web/src/workspaces/team-v1/TeamWorkspace.tsx) · 18 líneas · lo usa visual-composition.tsx — Equipo: personas y agentes. Dentro: `TeamWorkspace`.
- [team.css](../../../apps/web/src/workspaces/team-v1/team.css) · 13 líneas · lo usa TeamWorkspace.tsx — Estilos del equipo.

## apps/web/src/workspaces/world-studio-v1

Gaming: crear mundos y personajes.

- [AssetViews.tsx](../../../apps/web/src/workspaces/world-studio-v1/AssetViews.tsx) · 76 líneas · lo usan 2 — Recursos: carrusel, biblioteca y ficha. Todo sale del mismo catálogo. Dentro: `Thumb`, `AssetCarousel`, `AssetLibrary`, `AssetSheet`.
- [Avatar3D.tsx](../../../apps/web/src/workspaces/world-studio-v1/Avatar3D.tsx) · 85 líneas · lo usan 2 — Muñeco de bloques hecho solo con CSS: enseña al momento los colores y la ropa elegidos. Dentro: `CURLS`, `MOUTH`, `Avatar3D`.
- [CharacterPage.tsx](../../../apps/web/src/workspaces/world-studio-v1/CharacterPage.tsx) · 65 líneas · lo usa WorldStudioWorkspace.tsx — Taller de personajes. El cerebro de aquí es el del personaje del juego, no el de Lucas. Dentro: `SECTIONS`, `CharacterPage`, `Section`.
- [MorphingToolButton.tsx](../../../apps/web/src/workspaces/world-studio-v1/MorphingToolButton.tsx) · 88 líneas · lo usan 3 — Un botón que es varias herramientas. Tocar: usa la que se ve. Mantener: pasa a la siguiente. Dentro: `LABEL_MS`, `MorphingToolButton`, `MorphItem`.
- [PlayMode.tsx](../../../apps/web/src/workspaces/world-studio-v1/PlayMode.tsx) · 58 líneas · lo usan 3 — Mandos del modo jugador: joystick, hablar, usar y volver a construir. Dentro: `GameJoystick`, `PlayControls`, `Micros`.
- [SidePanel.tsx](../../../apps/web/src/workspaces/world-studio-v1/SidePanel.tsx) · 57 líneas · lo usa WorldStudioWorkspace.tsx — Menú lateral derecho para construir. Se abre y se cierra con el botón de abajo a la derecha. Dentro: `SidePanel`, `SideTab`.
- [WorldStudioWorkspace.tsx](../../../apps/web/src/workspaces/world-studio-v1/WorldStudioWorkspace.tsx) · 269 líneas · lo usa GranMundo.tsx — Agntia World Studio, la pantalla de Gonzo. Es una pieza suelta: no crea chat, no guarda y no mueve el mundo por su cuenta. Dentro: `WorldStudioWorkspace`.
- [WorldViewport.tsx](../../../apps/web/src/workspaces/world-studio-v1/WorldViewport.tsx) · 113 líneas · lo usa WorldStudioWorkspace.tsx — Ventana al mundo. `PhotoRenderer` es una vista previa: enseña la foto de referencia y permite ampliarla, moverla y tocar lo que hay. Dentro: `MIN_ZOOM`, `entityAt`, `PhotoRenderer`.
- [contracts.ts](../../../apps/web/src/workspaces/world-studio-v1/contracts.ts) · 115 líneas · lo usan 26 — Fronteras entre la interfaz del estudio y lo que venga detrás: motor gráfico, catálogo, guardado y Lucas. Dentro: `World`, `EntityKind`, `Vec3`, `Transform`, `ScreenBox`.
- [defaults.ts](../../../apps/web/src/workspaces/world-studio-v1/defaults.ts) · 10 líneas · lo usan 3 · 2 pruebas — Ajustes y personaje de partida. Sin imágenes: también lo usan las pruebas. Dentro: `SETTINGS`, `LEO`.
- [fixtures.ts](../../../apps/web/src/workspaces/world-studio-v1/fixtures.ts) · 82 líneas · lo usan 3 — FIXTURES DE DISEÑO. Nada de esto viene del servidor: se sustituye pasando `worlds`, `scene` y `assets` al estudio. Dentro: `WORLDS`, `SCENE`, `ASSETS`, `CATEGORIES`, `COLORS`.
- [gestures.ts](../../../apps/web/src/workspaces/world-studio-v1/gestures.ts) · 61 líneas · lo usan 6 · 1 prueba — Un botón, tres gestos: tocar, mantener pulsado y deslizar. Lógica pura, sin React ni DOM, para poder probarla. Dentro: `HOLD_MS`, `STEP_PX`, `SLOP_PX`, `createMorphGesture`, `wrap`.
- [motion.ts](../../../apps/web/src/workspaces/world-studio-v1/motion.ts) · 68 líneas · lo usan 9 — Movimiento dentro del estudio, con el reloj del director de escena de la app (design-system/motion-director): dominó de piezas, de borrosas a nítidas. Dentro: `stepFor`, `cascade`, `trail`, `nudge`, `hop`.
- [parts.tsx](../../../apps/web/src/workspaces/world-studio-v1/parts.tsx) · 50 líneas · lo usan 8 — Piezas pequeñas que comparten los paneles del estudio. Dentro: `Sheet`, `Segments`, `Chips`, `Swatches`, `Slider`.
- [personas.ts](../../../apps/web/src/workspaces/world-studio-v1/personas.ts) · 17 líneas · lo usan 3 — Los cuerpos hechos aparte que puede llevar un personaje en vez del muñeco: nombre, foto y archivo. Dentro: `FIGURAS`, `figuraDe`, `FiguraHecha`.
- [studio-chat.ts](../../../apps/web/src/workspaces/world-studio-v1/studio-chat.ts) · 85 líneas · lo usan 2 · 1 prueba — Gaming es la casa de Gonzo: allí el chat es el suyo y fuera vuelve a ser el que había. Dentro: `GONZO_ID`, `GONZO`, `isGonzo`, `remembering`, `step`.
- [tools.ts](../../../apps/web/src/workspaces/world-studio-v1/tools.ts) · 100 líneas · lo usan 2 · 1 prueba — Familias de herramientas y qué familias tocan según lo seleccionado. Dentro: `FAMILIES`, `familiesFor`, `ALL_FAMILIES`, `CAMERA_TOOLS`, `findTool`.
- [useCovered.ts](../../../apps/web/src/workspaces/world-studio-v1/useCovered.ts) · 44 líneas · lo usan 2 · 1 prueba — Cuando la hoja del chat tapa la parte de abajo, el estudio se queda con el hueco libre. Dentro: `coveredBy`, `useCovered`.
- [useStudioChat.ts](../../../apps/web/src/workspaces/world-studio-v1/useStudioChat.ts) · 66 líneas · lo usa App.tsx — Aplica lo que decide studio-chat.ts sobre las conversaciones y el chat de siempre. Dentro: `useStudioChat`.
- [world-studio.css](../../../apps/web/src/workspaces/world-studio-v1/world-studio.css) · 470 líneas · lo usan 2 — Usa los tokens CLARO_V3/OSCURO_V3 de la app. El mundo conserva sus colores en los dos temas.

## apps/web/src/workspaces/world-studio-v1/live

El mundo en 3D en marcha.

- [Cajon.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/Cajon.tsx) · 70 líneas · lo usa GranMundo.tsx — La charla del juego, a la izquierda: los globos que van saliendo mientras se habla y la conversación entera dentro de la cortina. Dentro: `LETRA_MS`, `Rostro`, `Globos`, `Charla`, `Dicho`.
- [Cortinas.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/Cortinas.tsx) · 165 líneas · lo usa GranMundo.tsx — Las dos cortinas de cristal del juego: se abren con el dedo hasta donde quieras, su borde curvo lleva una rueda de botones y dentro va una aplicación. Dentro: `Cortinas`, `MandoCortinas`.
- [FichaPersonaje.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/FichaPersonaje.tsx) · 113 líneas · lo usa GranMundo.tsx — La ficha de un personaje a pantalla completa: su voz con mandos, su historia, sus pistas, sus etapas y probarlo antes de jugar. Dentro: `FichaPersonaje`, `Pagina`, `Persona`.
- [GranMundo.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/GranMundo.tsx) · 1359 líneas · lo usa WorldStudio.tsx — La pantalla para jugar y construir el gran mundo: prado, muelle, lago e isla. Dentro: `GranMundo`.
- [GranVista.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/GranVista.tsx) · 79 líneas · lo usa GranMundo.tsx — La ventana del estudio al gran mundo: no pinta nada, pasa los dedos al motor que ya está debajo. Dentro: `ObraContext`, `spotOf`, `cameraAt`, `GranVista`, `Obra`.
- [Lanzador.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/Lanzador.tsx) · 29 líneas · lo usa GranMundo.tsx — La pantalla de inicio del juego dentro de la cortina: todas las aplicaciones con su icono, un buscador y la barra de abajo. Dentro: `Lanzador`, `Barra`, `App`, `SitioBarra`.
- [Pistas.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/Pistas.tsx) · 58 líneas · lo usan 2 — Los botones del juego se explican: al pulsar y subir un poco el dedo se levantan y dicen su nombre; si te quedas arriba, sale qué hacen y cómo. Dentro: `TOPE_RUEDA`, `Pistas`.
- [RodajePanel.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/RodajePanel.tsx) · 184 líneas · lo usa GranMundo.tsx — Los mandos del plató dentro del juego: cámaras, quién las lleva, acción, tomas y paso al editor. Dentro: `RodajePanel`, `StageHandle`.
- [Tumba.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/Tumba.tsx) · 23 líneas · lo usan 2 — El aviso de tumbar el móvil: jugar y construir solo van en horizontal. En ordenador no sale nunca. Dentro: `Tumba`.
- [VidaPanel.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/VidaPanel.tsx) · 90 líneas · lo usa GranMundo.tsx — El panel de la vida del jugador: cómo está, qué puede hacer donde está, su mochila, su sueño, su barrio y sus cuentas. Dentro: `cifra`, `VidaPanel`, `Haciendo`, `PestanaVida`.
- [WorldStudio.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/WorldStudio.tsx) · 66 líneas · lo usa visual-composition.tsx — Entrada del juego: busca tu mundo, lo abre en el gran mundo y se encarga de crear, cambiar y borrar mundos. Dentro: `WorldStudio`.
- [agarre.ts](../../../apps/web/src/workspaces/world-studio-v1/live/agarre.ts) · 21 líneas · lo usan 2 — Pone las dos manos de un personaje en el manillar de la moto: se inclina lo justo y dobla los codos. Dentro: `coge`.
- [aura.ts](../../../apps/web/src/workspaces/world-studio-v1/live/aura.ts) · 59 líneas · lo usa open-engine.ts — La explosión de aura: carga donde estás y estalla donde llegas. Las piezas se crean una vez y se apagan solas. Dentro: `CARGA`, `Aura`.
- [bosque-archivo.ts](../../../apps/web/src/workspaces/world-studio-v1/live/bosque-archivo.ts) · 40 líneas · lo usan 2 · 1 prueba — Reúne las tallas físicas, los glifos y la misión del archivo dentro del álamo. Dentro: `GLIFOS_ARCHIVO`, `TALLAS_ARCHIVO`, `EXCURSION_ARCHIVO`, `MISION_ARCHIVO`, `GlifoArchivo`.
- [bosque-cartas.ts](../../../apps/web/src/workspaces/world-studio-v1/live/bosque-cartas.ts) · 28 líneas · lo usa GranMundo.tsx · 1 prueba — El misterio del álamo usa las reglas y el guardado de las misiones del gran mundo. Dentro: `CARTA_DEL_ALAMO`, `PISTAS_CARTA`, `COLORES_CARTA`.
- [bosque-estaciones.ts](../../../apps/web/src/workspaces/world-studio-v1/live/bosque-estaciones.ts) · 26 líneas · lo usan 3 · 1 prueba — Guarda el ritmo del paso de las aves y el aspecto de las cuatro estaciones del estanque. Dentro: `ARBOLEDA`, `ESTACIONES_BOSQUE`, `ESTACION_CARTA`, `siguienteEstacion`, `PLUMA_AMBAR`.
- [bosque-excursiones.ts](../../../apps/web/src/workspaces/world-studio-v1/live/bosque-excursiones.ts) · 65 líneas · lo usan 3 · 2 pruebas — Define los tres recorridos cortos de la isla y los suelos del paso entre las copas suspendidas. Dentro: `EXCURSIONES_BOSQUE`, `RADIO_PARADA`, `paradaCercana`, `dentroExcursion`, `suelosDeLasCopas`.
- [bosque-fenomenos.ts](../../../apps/web/src/workspaces/world-studio-v1/live/bosque-fenomenos.ts) · 33 líneas · lo usa open-engine.ts · 1 prueba — Define los fenómenos visuales del bosque y su ritmo cuando alguien se acerca. Dentro: `FENOMENOS`, `momentoFenomeno`, `Fenomeno`.
- [bosque-laberinto.ts](../../../apps/web/src/workspaces/world-studio-v1/live/bosque-laberinto.ts) · 108 líneas · lo usan 3 · 2 pruebas — Traza el laberinto y sus cruces a partir de la semilla del mundo y la dirección del ramal. Dentro: `ANCHO_MURO`, `trazarRamal`, `marcaCercana`, `PuntoRamal`, `MarcaRamal`.
- [bosque.ts](../../../apps/web/src/workspaces/world-studio-v1/live/bosque.ts) · 150 líneas · lo usan 6 · 5 pruebas — Situaciones, caminos y vecinos del bosque de la isla y de su primera orilla subterránea. Dentro: `BOCA`, `RAICES`, `LLEGADA_BOSQUE`, `CLAROS_BOSQUE`, `SENDAS_BOSQUE`.
- [build-catalog.ts](../../../apps/web/src/workspaces/world-studio-v1/live/build-catalog.ts) · 157 líneas · lo usan 3 · 3 pruebas — Construir dentro del gran mundo: el mismo catálogo y el mismo sitio donde juegas. Dentro: `BUILD_CATALOG`, `buildItem`, `pieceFor`, `shapeOf`, `colorsOf`.
- [catalog.ts](../../../apps/web/src/workspaces/world-studio-v1/live/catalog.ts) · 38 líneas · lo usan 5 — Piezas para construir: las que trae la app, siempre a mano, y las del World Computer cuando responde. Dentro: `partOf`, `starterParts`, `loadCatalog`, `readFile`, `picture`.
- [characters.ts](../../../apps/web/src/workspaces/world-studio-v1/live/characters.ts) · 324 líneas · lo usan 5 · 3 pruebas — Los personajes con IA del gran mundo: su memoria, su RAG, sus capacidades MCP y el reparto del motor de IA entre los que tienes cerca. Dentro: `MCP_CAPABILITIES`, `CUERPO`, `esDelCuerpo`, `capability`, `MASTERMIND_TRAINING`.
- [construido.ts](../../../apps/web/src/workspaces/world-studio-v1/live/construido.ts) · 90 líneas · lo usa open-engine.ts — Las piezas del catálogo dentro del gran mundo, con su modelo de verdad: cargar lo cercano, pintar y no atravesarlo. Dentro: `modelOf`, `interiorDe`, `Construido`.
- [coop.ts](../../../apps/web/src/workspaces/world-studio-v1/live/coop.ts) · 232 líneas · lo usan 3 · 1 prueba — Varios jugadores en el mismo gran mundo: se ven, se oyen por voz y los personajes con IA oyen a todos. Dentro: `normalizeRoomCode`, `CoopRoom`, `Montura`, `ModoAcompanante`, `Acompanante`.
- [cortinas.css](../../../apps/web/src/workspaces/world-studio-v1/live/cortinas.css) · 133 líneas · lo usa Cortinas.tsx — La piel de cristal del juego: marco del mundo, cortinas curvas, ruedas de botones, ventanas, globos y todos los paneles.
- [cortinas.ts](../../../apps/web/src/workspaces/world-studio-v1/live/cortinas.ts) · 37 líneas · lo usan 2 · 1 prueba — Las cuentas de las dos cortinas del juego: cuánto ocupa cada una, la curva de su borde y dónde cae cada botón de la rueda. Dentro: `CERCA`, `SAG`, `HUECO`, `otro`, `mete`.
- [doc.ts](../../../apps/web/src/workspaces/world-studio-v1/live/doc.ts) · 12 líneas · lo usan 11 · 4 pruebas — Lo básico de una persona del juego: cómo se crea, cómo son el fundador y su hijo de partida, y cómo se saca un identificador. Dentro: `PERSON`, `newId`, `person`, `DAD`, `SON`.
- [doll.ts](../../../apps/web/src/workspaces/world-studio-v1/live/doll.ts) · 78 líneas · lo usan 3 — El muñeco de Personajes, en el mundo: mismas medidas, colores, peinados y accesorios que Avatar3D. Dentro: `dollKey`, `makeDoll`, `shade`, `Doll`.
- [entrada.ts](../../../apps/web/src/workspaces/world-studio-v1/live/entrada.ts) · 43 líneas · lo usa WorldStudio.tsx · 1 prueba — Busca qué mundo abrir al entrar en el juego. Si el servidor falla un momento, espera y vuelve a probar. Dentro: `ultimoMundo`, `apuntaUltimo`, `entraEnMundo`, `Entrada`.
- [figura-hecha.ts](../../../apps/web/src/workspaces/world-studio-v1/live/figura-hecha.ts) · 65 líneas · lo usan 2 — Pone en el mundo un cuerpo hecho aparte, con su esqueleto: anda, corre, salta, saluda, baila y se sienta. Dentro: `haceFiguraHecha`.
- [film.ts](../../../apps/web/src/workspaces/world-studio-v1/live/film.ts) · 114 líneas · lo usa RodajePanel.tsx · 1 prueba — Lo que pasa en el plató en cada instante: quién maneja, qué cámara está en el aire, qué se graba y qué se repite. Dentro: `Film`, `FilmState`.
- [gear.ts](../../../apps/web/src/workspaces/world-studio-v1/live/gear.ts) · 58 líneas · lo usan 2 — Los aparatos del plató en el mundo: trípode, grúa, carril, dron y quien los lleva. Dentro: `Gear`, `GearView`.
- [girar.ts](../../../apps/web/src/workspaces/world-studio-v1/live/girar.ts) · 18 líneas · lo usan 6 — Poner el juego tumbado o de pie. El móvil solo deja a pantalla completa; si no deja, lo gira la persona. Dentro: `tumbado`, `girar`, `soltarGiro`, `alGirar`.
- [looks.ts](../../../apps/web/src/workspaces/world-studio-v1/live/looks.ts) · 76 líneas · lo usa construido.ts — Pintar piezas: color, material y dibujo sobre cualquier modelo. Dentro: `applyLook`.
- [mentes.ts](../../../apps/web/src/workspaces/world-studio-v1/live/mentes.ts) · 173 líneas · lo usan 2 · 1 prueba — Quién es cada habitante del juego por dentro: su historia, su conflicto, lo que quiere, cómo es, cómo habla y qué sabe. Dentro: `MUNDO`, `CONFLICTO_GUIA`, `MENTES_BOSQUE`, `MENTES_RAICES`, `MENTES_CAMPUS`.
- [modelos.ts](../../../apps/web/src/workspaces/world-studio-v1/live/modelos.ts) · 48 líneas · lo usan 2 — Los modelos de las piezas del catálogo (casas, coches, árboles…): se bajan una vez y se miden. Dentro: `porDentro`, `esSuelo`, `Modelos`, `Modelo`, `PorDentro`.
- [names.ts](../../../apps/web/src/workspaces/world-studio-v1/live/names.ts) · 40 líneas · lo usan 4 · 1 prueba — Del catálogo del servidor a piezas con nombre en español. Sin archivos ni red. Dentro: `PALABRAS`, `spanish`, `group`, `fromServer`, `PieceKind`.
- [nombre-pieza.ts](../../../apps/web/src/workspaces/world-studio-v1/live/nombre-pieza.ts) · 24 líneas · lo usan 5 · 1 prueba — El nombre de una pieza en el idioma de la persona. El español sigue siendo el que se guarda y se busca. Dentro: `nombrePieza`.
- [open-engine.ts](../../../apps/web/src/workspaces/world-studio-v1/live/open-engine.ts) · 1682 líneas · lo usan 4 — El motor del mundo abierto: dibuja los trozos cercanos, olvida los lejanos y mueve al jugador, al barco y a la cámara. Dentro: `BigEngine`, `BigStats`, `BigHooks`, `BigOptions`, `PeerView`.
- [pistas.ts](../../../apps/web/src/workspaces/world-studio-v1/live/pistas.ts) · 104 líneas · lo usa Pistas.tsx · 1 prueba — Lo que explica cada botón del juego si se pulsa, se sube el dedo y se espera: qué hace y cómo, en quince palabras o menos. Dentro: `PISTAS`, `NOMBRE_MICRO`, `nombreDe`, `explica`.
- [quests.ts](../../../apps/web/src/workspaces/world-studio-v1/live/quests.ts) · 117 líneas · lo usa GranMundo.tsx · 4 pruebas — Misiones, escapes y búsquedas del tesoro del gran mundo. Solo reglas: sin motor ni red. Dentro: `emptyProgress`, `normalizeAnswer`, `questsForWorld`, `allQuests`, `customQuest`.
- [rodaje-salida.ts](../../../apps/web/src/workspaces/world-studio-v1/live/rodaje-salida.ts) · 62 líneas · lo usa RodajePanel.tsx · 1 prueba — Lo que sale del plató: grabar el lienzo, guardar las tomas en este aparato y montar en el editor de Vídeo. Dentro: `videoType`, `extensionOf`, `CanvasRecorder`, `MAX_TAKES`, `listTakes`.
- [rodaje.ts](../../../apps/web/src/workspaces/world-studio-v1/live/rodaje.ts) · 296 líneas · lo usan 5 · 1 prueba — El plató dentro del gran mundo: cámaras y grúas, quién las maneja, las tomas y lo que se mide de ellas. Dentro: `LENSES`, `MAX_RIGS`, `KIND_NAMES`, `MOVE_NAMES`, `FORMATS`.
- [seres.ts](../../../apps/web/src/workspaces/world-studio-v1/live/seres.ts) · 101 líneas · lo usa GranMundo.tsx · 2 pruebas — Quién vive en el juego: junta a los vecinos del bosque, la gente del campus, las criaturas y los animales, cada uno con su mente. Dentro: `ELIA`, `vaEnMentes`, `GRUPOS`, `LEJOS`, `vecinosBosque`.
- [sound-rules.ts](../../../apps/web/src/workspaces/world-studio-v1/live/sound-rules.ts) · 132 líneas · lo usan 3 · 3 pruebas — Inteligencia sonora: qué suena con cada cosa y con cada sitio, y la librería de efectos. Dentro: `SOUND_LIBRARY`, `soundDef`, `AMBIENT_THEMES`, `ambientTheme`, `ambientFor`.
- [sound.ts](../../../apps/web/src/workspaces/world-studio-v1/live/sound.ts) · 234 líneas · lo usan 6 — El sonido del gran mundo: efectos fabricados con ondas, música de ambiente, sonidos naturales y pistas que sube la familia. Dentro: `GameAudio`, `TrackLibrary`, `SoundSettings`, `TrackInfo`.
- [streaming.ts](../../../apps/web/src/workspaces/world-studio-v1/live/streaming.ts) · 43 líneas · lo usa open-engine.ts · 1 prueba — Qué trozos hay que tener cerca, cuáles se piden antes y cuáles se sueltan. Sin motor: solo listas, para poder probarlo. Dentro: `lodFor`, `planChunks`, `chunksToDrop`, `chunkBudget`, `farHideRadius`.
- [tumba.css](../../../apps/web/src/workspaces/world-studio-v1/live/tumba.css) · 8 líneas · lo usa Tumba.tsx — El aviso de tumbar el móvil, por encima del juego.
- [useVida.ts](../../../apps/web/src/workspaces/world-studio-v1/live/useVida.ts) · 23 líneas · lo usan 2 — La vida del jugador en la pantalla: la lee, hace pasar el tiempo mientras se juega y manda lo que se hace, de una en una. Dentro: `useVida`, `VidaDelJuego`.
- [viaje.ts](../../../apps/web/src/workspaces/world-studio-v1/live/viaje.ts) · 112 líneas · lo usan 3 · 3 pruebas — A dónde se puede saltar desde el mapa del mundo. Solo datos y matemáticas, sin motor. Dentro: `VISTA`, `sitiosDelMundo`, `destinos`, `destinoDicho`, `sitioCerca`.
- [vida-api.ts](../../../apps/web/src/workspaces/world-studio-v1/live/vida-api.ts) · 34 líneas · lo usan 3 — Pide la vida del jugador al servidor; en la demo, las mismas reglas corren en este navegador. Dentro: `vidaPara`, `MiVida`, `Respuesta`, `Linea`, `Habitante`.
- [vida-textos.ts](../../../apps/web/src/workspaces/world-studio-v1/live/vida-textos.ts) · 8 líneas · lo usan 5 — Lo que se lee de la vida del juego, en el idioma de la app. Las reglas y lo guardado siguen en packages/domain/src/vida.ts, en español. Dentro: `ACTIVIDADES`, `consejos`, `impide`.
- [voices.ts](../../../apps/web/src/workspaces/world-studio-v1/live/voices.ts) · 157 líneas · lo usan 2 · 2 pruebas — Los personajes con IA y los MCP hablan con las voces propias del servidor (Pocket TTS). Dentro: `FALLBACK_VOICES`, `listVoices`, `requestSpeech`, `GameVoice`, `characterModel`.
- [voz-sala.ts](../../../apps/web/src/workspaces/world-studio-v1/live/voz-sala.ts) · 63 líneas · lo usan 2 — La voz de la sala por el servidor, para cuando los dos móviles no consiguen hablarse directos o hay más de dos. Dentro: `pcm16`, `VozSala`, `Extra`.
- [worldgen.ts](../../../apps/web/src/workspaces/world-studio-v1/live/worldgen.ts) · 335 líneas · lo usan 7 · 9 pruebas — El terreno del gran mundo: prado, lago inmenso, isla y bosque mágico. Solo matemáticas: sin motor, sin dibujo y sin azar. Dentro: `WATER_Y`, `SPAWN`, `LAKE`, `ISLAND`, `ZONES`.
- [worlds.ts](../../../apps/web/src/workspaces/world-studio-v1/live/worlds.ts) · 49 líneas · lo usan 3 · 1 prueba — Dónde se guardan los mundos: en el servidor con tu sesión; en la demo, en este navegador. Dentro: `worldsFor`, `familyOf`, `sonName`, `Worlds`.

## apps/web/src/workspaces/world-studio-v1/live/campus

- [MandosCriatura.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/campus/MandosCriatura.tsx) · 51 líneas · lo usa GranMundo.tsx — Criaturas en pantalla: la lista (ir, llamar, quién la lleva) y los botones de subir, bajar y gesto mientras montas. Dentro: `PanelCriaturas`, `MandosCriatura`, `MotorCriaturas`.
- [MapaCampus.tsx](../../../apps/web/src/workspaces/world-studio-v1/live/campus/MapaCampus.tsx) · 36 líneas · lo usa GranMundo.tsx — El panel del mapa: tocas un sitio y apareces allí. Dos vistas, el campus y todo el mundo. Dentro: `HORAS`, `MapaCampus`, `MotorMapa`.
- [aguas.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/aguas.ts) · 11 líneas · lo usan 4 — Dónde hay agua en el campus. El suelo deja el hueco y cada zona pone su estanque. Dentro: `AGUAS`, `agua`, `Agua`.
- [animales-datos.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/animales-datos.ts) · 15 líneas · lo usan 2 — Qué animales hay, cómo se llaman y por dónde se mueven. Solo datos. Dentro: `REBANOS`, `Especie`, `Rebano`.
- [animales.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/animales.ts) · 65 líneas · lo usa campus.ts — Los animales del campus: hechos con nuestras formas, cada uno en su sitio y con una rutina sencilla. Dentro: `Animales`.
- [bosque-datos.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/bosque-datos.ts) · 3 líneas · lo usa bosque.ts — Qué piezas son árboles. Dentro: `ARBOLES`.
- [bosque.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/bosque.ts) · 26 líneas · lo usan 2 — Todos los árboles del campus juntos: de cerca con todas sus hojas, a media distancia con las justas y de lejos, una copa. Dentro: `Bosque`.
- [campus.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/campus.ts) · 166 líneas · lo usa open-engine.ts — El Campus AgntiaPro dentro del gran mundo: carga las zonas según te acercas, abre puertas, no deja atravesar paredes y lleva a los animales y a la gente. Dentro: `Campus`, `CalidadCampus`, `CuentasCampus`, `AccionCampus`.
- [cielo.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/cielo.ts) · 59 líneas · lo usa campus.ts — La hora del día: sol, luz de relleno, niebla y cielo. De 0 a 24. El lago queda al este: el sol sale por él. Dentro: `Cielo`.
- [ciudad-datos.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/ciudad-datos.ts) · 64 líneas · lo usan 6 · 1 prueba — Dónde está la ciudad, qué local hay en cada sitio y quién vive un mal momento en ella. Dentro: `CIUDAD`, `enCiudad`, `alturaCiudad`, `cabeCiudad`, `LOCALES`.
- [ciudad.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/ciudad.ts) · 134 líneas · lo usa campus.ts · 1 prueba — La ciudad: calles, locales en los que se entra, pisos, parque, autobús y lo que cambia según cómo la cuidéis. Dentro: `Ciudad`, `vuelta`, `localesSolidos`, `EstadoCiudad`.
- [criaturas-datos.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/criaturas-datos.ts) · 46 líneas · lo usan 3 · 2 pruebas — Las criaturas que se montan: quién es cada una, dónde vive y cómo se mueve. Solo datos. Dentro: `PORTES`, `CRIATURAS`, `Medio`, `Forma`, `Porte`.
- [criaturas-formas.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/criaturas-formas.ts) · 127 líneas · lo usan 2 — Las formas de las criaturas. Diseño propio, hechas aquí con tubos suaves. Miran hacia +z y pisan en y = 0. Dentro: `tubo`, `FORMAS`, `Hueso`.
- [criaturas-rutas.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/criaturas-rutas.ts) · 31 líneas · lo usa criaturas.ts — Por dónde pueden ir solas las criaturas de tierra: caminos y césped libre, sin pisar edificios ni patios. Dentro: `cx`, `enCamino`, `Rutas`.
- [criaturas.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/criaturas.ts) · 208 líneas · lo usan 2 — Las criaturas: van a su aire, las montas tú o las lleva un agente. Un solo mando a la vez y siempre mandas tú. Dentro: `Criaturas`, `HERRAMIENTAS_CRIATURAS`, `mentesCriaturas`, `Mundo`, `Accion`.
- [fiesta.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/fiesta.ts) · 84 líneas · lo usan 3 — La fiesta del anfiteatro: la cabina de Marea, gente que baila al golpe de la música que suena de verdad, luces y un chill out. Dentro: `PISTA`, `CABINA`, `cabina`, `invitado`, `Fiesta`.
- [figura.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/figura.ts) · 122 líneas · lo usan 5 · 1 prueba — El cuerpo de los personajes del campus: articulado, con cara, pelo y ropa propios. Dentro: `haceFigura`, `trazaDe`, `Traza`, `Figura`.
- [gente-datos.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/gente-datos.ts) · 27 líneas · lo usan 3 · 1 prueba — Quién vive en el campus: los 8 agentes de AgntiaPro y cinco vecinos de la orilla del lago. Dentro: `VECINOS`, `Vecino`.
- [gente.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/gente.ts) · 107 líneas · lo usa campus.ts · 1 prueba — La gente del campus: aparece cuando te acercas, pasea por su sitio y te saluda. Lo que piensa cada uno está en `mentes.ts`. Dentro: `Gente`, `Parada`.
- [letras.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/letras.ts) · 15 líneas · lo usan 3 — Los rótulos: todas las letras de una zona van en una sola hoja y en una sola llamada de dibujo. Dentro: `ponLetras`.
- [mapa.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/mapa.ts) · 29 líneas · lo usan 2 — El mapa del campus: se dibuja del mismo plano que el suelo, así nunca miente. Sirve para el panel, los carteles y el plano. Dentro: `dibujaMapa`, `hojaMapa`, `OpcionesMapa`.
- [orilla-datos.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/orilla-datos.ts) · 57 líneas · lo usan 5 · 1 prueba — Dónde vive cada habitante de la orilla del lago y cómo busca su casa un sitio llano. Dentro: `HOGARES`, `largoRampa`, `sitios`, `CASAS`, `vida`.
- [orilla.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/orilla.ts) · 124 líneas · lo usa campus.ts · 1 prueba — La orilla del lago habitada: casas en las que se entra, muelles, árboles y el camino que las une. Dentro: `casa`, `Orilla`.
- [partes.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/partes.ts) · 86 líneas · lo usan 4 — Combinaciones que se usan en muchas zonas: arcadas, soportales, fuentes, estanques, salas amuebladas. Dentro: `farola`, `banco`, `hilera`, `seto`, `arcada`.
- [piezas.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/piezas.ts) · 62 líneas · lo usa pintor.ts — Las piezas propias que se repiten: árboles, setos, columnas, bancos, faroles, butacas, puestos… Cada una se hace una vez y la tarjeta gráfica la copia. Dentro: `hacePieza`, `PIEZAS`, `DE_LEJOS`, `SIN_SOMBRA`.
- [pintor.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/pintor.ts) · 136 líneas · lo usan 10 — El pintor: convierte lo que levanta el taller en mallas ligeras de PlayCanvas y guarda materiales y piezas. Dentro: `Pintor`, `Hecho`, `Ficha`.
- [plano.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/plano.ts) · 116 líneas · lo usan 21 · 5 pruebas — El plano del Campus AgntiaPro: dónde está, a qué altura y qué hay en cada sitio. Dentro: `ORIGEN`, `LIMITE`, `BORDE`, `TERRAZAS`, `nivel`.
- [semana.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/semana.ts) · 48 líneas · lo usan 2 · 1 prueba — La vida escrita de los habitantes: lee la semana de cada uno, dice qué hace ahora y avisa de lo que no cuadra. Dentro: `DIAS`, `nombreCorto`, `SITIOS`, `leeSemana`, `cuando`.
- [semanas.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/semanas.ts) · 11 líneas · lo usa campus.ts · 1 prueba — La semana que ha escrito cada habitante, tal como la entregó. Vacío hasta que la escriban: aquí nadie decide por ellos. Dentro: `SEMANA`, `FALLOS`.
- [solidos.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/solidos.ts) · 84 líneas · lo usan 8 · 6 pruebas — Paredes que no se atraviesan y suelos que se pisan. Sin motor: se puede probar andando por dentro. Dentro: `Indice`, `Solido`, `Suelo`, `Grupo`.
- [suelo.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/suelo.ts) · 54 líneas · lo usan 3 — El suelo del campus: césped, paseos, plazas y huecos de agua, sin capas encimadas (así no parpadea). Dentro: `S`, `plano`, `enPlano`, `suelo`.
- [taller.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/taller.ts) · 272 líneas · lo usan 19 · 1 prueba — El taller: con esto se levantan todas las zonas. Muros con arcos, suelos, escaleras, puertas, rótulos y copias de piezas. Dentro: `rgb`, `mezcla`, `azar`, `C`, `Malla`.
- [zonas-aire.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/zonas-aire.ts) · 135 líneas · lo usa zonas.ts — Todo lo que está al aire libre: jardines, mirador, anfiteatro, deporte, pícnic, huerto, granja y caballos. Dentro: `jardines`, `mirador`, `anfiteatro`, `deporte`, `calistenia`.
- [zonas-centro.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/zonas-centro.ts) · 166 líneas · lo usan 5 — Entrada, plaza, torre, edificio principal y los dos primeros patios. Dentro: `letraA`, `entrada`, `plaza`, `ASCENSORES`, `torre`.
- [zonas-criaturas.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/zonas-criaturas.ts) · 43 líneas · lo usa zonas.ts — Los terrenos de las criaturas: su puerta con nombre, rocas, nido y posaderos. Césped libre en medio para que quepan. Dentro: `dinosaurios`, `dragones`, `safari`, `aves`.
- [zonas-estudio.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/zonas-estudio.ts) · 186 líneas · lo usa zonas.ts — Facultades, biblioteca, auditorio, pabellón de ferias y comedor. Dentro: `facultades`, `biblioteca`, `auditorio`, `ferias`, `comedor`.
- [zonas.ts](../../../apps/web/src/workspaces/world-studio-v1/live/campus/zonas.ts) · 11 líneas · lo usa campus.ts — Qué función levanta cada zona. Las que no están en el plano son los paseos con sus árboles. Dentro: `OBRAS`.
