# Registro íntegro de los 103 hallazgos de persistencia

Consolidación literal de los cinco documentos de MT01. Sin resumir, eliminar ni renumerar. Base auditada c783baed391d7df8bb1568dbeaee0a914629a8f6. Las entradas incluyen riesgos condicionados y solapamientos; no equivalen a 103 bugs independientes certificados. [Localizador individual y clasificación](biopsia-profunda/README.md).

<!-- Original: MT01.md; blob: 5c13e2a53c18ebd5bdcfedcc733b50f0e9099e67 -->

# MT01 — Biopsia forense de persistencia
Fecha: 2026-12-19. Base inmutable: c783baed391d7df8bb1568dbeaee0a914629a8f6.
Alcance: inspección estática de código vivo. Sin cambios funcionales, sin consultas ni modificaciones en producción. No atribuir los 795 MB ni los 35,206 GB a una causa sin medición. P0/P1 indican prioridad de investigación/corrección, no incidentes certificados.
Rutas relativas a apps/server/src salvo indicación.

| ID | Prioridad | Evidencia | Defecto/riesgo | Corrección a evaluar |
|---|---|---|---|---|
| DB-001 | P0 | apps/web/src/hooks/useWorkspaceData.ts:38-58; engine/service.ts:1184-1210; workspace.ts:450-483 | Polling 5s de dos snapshots completos para memorias y archivos; firma calculada después de transferencia; hasta 34.560 peticiones/día por hook activo y rápido. | Endpoints de proyección mínimos, carga por demanda, invalidación/versiones, medición por ruta. |
| DB-002 | P0 | db-tenant.ts:290-305; engine/worker.ts:163-178,334-347 | Fan-out secuencial RLS por tenant con límite por partición y recorte global posterior. Hasta N*limit filas por pasada; worker base 1s. | Descubrimiento durable de particiones con trabajo elegible y presupuesto global; conservar RLS y autoridad. |
| DB-003 | P1 | db.ts Store.list/listPaged/put y openStore | Tabla records polimórfica JSONB, lecturas completas y reescritura completa en upsert. Es un riesgo de amplificación, no defecto universal de JSONB. | Separar proyecciones calientes y columnas consultables; medir por kind, TOAST, índices y WAL. |
| DB-004 | P1 | db.ts openStore; engine/rag.ts:285-305,370-390 | HNSW sobre columna embedding, búsqueda ordena por cast de data->embedding; el índice nativo no acelera esa expresión. Duplicación física pendiente de verificar. | EXPLAIN y censo de columna nativa no nula; un único origen autorizado e índice coherente. |
| DB-005 | P1 | db.ts purgeOlderThan; engine/service.ts:635-664 | Rotación incluye system-events pero Store bloquea purga deliberadamente antes de compactación verificable. Acumulación sin compactación demostrada. | Checkpoints/replay certificados, retención explícita y archivo; no borrar evidencia. |
| DB-006 | P1 | engine/observation/snapshots.ts:45-47 | Recupera hasta 400 snapshots para devolver 30 por defecto. | Orden y límite SQL correctos, proyección de campos. |
| DB-007 | P1 | engine/observation/snapshots.ts:21-40 | Lee JSON completos de cuadernos, métodos y SOP para hashes y metadatos. | Digests/versiones persistidos o calculados sin transferir cuerpos completos. |
| DB-008 | P1 | engine/events/sinks/store.ts:224-235 | Fallback de agregación recupera hasta 5001 eventos. | Agregación SQL portable, degradación explícita. |
| DB-009 | P1 | engine/conversation.ts:750,770-771,1133 | Consultas conversacionales recuperan objetos enteros para tareas/acciones/uso LLM. | Proyección y agregación específicas. |
| DB-010 | P1 | engine/cognition/v2/storage.ts:31-90,115-131; engine/events/sinks/store.ts | Coexistencia de dos diarios; duplicación física y semántica pendiente de trazado y medición, no probada. | Inventario autoridad, fan-out, proyecciones y correspondencia por event_id. |
| DB-011 | P1 | app.ts:1494-1510 | GET conversación completa y PUT reescribe array de hasta 1000 mensajes. | Ruta incremental y revisiones idempotentes, preservando edición y compatibilidad. |
| DB-012 | P1 | engine/service.ts:1222-1240 | Detalle de una tarea carga listas de archivos, navegadores, eventos y artefactos para filtrar localmente; límite implícito puede ocultar coincidencias antiguas. | Consultas por IDs y taskId, índices y paginación. |
| DB-013 | P1 | engine/rag.ts:550-600 | Fallback recorre corpus paginado, filtra fuentes en JS y acumula candidatos completos con embeddings. | Predicados en SQL, búsqueda lexical/vectorial acotada, degradación con presupuesto y evaluación de recall. |
| DB-014 | P1 | engine/rag.ts:634-638 | stats carga hasta 20000 chunks completos, incluidos vectores, para contar; resultado aproximado. | COUNT y COUNT DISTINCT en SQL bajo mismo scope. |
| DB-015 | P1 | engine/memory.ts:457-478; engine/service.ts:666-678 | Retry de embeddings descubre owners a partir de chunks completos, luego vuelve a leer hasta 1000 chunks por owner para escoger 50 faltantes; los antiguos pueden quedar fuera. | Cola o consulta de faltantes con cursor, lotes y backoff. |
| DB-016 | P1 | engine/memory.ts:481-499; engine/service.ts:679-688 | Dedup cada 5 min: lee hasta 5000 memorias completas por owner, sin cursor en función; comentario sobre cubrir histórico no garantizado. | Huella normalizada, consulta de duplicados y cursor; proteger tombstones y semántica. |
| DB-017 | P1 | engine/worker.ts:216-222; db.ts put | Heartbeat persistido por tick, incluso ocioso, antes del guard ticking. Hasta ~86400 escrituras/día en condiciones ideales por proceso activo. | Heartbeat con cadencia independiente y coalescing, manteniendo detección de liveness. |
| DB-018 | P1 | engine/worker.ts:334-347,234-240 | Descubrimiento filtra estados pero elegibilidad temporal y actividad se filtran después; puede volver a traer futuras/no elegibles y saturar límite. | Predicado de elegibilidad en SQL e índice; pruebas de fairness y lease. |
| DB-019 | P1 | workspace.ts:450-483,284 | Snapshot live llama Google y cachea correos/eventos mediante upserts por elemento; una lectura puede provocar escrituras repetidas. | Separar sincronización de lectura, ETags/hash, upsert condicional, delta. |
| DB-020 | P1 | document-read-routes.ts:20-25 | Lee 51 Artifact completos para devolver seis campos, con filtrado de seguridad posterior. | Proyección SQL mínima sin saltarse PDP/fieldFilter. |
| DB-021 | P1 | engine/events/retention-purge.ts:10-30 | Constante 365 días para audit-entries sin uso en función y categoría ausente; política efectiva requiere trazado global. | Inventario de política por clase, compactación segura y prueba de cumplimiento. |
| DB-022 | P1 | engine/cognition/v2/storage.ts:34-85,326 | 22 tablas V2, objetos con revisión en PK y payload completo; riesgo de crecimiento por revisión, prompts, snapshots, diarios e inbox; no prueba de ausencia global de GC. | Medición por tabla/tenant, trazado de lifecycle, referencias y retención verificable. |
| DB-023 | P1 | engine/service.ts:537-594,635-662; db-tenant.ts:369-375 | Mantenimiento por minuto con escaneos globales y purgas por partición; DELETE RETURNING id transfiere IDs solo para contar (db.ts purgeOlderThan). | Batches, rowCount o conteo SQL, presupuesto e instrumentación; mantener aislamiento. |
| DB-024 | P2 | workspace.ts:288-318 | Sample mode recupera lista mail y filtra hilo/búsqueda en JS; truncamiento por límite implícito. | Predicados/paginación; menor prioridad si no se ejecuta en prod. |
| DB-025 | P1 | db.ts openStore | 14 índices definidos sobre records contando PK y vector; varios son generales sobre colección polimórfica; no afirmar redundancia ni que estén instalados. | pg_indexes_size, pg_stat_user_indexes, EXPLAIN, inventario de índices y coste de escritura. |
| DB-026 | P1 | engine/service.ts:700-713 | Descubrimiento de agent-settings hasta 5000 y filtro identity/lastIdeasAt posterior; refresco por owner. | Filtrar elegibilidad en SQL y programar sólo pendientes. |

