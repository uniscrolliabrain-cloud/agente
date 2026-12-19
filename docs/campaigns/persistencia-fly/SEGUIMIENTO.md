# Seguimiento

- Último turno implementado: **010**.
- Último turno verificado: **001**.
- Próxima acción: checkpoint Codex **010** sobre el SHA exacto del commit `PF-010`.
- Próximo checkpoint: **010**.
- Base de partida: `76df995b2540a46698214fe64c833cd8f2a6fdce`.

Actualiza el puntero al cerrar cada turno o checkpoint. GPT actualiza el último turno implementado y deja preparados los comandos. Codex actualiza el último turno verificado y el checkpoint. Actualiza los campos de arriba y añade solo la fila que corresponda. Para encontrar el commit del turno usa `git log --grep='^PF-NNN:'`; la fila se publica junto con el cambio y guarda el SHA de entrada.

## Turnos

| Turno | SHA de entrada | Estado | Pruebas y códigos de salida | Presupuesto frente a medido | Hallazgos o residual |
| --- | --- | --- | --- | --- | --- |
| 001 | `57297f64b980bf650237490c3c4fefbd279a0cb4` | VERIFICADO | [GitHub Actions 50499871145](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/50499871145) sobre `9174084f65a9d0e793c151b8e757eafe6e8adc4e`. Instalación frozen, typecheck, fixture B01 14/14 y Cognition 5/5, cero omitidos. `git diff --check` local pasó. | Dos empresas con 2 hilos, 1 membresía, 1 tarea y 2 eventos cada una. Segundo perfil sube solo los hilos ajenos de 2 a 32 y conserva las filas propias. | El runner local agotó disco. PostgreSQL 17 y typecheck se verificaron en Actions. El instrumental de SQL comienza en 002 y la primera medición de ese turno corresponde al checkpoint 010. |

| 002 | `319b5fe5411a5b0ef67c3f48d684f4f4d301fe63` | IMPLEMENTADO | NOT_RUN: `pnpm typecheck`; `pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=90000 tests/core-02/records-rls.test.ts` con B01_RLS_FIXTURE_URL desechable; `git diff --check` pendiente. | Esperado 7 consultas y 7 filas por operación agrupada, ambos perfiles; consulta adicional inducida debe fallar. Medición pendiente. | Instrumentación exclusiva de fixture en pg.Client.query, incluye control transaccional y RLS; sin cambios en db.ts ni captura de parámetros. |

| 003 | `0cda950fe976372fc7ac2b28a31ba2a4190dec37` | IMPLEMENTADO | PASS local: `corepack pnpm typecheck`; `git diff --check`; ruta funcional con PGlite. SKIP local: `tests/core-02/records-rls.test.ts` sin `B01_RLS_FIXTURE_URL`. NOT_RUN local: `B01_RLS_FIXTURE_URL=... pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=90000 tests/core-02/records-rls.test.ts` (requiere PostgreSQL 17 desechable; queda para CI). | Los dos perfiles devuelven el mismo contenido autorizado de empresa e hilo propio, con iguales consultas, filas SQL y bytes HTTP; la salida `PF-003 response budget` guarda dataset y versión de Node. Medición pendiente en PostgreSQL real. | Fixture ampliado con campos de tarea, hilo y conversación, y usuarios/membresías/registro de directorio; solo instrumentación de prueba con `installQueryBudget`; sin cambios en rutas ni coste de producción. |

| 004 | `4e427fedeb32617e6b508adc73fea9f77d93eba8` | IMPLEMENTADO | PASS local: `corepack pnpm typecheck`; `corepack pnpm verify:slice --only startup` (3/3 arranques válidos, 20 peticiones calientes cada uno, HTTP 200). PASS Node v24.22.1 local. NOT_RUN: repetición en Node 22 de CI. | `PF-004 startup budget` registra `fixtureMs`, `spawnToSocketMs`, `spawnToReadinessMs`, `spawnToFirstAuthMs` y fases derivadas; timeout de 20 s invalida la muestra. Local: socket 5350/2886/3221 ms, readiness 5435/2928/3263 ms, primera ruta autenticada 5876/3255/3632 ms; calientes p95 48/54/55 ms. | Traza `AGENTE_STARTUP_TRACE=1` opcional en `index.ts` (sin salida por defecto); paso `startup` en `verify:slice`; fixture preparado antes de spawn y cronometrado aparte. |

