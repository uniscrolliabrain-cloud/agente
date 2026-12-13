# Errores — inventario numérico

Auditoría de **solo lectura**: no se modificó código, fixtures, contratos ni
configuración. Esta rama solo añade este documento.

| Dato | Valor |
| --- | --- |
| Código auditado | candidato `6607b0c48e36403c97cb0ec58c03678291c712ee` (rama de convergencia, no publicada) |
| Base | `main` `8257d669`, ancestro del candidato |
| Diferencia candidato ↔ `main` | 367 ficheros, +23 351 / −960 líneas (en `apps/` y `packages/`: 144 ficheros, +8775 / −889) |
| Entorno | Node v24.22.1, pnpm 11.19.0 |
| Árbol durante la auditoría | limpio (`git status --porcelain` vacío antes y después de cada lote) |
| Bundle | `eb420fa655806dc0269a637e684b017ea47c46c22ce5847193b45081281d3ec5` |

## 1. Resumen

| Medición | `main` `8257d669` | Candidato `6607b0c4` |
| --- | --- | --- |
| `pnpm typecheck` | exit 0, 0 errores | exit 0, 0 errores |
| `pnpm build:server` | exit 0 | exit 0 |
| `pnpm --filter @agente/web build` | no reejecutado | exit 0, 6,00 s (aviso de chunks > 500 kB) |
| Pruebas ejecutadas | 140 (solo los ficheros afectados) | 1352 |
| **Fallos** | **0** | **107** |
| Canceladas | 0 | 0 |

Los 107 fallos son **del candidato**: los ficheros de prueba implicados se
ejecutan hoy en `main` con 140 de 140 pruebas en verde. De los 27 ficheros con
fallos, 22 existen en `main` y se reejecutaron (140 pruebas, 0 fallos), 4
necesitan PostgreSQL y no se han verificado, y 1 es nuevo
(`tests/viva-actor-knowledge.test.ts`).

## 2. Ejecución completa del candidato

Siete lotes, concurrencia 1, timeout 60 s, ninguna prueba cancelada.

| Lote | Ámbito | Ficheros | Pruebas | Pass | Fail |
| --- | --- | --- | --- | --- | --- |
| A | `tests/trans0*` | 69 | 283 | 229 | 50 |
| B | `tests/cognition*`, `tests/c05*` | 33 | 101 | 85 | 7 |
| C | `tests/viva*`, `tests/agntes*`, `tests/acme*`, `tests/vertical*` | 74 | 292 | 258 | 34 |
| D1 | resto, mitad 1 (incluye `tests/gate/`) | 63 | 331 | 327 | 4 |
| D2a | resto, cuarto 3 | 34 | 137 | 132 | 0 |
| D2b | resto, cuarto 4 | 29 | 174 | 166 | 8 |
| E | `*POSTGRES*` con PostgreSQL real | 11 | 34 | 30 | 4 |
| — | **Total** | — | **1352** | **1227** | **107** |

`tests/gate/*.test.ts` ejecutado aparte: 28 pruebas, 25 pass, **3 fail**. Son
los mismos 3 fallos que aparecen en D1: **no se suman** al total.

## 3. Los 107 fallos, por archivo

28 filas de fichero con fallos (27 ficheros distintos: `trans02-human-journal`
aparece en el lote A y en el E). La columna «en `main`» es la reejecución de
hoy sobre `8257d669`.

| Fichero | Lote | Fallos | En `main` |
| --- | --- | --- | --- |
| `tests/trans01-approval-binding.test.ts` | A | 21 | pasa |
| `tests/trans01-claim-cas.test.ts` | A | 7 | pasa |
| `tests/trans01-governed-runner.test.ts` | A | 7 | pasa |
| `tests/trans01-outcome-semantics.test.ts` | A | 6 | pasa |
| `tests/trans01-claim-scope.test.ts` | A | 5 | pasa |
| `tests/trans01-dispatch-outbox.test.ts` | A | 1 | pasa |
| `tests/trans01-telemetry-hooks.test.ts` | A | 1 | pasa |
| `tests/trans02-human-journal.test.ts` | A | 1 | no verificado (requiere PostgreSQL) |
| `tests/trans02-serving-regressions.test.ts` | A | 1 | pasa |
| `tests/cognition-v2-runtime-outcome.test.ts` | B | 3 | pasa |
| `tests/cognition-v2-http.test.ts` | B | 1 | pasa |
| `tests/cognition-v2-memory-attention.test.ts` | B | 1 | pasa |
| `tests/cognition-v2-ontology.test.ts` | B | 1 | pasa |
| `tests/c05-role-revocation.test.ts` | B | 1 | pasa |
| `tests/acme-queries.test.ts` | C | 25 | pasa |
| `tests/acme-view-specs.test.ts` | C | 5 | pasa |
| `tests/vertical-slice-personas.test.ts` | C | 3 | pasa |
| `tests/viva-actor-knowledge.test.ts` | C | 1 | no existe en `main` |
| `tests/gate/idempotency-execution.test.ts` | D1 | 3 | pasa |
| `tests/auth-me-tenant.test.ts` | D1 | 1 | pasa (fichero +106 líneas en el candidato) |
| `tests/workspaces-tenant.test.ts` | D2b | 4 | pasa |
| `tests/tenant-worker-claim.test.ts` | D2b | 2 | pasa |
| `tests/tenant-acme-isolation.test.ts` | D2b | 1 | pasa (fichero +4 / −1) |
| `tests/view-envelope.test.ts` | D2b | 1 | pasa |
| `tests/cognition-v2-kernel-receipts.test.ts` | E | 1 | no verificado (requiere PostgreSQL) |
| `tests/cognition-v2-postgres.test.ts` | E | 1 | no verificado (requiere PostgreSQL) |
| `tests/cognition-v2-workers.test.ts` | E | 1 | no verificado (requiere PostgreSQL) |
| `tests/trans02-human-journal.test.ts` | E | 1 | no verificado (requiere PostgreSQL) |

