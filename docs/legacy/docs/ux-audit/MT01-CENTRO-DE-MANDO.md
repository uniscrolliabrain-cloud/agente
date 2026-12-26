# MT01 — Centro de mando: auditoría funcional
Base auditada: 410be41a962fd566844ac7ff350326c4a1e6c5fe. Solo estudio estático. No Spatial, no código ni ramas de implementación.

## 1. Qué existe realmente
Ruta today en App.tsx monta CommandCenterEditorialView con presentación CommandCenterEditorial de workspaces/command-center-editorial (visual-composition.tsx). No estudiar el clon legacy como pantalla activa. CommandCenterEditorialView captura sesión, cancela solicitudes anteriores, comprueba tenant y refresca GET /api/company cada 30 segundos. El servidor (apps/server/src/company-routes.ts, GET /, aprox. líneas 223–288) exige pertenencia y vuelve a comprobarla antes de responder. Lee miembros, roles y tareas persistidas; no es una vista enteramente demo. El banner de muestra histórica se restringe a demoSession. No hay certificación de ejecución en este MT.

| Superficie actual | Fuente/acción | Diagnóstico |
|---|---|---|
| Cabecera | EditorialHero; actualización onRefresh | funcional por lectura; saludo fijo Buenos días |
| Resumen LAIA | components/command-center/BriefingCard.tsx briefingText | función determinista real, no LLM; sin periodo temporal |
| KPIs | EditorialKpis, CompanyOverview | cuatro cifras y filtros locales reales, semántica incompleta |
| Atención | EditorialAttention + labels.isAttention | estados de tarea; abre detalle o revisión; no acredita aprobación informada |
| Revisiones | GovernedReviewInbox + api/operations.ts | consulta/lista/detalle y rechazo real previsto; aprobación no disponible, solo metadatos |
| Actividad | EditorialFeed | solo queued/scheduled/paused/cancelled recientes, no historial de eventos |
| En marcha | EditorialWork | filtro de recientes running, no totalidad |
| Trabajo terminado | EditorialWork | seis tareas succeeded, detalle de tarea no necesariamente prueba de efecto |
| Estado operativo | EditorialOperational | seis bloques derivados de mismas cifras; duplicación visual |
| Equipo | EditorialPanels | miembros y roles; acceso a Equipo actualmente bloqueado según registro MT00 |
| Alta de personas | AddMemberModal, api/company POST /members | ruta real restringida a owner; no probada aquí |
| Alta de agente | AgentCreateModal | modal conectado por callback; autorización y persistencia específicas pendientes de comprobar |
| Tu próximo paso | RealityJourney | read opcional nunca inyectado por montaje actual; no registra actividad ni delega |
| Cambios | PresentationChanges | conservar presentación existente; revisar diff y fuente al implementar |
| Chat | onOpenChat → setView(chat) | navegación real, no transmite contexto de tarjeta |

## 2. Defectos priorizados
P0 semántica: company-routes toma primeras 500 tareas tras scanTenant(501), ordena después y entrega 20 recientes. El comentario identifica scan ascendente; verificar db.ts al implementar. Las cifras no son totales de empresa y recientes puede excluir actividad nueva. Separar agregación completa y consultas recientes por estado, con cobertura explícita. Los roles también se limitan a 500. No mostrar cero global a partir de muestra parcial.
P0: succeeded no acredita resultado externo; «Ver prueba» abre detalle de tarea. Presentar «Ver trabajo» hasta disponer de recibo verificable.
P0: isAttention incluye outcome_unknown mientras waiting+failed no lo cuenta. Separar decisión, información faltante, incidencia y resultado pendiente de confirmar. Nunca reintentar un efecto incierto sin reconciliación.
P1: EditorialRunning deduce ausencia global de una lista de 20. Usar total específico y mostrar más cuando corresponda.
P1: GovernedReviewInbox imprime Kernel, operation, capabilityId, proposalId, principal, roleId, revision, digest y connectionGeneration. No renderizar metadatos como contenido empresarial. No habilitar aprobar sin payload exacto e informado. No fusionar decisiones de tareas antiguas con operaciones nuevas sin identificar su autoridad.
P1: RealityJourney recibe únicamente onOpenChat; sin read siempre indisponible. Ocultar sección si no hay fuente autorizada, o conectar el puerto certificado existente tras comprobarlo. No afirmar progreso.
P1: error de API se imprime directamente; wrapper borra overview y updatedAt en fallo, por tanto la rama de datos retenidos no es útil con ese wrapper. Conservar última lectura solo dentro del mismo scope, señalar antigüedad, limpiar al cambiar sesión; nunca confundir error con vacío.
P1: botón de agente y de equipo pueden navegar a espacio desconectado; coordinar MT11.
P2: briefing no distingue jornada de acumulado, feed no representa lo ocurrido desde última visita, saludo fijo, contadores y bloques redundantes. No inventar agenda/objetivos/facturación a partir de tareas.

