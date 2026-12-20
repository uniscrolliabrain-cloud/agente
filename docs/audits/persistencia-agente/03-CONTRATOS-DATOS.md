# MT03 — Contratos de datos
Base dcc97e7a3980e40b80ffdf422c0aef23a9de771a. NOT_RUN. Inventario parcial de consumidores, no censo exhaustivo.
## Catálogo
engine/tenant-records.ts RECORD_KINDS: platform (tenant-membership, tenant-state, users, sessions, signup-tokens, llm-usage); tenant (sops, business-records, business-entities, business-relations, agent-roles, build-specs, sample-pages, monitors, notifications); actor (memories, files, user-tenants, meta-hints, google-credentials); connection (rag-chunks, rag-sources); execution (actions, action-receipts, tasks, threads). 26. Convenciones system, tenant:t, tenant:u:actor, tenant:c:connection, tenant:e:execution; TenantScopedStore usa tenant:owner.
## Hallazgos estáticos
PA017 catálogo parcial; PA018 fallback tenant para desconocidos; PA019 recordOwner sin validación directa separadores/reservados; PA020 parseRecordOwner heurística legacy; PA021 assertRecordAccess no rechaza actorId ausente; PA022 no comprueba titularidad conexión/ejecución; PA023 planRecordMigration dedupe omite owner; PA024 journal opcional pese a comentario; PA025 applyRecordMigration read/put sin CAS; PA026 no compara id físico y payload; PA027 journal posterior a escritura; PA028 skipped omite missing/sin-id. Verificar callers y alcance antes de declarar vulnerabilidad.
## Consumidores comprobados
PA029 google-auth.ts L132-180 credentials/google (catálogo declara google-credentials), L211-237 system/oauth; conservar CAS y take.
PA030 engine/conversation.ts L1133 llm-usage leído por owner pese a scope platform declarado; L750 tareas sin límite explícito.
PA031 engine/service.ts L377,427,437,1016 agent-roles con tenantId y owner; reconciliar contrato sin migración ciega.
PA032 kernel/personas-bootstrap.ts L63,143 system/persona-instances fuera de catálogo; verificar compatibilidad RLS y autoridad.
PA033 files.ts L147-176,243 file-import-intents fuera de catálogo; preservar recuperación de archivos; L266 rag-chunks por owner, scope connection declarado.
PA034 engine/service.ts L1198-1205 fan-out de ocho lecturas; L1226-1239 carga colecciones para filtrar detalles; medir con fixture Fly.
PA035 engine/business/graph.ts L216,223,396,425 recorridos de entidades y relaciones; preservar invariantes cardinalidad y medir.
## Garantías
tenant-principal.ts valida membresía vigente, suspensión, identidad JWT y devuelve 503 ante fallo DB; fallback legacy explícito. No duplicar.
## Cierre
Agrupar PA017-035 en contratos de propiedad, migración segura, consultas acotadas y coherencia funcional; no convertir cada hallazgo en campaña. Censo completo de kinds deberá ser gate automatizado de la futura implementación, con símbolos dinámicos y SQL directo; no afirmar que se completó aquí. MT04 reconciliar los 120 encargos legacy con Termux y main.