| 005 | `af86298ee56384f65e2c4162d14389d816640bcc` | IMPLEMENTADO | PASS local: `corepack pnpm typecheck`; `corepack pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=60000 --test-name-pattern="PF-005" tests/cognition-v2-workers.test.ts`. PASS Node v24.22.1 local. NOT_RUN: repetición en Node 22 de CI. | `PF-005 idle budget`: ventana/cadencia explícitas (task 600 ms/100 ms; cognition 250–1200 ms/500 ms). Desactivado: 0 ticks y 0 consultas en ambos módulos. Cola vacía: task 6 ticks, 12 consultas; cognition 3 ticks por lane, 31 consultas. Job activo: 1 ejecución, 3 ticks, 13 consultas. | Contadores solo de fixture en `tests/cognition-v2-workers.test.ts`; no se añade instrumentación a `worker-entry.ts` ni `cognition-worker-entry.ts` para no crear coste en producción. |

| 006 | `7adda833753ed6d6f8c0efba4eb19b735285790c` | IMPLEMENTADO | PASS local: `corepack pnpm typecheck`; `corepack pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=60000 --test-name-pattern="PF-006" tests/cognition-v2-rag.test.ts`. PASS Node v24.22.1 local. NOT_RUN: repetición en Node 22 de CI. | `PF-006 cognitive fan-out`: mismo turno, `maxTokens=4000`, `maxRefs=10`. Perfil base (1 fuente ajena) y expandido (16) dan 25 consultas, 12 filas, 1 candidato, 1 ref, 276 bytes y `trust=untrusted_data`; proveedor 0.001 ms y datos 46/30 ms (locales). | Observador opcional `runtime.context.observe` en `context.ts`; nulo en producción. Proveedor de embeddings simulado; no demuestra proveedor real. |

| 007 | `a5b962d5cd1ba987ad73f4a5f81f596e7ef44fa4` | IMPLEMENTADO | PASS local: `corepack pnpm typecheck`; `tests/persistence.test.ts` 2/2. SKIP local: `tests/core-02/records-rls.test.ts` sin `B01_RLS_FIXTURE_URL`. NOT_RUN: ensayo PostgreSQL 17 del subtest de saturación (queda para CI). | `PF-007 pool saturation` registra esperas, máximo de conexiones activas/en cola, cancelación por `statement_timeout` y recuperación A/B/A. Presupuesto esperado: pool 5, concurrencia 8, `maxActive<=5`, `maxWaiting>=1`, `active=0` al final; medición pendiente. | Instrumentación opcional `instrumentPool: true` en `db.ts`; producción abre el pool sin envoltorio. |

| 008 | `22e815548782d89cad02ce9e5ed2570bdbe34912` | IMPLEMENTADO | PASS local: `corepack pnpm typecheck`; `corepack pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=90000 --test-force-exit tests/gates/store-list-baseline.test.ts` 3/3; `corepack pnpm test:presupuestos`. NOT_RUN: job CI remoto. | Censo observado en el SHA de entrada: 159 llamadas `Store.list`/`TenantScopedStore.list` (field 85, traversal 45, aggregate 25, identity 4). Nueva lectura amplia inducida, consulta SQL extra inducida, movimiento de líneas y reducción de línea base verificados. | Gate AST con TypeScript en `tests/gates/store-list-baseline.test.ts` y línea base `tests/gates/store-list-baseline.json`; script `test:presupuestos` integrado en `ci.yml`; latencia sigue fuera del gate. |

| 009 | `c9f706f30f9cdea9d3e83c4a9902b19b02ff15a2` | IMPLEMENTADO | PASS local: `corepack pnpm typecheck`; `corepack pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=90000 --test-name-pattern="PF-009" tests/vertical-slice-postgres.test.ts`; `corepack pnpm verify:slice --only volume`. PASS Node v24.22.1 local. NOT_RUN: repetición en Node 22 de CI. | `PF-009 volume trend`: propios 2→8→32 hilos: lista devuelve 2/8/32 con 1 consulta y bytes 339/1353/5455; ajenos 2→16→64 con propios fijos en 2: lista, hilo y directorio constantes (1 consulta, 2 filas, 355 bytes), `foreignRises=[]`. | Curvas con PGlite de fixture; endpoints reales de empresa e hilos; paso `volume` en `verify:slice`; motor PostgreSQL 17 queda para el checkpoint. |

