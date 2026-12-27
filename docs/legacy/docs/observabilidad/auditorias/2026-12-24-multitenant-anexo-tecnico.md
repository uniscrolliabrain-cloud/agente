# Anexo técnico — coste, dependencias y migración del multitenant

**Fecha:** 2026-12-24 · **Rama:** `campaign/sops-empresa` · **HEAD:** `abc91a3c4`
**Tipo:** auditoría de solo lectura. Sin cambios de código, sin ejecutar tests ni servidores.
Complementa a [Multitenant actual frente a un cliente por instalación](2026-12-24-multitenant-por-instalacion.md).

## 1. Coste del modelo actual

### 1.1 Por petición autenticada

El middleware de `app.ts` (~900–930) llama a `resolveTenantPrincipal` con cuatro dependencias:

| Llamada | Qué hace | Coste |
| --- | --- | --- |
| `membershipTenant` → `resolveStrict(owner)` | Lee membership primaria (`get` de `tenant-membership/default`). Cachea por owner 5 min solo si el origen es `database`. | 1 lectura la primera vez; 0 después. |
| `membershipsFor(owner)` | `list` de `user-tenants` del usuario, sin caché. | 1 lectura **cada petición**. |
| `hasDurableMemberships(tenantId)` | Lee `system/tenant-membership-mode/<tenant>`; si no existe, lanza un `SELECT 1` sobre `user-tenants`. | 1 lectura cada petición (más 1 SQL si no hay marca). |
| `tenantState(tenantId)` | Lee `system/tenant-state/<tenant>`. | 1 lectura cada petición. |

Después, las rutas sensibles vuelven a llamar a `findMembership` y `tenantState` (`company-routes.ts:87–90`, `engine/observation/routes.ts:37`, `skills/sop-routes.ts:38–39`, autoridad y aprobaciones en `app.ts:251–291`, etc.).

**Mínimo en modo multitenant: 3 lecturas de store por petición autenticada, más 4–5 con la caché fría.** No hay medición de tiempos; esto es lectura de código.

### 1.2 RLS: una transacción por operación

Con `MULTI_TENANT_SHARED=true`:

- `TenantScopedStore.get/list/put/...` llama a `withTenantRls` (`db-tenant.ts:50–57`).
- `withTenantRls` llama a `Store.withRecordsTenant` (`db.ts:72–90`).
- `withRecordsTenant` entra en `onTransactionConnection` (`db.ts:528–560`): abre `BEGIN`, ejecuta `SELECT set_config('app.tenant_id', $1, true)`, hace la operación y hace `COMMIT`.

Es decir: **cada lectura o escritura de `records` fuera de una transacción explícita paga una transacción y un `set_config`**, aunque sea un `get`. Además, los recorridos de mantenimiento (`scanPartitions`, `db-tenant.ts:297–313`) consultan **una vez por cada empresa** y juntan los resultados en memoria.

Esto es la explicación más creíble en el código de la lentitud percibida. Falta medirlo en el servidor real. En un modelo de una base por cliente desaparecen las tres cosas: `set_config`, la transacción por operación y el bucle por empresa.

### 1.3 Arranque y tareas periódicas

- `index.ts` recorre `tenant-membership` en **5 sitios**: cadena de auditoría (línea 52), informes diarios (71), refresco de métricas (80), backup por empresa (97) y arranque de kernel (198).
- `worker-entry.ts:31` recorre la misma lista para los informes diarios.
- `AgentService.collectActiveTenants()` (`engine/service.ts:2917`) se usa en 4 puntos de mantenimiento (449, 584, 824, 881) y escanea `tenant-membership` o los prefijos vistos.
- En una instalación por cliente todo esto pasa a ser **un solo valor fijo**.

## 2. La membership no es solo «varias empresas»

**25 ficheros del servidor** usan `findMembership`, `membershipsFor`, `tenantState`, `hasDurableMemberships` o `tenantAccess`:

- Petición y autoridad: `app.ts`, `tenant-principal.ts`, `engine/authz/human-authority.ts`, `engine/auth/jwt-principal.ts`, `engine/authority/adapters.ts`, `oauth-login.ts`, `skills/sop-routes.ts`.
- Negocio y lectura: `company-routes.ts`, `engine/observation/routes.ts`, `engine/actors/service.ts`, `engine/actors/professional-profile.ts`, `engine/tenant.ts`, `engine/transversal/compose.ts`, `engine/transversal/directory/members.ts`, `engine/sop-executor.ts`.
- Cognición, canales y admin: `engine/cognition/v2/runtime.ts`, `engine/cognition/v2/knowledge.ts`, `engine/observer/runtime-binding.ts`, `cognition-v2-routes.ts`, `leads-routes.ts`, `voice-routes.ts`, `whatsapp-routes.ts`, `admin-tenants.ts`.