## Medición MT02 (solo lectura)
- Confirmar deployment/flags/llamadores, frecuencias reales y proyectos Supabase. Inspección estática no acredita uso de cada ruta en producción.
- pg_stat_user_tables, pg_total_relation_size, pg_indexes_size, pg_stat_user_indexes; breakdown records por kind (COUNT y SUM(pg_column_size(data)), que no incluye todo overhead ni índices); medir tablas V2 y columnas vector.
- Medir pg_stat_statements si disponible (calls, rows, tiempo), payloads y frecuencia por ruta; EXPLAIN sin ANALYZE primero; no extraer datos personales.
- Confirmar consumidores de hook, ciclo de vida, autoridad de diarios, políticas efectivas de retention y mirrors. No desactivar RLS, borrar registros, ni desplegar cambios.
- Simular 1/10/100/1000 tenants con datos sintéticos, presupuestos y pruebas de aislamiento, replay, idempotencia.
- Consolidar causas, prioridades y propuesta en MT02. Los 26 son hallazgos candidatos de distinta certeza; varios comparten una causa y no deben convertirse en 26 parches independientes.


---

<!-- Original: MT01-ampliacion.md; blob: 884d485bea8e5a97f1723a6615d0c0f73da6390b -->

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

---

<!-- Original: MT01-profundizacion-03.md; blob: 045b5e4a76dfcbc879f4e0bdf7c1647ac2f0da9c -->