| 010 | `d5017e0b97be5e3555c2595aae8daa6378de2397` | IMPLEMENTADO | PASS local: `corepack pnpm typecheck`; `corepack pnpm pf:baseline`; `git diff --check`. NOT_RUN: checkpoint Codex sobre el SHA exacto del commit `PF-010` y ensayos PostgreSQL 17 del fixture B01. | Línea base publicada: 159 llamadas `Store.list`/`TenantScopedStore.list` (identidad 4, campo 85, agregado 25, recorrido 45); presupuestos, datasets y mediciones por perfil en la sección siguiente. | Clasificación con bloques de destino y gaps con turno y prueba; evidencia añadida a H31 en `CENSO.json`; sin cambios de contrato ni de producción. |

Estados de turno `IMPLEMENTADO`, `VERIFICADO` y `BLOQUEADO`. En el recibo de implementación registra inspección, comando focal esperado y `NOT_RUN` si queda para Codex. Separa presupuesto esperado de medición real. Una prueba obligatoria pendiente permite seguir implementando dentro del bloque si el turno siguiente no depende de su resultado. El checkpoint queda abierto hasta reunir evidencia.

## Checkpoints Codex

| Turno | SHA verificado | Estado | Ejecución o enlace | Fallos y siguiente acción |
| --- | --- | --- | --- | --- |

Estados de checkpoint `PASS`, `FAIL` y `BLOQUEADO`. Para `PASS`, el SHA verificado debe cubrir todo el código del bloque y los resultados de todos sus controles obligatorios. Un commit posterior que solo incorpore el recibo conserva la referencia al candidato. Si se modifica código, configuración o pruebas del bloque, repite el checkpoint.

## Línea base reproducible (turnos 001–010)

**SHA.** Base de partida `76df995b2540a46698214fe64c833cd8f2a6fdce`; censo histórico `26c02d6c42276d393ecd8e0d47b2a2c78eaa4901`. El SHA candidato del bloque es el commit `PF-010` (`git log --grep='^PF-010:' --format=%H -1`); los SHA de entrada de cada turno están en la tabla de Turnos. Rama: `campaign/persistencia-fly/secuencial`.

**Versiones observadas.** Local: Node `v24.22.1`, pnpm `11.19.0`. CI: Node `22` (`v22.24.0` en el run de 003), `postgres:17-alpine`, PGlite `@electric-sql/pglite ^0.3.14`. El typecheck exige Node `>=22.6.0`.

**Comandos de reproducción (sin DSN ni red productivos).**

```bash
corepack pnpm install --frozen-lockfile
corepack pnpm typecheck
corepack pnpm test:presupuestos
corepack pnpm verify:slice --only smoke,startup,volume
corepack pnpm pf:baseline   # ejecuta test:presupuestos + smoke,startup,volume
```

Para el fixture PostgreSQL 17 (contenedor desechable, `postgres:17-alpine`, base `agntia_b01_rls_test`):

```bash
B01_RLS_FIXTURE_URL=postgresql://postgres:local-fixture-only@127.0.0.1:55432/agntia_b01_rls_test \
  corepack pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=90000 tests/core-02/records-rls.test.ts
```

El test imprime `PF-003 response budget` y `PF-007 pool saturation`; cualquier consulta extra induce `SQL budget exceeded` (probado también de forma aislada en `tests/gates/store-list-baseline.test.ts`). En CI, `b01-rls-fixture.yml` ejecuta este fixture con PostgreSQL 17 y `ci.yml` ejecuta `pnpm test:presupuestos` en el job `unit`.

**Dataset, concurrencia, presupuesto y mediciones por perfil.**

