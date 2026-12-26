# MT02 — Estudio de operaciones
Base: 410be41a962fd566844ac7ff350326c4a1e6c5fe. Auditoría estática, no implementación. Mantener el UX actual; excluir Spatial y los 34 workspaces históricos.

## Diagnóstico
App.tsx monta BusinessCommandStudio en command-studio, pero connected-spaces.ts no lo habilita para empresa real. El programa actual es un prototipo interactivo local, no un editor multimedia. Su valor es ser una mesa de dirección empresarial con cuatro representaciones sincronizadas, inspector y línea temporal. No sustituirlo por un estudio creativo genérico.
Ruta auditada: apps/web/src/workspaces/business-command-studio/ (BusinessCommandStudio.tsx, model.ts, Inspector.tsx, Visualizer.tsx, Timeline.tsx, Preview.tsx). CSS y composición se conservan; Preview es entrada de revisión sin autenticación.

| Elemento | Comportamiento actual | Trabajo necesario |
|---|---|---|
| Cabecera | ACME fijo, demo, modo Game Master, reinicio | identidad tenant, consulta/organización autorizada, quitar reinicio del producto real |
| Ámbito | actores/proyectos/clientes ficticios | opciones reales por ID estable, filtros coherentes |
| Inspector | creación/edición local, formulario común | detalle de entidad real y formulario específico por tipo |
| Kanban | cinco columnas, selección por clic, conteos locales | lectura real, edición persistente, arrastre y alternativa teclado/táctil |
| Grafo | una dependencia dependsOn, posiciones en rejilla | relaciones reales tipadas, navegación, manejo de referencias fuera de filtro |
| Digital Twin | tres salas fijas y actividad inferida de horario | departamentos reales, separar plan de ejecución, nunca inferir presencia |
| Empresa 360° | cuatro contadores, avance por tareas, clientes ficticios | agregaciones reales por ámbito, cobertura, enlace a Cartera |
| Timeline | fecha fija 22 nov, 08–18, presente 11:00, reproducción 180ms/minuto | fechas reales, zona horaria, navegación histórica y planificación |
| Selección | estado compartido entre inspector y visualizador | conservar UX; resolver selección por tipo+ID y tenant |
| Ampliar/zoom/plegar | controles locales | conservar, sin escritura empresarial |
| Guardar | reducer save, solo IDs demo-, revisión local | mutación autorizada y confirmada; no confundir guardar con ejecutar |
| Reiniciar | descarta estado local | retirar de empresa real; mantener solo laboratorio aislado |

## Evidencia y defectos
- model.ts declara actores, tres proyectos y diez actividades ficticias; validActivity exige prefijo demo-, actores y proyectos del fixture. No importaciones API. reducer crea/edita memoria React; recargar pierde cambios. No soporte de eliminar, reordenar ni transición autorizada.
- Inspector.tsx permite elegir Tarea/Evento/Proyecto/SOP con mismo formulario y estado libre incluyendo Completado/Aprobación. No equivale a crear entidad real ni aprobar. Validación solo de título/identidad/horario básico; no fecha, zona, revisión concurrente, dependencias, ni autoridad.
- Visualizer.tsx Card es botón, no arrastrable. Cinco columnas usan stage; no hay mutación de tablero. El grafo dibuja dependsOn solo si ambos nodos aparecen. No hay edición de dependencias ni validación de ciclos.
- Digital Twin usa items.find por intervalo y actor, sin verificar estado de ejecución, solapamientos ni presencia. Marcos figura como Automatización en fixture; no copiar identidades ficticias a empresa real. La función conceptual Ventas/Marcos debe venir del patrimonio real.
- Empresa 360 calcula progreso por proporción de actividades completadas dentro del filtro; no es avance ponderado ni cumplimiento contractual. Cero actividades produce 0% aunque no sea calculable. «Con entrega preparada» no se verifica.
- Timeline usa state.activities completo en varias pistas, no visibleActivities; ámbito visual no se propaga. Procesos y entradas previstas incluyen IDs demo y horas fijas. El cursor no reconstruye estados históricos: moverlo cambia phase y visual de salas pero no estado real de Kanban. No presentar esto como replay.
- reducer selection puede restablecer scope=all si no hay actividades asociadas; una selección vacía no debe ampliar ámbito sin intención. Selección de cliente por nombre es ambigua; usar IDs.
- packIntervals es lógica pura aprovechable para carriles solapados; position/timeLabel requieren adaptación a fecha, zona, límites dinámicos y actividades sin horario.
- BusinessCommandStudio no captura sesión ni revisiones de identidad, porque nació como demo; integración real debe desmontar y cancelar solicitudes al cambiar empresa, no almacenar datos de otra empresa.
- No activar connected-spaces hasta acreditar datos reales y aislamiento. No renombrar demo para fingir funcionalidad.

