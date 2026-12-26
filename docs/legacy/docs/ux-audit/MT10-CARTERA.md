# MT10 — Cartera
Base: 410be41a962fd566844ac7ff350326c4a1e6c5fe. Auditoría estática, sin Spatial, sin cambios funcionales. Se mantienen capacidades granulares sin confundirlas con programas.

## 1. Inventario
apps/web/src/workspaces/cartera-v1/PortfolioWorkspace.tsx bifurca por sesión sintética y remonta por revisión. LivePortfolio conserva estética de catálogo editorial, pero únicamente consulta proyectos personales de la empresa activa. DemoPortfolio contiene ocho categorías (Cliente, Proyecto, Lead, Campaña, Propuesta, Factura, Contrato, Soporte), importes y progreso ficticios.
| Pieza | Realidad actual | Brecha |
|---|---|---|
| LivePortfolio | GET /api/portfolio/projects paginado, selección, destacados y carriles | no creación ni edición |
| Rail | portada genérica, nombre, status y fecha ISO | etiquetas empresariales y portadas autorizadas |
| Mi lista | useState, se borra al refrescar | preferencias persistentes |
| Buscar | nombre, ID y clientId de páginas cargadas | nombres reales y cobertura |
| Categorías | solo Todos/Proyecto soportadas | otras siete sin fuentes conectadas |
| Resumen | ID, fecha, estado | no descripción ni detalle completo |
| Desarrollo | aviso sin fuente | recuperar bloques reales de proyecto |
| Relaciones | clientId idéntico entre filas cargadas | no identidad verificada de cliente ni grafo completo |
| Galería | demo con FileReader y portadas locales | no persistencia ni autorización |
| Actividad | demo con texto fijo, live sin fuente | historial real |
| DetailContent | fases de referencia por tipo | no son progreso ni procedimiento ejecutado |
| Top 10 demo | ordena amount de entidades heterogéneas | no medida financiera válida |

## 2. Código recuperable y límites
- portfolio-routes.ts: GET /projects, tenant scope humano owner, authorizeWorkspaceRead y PDP read project, fieldFilter, 50 filas y cursor, reautorización final. No acceso global a toda organización.
- app.ts 1119–1125 monta /api/portfolio y /api/projects con TenantScopedStore. Ambas consultan colección projects. No es necesario reconstruir proyecto.
- projects-routes.ts: GET lista/detalle, POST alta, PATCH nombre/cliente/descripción/status/tags, PUT blocks, link/unlink memory y artifact, DELETE, presencia, conflict. Project de packages/domain/src/agent.ts tiene id,name,clientId,description,status,tags,blocks,linkedMemoryIds,linkedArtifactIds,createdAt,updatedAt,version opcional. No importe, moneda, vencimiento, avance ni contrato comercial. No inventarlos.
- api/projects.ts y useProjects.ts, ProjectsView.tsx: cliente y UX antiguo de creación, edición por bloques y estado, lectura de información vinculada; reutilizar lógica, no sustituir Cartera por vista legacy. No activar 34 workspaces históricos.
- PATCH y PUT comprueban expectedUpdatedAt opcional y luego db.put: no CAS atómico demostrado por código. useProjects no pasa expectedUpdatedAt aun cuando API lo admite. Verificar middleware/transaction real; exigir concurrencia segura antes de conectar escritura.
- projects-routes recibe authz pero los handlers leídos no invocan PDP/fieldFilter explícitamente; comentarios WITH_READ/WRITE no certifican autoridad. Contrastar middleware exterior y permisos por recurso, en particular lecturas de memorias/artefactos vinculados, modificación y DELETE.
- POST alta autoasocia memorias por substring de nombre del proyecto; puede vincular información irrelevante. No presentar esa coincidencia como relación confirmada. Revisar autorización y procedencia por vínculo. clientId se acepta sin resolver entidad en handlers inspeccionados; no asumir cliente existente.
- presencia usa x-user-id o owner; no habilitar presencia hasta comprobar identidad autenticada y ámbito tenant/proyecto.
- Búsqueda de /api/clients no localizó ruta, sí admin-clients para administración de plataforma; no confundir clientes del tenant con empresas usuarias de AgntiaPro. No se acredita fuente comercial real de leads/campañas/propuestas/facturas/contratos/soporte en este MT. Investigar capacidades instaladas y contratos reales por entidad en implementación, no recuperar catálogo histórico como solución.