| Medición | Dataset y concurrencia | Presupuesto | Medido (fixture local) | PostgreSQL 17 / CI |
| --- | --- | --- | --- | --- |
| Línea base y respuesta (001–003) | 2 empresas sintéticas, 2 hilos propios, 1 membresía, 1 tarea y 2 eventos; perfil base con 2 hilos ajenos y expandido con 32; operación serial. | Operación agrupada: 7 consultas y 7 filas (6 dentro de la transacción + 1 de control); ambos perfiles con igual contenido autorizado, consultas, filas y bytes HTTP; consulta extra debe fallar. | Funcional PASS con PGlite; `PF-003 response budget` pendiente de emisión real. | NOT_RUN local (SKIP sin `B01_RLS_FIXTURE_URL`); pendiente checkpoint/CI. |
| Arranque (004) | 3 arranques fríos y 20 peticiones calientes autenticadas por arranque; `timeoutMs=20000` invalida la muestra. | 3/3 muestras válidas; HTTP 200 en readiness, login y primera ruta `/api/agent`. | Node 24: socket 5350/2886/3221 ms; readiness 5435/2928/3263 ms; primera ruta 5876/3255/3632 ms; calientes p95 48/54/55 ms, 200. | NOT_RUN en Node 22 de CI. |
| Actividad ociosa (005) | 1 tenant; task worker ventana 600 ms cadencia 100 ms; cognition worker 250–1200 ms cadencia 500 ms; 0 vs 1 job activo. | Desactivado: 0 ticks y 0 consultas. Cola vacía: ticks medidos. Job activo: 1 ejecución. | Desactivado: 0/0 en ambos módulos. Cola vacía: task 6 ticks/12 consultas; cognition 3 ticks por lane/31 consultas. Job activo: 1 ejecución/3 ticks/13 consultas. | NOT_RUN en Node 22 de CI. |
| Fan-out cognitivo (006) | 1 fuente propia y 1 vs 16 fuentes ajenas; mismo turno, `maxTokens=4000`, `maxRefs=10`; operación serial. | Mismos candidatos, refs, bytes y decisión de autoridad en ambos perfiles; proveedor separado de datos. | Base y expandido: 25 consultas, 12 filas, 1 candidato, 1 ref, 276 bytes; `trust=untrusted_data`; proveedor simulado 0.001 ms; datos 46/30 ms. | NOT_RUN en Node 22 de CI; proveedor real no probado. |
| Saturación del pool (007) | Pool máximo 5; concurrencia 8 transacciones con ámbitos A/B; cancelación con `statement_timeout=50ms`; recuperación A/B/A. | `maxActive<=5`, `maxWaiting>=1`, `maxWaitMs>0`, `active=0`, `waitingCount=0` al final; sin fuga de contexto. | Instrumentación lista; `PF-007 pool saturation` pendiente de emisión real. | NOT_RUN local (SKIP sin `B01_RLS_FIXTURE_URL`); pendiente checkpoint/CI. |
| Censo de lecturas amplias (008) | 159 llamadas resueltas por TypeScript a `Store.list`/`TenantScopedStore.list` en `apps/server/src` (sin tests). | Línea base exacta por fichero, función, receptor, argumentos y tipo; nueva lectura o consulta extra inducida fallan. | Identidad 4, campo 85, agregado 25, recorrido 45; gate 3/3 PASS; movimiento de líneas conserva censo; reducir llamada exige reducir línea base. | Gate integrado en `pnpm test:presupuestos` (job `unit` de CI). |
| Tendencia en volumen (009) | 4 tenants; propios 2→8→32 con ajenos fijos en 2; ajenos 2→16→64 con propios fijos en 2; rutas reales de directorio, hilo y lista de hilos. | Propios crecen en su respuesta; ajenos no cambian consultas, filas ni bytes; toda subida ajena llevaría ID, causa y dueño. | Propios: lista 2/8/32 ítems, 1 consulta, bytes 339/1353/5455. Ajenos: constante 1 consulta, 2 filas, 355 bytes; `foreignRises=[]`. | PGlite de fixture; repetición PostgreSQL 17 queda para checkpoint. |

**Clasificación de `Store.list` y bloques de destino.**

