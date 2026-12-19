# Persistencia Fly — plan granular (sustituye el orden del README)

**Decisión del founder (19-dic):** base nueva y vacía en Fly Postgres. Supabase está bloqueado por cuota (HTTP 402) y no se migra ningún dato. Por eso **desaparece todo el trabajo de compatibilidad con datos antiguos**: backfills, dobles escrituras "por compatibilidad", exportación y restauración (AG10 tal como estaba), migraciones de legado. Los empleados se republican desde `clientes/agntia/personas/` con `pmv:agentes publicar`.

Los commits de Freebuff en `ag02-store-rls` (`68c4567c`, `3f67b923`) y `ag04-eventos-auditoria` (`57ea211d`, `a6191452`) **no se integran**: se hicieron sin misión y el backfill no es necesario con una base vacía.

## Reglas para cualquier agente
1. Una unidad por sesión. Partes de `origin/main` actualizado. Rama `pf/<unidad>` y PR contra main. Sin merge ni deploy.
2. Tocas **solo** los archivos de la unidad. Si necesitas otro, para y escríbelo en el recibo.
3. Antes de programar, copia al recibo el **presupuesto** de la unidad (consultas, filas, bytes). Después, mide con el arnés de U03 y anota el resultado real frente al presupuesto.
4. Pruebas: las de la unidad, y además `pnpm typecheck`, `pnpm test` y `git diff --check`. Nunca desactives ni borres una prueba.
5. Recibo en `docs/campaigns/persistencia-fly/recibos/<unidad>.md`, máximo 30 líneas: SHA, archivos, comandos con código de salida, presupuesto frente a medido, IDs del censo cerrados y pendientes.
6. Las unidades de cada fase van **en serie**. Solo se paraleliza donde lo indica la tabla de esa fase.

## Receta de sustitución (para las fases 2 y 3)
Cada llamada `db.list(owner, kind, ...)` se clasifica en **un** tipo y se sustituye así:

| Tipo | Señal en el código | Sustitución |
|---|---|---|
| A. Por id | `list(...).find(r => r.id === x)` | `db.get(owner, kind, id)` |
| B. Por campo | `list(...).find/filter(r => r.data.campo === v)` | `db.findBy(owner, kind, "campo", v, {limit})` (U01) e índice declarado en `FIELD_INDEXES` (U01) |
| C. Agregado | `.length`, recuentos, `map → Set` para agrupar | `db.countBy` o SQL `GROUP BY` dentro de `db.ts` |
| D. Recorrido legítimo | Proceso en segundo plano que de verdad recorre todo | `db.page(owner, kind, {cursor, limit})` en bucle con límite de lotes. **Nunca** en una petición HTTP |

Prohibido después de la sustitución: `list()` sin `limit`, filtrar en JavaScript lo que Postgres puede filtrar, y asumir que lo devuelto es "todo".

---

## Fase 0 — Producción viva en Fly (Claude o founder; necesita acceso a fly.io)
| Unidad | Qué | Hecho cuando |
|---|---|---|
| F0.1 | Crear el cluster Fly Postgres (plan Dev) en la región `fra`, con base de datos `agntiapro` | `psql` conecta desde la red interna de Fly |
| F0.2 | `fly secrets set DATABASE_URL=...` en `agntiapro-api` y `agntiapro-worker`, la misma URL en los dos. Quitar `DATABASE_CA_FILE` de `fly.toml` y `fly.worker.toml` si la conexión es interna sin TLS (o poner el CA de Fly). Guardar la URL en Doppler como `DATABASE_URL` (y eliminar `SUPABASE_DATABASE_URL` cuando nada lo use) | La API arranca y `/api/health` responde 200 en menos de 2 s |
| F0.3 | Desplegar main con `deploy.yml` | El SHA desplegado es igual a main |
| F0.4 | Crear el founder y el tenant `agntia`, y publicar a los siete: `pnpm pmv:agentes publicar --empresa=agntia --tenant agntia --email "<founder>" --confirmo` | Los siete aparecen en el chat de producción y responden |