# MT01 — Profundización 03
Base: c783baed391d7df8bb1568dbeaee0a914629a8f6. Solo diagnóstico estático. Rutas relativas a apps/server/src salvo indicación.

| ID | Prioridad | Evidencia | Diagnóstico |
|---|---|---|---|
| DB-049 | P0 | fly.toml:29,48; fly.worker.toml:19,24; Dockerfile CMD; index.ts:62-65 | API sin role explícito usa all y task worker habilitado; worker dedicado también habilitado. Posible ejecución redundante según overrides reales. |
| DB-050 | P0 | fly.toml:35,48; app.ts:139-201 | Cuatro persona tenants configurados y worker cognitivo embebido activado. Si MULTI_TENANT_SHARED=true los persona tenants se desactivan. No afirmar estado efectivo de Fly. |
| DB-051 | P0 | index.ts:157-179,265-268; actions-deferred.ts:112-158 | Cada segundo consulta hasta 1000 acciones completas y filtra vencimiento/estado en JS; callback devuelve deferred_dispatch_unwired. Puede dejar pendientes antiguos fuera del límite; intervalo sin guard de concurrencia propio. |
| DB-052 | P0 | engine/cognition/v2/storage.ts:105-132; app.ts:194-203; engine/events/sinks/store.ts:43-60 | CONFIRMADA doble escritura de evento completo para tenants habilitados, en records/system-events y cognition_v2_events; doble contador y locks de secuencia por tenant. Compatibilidad intencionada, no eliminar sin migración certificada. Actualiza DB-010. |
| DB-053 | P1 | engine/metrics/collector.ts:17-52; engine/service.ts:2485-2490 | Cada métrica UUID y fila; cada registro de uso emite dos métricas adicionales. summary trae 10000 filas y falla si alcanza tope. Retención global no acreditada. |
| DB-054 | P1 | engine/feedback/scoring.ts:19-35; engine/cognition/v2/context.ts:332,416 | Cada cálculo de multiplicadores lee hasta 5000 feedback completos del tenant, filtra actor y agrega en JS; truncamiento puede sesgar pesos. |
| DB-055 | P0 | engine/cognition/v2/storage.ts:161-210 | Adquisición de lease hace INSERT y UPDATE; release otro UPDATE; batch incluso ocioso abre transacción, lee cursor, watermark y evento anterior completo para verificar digest. Amplifica coste de 500ms. |
| DB-056 | P1 | engine/cognition/v2/storage.ts:185-250 | Una transacción por evento por consumidor; vuelve a recuperar evento anterior completo y crea recibo inbox por evento procesado aun si handler no genera proyección. Verificar número de consumidores y política de compactación. |
| DB-057 | P1 | engine/cognition/v2/delivery-recovery.ts:15-46 | Loop recovery adquiere lease, lee cursor y consulta actores vencidos; actualiza cursor incluso vacío y libera lease. Coste idle comprobado en código. |
| DB-058 | P1 | engine/cognition/v2/human-turns.ts:62-83; longitudinal/memory.ts:145-192; storage.ts:129-131 | Texto humano guardado en dos diarios y segmentado/copied a tabla longitudinal cuando módulo habilitado. Segmentos pueden compartir contenido con fuente, validar proporción física. |
| DB-059 | P1 | engine/cognition/v2/prompts.ts:175-201,226-239; context.ts:394-396 | Prompt envelope persiste texto y mensajes completos además de snapshot renderizado; contenido conversacional/contextual repetido entre turnos. Distinguir evidencia obligatoria de copia materializable; medir bytes. |
| DB-060 | P1 | engine/cognition/v2/human-turns.ts:86-151 | recentCompleted trae eventos y llama resolve, luego readCompletedResponse que llama resolve antes y después; múltiples consultas y autorizaciones por par histórico, N+1 multiplicativo. |
| DB-061 | P1 | engine/cognition/v2/attention.ts:56-79 | Atención crea snapshot nuevo, resuelve referencias de nuevo y relee snapshot antes de persistir vista; otra copia de metadatos y trabajo de verificación. |
| DB-062 | P1 | notifications-stream.ts:89-129; engine/notifications-stream.ts:38-64 | Dos implementaciones de SSE que son polling de Postgres cada 3s; versión principal recorre páginas de 200 y reinicia al agotar, reautoriza antes y después. Confirmar rutas montadas y coexistencia con hook HTTP. |
| DB-063 | P1 | auth.ts:41-79; app.ts:844,885-887 | Ruta opaca lee sesión, usuario y potencialmente sesión otra vez para tenant. Multiplica consultas por polling; verificar rama JWT vs opaca y conservar revocación. |
| DB-064 | P1 | auth.ts:28-51 | Sesión genera fila con TTL siete días; expiración rechaza lectura pero no borra fila en esta ruta. Buscar GC central antes de concluir ausencia. |
| DB-065 | P2 | backup.ts:118-135; fly*.toml | Backup local excluye explícitamente Postgres remoto; descarta hipótesis de que este backup sea exportación periódica de Supabase. Mensaje de recuperación todavía menciona Neon, obsoleto según fundador. |
| DB-066 | P1 | kernel/graph/store-store.ts:124-125,168-169,200-215,363-365 | Pensamiento, índice por turno y actualización del objeto turno generan varias escrituras; list sobrelee hasta 5x para excluir índices históricos. Medir tamaños y necesidad de proyecciones. |
| DB-067 | P1 | engine/business.ts:100,184 | Fallback de datos de negocio recupera colección completa con límite implícito; verificar rutas reales y cobertura. |
| DB-068 | P1 | engine/cognition/v2/runtime.ts:501-506 | Consulta de tipos para refs devuelve todas las revisiones de IDs seleccionados y filtra revisión exacta en JS. El coste crece con revisiones aunque refs acotadas. |

