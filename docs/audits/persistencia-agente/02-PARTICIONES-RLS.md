# MT02 — Particiones físicas y RLS
Base dcc97e7a3980e40b80ffdf422c0aef23a9de771a. Análisis estático, NOT_RUN. No modificar campañas activas.
## Inventario declarado
records (1); cognition_v2_ (22): egress_quotas, egress_receipts, rag_refs, import_plans, import_receipts, attention, chat_runs, lane_locks, lane_slots, lane_usage, slow_jobs, sequences, events, cursors, inbox, objects, edges, revocations, deliveries, delivery_recoveries, snapshots, prompts. Opcionales: longitudinal_segments, voice_consents/locks/sessions/turns/receipts, cyber_cursors/inbox. Transversal: ag03_decisions, ag04_thread_state, ag04_receipts, ag08_errands, ag09_deliveries, ag10_conversations, ag10_messages (prefijo transversal_). Total declarado 38; no censo físico exhaustivo.
## Hallazgos
PA009 db-rls.ts assertRecordsRls: valida nombres y forma de políticas, no expresión canónica exacta. Probar drift sintético.
PA010 cognition/v2/rls.ts assertCognitionRls sí compara predicado exacto; preservar.
PA011 db-tenant.ts scanPartitions: consulta por tenant y concat/sort/slice; medir coste con N tenants, limit fijo.
PA012 scan elimina tenant físico; rastrear consumidores; preferir scanWithTenant cuando se reclama trabajo.
PA013 nextSequence(scope,kind) no compara directamente currentTenantScope; revisar autoridad de callers y Store.withRecordsTenant antes de declarar defecto.
PA014 tenantPrefixes es Set local; no usar como directorio durable. Código actual scanByStatusWithTenant ya evita depender de cache tras restart.
PA015 transversal/rls.ts applyTenantPolicy separado; comprobar transacción del caller y gate de arranque.
PA016 enableRls usa ACCESS EXCLUSIVE y backfill; operación de migración explícita, no defecto por sí mismo.
## Garantías existentes
tenant-scope.ts AsyncLocalStorage con copia congelada; TenantScopedStore rechaza scope incompatible; scanWithTenantCursor exige contexto de sistema; scanByStatusWithTenantCursor exige cursor físico completo; records RLS usa procedencia física y coincidencia de tenantId JSON; FORCE RLS y rol restringido; cognición verifica predicado canónico. No reimplementar.
## Pendiente
Censo de kinds y productores/consumidores, pruebas adversas y medición real. No afirmar vulnerabilidad ni cobertura exhaustiva sin reproducción.
