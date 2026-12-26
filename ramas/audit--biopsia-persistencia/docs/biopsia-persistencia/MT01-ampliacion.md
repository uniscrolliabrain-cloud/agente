# MT01 ampliación — segunda pasada estática profunda
Base c783baed391d7df8bb1568dbeaee0a914629a8f6. Continuación de MT01.md, no MT02.
Rutas relativas a apps/server/src salvo indicación. Sin acceso a métricas/SQL de producción; frecuencias son límites teóricos condicionados a flags, montaje y duración.

| ID | Prioridad | Evidencia | Diagnóstico |
|---|---|---|---|
| DB-027 | P0 | apps/web/src/App.tsx:112; hooks/useTasks.ts:15-35; api/tasks.ts:5; engine/routes.ts:89; engine/service.ts:1184-1210 | Polling global autenticado 3s descarga snapshot de hasta 3800 objetos para tareas/worker. |
| DB-028 | P0 | apps/web/src/App.tsx:114; hooks/useNotifications.ts:14-38; api/notifications.ts:13; engine/routes.ts:550-555 | Polling 8s usa snapshot completo en backend para notificaciones. Combinado con DB-001 y DB-027: hasta 56880 snapshots/día por sesión con todos activos; montaje de useWorkspaceData pendiente de confirmar. |
| DB-029 | P0 | engine/cognition/v2/workers.ts:8,36-98 | Cuatro loops por tenant, pausa 500ms tras éxito; cada uno DELETE expirados y UPSERT heartbeat aun ocioso. Hasta 1.382.400 sentencias de heartbeat/día/tenant en límite ideal; no son todas escrituras efectivas. Flags y número de procesos pendientes. |
| DB-030 | P1 | engine/service.ts:1049-1062,1184-1185 | Cada snapshot invoca ensure con dos INSERT ON CONFLICT DO NOTHING y resolución tenant aun cuando existe identidad. |
| DB-031 | P0 | engine/cognition/v2/runtime.ts:480-510; context.ts:430-465 | Durante streaming monitor 500ms lee snapshot, revalida referencias/autoridad y contexto. Preservar fail-closed; cuantificar N+1, no relajar revocación. |
| DB-032 | P1 | engine/cognition/v2/context.ts:309-313,324,388-396,415-426 | sourceGeneration usa dos COUNT(*) por tenant, repetidos en preparación/verificación. Cardinalidad no es versión monotónica general si existen cambios con mismo conteo. |
| DB-033 | P1 | context.ts:324-330,365-388; storage.ts:380-404 | Ranking DISTINCT ON de todas las revisiones del tenant, antijoin revocaciones con expansión de arrays JSON, scoring lexical y LIMIT tardío. Tras ello reautoriza candidatos y referencias secuencialmente; medir planes y roundtrips. |
| DB-034 | P1 | context.ts:394-396,411-419; prompts.ts:226-263; storage.ts:81-90 | Snapshot expira a 60s y prompt tiene expires_at, pero caducidad de lectura no implica eliminación física. Snapshot guarda segmentos renderizados completos y prompt envelope serializado; buscar GC global y conservación exigida por recibos. |
| DB-035 | P1 | context.ts:411-415 | Si existe longitudinal.resolveSegment, prepared omite ruta de reutilización de snapshots y llama getSnapshot. Confirmar configuración real; cada preparación puede insertar otro snapshot. |
| DB-036 | P1 | engine/service.ts:2485-2509,2560-2590 | Cuotas LLM recuperan hasta 1000 filas y filtran últimas 24h en JS; resumen mensual 2000. Además de transferencia, subcuenta cuando supera topes. |
| DB-037 | P1 | engine/service.ts:2515-2559 | Búsqueda global lee hasta 1500 objetos completos de cinco categorías y puntúa en JS; resultados antiguos fuera de límite nunca aparecen. |
| DB-038 | P1 | engine/service.ts:1070-1118 | systemContext cache indexada por owner, no tenant en clave visible; verificar identidad de owner y aislamiento. Filtra urgencias después de limitar a 50. Riesgo de resultados incorrectos y cache cruzada si owner compartido. |
| DB-039 | P1 | apps/web/src/hooks/useTasks.ts:15-35 | Intervalo sin busy/abort; si petición tarda más de 3s pueden solaparse y respuestas tardías sobrescribir recientes. No atribuir automáticamente a producción. |
| DB-040 | P1 | engine/observation/census.ts:41-134; engine/observation/scheduler.ts:39-80 | Censo ejecuta múltiples agregaciones secuenciales, repite DISTINCT ON de revisiones y varios conteos sin ventana; scheduler recorre tenants y regenera snapshot diario aunque no cambie. Flags pendientes. |
| DB-041 | P1 | engine/cognition/v2/runtime.ts:224-250; workers.ts:40-54 | Lane slow intenta insertar lock y SELECT FOR UPDATE aun sin turnos pendientes; comprobar coste en idle. |
| DB-042 | P1 | engine/cognition/v2/slow.ts:313-314,382 | Output JSON de Slow se escribe primero con digest y después de nuevo al completar; determinar si segunda escritura idéntica es necesaria para transición y recuperación. |
| DB-043 | P1 | index.ts:46-57; kernel/audit/store-store.ts:269-290 | Verificación de cadena de auditoría por tenant en arranque, páginas de 1000 con datos completos. Coste crece con histórico; verificar flags y duración. |
| DB-044 | P1 | index.ts:157-179,265-268 | Timer deferred 1s en entry index sin guard por processRole visible; callback de despacho devuelve deferred_dispatch_unwired. Investigar coste real de scan y si debe activarse. |
| DB-045 | P1 | index.ts:194-206,235-260 | Consumidores arrancan con lista obtenida de scan membership limitado a 100 y fallback local-user/system; verificar cobertura dinámica; purgas paralelas a otras rutas de mantenimiento. |
| DB-046 | P1 | engine/cognition/v2/longitudinal/memory.ts:168,219-259 | Segmentos longitudinales persistidos aparte; búsqueda puede traer hasta 4001 candidatos con texto. Existe borrado por fuente (no afirmar ausencia de retención). Medir redundancia con texto fuente y filtros. |
| DB-047 | P2 | engine/events/bus.ts:249-275 | Envelope permite 1 MiB por evento, publicación reserva recibo y conserva diario; riesgo de payload grande y crecimiento. No confundir recibo necesario con duplicación inútil. |
| DB-048 | P1 | engine/cognition/v2/legacy-backfill.ts:28-51,60-87 | Planes guardan entradas y metadata de importación, recibos adicionales y fuentes legacy intactas. Medir datos duplicados y lifecycle; no eliminar evidencias de migración. |

## Correcciones a la pasada inicial
- 22 CREATE TABLE en storage.ts, no 21; no es inventario total del sistema (longitudinal y otros módulos adicionales).
- El HNSW definido sobre columna nativa no coincide con expresión de la consulta JSON. No se ha demostrado doble almacenamiento ni uso del índice en producción.
- Los 400 snapshots de observación son resúmenes, no copias completas de cuadernos: el exceso es de lectura y reconstrucción.
- El heartbeat del worker de tareas es UPSERT de una misma fila, no 86400 nuevas filas; puede generar WAL y versiones muertas.
- Las escrituras heartbeat V2 son UPSERT y DELETE; no equivalen a crecimiento lineal del número de filas.

## Pendiente en diagnóstico (no solución)
Trazar todos los montajes de hooks y flags Fly, todas las DDL fuera de storage.ts y todos los DELETE/GC de V2. Validar evidencia con SQL de catálogo, pg_stat_statements y EXPLAIN; distinguir transferencia, almacenamiento activo, índices, TOAST, bloat y WAL. No se ha medido el tráfico ni se ha probado que todos los circuitos estén activos.