## Fuentes reales candidatas (interfaces inspeccionadas, no certificadas)
- api/company.ts GET /api/company, miembros/roles/tareas; cobertura limitada MT01.
- api/tasks.ts GET /api/agent, detalle GET /api/agent/tasks/:id; control POST pause/resume/cancel/retry e input. No hay en este módulo creación genérica ni PATCH de etapa. No usar retry/start para arrastrar tarjeta sin semántica y autorización.
- api/projects.ts GET/POST /api/projects, detalle, PATCH con expectedUpdatedAt, bloques y enlaces. Verificar ruta servidor y si corresponde a Cartera actual (/api/portfolio/projects según MT00); no mezclar modelos sin reconciliación.
- api/agents.ts GET /api/agent/roles; roles son configuración, no instancias persistentes ni presencia.
- api/events.ts GET /api/events con since/until/taskId, aggregate y timeline; SSE subscribeEvents existente. Auditar permisos, alcance, esquema, retención y reconexión antes de usarlo. No reenviar payload técnico a cliente.
- api/operations.ts (MT01) para decisiones gobernadas; no existe approve informado en cliente. Revisar puertos de creación, asignación, calendario, clientes y dependencias en auditorías específicas. Ausencia de un método en archivos inspeccionados no demuestra inexistencia global.

## Miniprogramas propuestos
Todos comparten una proyección Studio de fuentes canónicas, sin nueva base duplicada. Contrato conceptual: identidad tipo+ID, título, responsable opcional, proyecto/cliente opcionales, estado original y etapa visual derivada, fechas planificadas y reales separadas, dependencias autorizadas, referencias de resultados, cobertura y revisión. No rellenar campos ausentes. Primer alcance: lectura/refresco y acciones ya autorizadas; nuevas escrituras mínimas tras confirmar carencias. Polling y recarga tras confirmación inicialmente; eventos existentes como invalidación cuando se certifiquen.

| ID | Programa | Entrada, regla, actualización y salida |
|---|---|---|
| ES01 | Registro común | unir tareas, proyectos y referencias de entidades por ID y tenant; no deducir vínculos por título; al cargar/confirmar cambio reconstruir proyección; todas las vistas usan misma revisión |
| ES02 | Tablero | mapear estados canónicos a cinco columnas, preservar estados no equivalentes; mover tarjeta solo mediante transición empresarial autorizada; confirmar servidor, revertir fallo, recargar; mantener orden si existe soporte real |
| ES03 | Organizador | inspector con detalle real y formularios según entidad; guardar con versión/idempotencia y autorización; asignación válida; mantener borrador ante error del mismo tenant |
| ES04 | Relaciones | construir aristas desde dependencias explícitas, vínculo proyecto/cliente, responsable y resultado; no inventar causalidad; detectar ciclos cuando relación exige DAG; cambio de vínculo confirmado actualiza grafo |
| ES05 | Empresa en actividad | agrupar por departamentos reales y trabajo confirmado; separar previsto, en marcha y terminado; múltiples tareas por responsable, nunca convertirlo en presencia humana o instancia permanente |
| ES06 | Empresa 360 | contar por ámbito y cobertura, progreso = completadas/total definido si denominador >0; separar avance de tareas de entrega verificada; reutilizar CM01–06 cuando semántica coincide |
| ES07 | Jornada | normalizar intervalos con fecha y zona; packIntervals para solapamientos; mostrar eventos reales y planificación por carriles; cursor de fecha/hora solo consulta; sin histórico disponible no simular pasado |
| ES08 | Selección transversal | selección tipo+ID, filtros por empresa/proyecto/cliente/responsable; resolver vacío sin ampliar; propagar a timeline, tablero, grafo e inspector; restaurar selección segura tras refresco |
| ES09 | Resultados y decisiones | asociar recibos verificables y peticiones vigentes; detalle y navegación al circuito existente; no aprobar mediante drag, no marcar ejecución exitosa por editar etapa; coordinar CM02/04 |

### Semántica del Kanban
Pendiente: queued/scheduled distinguibles, no equivalen a ejecución. En curso: running confirmado o trabajo humano explícitamente iniciado; diferenciar ambos. Revisión: solo revisión empresarial real, no inventar estado a partir de failed. Aprobación: waiting_approval con petición válida; waiting_input exige información, no aprobación. Completado: cierre confirmado; efecto externo separado. Paused/failed/cancelled/outcome_unknown deben conservar etiqueta y acciones específicas, sin forzar su equivalencia con las cinco etapas. Si entidad no tiene transición permitida, tarjeta de solo lectura y explicación contextual. Arrastrar una tarea humana planificada puede cambiar organización cuando exista contrato; arrastrar un trabajo ejecutado por runtime no lo ejecuta ni certifica. Reordenar y mover son operaciones distintas. Revisar modelos con MT06 antes de decidir persistencia.