## 3. Miniprogramas a construir (contratos propuestos, no implementados)
Todos consumen datos persistidos del tenant, devuelven estado disponible/parcial/no disponible, fecha de fuente y ámbito. Reutilizar polling 30s y recarga tras escritura confirmada en primera versión. Si posteriormente existe evento de dominio confirmado, invalidar lectura por tenant/revisión; no incrementar contadores por eventos duplicados ni crear otro bus. Lecturas deterministas no necesitan LLM. No guardar copias de métricas si se pueden derivar de fuente canónica. Sin automatización nueva.

| ID | Entrada y regla | Actualización | Presentación y aceptación |
|---|---|---|---|
| CM01 Resumen de jornada | tareas por fecha efectiva y zona empresa; separar completadas hoy de acumulado; decisiones pendientes actuales | consulta inicial, refresco, cambio confirmado | frase LAIA de máximo 2 oraciones; 0 válido solo cobertura completa; probar cambio de día y tarea antigua |
| CM02 Prioridades | tareas waiting_approval/waiting_input/failed/outcome_unknown y revisiones autorizadas; no sumar fuentes sin identidad correlacionada; ordenar decisión vencimiento real, después fecha, sin urgencia inventada | nueva lectura y decisión confirmada | tarjetas con motivo y acción; probar revisión expirada, duplicado, incertidumbre, permisos |
| CM03 Trabajo en curso | count running completo + primeras N ordenadas; identidad de responsable desde roles/miembros | transición persistida y recarga | cifra y lista; probar 501+ tareas y running fuera de primeras 20 |
| CM04 Resultados | tareas cerradas + resultado/recibo autorizado cuando exista; distinguir trabajo cerrado de efecto verificado | cierre persistido o recibo reconciliado | línea temporal y detalle; probar succeeded sin recibo, efecto incierto, éxito verificado |
| CM05 Actividad empresarial | eventos de dominio existentes por tiempo/ID si se acredita su fuente; mientras tanto lista de cambios recientes de tareas etiquetada como tal | refresco y cursor; deduplicar ID | lista cronológica, no afirmar historial desde última visita sin cursor persistido; probar paginación y orden |
| CM06 Equipo | miembros activos y roles habilitados separados; habilitado no significa trabajando | alta confirmada o cambio de rol | resumen y enlace Equipo; probar alta y desactivación, actor sin permiso |
| CM07 Próximo paso | puerto read de RealityJourney con piezas autorizadas y alcance; seleccionar no ejecuta | lectura explícita/cambio de empresa | sugerencia opcional; sin fuente ocultar; no crear tarea ni SOP implícito |

## 4. Reglas de impresión
| Hecho real | Condición | Dónde y qué imprimir |
|---|---|---|
| Petición de autorización | vigente y usuario autorizado, contenido exacto disponible | Atención: «Necesito tu autorización para [acción]»; revisar |
| Información faltante | waiting_input y campo comprensible | Atención: «Necesito [dato] para continuar»; si no existe descripción, «Necesito más información» |
| Incidencia | failed | Atención: «No he podido completar [trabajo]»; abrir detalle |
| Resultado incierto | outcome_unknown | Atención: «Todavía no puedo confirmar el resultado»; comprobar, nunca reintentar a ciegas |
| Trabajo comenzado | running confirmado | En marcha: título y responsable registrado |
| Trabajo cerrado | succeeded | Trabajo terminado: título; «Ver trabajo» |
| Efecto externo verificado | recibo autorizado y correlacionado | Trabajo terminado: resultado concreto y enlace comprobable |
| Sin asuntos | conteo completo cero | «No tienes decisiones pendientes»; separar incidencias |
| Consulta parcial | cobertura incompleta | «Estos son los trabajos que he podido consultar»; no totales absolutos |
| Fuente no disponible | error o sin conexión | «No he podido actualizar esta información»; reintentar lectura |
| Alta confirmada | respuesta servidor válida | «[Nombre] ya forma parte del equipo» |
| Factura/venta/cita | no existen en CompanyOverview | no imprimir; futura fuente real, coordinar Analítica/Comunicaciones/Cartera |

