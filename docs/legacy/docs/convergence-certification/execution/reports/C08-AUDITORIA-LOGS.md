# Logs sanitizados — auditoría C08

SHA: `6607b0c48e36403c97cb0ec58c03678291c712ee`. Rutas absolutas eliminadas.
Secretos: ninguno presente en los logs; no se ha ejecutado nada que los use.

## Resumen por lote

```
A  trans0*            283 tests  229 pass   50 fail    0 cancelled
B  cognition*, c05*   101 tests   85 pass    7 fail    0 cancelled
C  viva*, agntes*,    292 tests  258 pass   34 fail    0 cancelled
   acme*, vertical*
D1 resto (mitad 1)    331 tests  327 pass    4 fail    0 cancelled
D2a resto (cuarto 3)  137 tests  132 pass    0 fail    0 cancelled
D2b resto (cuarto 4)  174 tests  166 pass    8 fail    0 cancelled
E  PG real             34 tests   30 pass    4 fail    0 cancelled
gate/*                 28 tests   25 pass    3 fail  (subconjunto de D1)
```

## Extracto 1 — contrato de capacidad (D-01)

```
ZodError: [
  { "expected": "string", "code": "invalid_type", "path": ["name"],
    "message": "Invalid input: expected string, received undefined" },
  { "code": "invalid_value", "values": ["tool", "skill", "sop", "composite"] }
]
  at CapabilityRunner (apps/server/src/engine/execution/capability-runner.ts:130)
```

## Extracto 2 — vistas ACME (D-02)

```
✖ acme-clientes/resumen (dashboard) lee del tenant acme aunque el actor no sea el owner
  AssertionError: Expected values to be strictly equal:
    actual: true
    expected: false        (lado derecho de: result.status === "forbidden")
  at tests/acme-queries.test.ts:186:14
```

## Extracto 3 — proyección Slow (D-03)

```
✖ C05 runtime outcome proves a scoped job result
  AssertionError: The expression evaluated to a falsy value
    actual: undefined, expected: true
  at tests/cognition-v2-runtime-outcome.test.ts:29:121
```

## Extracto 4 — vistas por tenant (D-05)

```
✖ la vista usa el tenant del contexto, no el owner
  403 !== 200                at tests/workspaces-tenant.test.ts:47:10
✖ sin tenant resuelto responde 403 TENANT_REQUIRED
  502 !== 403                at tests/workspaces-tenant.test.ts:69:10
```

## Extracto 5 — PostgreSQL real (D-08)

```
✖ C02 native competing receipt workers commit one projection under tenant fence
  Error: EVENT_ID_CONFLICT          at tests/cognition-v2-kernel-receipts.test.ts:36:3
✖ C08… journal de turno
  Error: TURN_EVIDENCE_FAST_BINDING_INVALID
  at tests/trans02-human-journal.test.ts:88:19
✖ separate Postgres worker publishes readiness and recovers events written while stopped
  at tests/cognition-v2-workers.test.ts:78:5
```

## Extracto 6 — entorno (no producto)

```
✖ real Chromium cleans failed profiles and restores a saved UUID after worker restart
  Error: Chromium could not start. Rebuild the browser-worker image and check its resource limits.
```

## Contaminación de fondo presente en todos los lotes

```
{"level":"error","event":"background_failure","phase":"event emit system.maintenance",
 "error":"SERVICE_SCOPE_CONFLICT"}
{"level":"error","event":"background_failure","phase":"event emit task.created",
 "error":"ACTOR_KIND_MISMATCH"}
{"level":"error","event":"background_failure","phase":"event emit task.created",
 "error":"SERVICE_ACTOR_SOURCE_INVALID"}
```
