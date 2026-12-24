# Duplicados e incoherencias sin web · 2026-12-24

Base: rama `campaign/sops-empresa`, HEAD `abc91a3c4`. Solo lectura. Excluida toda la web (`apps/web`, `apps/ui-lab`) y el punto 4 del orden propuesto.

**Sin uso no es igual a muerto.** Lo que no se usa hoy puede ser andamiaje para el futuro. No se propone ningún borrado sin confirmación del responsable.

## 1. Listas de gates: cinco definiciones distintas

Existe un sistema único (`scripts/audits/registry.ts`, `scripts/gate-report.ts`, `pnpm gate`) que **ningún workflow usa**. Cada workflow arma su lista:

| Sitio | Qué ejecuta | Problema |
| --- | --- | --- |
| `.github/workflows/ci.yml:45-52` | 7 auditorías escritas a mano (`layers`, `bridges`, `anchors`, `console`, `tenant-default`, `idempotency`, `contracts`) | Lista propia. |
| `.github/workflows/deploy.yml:39` | `pnpm audit:coherence` | Otra lista. |
| `.github/workflows/observe-code.yml:38-49` | 5 gates con función local | Otra lista. |
| `.github/workflows/observatorio.yml:53-68` | 13 gates vía `scripts/observe/run-gates.ts` | No incluye `layers`, `bridges` ni `console`. |
| `.github/workflows/certificar.yml:60-71` | 10 gates vía `run-gates.ts` | No incluye esas auditorías ni `idempotency`/`anchors`/`tenant-default`. |

Consecuencia: no verifican lo mismo y van a divergir. `run-gates.ts` sigue siendo necesario mientras los workflows lo llamen; no borrarlo hasta migrarlos.

## 2. Notificaciones

- Viva: `apps/server/src/notifications-stream.ts` (V1), montada en `app.ts:1387`, con filtro por principal y tenant (`notificationVisible`) y pruebas.
- Sin uso: `apps/server/src/engine/notifications-stream.ts` (V2), sin imports, confía en `x-user-id`; no montarla tal cual. Ver ficha A06 del informe de código sin uso.

## 3. Helpers repetidos en el servidor

| Función | Copias | Evidencia |
| --- | --- | --- |
| Serialización canónica + hash | 7 ficheros (8 funciones, contando `canonical` y `canonicalJson` en `storage.ts`) | `actions.ts:187`, `authority/gate.ts:79`, `capabilities/branding-source.ts:9`, `cognition/v2/storage.ts:10,15`, `published-card.ts:46`, `security-v2/event-relay.ts:6`, `transversal/thread/index.ts:9` |
| `computeHash` | 2 | `kernel/audit/in-memory-store.ts:14`, `kernel/audit/store-store.ts:47` |
| `normalize` | 3 | `engine/business/resolver.ts:13`, `engine/views/resolver.ts:43`, `routes/workspaces.ts:16` |
| `pruneOld` | 2 (idénticas) | `backup.ts:59`, `backup-tenant.ts:65` |
| `reconcileCapabilityInventory` | 2 (contratos distintos) | `capabilities/professional-inventory.ts:43`, `execution/capability-inventory.ts:26` |
| `ensureSchema` | 5 | `engine/transversal/{authority/decision-store,deliveries/index,errands/storage,humans/index,thread/index}.ts` |
| `CREATE TABLE` | Disperso + 5 `ensureSchema` | `db.ts:756`, `cognition/v2/storage.ts:35-...`, `cognition/v2/longitudinal/memory.ts:77`, `voice-v2/coordinator.ts:25`, `security-v2/event-relay.ts`, y los 5 módulos transversal |

Avisos antes de unificar:

- Las serializaciones canónicas no son iguales: unas filtran `undefined` y otras no. Unificarlas cambia hashes si se elige mal la variante. Requiere pruebas de igualdad de salida por módulo.
- `normalize` de `engine/business/resolver.ts` quita además sufijos societarios (`s.l.`, `s.a.`, `inc`, `llc`) y colapsa espacios; los otros dos solo pasan a minúsculas y quitan tildes. No son intercambiables.
- `reconcileCapabilityInventory` tiene dos implementaciones con firmas y consumidores distintos; no fusionar sin contrato.

## 4. Observabilidad en cuatro capas, no cuatro duplicados

- `engine/observation` (empresa, montada en `/api/observation`, `app.ts:1338`), `engine/observability` + `metrics/` (telemetría del proceso, `/metrics`, `app.ts:1378`) y `engine/observer` (diagnóstico con LLM, `/api/observer`, `app.ts:1019`). Son responsabilidades distintas; el nombre común confunde.
- El registro de métricas sí es único: `globalMetrics` en `metrics/registry.ts:295`.
- Quedan dos prefijos (`agente_observation_*` y `agente_kernel_*`) y el fallo ya reportado de exportación agregada (`renderAggregate` deja fuera las métricas de observación cuando hay token). No se ha tocado: depende de los datos del servidor y del bloque 2.

## 5. Despliegue heredado

`deploy.yml` sigue publicando en Fly con Doppler (`flyctl`, `doppler secrets import`). La publicación nueva es `infra/servidor/publicar.sh`. No se borra `deploy.yml` ni `dev:doppler` sin confirmar con el servidor qué está en uso.

## 6. Orden seguro propuesto (sin web)

1. Clasificar con el responsable cada fichero sin uso: marcar el andamiaje y confirmar qué es obsoleto.
2. Solo lo confirmado como obsoleto se retira; las 7 claves de `package.json` son limpieza mecánica opcional.
3. Llevar todas las listas de gates al registro único; retirar `run-gates.ts` solo después.
4. Unificar helpers y tablas con pruebas de equivalencia, no a ciegas.
5. Observabilidad y servidor propio cuando lleguen los datos del servidor.

Todo lo anterior queda pendiente de autorización expresa. No se ha ejecutado ningún paso.