## 3. Hallazgos
P0: Cartera presenta ocho categorías pero solo consulta proyectos. No mostrar categorías sin fuente como funcionales. Primera entrega recuperar gestión completa de proyectos existentes y añadir otras entidades exclusivamente cuando sus fuentes estén acreditadas.
P0: importes demo y money EUR fijo; Top 10 mezcla propuestas, facturas, leads y proyectos, potencial doble contabilización y monedas incompatibles. Definir valor por concepto (presupuestado, contratado, facturado, cobrado, oportunidad) y periodo/moneda; nunca sumar indiscriminadamente. Riesgo no es estado arbitrario ni predicción sin regla.
P0: completed proyecto no equivale a entregables verificados ni cobro. Progreso checklist solo mide elementos marcados, no cumplimiento contractual. No derivar porcentaje de título de capítulo.
P1: filtros parciales y relaciones entre páginas cargadas, no censo. validatePortfolioPage no valida fechas ni avance del cursor; incorporar normalización y protección de respuestas fuera de orden. Mi lista pierde estado al refrescar/error. Selección de destacado cae a primero; evitar abrir otro proyecto sin intención.
P1: useProjects usa mountedRef, no correlación de detalle por ID ni cancelación al cambiar sesión; una petición lenta puede pisar la selección posterior. ProjectsView limpia formulario tras create incluso en fallo; conserva borrador hasta confirmación. No trasplantar hook sin reforzar scope y concurrencia.
P1: vínculos a memorias/artefactos no son automáticamente documentos o recibos; resolver tipo, ID y autoridad con MT08/09. No deducir proyecto de goalId de tarea. P1: datos técnicos visibles (ID, status, timestamps, fuente autorizada pendiente, ámbito personal). P2: portada genérica es decoración, no evidencia de trabajo; permitir personalización solo con persistencia segura. Galería no debe cargar contenido activo ni URL arbitraria.

## 4. Capacidades granulares
| ID | Capacidad | Lógica y materialización |
|---|---|---|
| CA01 | Registro de cartera | página autorizada por tipo+ID, cobertura, dedup y cursor; proyección de fuentes reales |
| CA02 | Navegación editorial | conservar hero/carriles, búsqueda y categorías disponibles; destacado por selección o regla explícita, no prioridad inventada |
| CA03 | Mi lista | preferencias persistentes usuario/empresa, revalidación; reutilizar AP04/DO05 |
| CA04 | Crear y editar proyectos | reutilizar api/projects y rutas, versión/CAS real, admisión y borrador, estado confirmado |
| CA05 | Desarrollo de proyectos | bloques, listas de comprobación, notas e hitos reales; reutilizar editor existente y compartir lógica de bloques con KN04 cuando compatible |
| CA06 | Ficha de cliente y relaciones | resolver cliente real y vínculos explícitos, no substring; reutilizar ES04/CO06/DO08 |
| CA07 | Seguimiento del trabajo | tareas/procedimientos vinculados mediante relación comprobada, avance con denominador definido, resultados y recibos; reutilizar TA/CM |
| CA08 | Documentación y conocimiento | enlazar artefactos, archivos y referencias autorizadas, distinguir tipos; compartir DO08/KN06 |
| CA09 | Actividad y atención | cambios confirmados, decisiones, incidencias y fechas reales; CM02/05; no estados ficticios |
| CA10 | Valor empresarial | calcular importes por entidad, concepto, moneda, periodo y cobertura; solo fuentes verificadas; coordinar MT12 |
| CA11 | Gestión comercial y contractual | incorporar cliente/lead/campaña/propuesta/factura/contrato/soporte únicamente con contratos reales; edición específica por tipo; condicionado |
| CA12 | Galería y portadas | recursos autorizados, formato seguro, persistencia por entidad; decoración separada de resultados; reutilizar DO02/03 |

Agrupación preliminar: explorador de cartera (CA01–03/12), gestor de proyectos (CA04–05/07), expediente empresarial y relaciones (CA06/08/09), indicadores comerciales (CA10, compartido con Analítica), operaciones comerciales condicionadas (CA11). No doce programas ni ramas. No nuevo CRM/ERP por defecto. Primera fase recuperar proyectos reales; siguientes fuentes según evidencia.

