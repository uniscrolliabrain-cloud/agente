# Seguimiento

- Último turno implementado: **009**.
- Último turno verificado: **001**.
- Próxima acción: turno **010**, [publicar la línea base reproducible](01-TURNOS-001-010.md#010--publicar-la-línea-base-reproducible).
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

Estados de turno `IMPLEMENTADO`, `VERIFICADO` y `BLOQUEADO`. En el recibo de implementación registra inspección, comando focal esperado y `NOT_RUN` si queda para Codex. Separa presupuesto esperado de medición real. Una prueba obligatoria pendiente permite seguir implementando dentro del bloque si el turno siguiente no depende de su resultado. El checkpoint queda abierto hasta reunir evidencia.

## Checkpoints Codex

| Turno | SHA verificado | Estado | Ejecución o enlace | Fallos y siguiente acción |
| --- | --- | --- | --- | --- |

Estados de checkpoint `PASS`, `FAIL` y `BLOQUEADO`. Para `PASS`, el SHA verificado debe cubrir todo el código del bloque y los resultados de todos sus controles obligatorios. Un commit posterior que solo incorpore el recibo conserva la referencia al candidato. Si se modifica código, configuración o pruebas del bloque, repite el checkpoint.

## Biopsia y cierre

En [CENSO.json](CENSO.json), conserva cada ID y añade evidencia a medida que se resuelve. Estados de cierre `CORREGIDO`, `SOLAPADO` con ID canónico, `DESCARTADO_CON_EVIDENCIA` o `EXCEPCION_APROBADA` por el founder. Conserva los pendientes y bloqueos con prueba, responsable y alcance. Que cierre un hallazgo no acredita automáticamente otro que comparte archivos.

El checkpoint 120 entrega el SHA candidato, pruebas, comparación de coste, riesgos y resultado de la reauditoría. El orden de ejecución termina en el candidato verificado. La promoción y el despliegue son acciones posteriores del founder.
