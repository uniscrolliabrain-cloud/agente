# Diagnóstico del candidato C08 — auditoría experimental

Rol: auditor técnico y testing. No se ha modificado código, fixtures, esquemas,
configuración ni contratos. Ningún despliegue, ningún efecto externo.

## 1. Contrato de medición

| Dato | Valor |
| --- | --- |
| SHA bajo prueba | `6607b0c48e36403c97cb0ec58c03678291c712ee` |
| Árbol de trabajo | limpio (`git status --porcelain` = 0) |
| Entorno | Node v24.22.1, pnpm 11.19.0 |
| PostgreSQL | 17.12 local, puerto 55432, base `cogtest` creada |
| Bundle entregado | `eb420fa655806dc0269a637e684b017ea47c46c22ce5847193b45081281d3ec5` |

Todo lo que sigue se ejecutó sobre ese SHA. Cuando una cifra proviene de una
ejecución anterior sobre el mismo árbol (`27375004`), se indica expresamente.

## 2. Typecheck y build — medido

| Comando | Exit | Resultado |
| --- | --- | --- |
| `pnpm typecheck` (`tsc --noEmit` + worker) | **0** | 0 errores |
| `pnpm build:server` (`tsc -p tsconfig.build.json`) | **0** | sin errores |
| Build de `apps/web` | **no ejecutado** | pendiente |
| `test:browser` (worker) | **no ejecutado** | pendiente |

Compilar no dice nada sobre convergencia funcional; solo fija una línea base.

## 3. Testing ejecutado

| Lote | Ámbito | Ficheros | Pruebas | Pass | Fail | Canceladas |
| --- | --- | --- | --- | --- | --- | --- |
| A | `trans0*` (TRANS00–06) | 69 | 283 | 229 | **50** | 0 |
| B | `cognition*` + `c05*` | 33 | 101 | 85 | **7** | 0 |
| C | `viva*`, `agntes*`, `acme*`, `vertical*` | ~74 | — | — | — | **no ejecutado** |
| D | resto + `gate/*` | ~124 | — | — | — | **no ejecutado** |
| E | PG-gated (11 ficheros con `COGNITION_TEST_POSTGRES_URL`) | 11 | — | — | — | **no ejecutado** |

Ejecución completa anterior, mismo árbol, sobre el candidato previo a la
reparación de genealogía: 1358 pruebas, 1220 pass, 101 fail, 7 canceladas por
corte de tiempo. **No es un resultado completo** y no debe citarse como tal.

Suites focales de AGNTES/VIVA-observer: **38/38**, verificado también dentro de
un clon limpio del bundle.

### Fallos por fichero (lotes A y B, medidos)

```
21  tests/trans01-approval-binding.test.ts
 7  tests/trans01-governed-runner.test.ts
 7  tests/trans01-claim-cas.test.ts
 6  tests/trans01-outcome-semantics.test.ts
 5  tests/trans01-claim-scope.test.ts
 1  tests/trans01-telemetry-hooks.test.ts
 1  tests/trans01-dispatch-outbox.test.ts
 1  tests/trans02-serving-regressions.test.ts
 1  tests/trans02-human-journal.test.ts
 3  tests/cognition-v2-runtime-outcome.test.ts
 1  tests/cognition-v2-ontology.test.ts
 1  tests/cognition-v2-memory-attention.test.ts
 1  tests/cognition-v2-http.test.ts
 1  tests/c05-role-revocation.test.ts
```

## 4. Diagnóstico causal

### D-01 — Contrato de capacidad no satisfecho por los fixtures de TRANS01

**Severidad:** alta (44 de 57 fallos medidos).
**Comando de reproducción:**

```bash
pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=60000 \
  tests/trans01-approval-binding.test.ts
```

**Error observado:** `ZodError` con `path: ["name"]`,
`"expected": "string", "received": undefined`, y `"values": ["tool","skill","sop","composite"]`.
36 de los fallos del lote A son este mismo `ZodError`.

**Archivo y símbolo implicados:**
`apps/server/src/engine/execution/capability-runner.ts:130` —
`const validated = capabilityContractSchema.parse(capability);`
(se repite en `:138` y `:153` para comparar digests).

**Contrato esperado:** `packages/domain/src/capability.ts:24-29` exige
`name: z.string().min(1).max(200)` y
`kind: z.enum(["tool","skill","sop","composite"])`.

**Comportamiento observado:** el fixture de la prueba
(`tests/trans01-approval-binding.test.ts`, `seedApproval`/`step`, alrededor de
las líneas 60-101) construye la capacidad con un `kind` libre (`"email.send"`)
y **sin `name`**. El runner valida el contrato completo en cada ejecución y
lanza antes de autorizar, así que la prueba muere en el `parse`, no en la
lógica de aprobación que quiere medir.

**Causa raíz:** **incompatibilidad de fixture con el contrato endurecido.** No
es un defecto del runner: el runner valida algo que el fixture no cumple. No
demuestra por sí solo que la garantía de aprobación esté rota.

