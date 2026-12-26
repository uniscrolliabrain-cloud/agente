# MT06 — Tareas y automatizaciones
Base auditada: 410be41a962fd566844ac7ff350326c4a1e6c5fe. Estudio estático; conservar UX actual. Automatización avanzada diferida. No modificar código ni activar módulos históricos.

## 1. Realidad del producto
apps/web/src/workspaces/tasks-automations-v1/TasksAutomationsWorkspace.tsx bifurca por sesión sintética y remonta por revisión. LiveTasks monta LiveTaskBoard para tareas; Automatizaciones solo muestra aviso de desconexión. DemoTasks monta TaskBoard y AutomationStudio. Por tanto hay un tablero real de consulta y un diseño interactivo más completo que todavía no está conectado.

| Componente | Existe | Carencia |
|---|---|---|
| LiveTaskBoard | GET /api/agent/tasks, páginas de 50, selección, filtros y cinco pestañas | sin creación, edición, drag, controles ni refresco periódico |
| live-task-model | validación de página y seis columnas | no valida fechas ni progreso de cursor; agrupa estados distintos |
| TaskBoard | formulario, arrastre, selector estado, propuestas, filtros | todo local, datos demo; Mi trabajo fija Ana Ferrer |
| AutomationStudio | biblioteca, canvas, zoom, paleta de 14 tipos, enlaces, inspector | simulación; no persiste, valida ni ejecuta |
| TaskDetailModal (components) | detalle real, plan, eventos, artefactos, pause/resume/cancel/retry/input | no conectado al inspector live; controles indiscriminados, error técnico |
| api/tasks.ts | detalle y control real previstos | no usa la creación ni reasignación existentes |
| api/actions.ts | decisión por hash, reconciliación y cancelación | verificar correspondencia con tarea y circuito de autoridad; no mezclar con operaciones nuevas |

## 2. Evidencia servidor
- apps/server/src/engine/task-board-read.ts: exige TenantScopedStore, actor humano, owner=actor y tenant de contexto; PDP read y fieldFilter; vuelve a autorizar; listPaged(owner,"tasks", limit 51), 50 resultados con cursor. Es ámbito personal de almacenamiento, no toda la organización ni necesariamente tareas asignadas al actor.
- engine/routes.ts líneas 88–122: GET y POST /tasks, detalle y POST control. POST crea mediante service.createTask(owner,raw,undefined,false,origin): no aporta idempotencyKey en esta ruta. No implementar reenvío automático.
- engine/service.ts 1325+: createTask valida origen conversacional si se aporta, createTaskSchema, goal, tipo, guardrails y límites. En capabilityMode distinto de legacy exige autorización canRequestGovernedSop y kind sop; rechaza otros tipos con TASK_GOVERNED_ADAPTER_REQUIRED. Una tarea humana de planificación no es automáticamente una tarea ejecutable. No conectar botón Nueva tarea genérico a esta ruta sin respetar significado y modo.
- packages/domain/src/agent.ts: AgentTask tiene prompt, kind, status, goalId, plan, evidencia, fechas, nextRunAt, actionId, artifacts, assignedTo/by, version, tenantId, threadId, parentTaskId y outcome. createTaskSchema exige prompt y permite title/kind/goalId/assignedTo/roleId/input; no fecha de vencimiento, prioridad ni proyecto explícitos. No fingir esos campos. kind operation reservado a puerta de autoridad.
- ALLOWED_TASK_TRANSITIONS: queued→running/cancelled/paused; running→succeeded/failed/waiting_input/waiting_approval/paused/cancelled/scheduled; waiting_input→queued/cancelled; waiting_approval→queued/succeeded/failed/cancelled; scheduled→running/paused/cancelled; paused→queued/cancelled; failed→queued; terminales succeeded/cancelled sin salida. Tabla no concede permiso al usuario para elegir cualquier transición.
- service.ts 1590+: control valida retry solo failed, resume solo paused, cancel no succeeded; pause de terminal/paused devuelve tarea. CAS por status/lease, worker abort, manejo monitor, cancelación de aprobación pendiente y marca externalActionMayComplete si acción ejecutándose o incierta. No asumir que todas las reglas de ALLOWED_TASK_TRANSITIONS se aplican aquí: revisar discrepancias (ej. pause desde waiting y resume/retry con actionId). No ofrecer arrastre arbitrario.
- routes.ts 264–289: reassign mediante AssignmentService si disponible, fallback CAS por state; comprobar política real antes de conectar. 291+: escalate, reconcile de versión y conflict; reconciliar versión NO equivale a verificar efecto externo. Input en 350+. api/actions.ts tiene reconciliación de acción incierta separada.
- No se ha certificado despliegue, escritura ni permisos de cada ruta; comentarios WITH_WRITE_WIRE no son evidencia suficiente. Revisar montaje middleware, service y pruebas antes de habilitar.