Suma por lote: 50 + 7 + 34 + 4 + 0 + 8 + 4 = **107**.

## 4. Los 107 fallos, por causa

| Clúster | Fallos | Reparto |
| --- | --- | --- |
| D-01 — contrato de capacidad (`ZodError` en `capability-runner.ts:130`) | 51 | 48 del lote A + 3 del gate |
| D-02 — despacho de vistas ACME devuelve `forbidden` | 30 | `acme-queries` 25 + `acme-view-specs` 5 |
| D-03 — `runtimeOutcome` ausente en la proyección Slow | 6 | `runtime-outcome` 3 + `http` 1 + `memory-attention` 1 + `ontology` 1 |
| D-04 — cuerpo del 403 sin `fields.code` | 1 | `c05-role-revocation` |
| D-05 — vistas y aislamiento por tenant | 6 | `workspaces-tenant` 4 + `tenant-acme-isolation` 1 + `view-envelope` 1 |
| D-06 — reclamo de tareas entre empresas | 2 | `tenant-worker-claim` |
| D-07 — personas instaladas no cargan | 3 | `vertical-slice-personas` |
| D-08 — concurrencia y recuperación en PostgreSQL real | 4 | lote E |
| D-09 — transición FRACTAL sin ruta montada (`404`) | 1 | `auth-me-tenant` |
| Sin clúster asignado | 3 | `trans02-human-journal` (A), `trans02-serving-regressions`, `viva-actor-knowledge` |
| **Total** | **107** | |
| D-10 — Chromium no arranca (**entorno**, fuera de la suite) | 1 | `pnpm test:browser` |

## 5. Notas de conteo

- 107 fallos son **106 casos distintos**: `tests/trans02-human-journal.test.ts`
  se ejecutó en el lote A y en el lote E, y el mismo caso falló en ambos.
- Los 3 fallos del gate están ya dentro de D1; contarlos aparte inflaría el total.
- `tests/c05-role-revocation.test.ts` aporta un único fallo (D-04); el informe
  anterior lo listaba además como familia de D-03.
- El informe consolidado agrupaba por familia (D-01 «50», D-03 «7»); aquí el
  reparto es 1:1 por archivo: D-01 51 (50 de A + 3 del gate) y D-03 6.
- 9 de los 27 ficheros con fallos pertenecen a `trans01*` / `trans02*`.

## 6. Límites de esta medición

- **No** se ejecutó la suite completa en `main`: solo los 22 ficheros afectados
  (140 pruebas, 0 fallos) más `typecheck` y `build:server`.
- PostgreSQL no está instalado en este entorno ahora mismo: los 4 fallos del
  lote E no se han reproducido sobre `main`.
- Chromium no arranca en esta imagen (`Error: Chromium could not start`): D-10 es
  entorno, no producto.
- Este documento es un inventario de errores, **no** un dictamen de
  certificación.

## 7. Reproducción

```
pnpm install --frozen-lockfile
pnpm exec tsx --import ./tests/setup.ts --test --test-concurrency=1 \
  --test-timeout=60000 <ficheros>
pnpm typecheck
pnpm build:server
pnpm --filter @agente/web build
```

Lote E (PostgreSQL 17 en el puerto 55432, base `cogtest`):

```
pg_ctl -D /tmp/pg17data -o "-p 55432 -c listen_addresses=127.0.0.1 -k /tmp" start
COGNITION_TEST_POSTGRES_URL=postgres://postgres@127.0.0.1:55432/cogtest \
  pnpm exec tsx --import ./tests/setup.ts --test --test-concurrency=1 \
  --test-timeout=60000 <11 ficheros *POSTGRES*>
```