**Productores/consumidores afectados:** `capability-runner.ts` (validador),
`pattern-catalog.ts` (mismo esquema), y todos los fixtures de `trans01-*` que
reutilizan esa capacidad.

**Propuesta de reparación (para el agente reparador):**
1. Completar los fixtures con `name` descriptivo y `kind` del enum
   (`"tool"` para `email.send` se corresponde con la semántica actual).
2. Ejecutar de nuevo el lote A: si el recuento baja de 50 a ~6, el clúster era
   exactamente este.
3. Solo si tras eso sigue fallando la autorización, abrir defecto de producto
   en el runner.

**Pruebas de verificación:** el propio `trans01-approval-binding` completo,
`trans01-claim-cas`, `trans01-claim-scope`, `trans01-governed-runner`,
`trans01-outcome-semantics`.

---

### D-02 — Vistas FRACTAL no registradas (ACME)

**Severidad:** alta (30 pruebas; medido en la ejecución completa previa sobre el
mismo árbol, pendiente de re-ejecución en lote).
**Reproducción:** `pnpm exec tsx --import ./tests/setup.ts --test tests/acme-queries.test.ts tests/acme-view-specs.test.ts`

**Error observado:** `AssertionError: sin envelope para acme-clientes/resumen`
(25 casos equivalentes en `acme-queries`), y fallos de especificación en
`acme-view-specs` (5).

**Contrato esperado:** cada vista publicada devuelve un envelope con datos del
tenant; el catálogo FRACTAL declara 21 vistas.

**Observado:** la línea AGNTES conserva el catálogo como **material declarado,
sin registrar** (0 de 21 vistas activas). Las pruebas piden vistas que existen
como fichero y no como registro en ejecución.

**Causa raíz:** **capacidad no montada**, no defecto de vista. Es el potencial
latente que C09 debía activar; hoy no hay productor que registre el catálogo.

**Propuesta:** localizar el punto de montaje (bootstrap del servidor) e inscribir
el catálogo antes de exponer rutas. No tocar las pruebas: con el registro
activo deben pasar sin cambios.

**Verificación:** `acme-queries`, `acme-view-specs`, `view-envelope`,
`workspace-view-adapter`, `workspace-default-views`.

---

### D-03 — `runtimeOutcome` ausente en la proyección Slow

**Severidad:** alta (7 fallos medidos en lote B).
**Reproducción:** `pnpm exec tsx --import ./tests/setup.ts --test --test-timeout=60000 tests/cognition-v2-runtime-outcome.test.ts`

**Errores:**
- `tests/cognition-v2-runtime-outcome.test.ts:29` — `actual: undefined`,
  `expected: true` al buscar el registro con `runtimeOutcome.jobId === job.id`.
- `:56` — el `apply` de la propuesta forjada falla antes de tiempo con
  `ZodError: expected object, received undefined` en lugar de
  `/INVALID_PROPOSAL_AUTHORITY/`: el `outcome` que se mete en el payload ya es
  `undefined`, así que la prueba no llega a ejercer la garantía de autoridad.

**Archivos implicados:** `apps/server/src/engine/cognition/v2/runtime-outcome.ts`,
`projector.ts`, `slow-observation.ts`, `graph.ts`, `runtime.ts`.

**Causa:** **hipótesis pendiente**, con evidencia circunstancial: el productor
de `runtimeOutcome` existe pero el flujo `queue.tick → projector.tick` no deja
registro. Encaja con la memoria longitudinal y el carril Slow sin montaje
completo, pero **no está demostrado**: falta instrumentar `projector.tick` y
comprobar si `capture` recibe el resultado del kernel.

**Propuesta:** añadir traza temporal en `projector.tick` (jobId, receipt,
runtimeOutcome) y comparar con un caso verde de `c05-rate-limit`/`c05-journal`.
No cambiar contratos hasta localizar dónde se pierde el registro.

**Verificación:** los 5 ficheros `c05*` y `cognition-v2-*`.

---

### D-04 — Cuerpo del 403 sin `fields.code`

**Severidad:** media (1 caso).
**Reproducción:** `tests/c05-role-revocation.test.ts:160`.

**Error:** `actual: undefined`, `expected: 'NO_MEMBERSHIP'` en
`response.fields?.code`.

**Contrato esperado:** 403 con `fields.code = "NO_MEMBERSHIP"`
(`apps/server/src/tenant-principal.ts:124-126` produce ese código internamente;
`engine/authz/tenant-permissions.ts:100` también).

**Observado:** el 403 llega, pero el cuerpo no expone `fields.code` en la forma
que la prueba lee: el código existe en el `code` interno y se serializa de otro
modo (probable `error` en lugar de `fields.code`).

**Causa:** **hipótesis**: cambio de forma del payload de error entre líneas. Hay
que inspeccionar el serializador de errores de la ruta de decisión.