| Clase | Llamadas | Destino |
| --- | --- | --- |
| Identidad | 4 | [02/019](02-TURNOS-011-020.md#019--añadir-búsquedas-y-agregados-selectivos-donde-hagan-falta) (`findBy`), [05/043](05-TURNOS-041-050.md#043--resolver-membresías-selectivas), [05/048](05-TURNOS-041-050.md#048--sustituir-búsquedas-amplias-de-usuario); prueba `tests/gates/store-list-baseline.test.ts`. |
| Campo | 85 | [02/019](02-TURNOS-011-020.md#019--añadir-búsquedas-y-agregados-selectivos-donde-hagan-falta) (selector parametrizado); consumidores [05/049](05-TURNOS-041-050.md#049--cerrar-lecturas-de-administración-asignadas), [07/067](07-TURNOS-061-070.md#067--acotar-lecturas-de-proyectos-y-memorias), [09/083](09-TURNOS-081-090.md#083--separar-resumen-y-detalle), [10/095](10-TURNOS-091-100.md#095--servir-recibos-sin-censo-completo); prueba `tests/gates/store-list-baseline.test.ts`. |
| Agregado | 25 | [02/019](02-TURNOS-011-020.md#019--añadir-búsquedas-y-agregados-selectivos-donde-hagan-falta) (`countBy`/`exists`), [09/090](09-TURNOS-081-090.md#090--validar-proyecciones-y-recuentos-con-roles-vigentes), [10/099](10-TURNOS-091-100.md#099--medir-presupuesto-de-observación); prueba `tests/gates/store-list-baseline.test.ts`. |
| Recorrido | 45 | [02/020](02-TURNOS-011-020.md#020--acotar-paginación-y-detectar-truncamiento) (cursor, límite, truncamiento); consumidores [06/052](06-TURNOS-051-060.md#052--paginar-solo-trabajo-pendiente-en-reposo), [07/062](07-TURNOS-061-070.md#062--acotar-primera-página), [08/073](08-TURNOS-071-080.md#073--seleccionar-candidatos-por-tenant), [08/075](08-TURNOS-071-080.md#075--limitar-búsqueda-rag-y-catálogo-de-fuentes), [09/081](09-TURNOS-081-090.md#081--medir-carga-del-directorio), [09/082](09-TURNOS-081-090.md#082--sustituir-el-directorio-global), [10/093](10-TURNOS-091-100.md#093--acotar-refresco-y-reposo); pruebas `tests/gates/store-list-baseline.test.ts` y `PF-009`. |

**Gaps abiertos con turno y prueba.**

| Gap | Evidencia | Turno destino | Prueba |
| --- | --- | --- | --- |
| 4 lecturas de identidad sin selector dedicado | Censo PF-008 | 05/043, 05/048, 02/019 | `tests/gates/store-list-baseline.test.ts`; `tests/core-02/records-rls.test.ts` |
| 85 lecturas por campo y 25 agregados en memoria | Censo PF-008 | 02/019 y consumidores 05/049, 07/067, 09/083/090, 10/095/099 | `tests/gates/store-list-baseline.test.ts` |
| 45 recorridos sin cursor ni diagnóstico de truncamiento | Censo PF-008, curvas PF-009 | 02/020 y consumidores 06/052, 07/062, 08/073/075, 09/081/082, 10/093 | `tests/gates/store-list-baseline.test.ts`; `PF-009` en `tests/vertical-slice-postgres.test.ts` |
| DDL e `ANALYZE` en la apertura del Store | Inspección 001–010; presupuesto 002 | 011–012 | `tests/persistence.test.ts`; apertura del Store |
| Presupuesto de pool, espera y cancelación por rol | Arnés PF-007 | 017 | subtest `PF-007` en `tests/core-02/records-rls.test.ts` (PostgreSQL 17) |
| Medición real PostgreSQL 17 de PF-003 y PF-007 | SKIP local sin `B01_RLS_FIXTURE_URL` | Checkpoint 010 | `b01-rls-fixture.yml`; comando de la sección |
| Medición Node 22 de arranque, ociosidad y fan-out | PASS local en Node 24 | Checkpoint 010 | `verify:slice --only startup`; tests `PF-005`/`PF-006` en `test:presupuestos` |
| Latencia y proveedor real fuera de los gates deterministas | Presupuestos 004 y 006 | Benchmark; checkpoint 010 | `PF-004`/`PF-006`; sin gate de latencia |
| H31 del censo histórico pendiente de conciliación | `CENSO.json` H31 con `evidence_campaign` | Checkpoint 010 | Revisión Codex del bloque |

## Biopsia y cierre

En [CENSO.json](CENSO.json), conserva cada ID y añade evidencia a medida que se resuelve. Estados de cierre `CORREGIDO`, `SOLAPADO` con ID canónico, `DESCARTADO_CON_EVIDENCIA` o `EXCEPCION_APROBADA` por el founder. Conserva los pendientes y bloqueos con prueba, responsable y alcance. Que cierre un hallazgo no acredita automáticamente otro que comparte archivos.

El checkpoint 120 entrega el SHA candidato, pruebas, comparación de coste, riesgos y resultado de la reauditoría. El orden de ejecución termina en el candidato verificado. La promoción y el despliegue son acciones posteriores del founder.