## Fase 1 — Cimientos (en serie: U01 → U02 → U03 → U04)
| Unidad | Archivos | Cambio exacto | Pruebas |
|---|---|---|---|
| **U01** Primitivas del store | `apps/server/src/db.ts` y su test nuevo `tests/store-primitives.test.ts` | Añadir a `Store` y `TenantScopedStore`: `findBy(owner, kind, field, value, {limit})`, `countBy(owner, kind, field?, value?)`, `exists(...)` y `page(owner, kind, {cursor, limit})`, con `WHERE data->>$field = $value`. Añadir el registro `FIELD_INDEXES: Record<kind, field[]>` que crea al arrancar `CREATE INDEX IF NOT EXISTS ... ON records(owner, kind, (data->>'campo'))`. Valores iniciales: `users: email, authProviderId`; `tenant-memberships: userId, tenantId` | PGlite y Postgres real (`COGNITION_TEST_POSTGRES_URL`): devuelve lo correcto con 5.000 filas; 1 consulta por llamada; aislamiento por owner |
| **U02** Fin del truncado silencioso | `db.ts` (`list`, bloque `LIST_HARD_LIMIT`) | Si `list` se llama sin `limit` y alcanza el tope de 1000: en `NODE_ENV=test` **lanza** `STORE_LIST_TRUNCATED`; en producción, log `store.list_truncated` con `owner` y `kind`. No cambia la firma | Prueba con 1001 filas: lanza en test |
| **U03** Arnés de presupuesto | `tests/helpers/query-budget.ts` (nuevo) | `withQueryBudget(store, fn, {maxQueries, maxRows})`: envuelve `rawQuery`, `list`, `get` y similares, cuenta, y falla si se supera el presupuesto | Prueba del propio arnés |
| **U04** Gate de regresión | `tests/gates/store-list-baseline.test.ts` y `tests/gates/store-list-baseline.json` (nuevos) | El JSON contiene las 129 llamadas `.list(` actuales de `apps/server/src` (archivo:línea). El test falla si aparece una nueva o si sube el total. Cada unidad posterior **resta** sus entradas del JSON | El gate pasa en main y falla al añadir una `.list(` nueva |

## Fase 2 — Caminos calientes, una petición = presupuesto fijo (en serie)
| Unidad | Archivo:líneas | Tipo | Presupuesto | Pruebas mínimas |
|---|---|---|---|---|
| **U10** Login e identidad | `apps/server/src/users.ts` 73, 84, 94, 101 (`list`, `getByEmail`, `getByAuthProviderId`, `verifyCredentials`) | B | 1 consulta y ≤ 2 filas por llamada | 5.000 usuarios: el usuario 4.999 inicia sesión; email en mayúsculas; `authProviderId` duplicado → null. `list()` de admin paginado (líneas 192 y 200: `countBy role=admin`) |
| **U11** Membresías | `apps/server/src/engine/tenant.ts` 76, 127, 247 | B | 1 consulta | Usuario con 3 empresas; otro usuario no las ve |
| **U12** Fuentes RAG | `apps/server/src/rag-routes.ts` 26 (`limit: 20000`) | C | 1 consulta `GROUP BY sourceId`; filas = número de fuentes | 30.000 chunks y 12 fuentes → 12 filas |
| **U13** Estadísticas de clientes | `apps/server/src/admin-clients.ts` 110–113 | C | 4 `countBy` y 0 filas de datos | Recuentos exactos con más de 1000 por tipo |
| **U14** Hilos | `apps/server/src/threads-routes.ts` 70 | D en la ruta, con paginación | 1 consulta por página de 50 | 300 hilos: el cliente pagina y no se pierde ninguno |
| **U15** Proyectos y memorias | `apps/server/src/projects-routes.ts` 41, 72 | B/D | 1 consulta por página | Paginación y aislamiento |

## Fase 3 — Motor y procesos en segundo plano (en serie)
`engine/service.ts` tiene 30 llamadas: se trocea **por función**, una unidad por bloque. El agente lista primero las llamadas de su bloque con `grep -n "\.list" apps/server/src/engine/service.ts`, aplica la receta y resta las entradas del baseline.
| Unidad | Alcance |
|---|---|
| U20 | `service.ts`: tareas y objetivos (pausa de objetivos, líneas ~1880–1896: no omitir tareas fuera del límite → `page` hasta agotar, o `UPDATE ... WHERE` en SQL) |
| U21 | `service.ts`: barridos de SOP (~2730–2770): solo los tenants con trabajo pendiente, usando el índice `records_kind_status_idx`; cero consultas por tenant inactivo |
| U22 | `service.ts`: el resto de llamadas, en bloques de un máximo de 8 llamadas por unidad |
| U23 | `engine/business/graph.ts` (4): las validaciones de cardinalidad con `countBy`, nunca sobre una colección truncada |
| U24 | `kernel/subscribers/status.ts`, `turn-index-query.ts` y `thought-index-query.ts` |
| U25 | `engine/conversation.ts`, `engine/memory.ts` y `engine/model.ts` |
| U26 | `engine/events/sinks/store.ts`: quitar el fallback que lee 5001 eventos. Un solo diario de eventos (**decisión previa de Claude:** `cognition_v2_events` frente a `records/system-events`); con una base vacía se elimina la doble escritura sin migración |
| U27 | Resto de archivos con 1–3 llamadas: uno por unidad, en el orden del baseline |

## Fase 4 — Cierre
| Unidad | Qué |
|---|---|
| U40 | Baseline `.list(` en 0 o con excepciones justificadas (solo de tipo D en segundo plano) |
| U41 | Medición en Fly: arranque < 5 s, `/api/health` < 200 ms, login con 1 consulta, inactivo sin consultas periódicas por tenant sin trabajo |
| U42 | Reauditoría independiente del censo (`CENSO.json`): cada ID con disposición, según `CIERRE.md` |

Los prompts AG01–AG12 siguen siendo válidos como referencia del **porqué**. Este documento define el **qué y el orden**.
