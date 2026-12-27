# MT02 — Identidad, persistencia y continuidad entre procesos
Fecha: 2026-12-13. Snapshot main: d074befceaafae7e5cee97aa9cd5cee1276af6e0. Continuación de [MT01](03-TRAZADO-NUCLEO-MT01.md). Lectura estática; sin ejecución de pruebas ni inspección de configuración productiva.

## Recorridos
| Origen | Consumidor | Contrato observado |
|---|---|---|
| app.ts 791–927 | resolveTenantPrincipal → runInTenantScope → authzMiddleware | JWT/sesión/enlace, membresía, empresa activa, rechazo de tenant discordante; DB no disponible devuelve 503. |
| tenant-scope.ts | AsyncLocalStorage | Copia congelada de tenantId y actorId; contexto por ejecución asíncrona. |
| PEP | PDP.currentContext → authz.ctx | Principal fresco; el PEP no decide por sí solo todos los permisos de recurso. |
| PDP | createHumanRoleResolver y getAgentRole | Usuario y membresía releídos, rol activo, permisos explícitos, allowedTools para ejecución. |
| TenantScopedStore | Store | Clave tenantId:owner; scope incompatible denegado; CAS, transacción y secuencias delegadas. |
| Store | PostgreSQL/PGlite | Transacción sobre conexión fijada; hooks postcommit; rollback conocido distinto de commit incierto. |
| Store RLS | withRecordsTenant → set_config local → políticas físicas | Partición ligada a transacción; roles efectivos y metadatos comprobados en arranque compartido. |
| TaskWorker | scanByStatusWithTenant → inRowTenant → claim | Empresa de clave durable, actor de assignedBy; comprobación de tenant declarado. |
| TaskWorker | guard(true) → checkpoint | Lease, identidad, binding de delegación y autoridad fresca; CAS de progreso. |
| AuthorityGate | createGatePorts → TenantScopedStore → enqueueOperation/createTask | Bundle fresco, digest, roles, política y tarea durable. |
| StoreAuditStore | Store.transaction → anchor CAS/hash | Cadena por empresa; migración explícita requerida en perfil RLS. |

## Descubrimientos
- **D011 — identidad transversal.** El contexto ALS acompaña a los servicios; no se deriva de la última empresa seleccionada cuando existe scope. Un contexto congelado no constituye una autorización por sí mismo.
- **D012 — autoridad fresca.** PEP valida contexto y PDP revalida identidad y permisos por recurso; el resolver humano comprueba usuario, membresía y cambios de rol. La puerta C5 tiene su propia decisión operativa y adaptadores; contrastar semántica con PDP al seguir el runner.
- **D013 — recuperación multitenant.** Worker conserva la partición física y reconstruye contexto con assignedBy. Perfil gobernado rechaza filas sin scope durable. No depende de la membresía primaria posterior.
- **D014 — dos CAS con semántica útil diferente.** compareAndSwap usa contención JSONB para condiciones parciales (lease/status, por ejemplo); compareAndSwapExact exige igualdad de snapshot y protege identidad. withWrite usa CAS exacto incluso si caller pide no usar CAS. No unificar mecánicamente.
- **D015 — atomicidad real.** Store.transaction reutiliza conexión por ALS; PostgreSQL fija cliente del pool; PGlite usa su transacción nativa. Las llamadas anidadas participan en la transacción existente, no son savepoints independientes. Conexión cerrada rechaza uso tardío. Diferencia rollback de resultado incierto. Hooks postcommit fallidos se registran, no deshacen commit.
- **D016 — RLS como segundo perímetro.** La clave lógica precede a RLS. Perfil compartido exige PostgreSQL, políticas y rol restringido. La función de partición reconoce claves compuestas y registros de control específicos; las filas ambiguas no reciben automáticamente un tenant. La activación V2 compartida sigue bloqueada en createApp (MT01). No inferir aislamiento productivo certificado.
- **D017 — tres identidades de almacenamiento.** Registros personales tenant:owner, compartidos empresariales tenant:tenant (getCompanySchema), y registros kernel bajo owner lógico kernel que TenantScopedStore prefija. StoreAuditStore usa tenant plano en no-RLS y tenant:tenant en RLS, exige attestation audit-migration/partition-v1. No confundir formatos ni aplicar prefijo dos veces.
- **D018 — fencing de tareas.** Worker vincula task id, tenant, solicitante, asignado, rol, origen humano y en gobernado entrada y fences SOP. guardEffect exige lectura fresca; renovación no resucita lease vencido. Checkpoint preserva binding y CAS lease/status. Esto protege progreso, no garantiza por sí solo exactly-once del proveedor.
- **D019 — frontera de evidencia de withWrite.** CAS y posterior historial/audit son llamadas separadas en el wrapper; no abre una transacción propia. Si caller no agrupa, un fallo del audit posterior no revierte escritura. Rastrear callers reales antes de clasificar defecto o proponer modificación.
- **D020 — caminos de consulta y mantenimiento.** TenantScopedStore conserva métodos con cursor físico total (updatedAt,id,owner) y métodos legacy que pelan owner; scanByStatusWithCursor no scoped y no RLS usa cache local de prefijos como filtro posterior. Determinar consumidores reales y si afectan recuperación/justicia. rawQuery/select delegan al Store, no añaden predicados de aplicación; seguir scope y consultas concretas.
- **D021 — procedimientos y autoridad.** GatePorts resuelve Procedure V2 antes de SOP histórico del mismo ID, fija digests de capacidades y rechaza procedimientos V2 que incluyan pasos con aprobación propia; SOP histórico usa su ejecutor para aprobaciones de pasos. Es diferencia de contrato actual, no razón para borrar patrimonio.
- **D022 — validación de inputs.** GatePorts valida JSON Schema cuando lo reconoce; si no detecta esquema, solo limita JSON plano/tamaño (longitud de string, no bytes exactos). Rastrear validadores reales de runner y paquetes para conocer garantía completa.

