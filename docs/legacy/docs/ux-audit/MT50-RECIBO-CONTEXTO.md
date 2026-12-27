# MT50 — Cierre parcial de conversación contextual
Base aa1e398e05b6692b6e7fb831bc22a67286044891. PR144 sigue abierto y no fusionable automáticamente.
## Hallazgo nuevo
main ya tiene WorkspaceReferenceHint (workspaceId, viewId, entityId), enviado por useChat/streamChat y resuelto en Cognition V2 contra identidad autorizada. runtime revalida el digest de la vista antes y durante entrega. App no suministra esa referencia a useChat; handleResolveView retorna inmediatamente en sesión real. PR144 aporta otro contrato TurnNavigation para pantalla/página/bloque/proyecto/memoria; no sustituir el resolver existente ni duplicar autorización. No enviar referencias inventadas.
## Cambio realizado
ContextualPanel consume ServedView, el mismo componente de Apps, para permisos, frescura, formulario no habilitado, sesión y validación de acciones. Evita detalles técnicos de error/proveedor. Conserva estados de carga y cierre.
## Pendiente
Recuperar PR144 mediante integración coordinada con dueño backend, siguiendo MT45 y preservando WorkspaceReferenceHint y revalidación existente, chat transversal, PR158/159. Conectar productor explícito de referencia desde vistas autorizadas, capturar al enviar, resolver en servidor; no inferir por texto de conversación. Reusar useViewResolver con workspace/view exactos y sesión; no activar resolución indiscriminada. Verificar que la vista demo usa el mismo contrato. Probar dos tenants, dos actores, cambio de pantalla/hilo/permiso, panel desktop/móvil y modelo real. El panel no habilita acciones nuevas ni resolución live por sí solo.
Pruebas: NOT_RUN. No merge ni despliegue. MT50 no está cerrado de extremo a extremo; el cambio reduce duplicidad pero depende de convergencia del circuito PR144.
