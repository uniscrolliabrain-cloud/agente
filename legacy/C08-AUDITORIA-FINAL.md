# C08 — Auditoría consolidada del candidato

Rol: auditor técnico, diagnóstico experimental y testing. **No se ha modificado
código, fixtures, esquemas, contratos ni configuración.** CODE permanece
READ_ONLY. Ningún despliegue ni efecto externo.

Publicado en `main` como commit único de documentación sobre el candidato
`6607b0c4`. El código, los fixtures, los contratos y la configuración de
`main` no cambian con este commit.

## 1. Contrato de medición

| Dato | Valor |
| --- | --- |
| SHA auditado | `6607b0c48e36403c97cb0ec58c03678291c712ee` |
| Árbol | limpio antes y después (`git status --porcelain` = 0) |
| Entorno | Node v24.22.1, pnpm 11.19.0 |
| PostgreSQL | 17.12 local, puerto 55432, base `cogtest` creada para el lote E |
| Bundle del candidato | `eb420fa655806dc0269a637e684b017ea47c46c22ce5847193b45081281d3ec5` |
| `main` / `integration/agntes` | `8257d669` / `c8909181`, sin tocar |

## 2. Cobertura real ejecutada

304 ficheros de prueba. Siete lotes cronometrados, **ninguno cancelado**.

| Lote | Ámbito | Ficheros | Pruebas | Pass | Fail |
| --- | --- | --- | --- | --- | --- |
| A | `trans0*` (TRANS00–06) | 69 | 283 | 229 | 50 |
| B | `cognition*`, `c05*` | 33 | 101 | 85 | 7 |
| C | `viva*`, `agntes*`, `acme*`, `vertical*` | 74 | 292 | 258 | 34 |
| D1 | mitad 1 del resto (incluye parte de `gate/`) | 63 | 331 | 327 | 4 |
| D2a | cuarto 3 | 34 | 137 | 132 | 0 |
| D2b | cuarto 4 | 29 | 174 | 166 | 8 |
| E | PG real (11 ficheros `*POSTGRES*`) | 11 | 34 | 30 | 4 |
| — | **Total** | **304** | **1352** | **1227** | **107** |

`gate/*` ejecutado además por separado: 28 pruebas, 25 pass, 3 fail. Esos 3
fallos son los mismos que aparecen en D1: **no se suman** al total.

Builds y auxiliares:

| Comando | Exit | Lectura |
| --- | --- | --- |
| `pnpm typecheck` | **0** | 0 errores |
| `pnpm build:server` | **0** | dist generado |
| `pnpm --filter @agente/web build` | **0** | 6,00 s; aviso de chunks > 500 kB |
| `pnpm test:browser` | **1** | 1 prueba, fallo **de entorno** (ver §7) |

## 3. Resolución de las inconsistencias de mediciones anteriores

| Afirmación previa | Estado ahora |
| --- | --- |
| "1358 pruebas, 1220 pass, 101 fail" | **Parcial y mal contada**: la ejecución se cortó a 280 s con 25 pruebas sin completar. Cifra correcta: **1352 ejecutadas, 1227 pass, 107 fail, 0 canceladas**. |
| "101 fallos" | Ahora 107: al completar D2b aparecen 8 fallos de vistas/workers que antes quedaron cancelados. |
| D-02 "el catálogo FRACTAL no está registrado" | **Corregido**: el módulo *sí* se resuelve (`registry.get` no falla); lo que falla es la autorización del despacho (`result.status === "forbidden"` para todas las vistas). Mecanismo distinto. |
| D-05 "idempotencia con duplicados (3)" | **Corregido**: los 3 fallos del gate son el **mismo contrato de capacidad** que TRANS01, no lógica de idempotencia. |
| "44 fallos trans01 son fixtures" | Sostenido y acotado: 39 incidencias son `ZodError` del contrato de capacidad; el resto de ese lote requiere atribución individual (no demostrada). |
| "suite completa" | Nunca fue completa hasta ahora. |

## 4. Diagnóstico causal

### D-01 — Contrato de capacidad no satisfecho por fixtures (50 incidencias)

- **Severidad:** alta. Afecta TRANS01 completo y el gate de idempotencia.
- **Reproducción:** `pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=60000 tests/trans01-approval-binding.test.ts`
- **Error:** `ZodError` `path:["name"]` *expected string, received undefined*; `path:["kind"]` *Invalid option, expected one of "tool"|"skill"|"sop"|"composite"*; `path:[…]` *expected boolean, received undefined*.
- **Productor:** `apps/server/src/engine/execution/capability-runner.ts:130`
  `const validated = capabilityContractSchema.parse(capability);` (repetido en `:138` y `:153`).