## Resultado acumulado
68 hallazgos candidatos numerados, no 68 defectos independientes certificados. DB-052 confirma DB-010 y DB-051 profundiza DB-044. No se ha medido producción; el deployment declarado no prueba variables efectivas, máquinas ni versión desplegada. No se ha modificado código, Fly ni Supabase. El MT01 permanece abierto.


---

<!-- Original: MT01-profundizacion-04.md; blob: 34453c0f559e02a09913fdb6ffbbbaae67b5bb2f -->

# MT01 — Profundización 04: empresa, documentos y capacidades
Base c783baed391d7df8bb1568dbeaee0a914629a8f6. Inspección estática, sin modificaciones funcionales. Rutas relativas a apps/server/src. Los límites de Store.list son 1000 salvo override; los riesgos de integridad requieren fixture reproducible.

| ID | Prioridad | Evidencia | Diagnóstico |
|---|---|---|---|
| DB-069 | P0 | engine/business/graph.ts:389-422 | Cardinalidad de relaciones comprobada sobre lista de 1000 y filtro JS; relaciones antiguas fuera de límite pueden violar one-to-one/one-to-many aun con transacción. |
| DB-070 | P0 | engine/business/graph.ts:220-237 | Borrado de entidad recorre lista truncada de relaciones y elimina individualmente sin transacción explícita en método; riesgo huérfanos y borrado parcial. |
| DB-071 | P1 | engine/business/graph.ts:425-450,216-217 | Neighborhood trae entidades/relaciones completas (acotadas implícitamente), recorre todas por nivel y puede devolver grafo incompleto. |
| DB-072 | P1 | files.ts:222-279 | Importación con UUID nuevo aun si bytes idénticos; hash usado para integridad de intent, no dedup global. Archivos texto duplican contenido en disco y chunks JSON con embeddings; ingesta por fila y catch silencioso puede dejar parcial. No atribuir bytes del disco a Supabase. |
| DB-073 | P1 | files.ts:320-340 | Fill PDF lee 500 artifacts para dedup por parentId/source; no incorpora valores del formulario en clave, puede devolver resultado incorrecto al cambiar valores, duplicados concurrentes y antiguos fuera del límite. |
| DB-074 | P0 | rag-routes.ts:22-52; db.ts Store.list | GET sources recupera hasta 20000 chunks completos (incluidos texto y vector pese al tipo TS reducido) para agrupar por fuente; además recupera hasta 20000 registros rag-sources. Truncamiento distorsiona conteo. |
| DB-075 | P1 | threads-routes.ts:169-225; engine/response-revisions.ts:21-32 | Revisión de presentación guarda originalContent y cada contenido completo; toda serie del hilo reescrita por edición, hasta 2 MB; CAS transmite también estado anterior completo. Hasta 100 revisiones por mensaje. |
| DB-076 | P1 | threads-routes.ts:377-386; engine/cognition/v2/human-turns.ts:62-83 | Borrado del hilo elimina tres categorías y vínculo de automatización; no se observa revocación/retención cognitiva en esta ruta. Trazar política integral antes de afirmar datos huérfanos o borrado incompleto. |
| DB-077 | P1 | company-routes.ts:145-178 | Inicialización 64 páginas con autorización por página y una inserción por página; PUT guarda y devuelve bloques completos, no delta. Tiene guard de concurrencia y GET read-only, preservar. |
| DB-078 | P1 | company-routes.ts:181-220 | Bundle activo y copia histórica completa por revisión. Diseño de auditoría intencionado; medir repetición de IDs y ausencia/presencia de lifecycle global. |
| DB-079 | P1 | engine/agents/personas/actor-knowledge.ts:65-118 | Cada lectura profesional recupera seis JSON completos (context, instance, publication, staged, head, receipt), reparsea y canonicaliza; persona completa está en instance y plan (igualdad exigida). Confirmar frecuencia de invocación por turno y ahorro posible sin debilitar autoridad. |
| DB-080 | P1 | engine/capabilities/domain-publication.ts:58-80 | Lee publicación, bundle e histórico completos dos veces para detectar cambio de digest; medir coste de validación y snapshots, mantener consistencia. |
| DB-081 | P1 | engine/agents/personas/activation.ts:157-182 | Cambiar activación reescribe instance con persona completa, contexto profesional completo, head y añade receipt; amplificación de escritura y almacenamiento histórico. |
| DB-082 | P1 | engine/sop-triggers.ts:163-196 | Follow-up recupera conjunto de seguimientos, filtra abiertos, lee correo completo y busca respuesta por seguimiento; límite implícito puede ocultar coincidencias. |
| DB-083 | P0 | engine/service.ts:1880-1896 | Pausar objetivo recupera 1000 tareas y filtra después; tareas antiguas fuera del límite no se pausan; errores control se silencian y goal se guarda paused. Comentario afirma transacción pero método no la abre. |
| DB-084 | P1 | engine/service.ts:1985-2065,700-713 | Refresh ideas periódico usa workspace.snapshot (Google, caché y múltiples colecciones) aunque necesita correo/tareas/objetivos; escaneo truncado para detectar completadas y retirar ideas, coste ocioso y duplicados potenciales. |
| DB-085 | P1 | engine/rag.ts:466-474 | sources carga 20000 metadatos completos y reordena; removeSource sí borra chunks y fence transaccionalmente: hallazgo positivo, no afirmar falta de borrado RAG. |