## Próximos recorridos
Seguir emisión durable y causalidad del EventBus, sinks, proyectores, consumidores y replay. Después recorrer el AuthorityGate y CapabilityRunner completos hasta los efectos. Prioridades preliminares: conservar las fronteras y probar las conexiones reales; investigar D019/D020/D022 antes de elevarlas a defectos.

## Fuentes exactas
- [app.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/d074befceaafae7e5cee97aa9cd5cee1276af6e0/apps/server/src/app.ts)
- [tenant-principal.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/d074befceaafae7e5cee97aa9cd5cee1276af6e0/apps/server/src/tenant-principal.ts)
- [tenant-scope.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/d074befceaafae7e5cee97aa9cd5cee1276af6e0/apps/server/src/tenant-scope.ts)
- [db-tenant.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/d074befceaafae7e5cee97aa9cd5cee1276af6e0/apps/server/src/db-tenant.ts)
- [db.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/d074befceaafae7e5cee97aa9cd5cee1276af6e0/apps/server/src/db.ts)
- [db-rls.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/d074befceaafae7e5cee97aa9cd5cee1276af6e0/apps/server/src/db-rls.ts)
- [engine/authz/pep.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/d074befceaafae7e5cee97aa9cd5cee1276af6e0/apps/server/src/engine/authz/pep.ts)
- [engine/authz/pdp.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/d074befceaafae7e5cee97aa9cd5cee1276af6e0/apps/server/src/engine/authz/pdp.ts)
- [engine/authz/human-authority.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/d074befceaafae7e5cee97aa9cd5cee1276af6e0/apps/server/src/engine/authz/human-authority.ts)
- [engine/authz/with-write.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/d074befceaafae7e5cee97aa9cd5cee1276af6e0/apps/server/src/engine/authz/with-write.ts)
- [engine/worker.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/d074befceaafae7e5cee97aa9cd5cee1276af6e0/apps/server/src/engine/worker.ts)
- [engine/authority/adapters.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/d074befceaafae7e5cee97aa9cd5cee1276af6e0/apps/server/src/engine/authority/adapters.ts)
- [kernel/audit/store-store.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/d074befceaafae7e5cee97aa9cd5cee1276af6e0/apps/server/src/kernel/audit/store-store.ts)