- **Contrato:** `packages/domain/src/capability.ts:24-29` — `name` obligatorio, `kind` enum cerrado.
- **Observado:** el fixture (`tests/trans01-approval-binding.test.ts`, `seedApproval`/`step`, líneas ~60-101) usa `kind: "email.send"` y omite `name`. La prueba muere en el `parse`, antes de ejercer la garantía de aprobación.
- **Causa:** incompatibilidad de fixture con contrato endurecido. **No** demuestra que la aprobación esté rota.
- **Propuesta:** completar fixtures (`name`, `kind:"tool"`, booleanos requeridos). Reejecutar A y el gate; si bajan de 50/3 a ~0, queda demostrado.
- **Verificación:** `trans01-*` completo + `tests/gate/idempotency-execution.test.ts`.

### D-02 — Despacho de vistas ACME devuelve `forbidden` (30 incidencias)

- **Severidad:** alta.
- **Reproducción:** `tests/acme-queries.test.ts` (25), `tests/acme-view-specs.test.ts` (5).
- **Error:** `assert.equal(result.status === "forbidden", false)` → `actual: true, expected: false`; y `AssertionError: sin envelope para acme-clientes/resumen` en las de especificación.
- **Observado:** el módulo existe en el registro (la aserción `assert.ok(module)` pasa); es `dispatcher.dispatchQuery(...)` quien responde `forbidden` para las 21 vistas.
- **Causa:** **hipótesis principal**: la ruta de autorización endurecida exige membership/tenant resuelto y el contexto sintético de la prueba no lo aporta; el despacho falla cerrado. Alternativa: el registro de vistas se construye sin las políticas que el despachador espera.
- **Propuesta:** instrumentar `dispatchQuery` (motivo del deny) y comparar con `workspaces-tenant` (D-05), que falla en la misma familia de autorización. Muy probablemente **una sola causa** explica ambos.
- **Verificación:** `acme-queries`, `acme-view-specs`, `workspaces-tenant`, `views-route`, `view-envelope`.

### D-03 — `runtimeOutcome` ausente en proyección Slow (7 incidencias)

- **Severidad:** alta. Lote B: `cognition-v2-runtime-outcome` (3), `ontology` (1), `memory-attention` (1), `http` (1), `c05-role-revocation` (1).
- **Reproducción:** `tests/cognition-v2-runtime-outcome.test.ts`
- **Error:** `:29` `actual: undefined, expected: true` al buscar el registro con `runtimeOutcome.jobId`; `:56` `ZodError: expected object, received undefined` en vez de `/INVALID_PROPOSAL_AUTHORITY/` (el `outcome` ya es `undefined`, la prueba no llega a la garantía).
- **Productores:** `engine/cognition/v2/runtime-outcome.ts`, `projector.ts`, `slow-observation.ts`, `graph.ts`, `runtime.ts` (8 ficheros mencionan `runtimeOutcome`).
- **Causa:** **hipótesis pendiente**, no demostrada. El flujo `queue.tick → projector.tick` no deja registro; encaja con carril Slow sin montaje completo.
- **Propuesta:** traza temporal en `projector.tick` (jobId, receipt, runtimeOutcome) comparada con un caso verde. No tocar contratos antes.
- **Verificación:** los cinco `c05*` + `cognition-v2-*`.

### D-04 — Cuerpo del 403 sin `fields.code` (1 incidencia)

- **Reproducción:** `tests/c05-role-revocation.test.ts:160`; `actual: undefined`, `expected: 'NO_MEMBERSHIP'`.
- **Productores:** `apps/server/src/tenant-principal.ts:124-126`, `engine/authz/tenant-permissions.ts:100`.
- **Causa:** hipótesis: el código se serializa como `error`/`code` y no dentro de `fields`.
- **Propuesta:** fijar el contrato público del error y alinear **un** lado (serializador o consumidor). Decisión arquitectónica.

### D-05 — Familia de vistas y aislamiento por tenant (6 incidencias)

- **Ficheros/líneas:** `tests/workspaces-tenant.test.ts:47,69,83,106`,
  `tests/views-route.test.ts`, `tests/view-envelope.test.ts:17`.