## Resultado
85 entradas acumuladas, con solapamientos y riesgos pendientes. DB-069/070/083 son especialmente graves por impacto en invariantes, no solo latencia. No se ha ejecutado fixture, medido Supabase ni cambiado Fly. El MT01 continúa abierto.


---

<!-- Original: MT01-profundizacion-05.md; blob: 9bbdab127df28237e8d5a76faa2447665eb3821f -->

# MT01 — Profundización 05: barrido horizontal
Base c783baed391d7df8bb1568dbeaee0a914629a8f6. Rutas relativas a apps/server/src. Solo lectura estática; no es barrido exhaustivo de todos los archivos del monorepo.
| ID | Prioridad | Evidencia | Diagnóstico |
|---|---|---|---|
| DB-086 | P0 | users.ts:72-105 | Login y lookup email/proveedor cargan hasta 1000 usuarios completos, incluyendo hashes. Usuario fuera del límite no se localiza. |
| DB-087 | P1 | admin-tenants.ts:248-270 | Baja de tenant conserva datos y memberships deliberadamente; eliminación física delegada a operador. Buscar lifecycle complementario. |
| DB-088 | P1 | engine/reactions/engine.ts:115-165 | subscribeToBus repite últimos 200 eventos cada minuto sin cursor, entrega usa ID aleatorio/fecha. No se encontró invocación en app/index/service inspeccionados; no clasificar como activo sin trazado. |
| DB-089 | P0 | users.ts:119-154 | Reserva auth-provider-index con userId:null antes de guardar usuario y sin transacción explícita en método; nunca actualiza reserva en este método. Fallo intermedio deja reserva; email unicidad comprobada con lista truncada y carrera. Verificar callers y otros índices. |
| DB-090 | P1 | users.ts:188-197 | Borrado admin usa listado limitado para contar administradores y no agrupa comprobación/borrado en transacción explícita. Carrera o falso rechazo; índice proveedor no se elimina en método. |
| DB-091 | P0 | billing-routes.ts:65-91 | Facturas: carga eventos Stripe globales completos y filtra customer después; 1000 eventos de todos clientes limitan cobertura individual. Binding de autorización existe y debe conservarse. |
| DB-092 | P1 | billing-routes.ts:65-70 | Persiste objeto completo de webhook por evento; medir campos, retención y necesidad de conservar payload íntegro. |
| DB-093 | P1 | projects-routes.ts:41,70-85 | Listado completo de proyectos y creación escanea hasta 1000 memorias completas para enlazar por substring; segundo upsert. |
| DB-094 | P0 | projects-routes.ts:201-226,230-300 | PUT bloques verifica expectedUpdatedAt en JS (opcional), luego put sin CAS SQL visible; 500 bloques y objeto completo se reescriben. Vínculos también read-modify-write sin CAS. Riesgo lost updates. |
| DB-095 | P1 | admin-routes.ts:182-201 | Export audit limitado a 10000, sin indicador truncamiento; firma hash de tenant/fecha/conteo no vincula contenido exportado. No es prueba criptográfica de integridad. |
| DB-096 | P1 | admin-routes.ts:221-250 | Actividad rol lee 5000 tareas + 2000 eventos y filtra en JS; estadísticas verificación leen 5000 eventos y calculan tasa truncada. |
| DB-097 | P1 | admin-clients.ts:110-113 | Resumen cliente lee hasta 6700 registros completos (roles/SOP/tareas/files) para estadísticas; revisar proyecciones. |
| DB-098 | P1 | engine/leads.ts:328-392 | Leads y seguimientos escanean 2000 filas antes de filtrar ref y agrupar legacy; cobertura truncada. Aceptación tiene ID estable y fallback por get, pero legacy fuera del límite no se migra. |
| DB-099 | P1 | engine/service.ts:2730-2770; db-tenant.ts:290-305 | Cada minuto evaluación SOP puede recorrer 10 páginas de 200, con fan-out por tenant si RLS; filtra active después y barre followups por owner. Cursor durable existe, no confundir con falta de cursor. |
| DB-100 | P1 | engine/service.ts:2849-2888 | Descubrimiento de tenants reescanea registro global o itera RLS en cada invocación, topes 5000 y fallback 500; no prueba de cobertura completa. |
| DB-101 | P1 | engine/service.ts:2900-2928 | Alertas por tenant consultan tareas fallidas y settings globales limitados, luego filtran tenant/fecha; puede ocultar fallos y repetir fan-out por empresa. |
| DB-102 | P1 | engine/service.ts:2930-2960 | Mantenimiento por tenant lee solo 50 agent-settings, no cursor de owners en método; propietarios posteriores pueden quedar sin servicio. |
| DB-103 | P1 | engine/agents/runtime.ts:112-130 | Checkpoint final persiste por runtimeId y silencía fallo de escritura; retención no acreditada. No afirmar que instancia activa sea persistente. |

## Resultado
103 entradas acumuladas, no 103 defectos independientes. Los riesgos de concurrencia y truncamiento requieren fixtures; no se ha consultado Supabase ni Fly. Se conserva MT01 abierto.
