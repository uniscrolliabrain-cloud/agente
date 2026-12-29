# Campaña del circuito operativo (Gate 2–8), corregida y ejecutada

Fecha: 28-12-2026, revisado el 29-12-2026. Rama de trabajo: `freebuff/c7d90ef77e6d769267260382` (base `88526b202`, igual que `main` en el inicio).
No se ha tocado `Muse` ni `main` remoto. No hay push, deploy, migración de producción ni rotación de secretos.

## Veredicto

La campaña de `docs/campana` de `Muse` se descartó como rama de ejecución porque parte de `478150363` (atrasada
respecto a `main`) y no toca código. Se ejecutó la campaña corregida sobre `main`, sin duplicar bus, memoria,
proyectores ni runtime. Gates 9–12 (canales, dinero, multiempresa comercial) no se activaron.

## Cambios por gate

| Gate | Cambio mínimo aplicado | Prueba focal |
| --- | --- | --- |
| 2 Identidad | `kernel/graph/views.ts` usa `ctx.tenantId` y ya no resuelve el owner; `media-routes.ts` exige tenant del contexto para importar; `engine/routes.ts` (goal run) usa `tenantIdFor` sin `?? owner`; `EventBus` con resolvedor configurado falla el evento (`persisted:false`, error visible) en vez de atribuirlo al owner. | `tests/circuito-gates.test.ts` (vista, bus, mediateca) y `tests/mediateca.test.ts` |
| 3 Atribución | `OperationProposal` admite `cause` tipada (conversación/hilo/run/evento); Slow la rellena desde `origin` y `matchesSlowDraft` la liga al job; la decisión guarda `cause` y `approvedBy`. `deFabrica` usa zona resuelta (`zonaDe`); literales de zona restantes centralizados en `ZONA_CASA`. | `tests/circuito-gates.test.ts` (causa Slow y ligado) |
| 4 SOP de Slow | `slowTargets` incluye procedimientos v2 publicados del bundle (con versión, nombre y digest) y excluye los no ejecutables; el catálogo devuelve objetivo discrimado capacidad/SOP; Slow separa `capabilities` y `sops` hacia el prompt; `response-edit-admission` solo acepta capacidad; `app.ts` publica el catálogo completo; script `scripts/cargar-procedimientos.ts` (plan por defecto, `--confirmo` para escribir, versión monótona, sin capacidades fuera del bundle). | `tests/circuito-gates.test.ts` (catálogo, cola Slow, puerta con y sin procedimiento, script) |
| 5 Recibos | El recibo de aceptación es `acceptanceReceiptId(decisionId)` (distinto de la decisión, estable en reintentos); nuevos contratos `effectReceiptSchema` y `deriveEffectReceipt`; el ejecutor de operaciones añade `effectReceipt` a `operationOutcome`: lecturas con claim local = confirmado; efectos externos sin prueba de vuelta = `unknown`; borrador sin efecto y operación de solo lectura = `not_applicable` (motivo `read_only_operation` en lectura). | `tests/circuito-gates.test.ts` (recibo propio/replay/conflicto, estados de efecto y ejecutor real con runner simulado) |
| 6 Memoria | Se mantiene `private` por defecto sin fusionar almacenes; verificado que dos actores con la misma frase tienen recuerdos distintos, con visibilidad privada y dueño propio, y que revocar el origen corta un `remember` posterior. RAG/memory ya exponen señal `degraded`. | `tests/circuito-gates.test.ts` y `tests/cognition-v2-durability.test.ts` |
| 7 Bus | Sin segundo bus ni segundo proyector. `EventBus.replayTenant` verificado con paginación por cursor (`sinceId`, límite 2) sobre 3 eventos sin pérdida; durabilidad/fencing de proyectores sigue cubierta por la prueba existente. | `tests/circuito-gates.test.ts` y `tests/cognition-v2-durability.test.ts` |
| 8 Integración adversarial | Fronteras probadas: identidad estricta, Slow→propuesta→puerta→revisión, SOP v1 denegado vs v2 gobernado, recibos, memoria privada/revocación, replay paginado y circuito real de operaciones. | `tests/circuito-gates.test.ts`, `tests/kernel/circuit.test.ts`, `tests/kernel/gate.test.ts`, `tests/kernel/slow.test.ts`, `tests/juntos.test.ts` |

## Comprobaciones ejecutadas

- `npx --yes pnpm@11.19.0 typecheck` → **PASS** (exit 0, incluido worker), reejecutado el 29-12-2026 tras los últimos cambios.
- `tests/circuito-gates.test.ts` → **12 PASS, 0 FAIL**.
- Combinado `tests/circuito-gates.test.ts`, `tests/kernel/slow.test.ts`, `tests/kernel/gate.test.ts`, `tests/mediateca.test.ts`, `tests/kernel/circuit.test.ts`, `tests/cognition-v2-durability.test.ts`, `tests/juntos.test.ts`, `tests/trans01-effect-receipt.test.ts`, `tests/actions.test.ts` → **63 PASS, 0 FAIL** (29-12-2026).
- Postgres local desechable (binarios embebidos, PostgreSQL 19, puerto 55432): `tests/cognition-v2-rls.test.ts`, `tests/cognition-v2-rls-modules.test.ts`, `tests/transversal/rls.test.ts` → **4 PASS, 0 FAIL**; `tests/cognition-v2-postgres.test.ts`, `tests/viva-c10-positive-slice.test.ts`, `tests/core-02/records-rls.test.ts` → **16 PASS, 0 FAIL**. Prueba de aislamiento por rol restringido real; no es producción ni certifica el despliegue.

## Procedimiento operativo pendiente (no ejecutado aquí)

Para que Slow proponga un SOP real en una empresa hay que publicar un procedimiento v2 en su bundle:

```bash
DATABASE_URL=… npx tsx scripts/cargar-procedimientos.ts --tenant <empresa> --file procedimiento.json
DATABASE_URL=… npx tsx scripts/cargar-procedimientos.ts --tenant <empresa> --file procedimiento.json --confirmo
```

El script no sustituye versiones antiguas ni capacidades fuera del bundle. Las recetas v1 cargadas con
`scripts/cargar-recetas.ts` siguen siendo SOP humanos; Slow no las propone (`SLOW_GOVERNED_PROCEDURE_REQUIRED`),
tal como exige la puerta. No se ejecutó contra producción.

## NOT RUN y límites honestos

- No se ejecutó la suite completa ni pruebas de navegador/E2E; solo las focales anteriores.
- No se cargaron procedimientos ni recetas en la base de producción; no hubo migración ni backup nuevo.
- No se probó ningún proveedor externo real: los recibos de efecto externo quedan `unknown` hasta que el
  ejecutor aporte evidencia positiva de vuelta (ID/response/read-back). No se promete “exactly once”.
- Los suscriptores genéricos en vivo del bus no tienen ACK durable; la durabilidad sigue en `DurableEventSink` y
  proyectores. No se presenta como entrega garantizada.
- La RLS de Cognition V2 pasó las pruebas locales con PostgreSQL desechable (ver arriba), pero el arranque con `MULTI_TENANT_SHARED=true` sigue bloqueado en `app.ts` y `runtime.ts`: activarlo exige autorización del responsable y repetir la comprobación en la base de producción (PostgreSQL 17) con el rol restringido real. No se activó.
- La campaña de traducción/i18n es un encargo separado y no se inició.
- No se fusionaron los 23+6+14 documentos de `docs/campana`/`docs/audits` de `Muse`; este informe los sustituye
  como registro ejecutado y queda en `docs/legacy`.