## 5. Lenguaje y controles (localización exacta por archivo)
- labels.ts: Owner → Titular; Admin → Administrador; Tu OK → Tu autorización; Falta dato → Falta información; En cola → Pendiente de inicio.
- CommandCenterEditorial.tsx: Responsable no resuelto → Responsable sin confirmar; Sin asignación registrada → Sin asignar. Nota de muestra técnica → nota breve de cobertura junto a cifras.
- EditorialKpis.tsx: Agentes → Equipo digital; tareas en la empresa → tareas consultadas hasta disponer de total completo. «Prioridades» debe mostrar categorías correctas.
- EditorialOperational.tsx: Decisiones pendientes del owner → Decisiones que requieren tu atención; «Trabajo ejecutándose ahora» → Trabajo en marcha; «volver a lanzarlas» → Revisar lo ocurrido (sin insinuar reintento disponible).
- EditorialWork.tsx: Qué hizo tu OS agéntico → Trabajo terminado; Trazabilidad: quién hizo qué y con qué prueba → Resultados del equipo; Ver prueba → Ver trabajo.
- EditorialFeed.tsx: Lo que te has perdido → Actividad reciente hasta contar con historial y cursor de visita.
- BriefingCard.tsx: «No acredita ausencia de actividad empresarial» → «Todavía no tengo trabajos que mostrarte» si cobertura permite; si parcial, explicitarlo.
- GovernedReviewInbox.tsx: Revisiones gobernadas → Decisiones pendientes; eliminar jerga y IDs visibles; detalle técnico solo en diagnóstico autorizado. Mantener rechazo y protecciones actuales; no añadir aprobación insegura.
- RealityJourney.tsx: eliminar de UX empresarial «post-simulada», «SOP», packageCommit y referencias internas. Si no está conectado, no mostrar bloque de ingeniería.
- EditorialHero.tsx: saludo dependiente de hora local empresarial; altas en Equipo como acción contextual, no duplicarlas en cabecera y panel. Conservar actualización manual accesible.
- EditorialStates.tsx: no imprimir err.message sin normalización; demo debe identificarse claramente en sesión demo, no disfrazarse de real.
- EditorialFilters/Kpis/Operational: un mecanismo de filtro coherente; conservar secciones actuales y convertir bloques repetidos en detalle contextual, sin rediseño Spatial.

## 6. Implementación posterior: perímetros y secuencia
A. Datos: company-routes.ts, api/company.ts, consulta de almacenamiento existente (localizar y verificar db.ts), contratos de cobertura y agregación; pruebas de aislamiento, 501+ tareas, paginación y orden. No cambiar esquema sin estudiar necesidad.
B. Miniprogramas CM01–06: funciones puras compartidas con Analítica donde coincida semántica; adaptar CommandCenterEditorialView y PresentationChanges; fuente única, no duplicar KPI en cada componente.
C. Presentación: components/Editorial*.tsx, labels.ts y BriefingCard.tsx. Normalización de textos técnicos y estado vacío/parcial/error. Reutilizar detalle y modales.
D. Revisiones: api/operations.ts, GovernedReviewInbox, contrato exacto del kernel (dependencia transversal); solo habilitar acciones verificadas. E. RealityJourney: validar puerto y fuente; no construir biblioteca nueva sin auditoría.
F. Pruebas de aceptación: dos tenants, cambio de sesión durante fetch, fallo de red, 501 tareas, recarga tras alta, no duplicación por actualización, resultado incierto, revisión sin contenido, clic en detalle, navegación a Equipo, móvil/escritorio, ausencia de IDs/jerga en vistas cliente. No declarar PASS: no se ejecutaron pruebas.

## 7. Decisiones y límites
Conservar composición editorial actual y capacidades existentes. No ramas nuevas, no modificación de main, no diseño Spatial. No se verificó despliegue, DB ni endpoints de alta de agentes/recibos; las propuestas de eventos y recibos requieren trazado posterior. No contabilizar negocio (ventas, cobros, objetivos) sin fuentes. Siguiente MT02 Estudio.
