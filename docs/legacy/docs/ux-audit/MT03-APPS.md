# MT03 — Apps: escritorio y acceso a aplicaciones
Base fija: 410be41a962fd566844ac7ff350326c4a1e6c5fe. Auditoría estática. Excluidos los 34 workspaces históricos: se inspecciona el launcher actual, no se propone activar ni reconstruir esos módulos.

## 1. Hallazgo principal
El UX de escritorio existe, pero no es el que recibe el cliente real. apps/web/src/workspaces/apps-launcher/AppsLauncher.tsx bifurca por isSyntheticWorkspace(): DemoAppsLauncher ofrece escritorio, reposo, carpetas, favoritos, recientes, búsqueda, dock y apertura animada; LiveAppsLauncher ofrece un catálogo técnico de lectura. Ambos se remontan por revisión de sesión. El objetivo es recuperar el UX del escritorio como anfitrión de las aplicaciones actuales y capacidades efectivamente disponibles, sin trasladar escenarios históricos ni ampliar catálogo.

## 2. Inventario funcional
Todos los archivos siguientes están en apps/web/src/workspaces/apps-launcher/ salvo indicación.
| Pieza | Comportamiento existente | Diagnóstico |
|---|---|---|
| AppsLauncher.tsx | selector demo/live; historial visual, apertura, notas y etapas simuladas | separación correcta; conservar aislamiento; no reutilizar mutaciones demo |
| LiveAppsLauncher.tsx | consulta catálogo, búsqueda por nombre, detalle y vista | lectura real prevista; no prueba de instalación ni ejecución |
| live-catalog.ts | coincidencia exacta slug, rechazo de ambigüedad | útil como principio de identidad; no usar slugs históricos como catálogo objetivo |
| LauncherHome.tsx | saludo, favoritos, carpetas, recientes y dock | composición aprovechable; identidad y catálogo ficticios |
| RestScreen.tsx | reloj, resumen, avisos y entrada | datos fijos; bloqueo visual no es autenticación |
| LauncherWidgets.tsx | briefing, agenda, pendientes y equipo | WIDGET_DATA ficticio; conectar proyecciones reales de otros espacios |
| launcher-state.ts | navegación, historial 20 entradas, recientes 6, favoritos, localStorage | lógica UI reutilizable tras parametrizar catálogo y aislar preferencias |
| launcher-search.ts | búsqueda normalizada y alias de conceptos | algoritmo reutilizable; índice histórico y escenarios no reutilizables |
| AppDrawer / AppIcon / DesktopIcons / LauncherFolder / LauncherDock / RecentApps / AppTransition | componentes usados por demo | conservar composición e interacciones; inspección individual de contratos pendiente en implementación |
| workspaces/WorkspaceDemo y scenarios | registros y acciones de demostración | fuera de alcance funcional, no migrar registros |
| api/workspaces.ts | GET catálogo/detalle; POST vista; requireSessionView | valida sesión, identidad, procedencia y permiso de lectura; no acredita instalación |
| view/ViewRenderer.tsx | dashboard, queue, inbox, board, table, detail, form | render reutilizable, no autoridad de ejecución |