## 3. Hallazgos
P0: Nueva tarea, drag y aprobar del demo no son funciones reales. Recuperar interacción sin trasladar la semántica simulada. P0: el modelo de tareas ejecutables no contiene planificación humana genérica, prioridad/fecha/proyecto del demo; localizar modelo existente de actividad manual antes de añadir entidad o migración. P0: nunca convertir arrastre a Finalizada en succeeded de runtime. P0: outcome_unknown pertenece al menos a acciones/outcomes; TaskStatus inspeccionado no lo declara, aunque UI lo contempla. Mostrar efecto incierto mediante relación autorizada, no alterar enum a ciegas.
P1: Mi trabajo live no filtra por asignación; Hoy filtra updatedAt, no vencimiento; Calendario solo nextRunAt, no agenda ni fecha límite; Timeline es lista ordenada por actualización. Cambiar etiquetas o implementar semántica real, no venderlo como calendario completo. P1: búsqueda incluye IDs/goalId/assignedTo y solo páginas cargadas; mostrar cobertura y nombres reales. P1: filtros y conteos parciales no son totales. P1: validatePage no comprueba fecha válida/avance de cursor ni tenant por fila (servidor sí verifica); rechazar cursor repetido y proteger respuestas fuera de orden; mantener fieldFilter sin rellenar datos denegados. P1: selector imprime IDs de responsables; inspector imprime status, goalId, actionId, «DETALLE NATIVO» y aviso de integración. P1: TaskDetailModal muestra ID, Artifacts, error crudo y botones de control sin filtrar estado ni busy; requiere acciones contextuales autorizadas y bloqueo de doble clic. P2: pestaña Automatizaciones es callejón sin salida en live; no sustituir por demo. Diseño puede recuperarse más adelante.

## 4. Miniprogramas
| ID | Programa | Datos, regla, actualización y salida |
|---|---|---|
| TA01 | Registro y búsqueda de trabajo | fuente paginada autorizada, filtro servidor si existe o alcance cargado explícito; orden estable y cursor; refresco inicial/manual/tras escritura; compartir lectura con ES01 sin ampliar permiso |
| TA02 | Tablero Kanban | mapear estados canónicos sin borrar diferencias; tarjetas con nombre/responsable/fecha real; drag y alternativa táctil/teclado solo para transiciones organizativas autorizadas; estado actualizado desde confirmación; reutilizar ES02 |
| TA03 | Crear y organizar | separar encargo ejecutable vía procedimiento autorizado de actividad humana planificada; formulario según contrato; validar antes de enviar, idempotencia servidor si soportada, conservar borrador; reutilizar ES03 |
| TA04 | Detalle y control | reutilizar TaskDetailModal/TaskTimeline y endpoints existentes; resolver acciones permitidas por estado y actor; busy y reconciliación de respuesta; no marcar éxito al enviar |
| TA05 | Responsables y relaciones | IDs canónicos con nombres autorizados; reasignar por circuito existente, enlazar objetivos/proyectos solo si contrato real; actualizar tablero/Estudio después de confirmación |
| TA06 | Hoy, mi trabajo y jornada | distinguir asignación personal, actualización, fecha prevista, vencimiento y próxima ejecución; vistas derivadas de campos comprobados; compartir ES07; sin fecha no inventar calendario |
| TA07 | Decisiones e información pendiente | reutilizar CM02/CH06; distinguir aprobación exacta, dato solicitado, pausa e incidencia; abrir detalle autorizado y resolver por circuito correspondiente |
| TA08 | Resultados e historial | plan, RunEvent, Outcome, artefactos y recibos vinculados; diferenciar tarea cerrada/efecto confirmado; compartir CM04/CH07; refrescar tras hecho persistido |
| TA09 | Biblioteca de procedimientos | consulta de procedimientos autorizados existentes, nombre, propósito, versión y disponibilidad verificable; no activar publicación o ejecución desde catálogo sin circuito; pendiente localizar fuente concreta |
| TA10 | Diseñador de procedimientos (diferido) | recuperar canvas y paleta; futuro borrador versionado, enlaces tipados, validación de grafo y capacidades, revisión/publicación gobernada; no ejecución ni automatización avanzada en primera campaña |

TA01–08 primera fase funcional, TA09 condicionado a fuente real, TA10 diferido. No construir diez servicios ni duplicar los miniprogramas de Estudio/Centro de mando/Chat. Mantener fuente única, proyecciones separadas por alcance (mi trabajo vs empresa).

