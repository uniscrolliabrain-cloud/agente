# Anexo de preservación del chat — contexto, cálculos, matices y trabajo pendiente

## Incidente comunicado por el fundador
Captura de Supabase: organización uniscrolliabrain-cloud, 1 proyecto, plan Free, ciclo 15 dic 2026–15 ene 2027; egress 35.206/5 GB (704%), database size 0.795/0.5 GB (159%), log ingestion 0.014/1 GB (1%), storage 0.001/1 GB (<1%), cached egress 0/5 GB. El fundador aclara que no usa Neon y atribuye el problema de transferencia a un error del UX al cargar. Esta declaración no es prueba instrumental del DSN ni del porcentaje de tráfico por ruta. No se consultó producción. Objetivo: diagnosticar antes de rediseñar, no parches aislados; preservar absolutamente todos los posibles defectos.

## Diagnóstico físico de solo lectura propuesto en el chat
No ejecutado. Desglosar tablas, índices, TOAST, registros muertos, categorías de records, datos legacy, pruebas, duplicaciones y distribución por tenant. No eliminar datos ni desactivar RLS.
```sql
SELECT schemaname AS esquema, relname AS tabla,
pg_size_pretty(pg_total_relation_size(relid)) AS espacio_total,
pg_size_pretty(pg_table_size(relid)) AS datos,
pg_size_pretty(pg_indexes_size(relid)) AS indices,
n_live_tup AS registros_estimados, n_dead_tup AS registros_muertos
FROM pg_stat_user_tables ORDER BY pg_total_relation_size(relid) DESC;
```
```sql
SELECT kind AS categoria, COUNT(*) AS registros,
pg_size_pretty(SUM(pg_column_size(data))::bigint) AS espacio,
pg_size_pretty(AVG(pg_column_size(data))::bigint) AS tamano_medio
FROM records GROUP BY kind ORDER BY SUM(pg_column_size(data)) DESC;
```
La segunda consulta mide payload, no totalidad física. Añadir catálogo, índices, pg_stat_statements y EXPLAIN; evitar extraer datos personales.

## Detalles y cifras de las respuestas visibles
- records: owner, kind, id, data JSONB, updated_at. Listado habitual 1000, escaneo hasta 50000 en rutas que lo permiten. 14 índices definidos contando PK (1), generales (3), eventos (4), roles (1), planes diarios (1), builds (1), tareas (2), HNSW (1). Medir instalación efectiva; embedding 768 dimensiones ~3072 bytes en representación vector float32, sin overhead, no tamaño JSON.
- 22 tablas V2 enumeradas en el chat (se corrigió un encabezado que decía 21): egress_quotas, egress_receipts, rag_refs, import_plans, import_receipts, attention, chat_runs, lane_locks, lane_slots, lane_usage, slow_jobs, sequences, events, cursors, inbox, objects, edges, revocations, deliveries, delivery_recoveries, snapshots, prompts. Prefijo cognition_v2_. No es inventario total, hay módulos adicionales.
- Snapshot agente: tareas 500, objetivos 200, monitores 200, ideas 200, memorias 2000, artefactos 500, notificaciones 200: 3800 objetos máximo, más identidad y worker. Workspace adicional recupera correo, calendarios, archivos, navegadores, acciones y actividad. Hook workspace cada 5s dos endpoints: máximo teórico 34560 peticiones/día. Tareas global 3s: 28800 snapshots/día; workspace 17280; notificaciones 8s:10800; combinado 56880 snapshots/día si todos activos, sin contar segundo endpoint workspace. Firmas comparadas tras transferencia. No son métricas medidas.
- Fan-out por tenant, ejemplo límite 1000: 1/10/100/1000 empresas pueden devolver desde SQL 1000/10000/100000/1000000 filas para límite global 1000. No medir memoria simultánea como suma: el código recorta progresivamente.
- Worker tareas intervalo base 1s: hasta 86400 intentos de heartbeat/día, UPSERT no nuevas filas necesariamente.
- Cognición cuatro lanes por tenant: projection, slow, delivery, receipts. Dos sentencias heartbeat cada 500ms tras éxito: techo ideal 1382400 sentencias/día por tenant; 10:13824000; 100:138240000; 1000:1382400000. Duración de trabajo reduce frecuencia. DELETE puede no borrar ninguna fila. Fly versionado declara cuatro persona tenants y worker embebido; 16 loops si todos habilitados, no demostrado efectivo.
- Monitor revocación durante Fast 500ms: 60 comprobaciones potenciales en 30s, no necesariamente completadas; guard impide solapamiento. Ver DB-031. No eliminar garantías.
- Circuito materializado: diario records/system-events, diario cognition_v2_events, segmentos longitudinales, snapshots, prompts, chat_runs, objects, inbox. No todos se generan cada turno ni son copias exactas. Doble diario confirmado para tenants habilitados; segmentación condicionada. DB-052/058/059.
- El usuario exige tratar latencia, almacenamiento, transferencia y trabajo ocioso como defectos de ingeniería, manteniendo determinismo y auditoría. Familias principales: filtrar después de leer; objetos completos; polling; fan-out global; retención sin compactación acreditada. Límites artificiales pueden ocultar datos; subir límites agrava consumo.
- Correcciones visibles: DB-010 deja de ser mera hipótesis de doble diario tras DB-052; HNSW no coincide con expresión de búsqueda JSON, pero doble vector físico no medido; backups locales excluyen DB externa; snapshots de empresa contienen resúmenes; los archivos binarios locales no son almacenamiento Supabase. DB-088 no tiene llamador confirmado en archivos de entrada revisados.

## Pendiente, no implementación
Mantener MT01 abierto: Store interno, transacciones, pool, RLS, índices, DDL, todos los DELETE/GC, flags efectivos Fly, cobertura de llamadas y montajes UX, medición física y reproducción de concurrencia/truncamiento. La inspección fue selectiva, no barrido exhaustivo de todo monorepo. MT02 solamente después de terminar diagnóstico: verificar, consolidar sin perder IDs y diseñar soluciones. Las cinco entregas fuente se conservaron byte por byte según hashes Git. Este anexo recupera contexto y cifras del chat, no se presenta como transcripción literal completa. No se modificó código funcional, main, Fly ni Supabase.

## Proveniencia de los documentos
Rama original audit/biopsia-persistencia; commits 7a0295b200a622d240d8f52e84d6b06abd62bcb4, dfef5f8daa7f77e77478429a59e48a8a4d4613fd, 90bdcb6ea367f7927a82659281cdf5164a362c99, c9541676992964986dc60963c2b5e624ae5ef797, b33734ecbf4edc60b34c78c4bb9b792734f4cbe1. No eliminar rama original.