La membership es también **la fuente del rol** (`owner/admin/member`) y del estado de la empresa. Por eso no se puede quitar sin más: hay que sustituirla en 25 ficheros.

**Ruta más barata:** conservar **una sola membership por usuario** para la empresa fija de la instalación. Así los 25 ficheros siguen funcionando y solo se retira la capa de varias empresas (`user-tenants`, registro de empresas, `switch-tenant`, `companies`, `admin-tenants`, modo durable y cachés).

Ya existe un camino de una empresa: `legacyFallbackAllowed` (`app.ts:837–838`) permite que una sesión sin membership caiga a `default` cuando el proveedor es `session` o el modo es `sample`, y `AgentService.ensure()` (`engine/service.ts:1056–1063`) crea la membership primaria automáticamente. El modo de una empresa está a medio construir; falta cerrarlo y retirar el de varias.

### Nombres de empresa clavados en el código

En `apps/server/src`: `"default"` 129 veces, `"agntia"` 34, `"maitreya"` 4, `"acme"` 3. Piezas concretas:

- `canonical-owner.ts` (61 líneas): ata el correo del fundador a la empresa `agntia` al entrar con GitHub. Lo usa `oauth-login.ts:393` y varios tests.
- `maitreya-signup.ts` (78 líneas): alta con la empresa `maitreya` fija.
- `acme-owner.ts` (68 líneas): ata el owner de GitHub a la empresa demo `acme`. **Ningún fichero lo importa**; solo aparece en una expresión regular de `scripts/observe/arquitectura.ts`. Estado: `sin-uso-revisar` (candidato de la auditoría de código muerto).
- `COGNITION_V2_TENANTS` y `COGNITION_V2_PERSONA_TENANTS`: listas de empresas por variable de entorno.

En el modelo nuevo, cada una de estas piezas pasa a ser configuración o arranque de una instalación concreta, no código compartido.

## 3. Datos y migración

- **No hay carpeta de migraciones ni ficheros `.sql` versionados.** El esquema se crea al arrancar con `CREATE TABLE IF NOT EXISTS` (más de 80 sentencias `CREATE/ALTER` repartidas por el servidor). `records` se crea en `db.ts:756`.
- `records` tiene clave primaria `(owner, kind, id)`. El `owner` guarda el prefijo de empresa: `<tenantId>:<owner>`. En piezas más nuevas el resto es `<tenantId>:t`, `<tenantId>:u:<actor>`, `<tenantId>:c:<conexión>` o `<tenantId>:e:<ejecución>` (`engine/tenant-records.ts`). Quitar el prefijo `<tenantId>:` da una clave local única dentro del cliente.
- Además de `records` hay tablas propias con columna `tenant` en la clave: las de `cognition_v2_*` (22 tablas más las de voz, cyber y longitudinal) y las 7 de `transversal_*`. En modo compartido también llevan RLS. **La migración de un cliente tiene que copiar esas tablas, no solo `records`.**
- **No existe script de exportación ni de baja completa de un cliente.** En `scripts/` solo hay migradores, aprovisionamiento y copias (`migrate-tenant-*.ts`, `provision-*.ts`, `backup*.ts`).

### Copias: dos avisos importantes

1. `backup-tenant.ts` solo copia `files` y `browser-profiles`. **No copia la base de datos.**
2. `apps/server/src/backup.ts` (`BACKUP_DATABASE_MODE_V1`) solo incluye la base si es PGlite embebida en `DATA_DIR/postgres`. Con `DATABASE_URL` externa, el manifiesto avisa de que la base no viaja. **Pero si el host es `127.0.0.1` o `localhost`, lo clasifica como «embedded»** y busca `DATA_DIR/postgres`. En el modelo nuevo con Postgres local en el mismo Ubuntu, la base no está en `DATA_DIR/postgres`: la copia puede salir sin base y el manifiesto decir que es PGlite embebido.

Para el modelo nuevo hace falta `pg_dump` por cliente, guardado fuera de Contabo, y una restauración probada. `databaseMode()` debería distinguir «Postgres local externo» de «PGlite embebido».