## Reglas de impresión y actualización
| Hecho | Impresión |
|---|---|
| Nueva tarea confirmada | tarjeta en su etapa, inspector seleccionado, conteo actualizado, timeline solo si fecha conocida |
| Cambio de responsable | tarjeta y detalle actualizados, carril y departamento correctos, sin duplicar tarea |
| Proyecto vinculado | relación explícita en grafo, filtro y cartera |
| Inicio confirmado | En curso y hora real si disponible |
| Horario previsto | barra «Previsto», no punto de actividad real |
| Solicitud de autorización | tarjeta «Necesita tu autorización», abrir decisión exacta |
| Resultado incierto | «Todavía no puedo confirmar el resultado», sin botón de repetir indiscriminado |
| Cierre confirmado | Completado; mostrar entregable únicamente si existe vínculo verificable |
| Sin fecha | «Sin fecha» en inspector y agrupación aparte, nunca inventar intervalo |
| Fuente parcial | cifra acotada o «Información incompleta», nunca cero global |
| Conflicto de edición | «Esta actividad ha cambiado. Revisa la versión actual», conservar borrador seguro |
| Fuente inaccesible | ocultar dato no autorizado; «No he podido actualizar el estudio» para error recuperable |
| Cambio de empresa | limpiar selección/datos y cargar nuevo ámbito antes de imprimir |
| Cliente sin vínculo | no añadir relación por coincidencia de nombre |
| Cursor pasado/futuro | «Actividad registrada» o «Planificado»; sin datos históricos, no reproducir estados ficticios |

Ejemplo de prueba integral futura: usuario crea una tarea humana con proyecto y responsable autorizados, servidor confirma ID y revisión, tarjeta aparece en Pendiente, timeline muestra horario si existe, grafo enlaza proyecto, Empresa 360 recalcula. Al recargar y abrir otra sesión autorizada se conserva. Al cambiar tenant no se ve. Si requiere autorización, mover a Completado no elude decisión. No se necesita un LLM para ninguna de estas actualizaciones.

## Lenguaje y simplificación
BusinessCommandStudio: ACME → nombre real; Entorno demo → retirar solo en modo real conectado; Game Master → Organizar; Observar → Consultar (permiso real independiente del modo); Reiniciar demo → solo laboratorio; Visualizador → Vistas del trabajo; Grafo → Relaciones; Digital Twin → Empresa en actividad; Empresa 360° se conserva. Inspector → Detalle; SOP → Procedimiento; Crear en la demo → Crear actividad solo con escritura real; Escenario local actualizado → Cambios guardados solo tras confirmación. Timeline → Jornada; Timeline multicapa → Jornada de trabajo; Datos e integraciones → Información necesaria (si hay datos reales); Tiempo simulado → Planificación o fecha consultada. No mostrar ACME, IDs demo, revisión interna o estado de ejecución bruto en producto.
Conservar una acción principal Nueva actividad cuando autorizada, pestañas de vistas y filtro de ámbito. Edición contextual al seleccionar. Eliminar reset y modo Game Master permanente del cliente real; preservar ampliar, zoom y plegar como controles discretos. No retirar navegación accesible ni controles necesarios. LAIA puede explicar decisiones en lenguaje empresarial, no narrar cada clic.

## Plan de implementación posterior, sin crear ramas aún
1. Proyección y lectura: model.ts separar fixtures del contrato real; BusinessCommandStudio.tsx incorporar carga y scope de sesión; auditar endpoints y modelos en MT06/10/11/07. Reutilizar servicios y no duplicar fuentes.
2. Tablero + inspector: Visualizer.tsx, Inspector.tsx, reducer UI y adaptadores; decidir mutaciones después de verificar permisos y transiciones. No crear un segundo sistema de tareas.
3. Relaciones y jornada: Visualizer.tsx, Timeline.tsx, funciones puras de layout; fuente de relaciones/eventos y calendario real antes de habilitar historial o edición.
4. Empresa 360 y presentación: compartir semántica con MT01 y MT12; mantener diseño y reglas de lenguaje.
5. Convergencia: App.tsx y connected-spaces.ts solo al superar aceptación; Preview conserva fixtures aislados.
Pruebas exigidas: creación/edición persistente, dos tenants, cambio de sesión en vuelo, conflicto de versión, drag y teclado, rechazo de transición no autorizada, efecto incierto, 501+ tareas y paginación, filtro coherente con timeline, ámbito vacío, horarios solapados y medianoche/DST, sin fecha, dependencias cíclicas/fuera de filtro, actor desactivado, ausencia de fixtures y términos técnicos. Sin pruebas ejecutadas en esta auditoría.

## Cierre
Estudio es una aplicación operativa compuesta de 9 miniprogramas propuestos; no un catálogo de 34 workspaces ni editor creativo genérico. Se han inspeccionado componentes y contratos cliente; no se ha verificado despliegue, persistencia real de cada API candidata ni todas las rutas servidor. Ningún código funcional modificado. Siguiente MT03 Apps.