## 3. Defectos y decisiones
- P0: LiveAppsLauncher recorre APPS estático, incluso sin coincidencia real, y presenta otros módulos registrados. Para esta campaña sustituir ese origen por destinos actuales auditados, no activar los 34. No presentar disponibilidad basándose en nombre, registro o icono.
- P0: registro de workspace, instalación de capacidad en host, habilitación tenant, autorización del actor y disponibilidad de proveedor son hechos distintos. apps/server/src/capability-installations.ts compone instaladores de confianza con pins/digests y registro de ejecutores; no se ha localizado aquí un endpoint de disponibilidad comercial por tenant que reúna esas condiciones. No crear otro instalador ni permitir seleccionar paquetes arbitrarios desde navegador. Trazar registro existente en futura implementación.
- P0: LiveModule pasa únicamente spec a ViewRenderer, sin onAction, bloquea formulario; no considerar acciones operativas disponibles. Auditar que templates queue/inbox no muestran controles inertes. Validar permisos de cada acción en servidor, no inferirlos por definición de vista.
- P1: requireSessionView comprueba tenant, permiso canView, proveedor, workspace/view/entity cuando aplica; preservar. LiveAppsLauncher cancela fetch y verifica sesión; mantener al recuperar UX. No imprimir provenance.ref/source crudos, tenantId ni frescura técnica.
- P1: localStorage agntia_launcher_v3 es global y usa favoritos/recientes de demo. Crear namespace de preferencias por usuario/empresa y versión; no copiar historial demo. No guardar datos empresariales o secretos en preferencias. Revocar acceso al abrir aunque exista favorito.
- P1: openRelated en demo busca registro por subject y no ID estable; no migrar a real. Los destinos deben tener tipo+ID y autorización, no coincidencias de texto.
- P1: RestScreen dice tres decisiones fijas; LauncherWidgets importa WIDGET_DATA y usa referencias antiguas. No mostrar cifras, agenda ni empleados ficticios. El reposo es navegación, no pantalla de seguridad; ocultar información sensible si se ofrece bloqueo real hasta reautenticación.
- P2: búsqueda live solo por nombre y lowercase; búsqueda demo normaliza acentos y alias. Recuperar función pura con catálogo permitido, no indexar fixtures ni contenidos no autorizados.
- P2: refrescar catálogo deselecciona; mantener selección solo si destino sigue autorizado. No mostrar una vista antigua al cambiar destino o solicitud.

## 4. Miniprogramas propuestos
| ID | Programa | Datos y reglas | Actualización y salida |
|---|---|---|---|
| AP01 | Escritorio personal | identidad de sesión + destinos activos auditados; adaptar home/drawer/dock a catálogo inyectado | inicio/cambio empresa; iconos y carpetas reales |
| AP02 | Disponibilidad | resolver destino y permiso actual, capacidad/instalación/proveedor cuando aplique; estados disponible, requiere conexión, sin permiso, no disponible, desconocido | refresco y cambio de autorización confirmado; abrir solo destinos autorizados |
| AP03 | Navegación y recientes | destino tipado, historial limitado, vuelta y restauración de foco; registrar apertura confirmada | al abrir/cerrar; recents y dock, sin registro de datos sensibles |
| AP04 | Favoritos y organización | preferencias de usuario+tenant, IDs estables, orden y carpetas; filtrar destinos revocados | guardar cambio local seguro o mecanismo existente de preferencias si se acredita; persistir al recargar |
| AP05 | Buscador de aplicaciones | nombres y alias empresariales de destinos permitidos; normalizar acentos, puntuar; no indexar registros de negocio sin búsqueda autorizada | al escribir y cambiar catálogo; resultados accesibles |
| AP06 | Resumen del escritorio | reutilizar CM01/02/03/06 y agenda real si existe; cada widget conserva cobertura y fecha | refresco de fuentes, cambio confirmado; resumen LAIA, pendientes, agenda, trabajo |
| AP07 | Avisos y accesos directos | notificaciones autorizadas y enlace por entidad; usar API notifications existente tras auditar contrato; no inventar contador ni leído | nueva lectura y confirmación de acción; aviso con acceso directo |
| AP08 | Visor empresarial | reutilizar ViewRenderer y contratos ViewEnvelope para vistas autorizadas, separar lectura de mutación, normalizar etiquetas | consulta por destino y recarga tras efecto confirmado; tabla, tablero, detalle u otra vista soportada |

No construir ocho servicios separados por defecto: son unidades funcionales y pruebas. AP01–05 pueden compartir una implementación de escritorio. AP06–07 reutilizan trabajo transversal. AP08 comparte presenter con Chat. No nueva automatización.

