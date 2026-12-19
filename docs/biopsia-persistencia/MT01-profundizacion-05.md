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