## 4. Tests y verificación

- 563 ficheros de test; **402 mencionan `tenant`**. Dedicados al aislamiento/multiempresa: 16 ficheros, 2.235 líneas (`tenant-*.test.ts`, `auth-me-tenant`, `tenant-switch`, `companies-and-switch`, `team-space-isolation`, `read-spaces-isolation`, etc.).
- Los tests de RLS contra Postgres (`tests/core-02/records-rls.test.ts`, `tests/cognition-v2-rls.test.ts`, `tests/cognition-v2-rls-modules.test.ts`, `tests/transversal/rls.test.ts`) **se saltan si falta el entorno de Postgres desechable** (`B01_RLS_FIXTURE_URL` y similares).
- El workflow `b01-rls-fixture.yml` los ejecuta en push/PR solo para ciertas ramas y rutas. **La lista de ramas no incluye `campaign/sops-empresa`**; sí tiene `workflow_dispatch`. En esta rama la garantía de RLS no se reverifica sola.
- No hay test de rendimiento del modelo compartido. **Estado de esta auditoría: NOT_RUN** (no se ejecutó ningún test ni servidor).

## 5. Hallazgos para auditoría cruzada

| ID | Hallazgo | Evidencia | Estado |
| --- | --- | --- | --- |
| MT-01 | La membership es dependencia de 25 ficheros (rol y estado, no solo multiempresa). | Lista de la sección 2. | `confirmar`: conviene conservar una membership por usuario. |
| MT-02 | Con RLS, cada operación de store fuera de transacción abre transacción y hace `set_config`. Los scans recorren empresa por empresa. | `db.ts:72–90,528–560`; `db-tenant.ts:50–57,297–313`. | `retirar` en modelo por cliente; medir en servidor. |
| MT-03 | `acme-owner.ts` no tiene importadores vivos. | Búsqueda sin resultados fuera del propio fichero; 68 líneas. | `sin-uso-revisar`. |
| MT-04 | `canonical-owner.ts` y `maitreya-signup.ts` clavan empresas y correos del fundador. | `oauth-login.ts:393`; 4 usos de `maitreya`, 34 de `agntia`. | `simplificar` a configuración por instalación. |
| MT-05 | No hay script para exportar o dar de baja a un cliente. | `scripts/` sin `export-tenant` ni `delete-tenant`. | `necesario` antes de migrar. |
| MT-06 | Backups no cubren la base; con Postgres en `127.0.0.1` puede clasificarse como embebido y omitirla. | `backup-tenant.ts` ROOTS; `backup.ts:37–50,100–132`. | `riesgo` para el modelo nuevo. |
| MT-07 | Los tests de RLS no corren en esta rama sin lanzar el workflow a mano. | `b01-rls-fixture.yml` (ramas y `skip`). | `verificar`. |
| MT-08 | Arranque y mantenimiento recorren empresas en 5 + 1 + 4 puntos. | `index.ts:52,71,80,97,198`; `worker-entry.ts:31`; `service.ts:449,584,824,881`. | `simplificar` a un tenant fijo. |

## 6. Ruta de cambio mínimo para un cliente por instalación

1. **Tenant fijo:** `AGENTE_TENANT_ID=<slug>` al arrancar; un resolver constante.
2. **Una membership por usuario** en la empresa fija (se conservan los 25 ficheros y la matriz de permisos). Retirar `user-tenants`, registro de empresas, `switch-tenant`, `companies`, `admin-tenants` y `tenant-membership-mode`.
3. **Una base y un usuario por cliente** en Postgres; `REVOKE CONNECT ... FROM PUBLIC`. Sin RLS, sin prefijo en datos nuevos.
4. **Store sin particiones:** `db-tenant.ts` mínimo, sin `scanPartitions` ni `withTenantRls`.
5. **Migrador propio:** exportar `records` del cliente (prefijo `<tenantId>:`) y sus filas en `cognition_v2_*` y `transversal_*`, quitar el prefijo de `owner`, importar en base nueva y verificar.
6. **Copia por base:** `pg_dump` diario fuera de Contabo y prueba de restauración.
7. **Boquerón:** quitar `MULTI_TENANT_SHARED` y los bucles por empresa.
8. **Web:** quitar el menú de empresas solo con autorización; sin tocarlo ahora.

No se ha modificado ningún fichero de código en esta auditoría.