- **Error:** la vista con tenant en contexto devuelve **403** en vez de 200 con envelope; `sin tenant resuelto` devuelve **502** en vez de 403 `TENANT_REQUIRED`; `view envelope accepts a valid runtime spec` falla con `actual: []`.
- **Causa:** **hipótesis**: misma raíz que D-02 (autorización/tenant resuelto), más un 502 que sugiere excepción no controlada en la ruta.
- **Propuesta:** un único arreglo de resolución de tenant + serialización de error; verificar con los cinco ficheros.

### D-06 — Reclamo de tareas entre empresas (2 incidencias)

- **Ficheros:** `tests/tenant-worker-claim.test.ts:64,123`.
- **Error:** `seen` no contiene `empresa-b:beta`; el worker no reclama la tarea de la segunda empresa.
- **Causa:** hipótesis: el bucle de workers fija un tenant por tick y no recorre todas las memberships.
- **Propuesta:** instrumentar la consulta de tenants del worker; comparar con `main`.

### D-07 — Personas instaladas no cargan (3 incidencias)

- **Ficheros:** `tests/vertical-slice-personas.test.ts:104,137,188`.
- **Error:** `report.loaded` distinto de 4; `{allowed:false, reason:'persona_desconocida'}` donde se espera `'persona_deshabilitada'`.
- **Causa:** hipótesis: `loadInstalledPersonas` no encuentra las filas o el `PersonaRegistry` no registra antes de consultar.

### D-08 — Concurrencia y recuperación en PostgreSQL real (4 incidencias)

- **Ficheros:** `tests/cognition-v2-kernel-receipts.test.ts:36`,
  `tests/cognition-v2-postgres.test.ts:25`, `tests/cognition-v2-workers.test.ts:78`,
  `tests/trans02-human-journal.test.ts:88`.
- **Error:** `EVENT_ID_CONFLICT` en receipts competidos; `TURN_EVIDENCE_FAST_BINDING_INVALID` en el journal; readiness del worker no se publica; recuperación de eventos escritos con el worker parado no se completa.
- **Causa:** hipótesis: la proyección no es idempotente bajo carrera real (dos conexiones) y el binding de evidencia rápida exige un evento que el journal sintético no produce.
- **Propuesta:** revisar `KernelReceiptProjector.tick` frente a `insertIfAbsent` y la clave de evento; instrumentar el recovery con un evento previo al arranque.

### D-09 — Endpoint de transición FRACTAL sin montar (1 incidencia)

- **Fichero:** `tests/auth-me-tenant.test.ts:156`, prueba «la API gobierna una transición FRACTAL y otra instancia reproduce el evento».
- **Error:** `404 !== 200` — `actual: 404, expected: 200` en el POST de la transición.
- **Observado:** la petición llega al servidor y no encuentra ruta.
- **Causa:** **montaje**, no lógica: capacidad conectada en el código pero no expuesta.
- **Propuesta:** localizar la ruta de transición en `engine/actors` y comprobar si el `app.ts` del candidato la inscribe; si existe en `main` y no aquí, la resolución del merge la perdió.

### D-10 — Entorno: Chromium no arranca (1 incidencia, no producto)

`tests/browser` → `Error: Chromium could not start. Rebuild the browser-worker image and check its resource limits.`
**Clasificación: entorno.** No es defecto del candidato.

## 5. Auditoría de convergencia y montaje

Método: búsqueda de definición y de consumidores en `apps/` y `packages/`
excluyendo pruebas. Resultados comprobables:

| Mecanismo | Definición | Consumidor de producción |
| --- | --- | --- |
| `class CapabilityRunner` | `engine/execution/capability-runner.ts` | **ninguno fuera de su fichero** |
| `class SOPExecutor` | `engine/sop-executor.ts` | **ninguno** |
| `class LongitudinalMemory` | `engine/cognition/v2/longitudinal/memory.ts` | **ninguno**; `new LongitudinalMemory` no aparece en producción |
| `class ObserverHistory` | `engine/observer/history.ts` | **ninguno** |
| `createObserverEgressPolicy` | `observer/egress-policy.ts` | sí, vía `observer/runtime-binding.ts` |
| `bindObserver` | `observer/runtime-binding.ts` | sí: `app.ts:741-748` |
| `new SlowCognitionQueue` | `cognition/v2/runtime.ts` | sí, composición interna |
| JEV | `app.ts:96` acepta `options.jevEgressPolicies` | **ningún productor** |
| Personas | `createPersonaActivationReconciler` | sí: `kernel/personas-bootstrap.ts`, `app.ts` |

**Conclusión defendible:** `CapabilityRunner`, `SOPExecutor`, `LongitudinalMemory`
y `ObserverHistory` existen y no están montados; JEV está cableado sin productor
de políticas; la composición profesional se monta pero no carga instancias
(D-07). **No** se ha demostrado duplicidad de kernel, bus, grafo ni memoria.

