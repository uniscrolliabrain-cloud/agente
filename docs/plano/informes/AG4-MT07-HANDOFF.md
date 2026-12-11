# AG4 MT07 — Handoff acumulativo de convergencia
Fecha 2026-12-11. Candidato plano/ag4-empresa. Estado PARCIAL, NO CERTIFICADO. No merge ni despliegue.

## Inventario lógico y evidencia de commits
| ID | Mecanismo y fuente | Estado | Consumidor / propietario | Prueba y disposición |
|---|---|---|---|---|
| A4-01 | business-schemas: graph.ts, form-builder.ts, workspace/generator.ts, build-applier.ts, agency-bootstrap.ts, admin-routes.ts | parcial, claves owner/tenant divergentes | AG4 con AG1/AG2/AG5 | A20 PS3 abierto; comparar formato V1/V2, política RLS y precedencia legacy; sin migración F3 |
| A4-02 | C9 company-definition.ts cc8b11cc; diseño e6b2d823 y F8 347210aa | implementado sin consumidor productivo | AG4, AG2 C10, AG3 C1/C8, AG1 C7 | tests/contratos/company-definition.test.ts 8876bccf NOT_RUN; catálogo debe provenir de fuente autorizada |
| A4-03 | VIVA compileTenantDomain y compileEnterpriseDomain f3cea54 blob histórico | existente, propuesta descriptiva | AG4 | no reemplazar; preview cdc29bc8 y test 96fbc18d NOT_RUN |
| A4-04 | CORE12 bootstrap preservación registro/pipeline/personas 38a7265c | recuperado | AG4, provision-vertical-slice | tests/core-12/bootstrap-preservation.test.ts 86f9eea9 NOT_RUN; verificar locks/tx reales |
| A4-05 | CORE12 owner preflight b5eb3fc7 | recuperado | AG4 | tests/core-12/owner-preflight.test.ts b217b366 NOT_RUN; verificar PG17 y mocks antiguos |
| A4-06 | CORE13 actividad, cache y rutas 3461a704,2ce6259f,c7adbf7b | recuperado parcial | AG4 | tests/core-13/persona-scope.test.ts 0107c874 NOT_RUN; resolver scope RLS y tests legacy, PDP pendiente |
| A4-07 | FRACTAL/AGNTES mixed-organization, founder-organization, manifest, identity reconciliation, organization-instances, professional-profile | existente parcial | AG4 + AG2 | conectar publicación/descriptores revisados y perfiles durables; revocación y digest |
| A4-08 | tres clientes agency.json/team.json/sops.ts | existentes, no convertidos C9 | AG4 | fixtures preview sintéticos no son instalación real. 15 entradas profesionales, 36 asignaciones declaradas. Resolver referencias sin inventar revisiones |
| A4-09 | company-schedule.ts 7114ef20; agenda.ts 06d5f11f; parseCron existente | proyección pura sin ruta | AG4 / AG1 / AG5 | tests/contratos/company-agenda.test.ts 0349ed0b NOT_RUN; verificar DST, scope, límites, pins y suspensión |
| A4-10 | BuildApplier c8ae06e4 | fence parcial | AG4/AG1 | tests/contratos/build-applier-gate.test.ts 90503bad NOT_RUN; estado approved necesario, no prueba suficiente |

## Secuencia de cierre (no certificación por presencia)
1. Reconciliar candidato con main actual, revisar hunks de CORE12/13 y cambios concurrentes; no fusionar ramas ancestrales enteras. No editar ramas ajenas.
2. A20 PS3: determinar clave empresa bajo records RLS y TenantScopedStore; usar sesión, no owner primario. Probar graph/form/workspace/admin/bootstrap con dos empresas y V1/V2. Si filas históricas divergentes, mostrar conflicto y pedir F3; no copiar ni eliminar.
3. C9: montar resolución autorizada de revisiones/digests de componentes nativos, validar fuentes y posiciones y convertir las tres definiciones reales. No aceptar catálogo de cliente. Verificar determinismo y preview.
4. A12: AG1 proporciona aprobación durable exacta, principal/tenant y digest de plan; validar payload nativo por kind, transacción CAS y receipt/bus. Mantener sin conexión productiva mientras falte. No asumir rollback; compensación revisada si existe contrato.
5. Organización: resolver catálogo FRACTAL con IDs exactos; perfiles humanos revisados y sus revisiones; probar revocación, asignación, dos empresas; nunca permisos por puesto. AG1 tiene assignments/service.ts; AG2 atención y conocimiento (F26/F34/F35).
6. Agenda: resolver scheduleRef de C9 y SOPs versionados desde catálogo autorizado, con PDP y estado tenant fresco; verificar digest antes y después; route read-only, no scheduler. AG1 conserva dispatch, F2 principal/cron/email pendiente; AG5 presenta datos reales o unavailable.
7. Gates exactos del candidato: pnpm typecheck; web tsc; pnpm test; pnpm test:capacidades; pnpm test:arquitectura; siete audits del gate; pnpm verify:slice --only smoke; PG17 RLS real para persistencia, C11 timing si camino Fast. Registrar SHA, comandos y resultados; no usar PASS histórico. Sin green no merge. No A22 ni borrado.

## Handoff por carril
AG1 C7/approval/CAS/dispatch, assignments y RLS; AG2 C9 a C10 con perfil autorizado, sin acceso a pensamientos privados; AG3 referencias C1/C8 efectivas, no grants por registro; AG5 empresa/organización/agenda desde rutas autorizadas sin demo. AG4 conserva composición, compilación y esquema. F8 aprobada por founder; F2/F3 y demás decisiones reservadas no se presuponen.