## 5. Reglas de impresión
| Hecho | Impresión |
|---|---|
| Encargo admitido | tarjeta «Pendiente de inicio», no afirmar trabajo iniciado |
| Tarea humana creada | tarjeta planificada solo si persistencia real confirmada |
| Trabajo running | «En curso», fecha real si disponible |
| waiting_input | «Necesita información», abrir pregunta real |
| waiting_approval | «Necesita tu autorización», abrir decisión exacta |
| paused | «En pausa», reanudar solo permitido |
| failed | «No se ha podido completar», detalle empresarial y acción válida |
| Acción incierta | «Resultado pendiente de confirmar»; comprobar antes de repetir |
| succeeded | «Trabajo terminado», no afirmar entrega externa sin recibo |
| cancelled | «Trabajo cancelado»; si efecto externo puede completarse, advertirlo |
| Reasignación confirmada | responsable por nombre, actualizar filtros y vistas |
| Próxima ejecución | fecha y etiqueta «Próxima ejecución», no cita |
| Fecha de vencimiento desconocida | «Sin fecha de entrega», no calcular retraso |
| Ámbito personal | «Tus trabajos registrados»; no afirmar cobertura empresa |
| Páginas pendientes | «Mostrando N trabajos · Cargar más», no total global |
| Conflicto | «El trabajo ha cambiado. Revisa la versión actual» |
| Escritura sin confirmación | «No he podido confirmar el cambio», consultar antes de repetir |
| Procedimiento disponible | nombre y finalidad, estado real, abrir detalle |
| Automatización no conectada | no mostrar interruptor Activo, ejecución, webhook o resultado ficticio |
| Cambio de empresa | cancelar peticiones, borrar selección y datos anteriores |

Ejemplo: una tarea autorizada de LAIA se crea en servidor, aparece en Pendiente, se asigna a Marcos por circuito real, y las vistas de Estudio y Centro de mando se recalculan a partir de sus fuentes autorizadas. Si requiere aprobación, el tablero ofrece abrir decisión, nunca arrastrar a Completada para eludirla.

## 6. Lenguaje y UX
LiveTaskBoard: «Trabajo nativo de tu ámbito personal...» → «Tus trabajos en [empresa]» con explicación breve de alcance; «DETALLE NATIVO» → Detalle; kind/status crudos → etiquetas humanas compartidas; «Objetivo: [ID]», «Acción vinculada: [ID]» → nombre/enlace autorizado o no mostrar; aviso «Controles, evidencia y revisión ... pendientes de integración certificada» → ocultar acciones no disponibles y dejar información útil. Timeline → Actividad reciente hasta implementar jornada; Hoy → Actualizadas hoy mientras esa sea su semántica; Mi trabajo solo cuando filtro de asignación real; Calendario → Próximas ejecuciones hasta tener fechas de agenda. «Estado no reconocido» → «Estado pendiente de confirmar». TaskDetailModal: «Artifacts» → Entregables; Eventos → Historial; eliminar ID de cabecera y errores crudos; «conciliar efecto» → comprobar si se realizó. Mantener una acción principal Nueva tarea/Encargar trabajo según significado, filtros, pestañas, detalle contextual. Eliminar botón duplicado Automatizaciones en toolbar; no llenar de botones todas las tarjetas. Aprobar solo con petición vigente, no por prioridad alta.
AutomationStudio futuro: «Paleta de nodos» → Pasos del procedimiento; Webhook → Al recibir información; SOP → Procedimiento; API → Conexión con servicio; Ejecuciones → Historial; Evidencia → Resultado registrado. En contexto técnico avanzado pueden conservarse términos precisos. No renombrar un mock para ocultar que no funciona.

## 7. Implementación posterior
A. Verificar modelos de trabajo manual, rutas, middleware y política de creación/control/reassign; recuperar lo existente antes de diseñar persistencia. B. live-task-model.ts y LiveTaskBoard.tsx: fuente compartida paginada, etiquetas y estados, selección y refresh; adaptar interacción TaskBoard sin seed. C. api/tasks.ts y TaskDetailModal: conectar detalle y controles existentes, admisión/idempotencia/conflictos, acciones permitidas. D. Integrar TA05–08 con Estudio, Centro de mando y Chat usando proyecciones, no ampliar ámbito personal a empresa sin autorización. E. TA09 investigar catálogo real y estado de publicación; TA10 dejar fuera de implementación inicial.
Pruebas de aceptación: 51+ tareas, cursor repetido, campo oculto, fecha inválida, dos tenants/dos actores, cambio de sesión, asignación diferente de owner, filtro vacío, fecha local vs vencimiento, drag permitido y denegado, teclado/táctil, creación legacy/gobernada, doble envío, CAS, aprobación caducada, resultado incierto, cancelación con efecto externo pendiente, artefacto autorizado, refresh cruzado, cero fixtures en live, ningún botón falso. No se ejecutaron pruebas.

## Cierre
10 miniprogramas (1 diferido), 20 reglas. Auditoría estática del código web y rutas/servicio seleccionados, no certificación de escritura ni de despliegue; fuente de procedimientos y modelo de planificación humana pendientes de trazado. No nuevas ramas ni cambios funcionales. Siguiente MT07 Comunicaciones.