## 5. Reglas de impresión y actualización
| Hecho | Impresión |
|---|---|
| Proyecto registrado | nombre, estado humano, fecha y descripción real si accesible |
| Alta confirmada | «Proyecto creado», aparece en cartera y selección |
| Alta incierta | consultar antes de repetir, conservar borrador |
| Cambio confirmado | ficha y carriles actualizados, sin duplicar proyecto |
| Conflicto de edición | «Este proyecto ha cambiado. Revisa la versión actual» |
| Cliente relacionado | nombre y enlace verificado, no ID |
| Coincidencia de nombre | no imprimir relación confirmada |
| Trabajo vinculado | título y estado autorizado, no inferir por objetivo |
| Hito marcado | indicar hito completado, no entrega externa |
| Progreso calculable | porcentaje con significado y denominador explícito |
| Progreso desconocido | no mostrar 0% |
| Proyecto cerrado | «Proyecto finalizado», entrega por separado |
| Entregable verificado | documento/recibo y enlace autorizado |
| Propuesta real | importe, moneda y estado de propuesta |
| Contrato vigente | condiciones/valor autorizados, fecha real |
| Factura emitida | importe facturado; no cobrado |
| Cobro confirmado | importe cobrado y saldo recalculado |
| Vencimiento superado | «Pendiente de cobro»/«Vencida» solo con fecha, saldo y regla real |
| Riesgo comprobable | motivo específico, no ranking inventado |
| Decisión pendiente | solicitud vigente y acceso exacto |
| Mi lista guardada | favorito permanece tras recarga |
| Consulta parcial | «Proyectos cargados», no valor total de cartera |
| Fuente desconectada | no mostrar carril ficticio ni categoría como disponible |
| Revocación/cambio empresa | cerrar ficha, limpiar datos y preferencias visibles |
| Portada guardada | imagen autorizada, nunca señal de progreso |
Actualización inicial por lectura y tras mutación confirmada; eventos de dominio existentes como invalidación cuando se certifiquen. No sumar incrementos del navegador ni duplicar fuente. Ejemplo: Marcos confirma propuesta, Cartera muestra propuesta real y cliente vinculado, Analítica recalcula valor de propuestas, Centro de mando muestra decisión si procede. Solo al emitir factura cambia facturación y solo con cobro verificado cambia cobrado. Estas operaciones son condicionadas a fuentes reales, no implementadas aquí.

## 6. Lenguaje y controles
LivePortfolio: quitar «SISTEMA OPERATIVO EMPRESARIAL» como encabezado técnico; «Proyectos de tu ámbito personal... Mi lista es temporal» → «Tus proyectos en [empresa]», indicar alcance cuando necesario; «Buscar proyecto o referencia» → «Buscar proyectos»; status active/paused/completed/archived → Activo/En pausa/Finalizado/Archivado; «Referencia: [ID]» eliminar; ISO → fecha localizada; «Importe y progreso no verificados» → omitir cifras desconocidas; «Coincidencias de referencia...» → «Otros proyectos del mismo cliente» solo cuando vínculo validado, cobertura explícita; «Fuente autorizada pendiente de conexión» → retirar pestaña sin función o mostrar no disponible de forma breve.
ProjectsView recuperable: Checklist → Lista de comprobación; Timeline → Hitos; Memorias vinculadas → Información relacionada; Artefactos vinculados → Entregables o resultados según tipo; errores técnicos normalizados. Mantener portada/carriles actuales, filtros y una acción Nuevo proyecto si autorizada. Edición y archivo en ficha contextual, no botones permanentes en cada tarjeta. Borrado no se habilita sin estudiar dependencias y política de retención. No Spatial.

## 7. Implementación posterior
A. Validar middleware, fuentes de proyectos y autorización de detalle/escritura, reemplazar CAS aparente por contrato atómico donde falte; verificar modelo de cliente real. B. LivePortfolio/live-portfolio-model/api/projects: paginación, detalle y mutaciones, aislamiento de sesión, preservación de borrador, preferencias. C. Recuperar editor de ProjectsView y DetailContent con datos reales; no fases inventadas. D. Integrar relaciones, documentos, tareas, conocimiento y decisiones por contratos existentes. E. Investigar fuentes comerciales por entidad y definir semántica financiera con MT12; mantener no disponibles hasta certificación. F. Portadas seguras y ajustes de lenguaje.
Aceptación: 51+ proyectos, cursor repetido, dos tenants/actores, cambio de sesión y detalle fuera de orden, crear/editar/recargar, doble envío, conflictos simultáneos de bloques y vínculos, cliente ajeno/inexistente, memoria revocada, tarea no vinculada, favorito tras refresh, archivo/retirada autorizada, progreso sin denominador, facturado vs cobrado, monedas y doble contabilización, portada maliciosa, teclado/móvil, cero fixtures y jerga. No se ejecutaron pruebas.

## Cierre
12 capacidades y 25 reglas; acumulado 99 capacidades, no programas independientes. Código real de proyectos localizado; fuentes de otras siete categorías, autorización E2E y concurrencia atómica pendientes de acreditar. Sin cambios funcionales ni nuevas ramas. Siguiente MT11 Equipo.
