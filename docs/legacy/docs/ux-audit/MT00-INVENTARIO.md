# MT00 — Inventario de UX activos
Fecha: 2026-12-16. Base fija: 410be41a962fd566844ac7ff350326c4a1e6c5fe.
Alcance: composición autenticada actual; excluir los 34 workspaces históricos, Spatial y desarrollo funcional. Una sola rama documental.

## Evidencia
- apps/web/src/App.tsx: canonicalView, renderViewContent, overlays, handleResolveView.
- apps/web/src/components/SidebarV2.tsx: líneas 91, 130–147, 179–195; hideLegacyViews=true en App.
- apps/web/src/config/visual-composition.tsx: montaje de componentes.
- apps/web/src/lib/connected-spaces.ts: registro de conexiones y pilotos.
- apps/web/src/components/DockRail.tsx: líneas 96–107, doce entradas con view; otras entradas sin view no se cuentan como workspaces autónomos.
- apps/web/src/components/SettingsMenu.tsx: accesos metaapp.

## Cola de auditoría
| MT | Superficie | Implementación montada | Estado declarado de acceso real |
|---|---|---|---|
| 01 | Centro de mando | CommandCenterEditorialView / command-center-editorial | conectado |
| 02 | Estudio | business-command-studio/BusinessCommandStudio | no conectado |
| 03 | Apps | apps-launcher/AppsLauncher | lectura catálogo |
| 04 | Formación | formation-v4/FormationV4Workspace | conectado, contenido común |
| 05 | Chat | components/ChatPanel | conectado |
| 06 | Tareas y automatizaciones | tasks-automations-v1/TasksAutomationsWorkspace | lectura |
| 07 | Comunicaciones / WhatsApp | comunicaciones/ComunicacionesWorkspace | lectura |
| 08 | Documentos | documents-explorer/DocumentsExplorer | lectura |
| 09 | Conocimiento | knowledge-v1/KnowledgeWorkspace | piloto opt-in |
| 10 | Cartera | cartera-v1/PortfolioWorkspace | lectura |
| 11 | Equipo | team-v1/TeamWorkspace | no conectado |
| 12 | Analítica | analytics-v1/AnalyticsWorkspace | lectura de métricas operativas |
| 13 | Mi empresa | company-v2/CompanyNotebook | metaapp conectada, lectura según registro |
| 14 | Agntia Code | code-v1/CodeApp | montaje directo con live/recoveryScope; funcionamiento no certificado |
| 15 | Observabilidad | observability-v1/ObservabilityApp | demo o piloto opt-in |

15 superficies de primer nivel, no 18 confirmadas. Las subdivisiones (Kanban, KPIs, etc.) se inventariarán dentro de su superficie real; se añadirán macroturnos separados únicamente si se acredita una aplicación independiente. No confundir los 18 espacios internos mencionados en el comentario de Observabilidad con el menú principal. Excluir aliases control-center, operations, workspace y users. No contar accesos del dock sin view como aplicaciones activas.

## Hallazgos transversales preliminares
1. El registro CONNECTED no certifica escritura: sus comentarios limitan varias áreas a lectura. Verificar los consumidores, endpoints, persistencia y pruebas en cada MT.
2. App.tsx bloquea vistas no conectadas en sesiones reales con SpaceNotConnected. No eliminar la protección sin datos reales y aislamiento.
3. handleResolveView retorna inmediatamente fuera de demo: candidato crítico para presentación de resultados empresariales reales; investigar presenter y contratos existentes en MT05.
4. Estudio conserva etiqueta «Estudio · Demo» y fallback «Preparando el estudio demo…». No confundir render con capacidad funcional.
5. El acceso Code se monta directamente; no inferir que funciona en Founder ni otros tenants.
6. Las denominaciones demoViews y demoCommandCenterPresentation son internas; no son por sí mismas defectos visibles. Auditar strings realmente renderizados.

## Plantilla obligatoria por MT
- Identificar archivos, componentes, subvistas, botones y acciones actuales; citas ruta/línea y SHA.
- Trazar cada acción a API, servicio, persistencia, permisos, eventos, pruebas; marcar real lectura, real escritura, demo, desconectado o no verificado.
- Para cada miniprograma propuesto: entradas empresariales reales, cálculo/regla determinista, disparador de actualización (evento confirmado o recarga explícita), persistencia/idempotencia, salida visual, ausencia de datos y errores, permisos y prueba de aceptación. No crear automatización avanzada.
- Matriz de impresión: dato/hecho empresarial → condición → representación existente o necesaria → ubicación → frase de LAIA si procede. Evitar imprimir detalles de ingeniería; reservarlos para diagnóstico autorizado. No mostrar éxito sin confirmación; distinguir desconocido de cero.
- Inventario literal de textos visibles a sustituir, controles redundantes y acciones contextuales; preservar UX actual sin Spatial.
- Reutilización y dependencias concretas; propuesta de archivos a modificar en futura implementación; no crear ramas de implementación ni cambiar código.
- Un informe y commit por MT. Consolidar miniprogramas compartidos al final para decidir ramas sin duplicidad.
- Evidencia estática no equivale a ejecución; indicar explícitamente pruebas no ejecutadas.

## Cierre
MT00 es inventario estático del shell autenticado, no auditoría de todos los subcomponentes ni certificación de despliegue. Próximo MT: Centro de mando. No se modifica main.