## 5. Reglas de impresión
| Hecho | Impresión / comportamiento |
|---|---|
| Aplicación actual autorizada | icono, nombre empresarial, abrir ruta real del shell |
| Capacidad registrada sin evidencia de uso | no etiquetar instalada; no ofrecer ejecución |
| Conexión faltante comprobada | «Conectar [servicio]» solo si existe flujo válido; si no, «Todavía no disponible» |
| Permiso revocado | retirar acceso, limpiar selección y preferencias visibles; no revelar destino prohibido |
| Catálogo inaccesible | «No he podido actualizar tus aplicaciones» y reintentar |
| Apertura confirmada | añadir a recientes; no añadir si error |
| Favorito guardado | icono permanece al volver y recargar mismo usuario/empresa |
| Decisión pendiente vigente | aviso «Necesito tu autorización» con enlace autorizado |
| Agenda disponible | próximas citas reales; sin fuente ocultar widget |
| Actividad confirmada | trabajo en curso de equipo, no presencia ni mente persistente |
| Consulta parcial | indicar alcance o esconder cifra global |
| Vista obsoleta | «Información pendiente de actualizar»; no presentar como reciente |
| Vista sin escritura | lectura sin botones falsos |
| Cambio de empresa | cancelar solicitudes, retirar datos anteriores, cargar identidad y preferencias nuevas |
| Búsqueda sin coincidencia | «No encuentro una aplicación con ese nombre»; sin inventar funciones |

Ejemplo: al abrir Tareas desde Apps se navega a la ruta activa real, se registra reciente, se puede fijar el acceso. Una tarea terminada y persistida actualiza el resumen del escritorio usando CM03/04, no un contador local. Cambio de empresa elimina referencias y avisos anteriores; favoritos de la nueva empresa se cargan independientemente.

## 6. Lenguaje y controles
LiveAppsLauncher: «Catálogo registrado, no instalación verificada» → «Tus aplicaciones» (solo con catálogo empresarial válido); «Empresa de sesión no resuelta» → «No he podido identificar tu empresa»; «Módulo registrado · instalación sin verificar» → omitir del escritorio o mostrar disponibilidad honesta en catálogo de servicios; «Referencia ambigua» → «No he podido identificar esta aplicación»; «Otros módulos registrados» → no trasladar a catálogo actual; «Vistas declaradas» → nombre de la información disponible; «Comandos de ejecución no habilitados» → ocultar controles no disponibles; «Formulario no habilitado para escritura» → «Solo consulta» cuando sea útil; «Fuente: [refs] · Frescura declarada» → fecha de actualización comprensible, detalle técnico en diagnóstico autorizado.
LauncherHome: empresa/usuario real; eliminar afirmación fija «mantiene tus agentes en marcha». LauncherWidgets: Briefing → Resumen de LAIA; Empleados sintéticos → Equipo digital; no usar luces de actividad sin señal real. RestScreen: sustituir frase fija y notificaciones demo; «Entrar al escritorio» no equivale a autenticar; evitar botón Bloquear engañoso. Mantener búsqueda, dock, carpetas, recientes y una acción LAIA; favoritos/reordenar en contexto. No convertir escritorio en lista de estados técnicos ni agregar botones permanentes para cada permiso.

## 7. Implementación posterior
A. Inventario final de destinos activos MT00 y refinamientos; App.tsx/visual-composition.tsx: introducir navegación real en launcher mediante callback tipado. No crear nuevos workspaces. B. Extraer catálogo inyectado y preferencias segregadas en launcher-state.ts, launcher-search.ts, live-catalog.ts y componentes Home/Drawer/Dock/Folder/Recent; reutilizar visual existente. C. Adaptar LiveAppsLauncher y AppTransition para destinos reales y vistas autorizadas; preservar separación demo. D. Reutilizar proyecciones de Centro de mando, Tareas y Equipo; investigar api/notifications.ts y agenda real, no construir fuentes ficticias. E. Revisar ViewRenderer y templates para acciones contextualizadas mediante contratos existentes; mantener formularios sin escritura hasta circuito certificado. F. Convergencia y pruebas.
Aceptación: abrir cada destino actual autorizado; búsqueda con/sin tildes; teclado y táctil; regreso y foco; favoritos tras recarga; aislamiento dos usuarios/dos tenants; revocación entre selección y apertura; error de catálogo, coincidencia ambigua, vista ajena, respuesta fuera de orden; sin fixtures ni acceso a módulos históricos; widget cambia tras evento empresarial persistido; lectura sin botones muertos; reposo sin falsa seguridad; ninguna ejecución por mero registro.
## 8. Límites
Se inspeccionó código cliente y el instalador de capacidades; no se ejecutaron pruebas ni se verificó despliegue, rutas servidor del catálogo o disponibilidad real por tenant. No se afirma que un paquete instalado esté comercialmente disponible. No se modificó código ni main. Siguiente MT04 Formación.