**Propuesta:** decidir el contrato público (¿`fields.code` o `error.code`?) y
alinear el serializador **o** el consumidor, no ambos a la vez. Es un contrato
de API: requiere decisión arquitectónica, no parche local.

**Verificación:** `c05-role-revocation` completo + el resto de pruebas que leen
`fields.code` (`grep -rn "fields?.code" tests`).

---

### D-05 — Idempotencia con duplicados (3 casos)

**Severidad:** media.
**Origen:** ejecución completa previa (`tests/gate/idempotency-execution.test.ts`,
3 fallos). No re-ejecutado en los lotes A/B.

**Contexto ya conocido:** el journal acumula 231 eventos idempotentes
duplicados. La prueba de gate comprueba que un efecto no se ejecuta dos veces.

**Causa:** sin diagnosticar. Dos hipótesis abiertas: (a) la clave de idempotencia
no cubre todos los campos discriminantes; (b) el registro de claims no se
consulta en la segunda pasada por una carrera de lectura.

**Propuesta:** instrumentar la clave y el storage antes de tocar la prueba.

---

### D-06 — Resto disperso (sin diagnosticar)

De la ejecución completa previa, sin causa establecida: `tenant-worker-claim` (2),
`vertical-slice-personas` (3), `whatsapp-webhook` (1), `workflows` (1),
`worker-concurrency` (1), `worker-metrics` (1), `trans02-serving-regressions` (1),
`trans02-human-journal` (1), `cognition-v2-ontology|memory-attention|http` (1
cada uno). **No se han clasificado**: hacerlo exige ejecutar los lotes C y D
completos.

**Nota de entorno:** aparecen `background_failure` con
`SERVICE_SCOPE_CONFLICT`, `ACTOR_KIND_MISMATCH` y `SERVICE_ACTOR_SOURCE_INVALID`
en el bus de eventos durante las pruebas. No hay evidencia de que causen los
fallos, pero contaminan las salidas y deben revisarse antes de declarar nada
sobre esos ficheros.

## 5. Lo que falta por ejecutar (no es PASS)

| Pendiente | Motivo |
| --- | --- |
| Lote C (`viva*`, `agntes*`, `acme*`, `vertical*`) | interrumpido, sin resultados |
| Lote D (resto + `gate/*`) | no lanzado |
| 11 ficheros PG-gated | PostgreSQL levantado y `cogtest` creada, pruebas no ejecutadas |
| Build de `apps/web` | no ejecutado |
| `test:browser` del worker | no ejecutado |
| Concurrencia, RLS, replay y recuperación | dependen del lote PG y el lote D |

Ninguna de estas casillas puede contarse como aprobada.

## 6. Auditoría de convergencia — estado real

Comprobado: `main` = `8257d669`, `integration/agntes` = `c8909181`, y el merge
del candidato (`2a17701e`) tiene esos dos padres, con el árbol `27375004`
idéntico al previo a la reparación de genealogía.

No comprobado todavía, y por tanto no afirmado:

- aportaciones exclusivas de AGNTES no incorporadas al candidato;
- garantías perdidas al resolver los ocho conflictos de frontend;
- mecanismos duplicados entre líneas (kernel, bus, grafo, memoria);
- módulos sin consumidor (CapabilityRunner, Outcome, SOPExecutor, memoria
  longitudinal, compilación FRACTAL, composición profesional, JEV, Slow,
  Observer).

Para esas seis preguntas hace falta un análisis de alcanzabilidad estática
(exportadores sin importador, rutas sin registro) que **no se ha ejecutado**.
Decir lo contrario sería repetir el error metodológico que se me señaló.

## 7. Qué hay ya en GitHub

Rama `campaign/convergence-certification-r05rev2`, directorio
`docs/convergence-certification/execution/reports/`:

| Fichero | Tamaño | Contenido |
| --- | --- | --- |
| `C00.md` … `C07.md` | 1,5–2,0 KB | informes de ronda I |
| `C08.md` | 6 153 B | integración del candidato |
| `C08-BUNDLE.md` | 1 299 B | anclaje del artefacto v2 |
| `C08-ERRATA.md` | 2 315 B | defecto de genealogía del v1 y corrección |
| `C09.md` … `C11.md` | ~1,5 KB | marcadores de fase |
| `FOUNDER-CHECKPOINTS.md`, `SEAM-TESTS.md` | 1,2 KB | puntos de control |

El bundle **no está en GitHub**: se entrega como fichero
(`convergence-rondaII.bundle`, 137 565 532 bytes) porque el entorno no tiene
credencial de escritura de git.

## 8. Límites de este informe

- No emito dictamen de certificación.
- Las causas marcadas como hipótesis no están demostradas y no deben usarse como
  base de una corrección sin el paso de instrumentación indicado.
- Los recuentos de los lotes A y B son completos para su ámbito; los de la
  ejecución global son parciales por corte de tiempo.
- No se ha modificado ni una línea de código, fixture, esquema o configuración.