## 6. Entorno y contaminación de salidas

- El bus emite `background_failure` con `SERVICE_SCOPE_CONFLICT`,
  `ACTOR_KIND_MISMATCH` y `SERVICE_ACTOR_SOURCE_INVALID` durante las pruebas.
  Contaminan los logs; no hay evidencia de que causen fallos.
- PostgreSQL se detiene al terminar el proceso que lo lanza: el lote E se
  ejecutó con servidor y base creados en la misma invocación.
- Chromium no arranca en esta imagen (D-10).

## 7. Límites

- No emito dictamen de certificación.
- Las causas marcadas como hipótesis requieren la instrumentación indicada.
- La atribución individual de los 50 fallos de TRANS01 no es 1:1; 39 son el
  `ZodError` demostrado.
- La auditoría de duplicidades entre líneas no se ha ejecutado.

## 8. Índice de logs

`batchA.log`, `batchB.log`, `batchC.log`, `batchD1.log`, `batchD2a.log`,
`batchD2b.log`, `batchE.log`, `gate.log`, `browser.log`, `build-web.log`,
`aud-typecheck.log`, `aud-build.log`. Todos generados sobre `6607b0c4`.

## 9. Protocolo de reproducción

Requisitos: Node v24.22.1, pnpm 11.19.0 y las dependencias del lockfile del
candidato (`pnpm install --frozen-lockfile`).

Comando de lote (concurrencia 1 y timeout de 60 s para que ninguna prueba quede
cancelada por falta de tiempo):

```
pnpm exec tsx --import ./tests/setup.ts --test --test-concurrency=1 \
  --test-timeout=60000 <ficheros del lote>
```

| Lote | Selección de ficheros |
| --- | --- |
| A | `tests/trans0*` |
| B | `tests/cognition*`, `tests/c05*` |
| C | `tests/viva*`, `tests/agntes*`, `tests/acme*`, `tests/vertical*` |
| D1 / D2a / D2b | resto del árbol repartido en tres bloques (63 / 34 / 29 ficheros) |
| E | 11 ficheros `*POSTGRES*` con `COGNITION_TEST_POSTGRES_URL=postgres://postgres@127.0.0.1:55432/cogtest` |
| gate | `tests/gate/*.test.ts` |

PostgreSQL real del lote E (17.12, puerto 55432):

```
pg_ctl -D /tmp/pg17data -o "-p 55432 -c listen_addresses=127.0.0.1 -k /tmp" start
```

El servidor y la base `cogtest` se crean y se destruyen en la misma invocación,
porque el daemon no sobrevive al proceso que lo lanza.

Builds y auxiliares:

```
pnpm typecheck
pnpm build:server
pnpm --filter @agente/web build
pnpm test:browser
```

## 10. Entregables y trazabilidad

- Bundle del candidato: `convergence-rondaII.bundle`, SHA-256
  `eb420fa655806dc0269a637e684b017ea47c46c22ce5847193b45081281d3ec5`,
  verificado con un clon limpio (1957 commits, 4899 ficheros, `main` como
  ancestro, merge de dos padres `2a17701e`).
- El candidato no se publicó en una rama: el entorno de auditoría no tenía
  credencial de escritura en el remoto. `main` permanece en `8257d669` e
  `integration/agntes` en `c8909181`, sin tocar.
- Los logs crudos de los siete lotes, del gate, de los builds y de Chromium
  quedaron en el entorno de auditoría y no se versionan; este documento los
  resume y §8 los nombra.
- Ningún fichero del repositorio se modificó durante la auditoría:
  `git status --porcelain` vacío antes y después de cada lote.

## 11. Orden sugerido para la reparación

1. **D-01** — completar los fixtures de capacidad (`name`, `kind`, booleanos) y
   reejecutar el lote A y el gate. Si los 50 + 3 fallos bajan a ~0, la
   atribución queda demostrada.
2. **D-02 / D-05 / D-09** — instrumentar `dispatchQuery` y la resolución de
   tenant; revisar el montaje de la ruta de transición FRACTAL en `app.ts`.
3. **D-03 / D-06 / D-07 / D-08** — aplicar la instrumentación indicada en cada
   clúster antes de tocar contratos.
4. **D-04** — decidir el contrato público del error 403 y alinear un solo lado.
5. **D-10** — no es producto: reconstruir la imagen del browser-worker.

Este documento no es una certificación. La certificación corresponde a la
revisión independiente sobre el candidato congelado.
