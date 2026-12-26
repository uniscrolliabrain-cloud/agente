# Multitenant actual frente a un cliente por instalación

**Fecha:** 2026-12-24 · **Rama:** `campaign/sops-empresa` · **HEAD:** `abc91a3c4`
**Tipo:** auditoría de solo lectura. No se ha borrado, editado ni movido código. Solo se crean documentos.
**Anexo:** [coste, dependencias y migración](2026-12-24-multitenant-anexo-tecnico.md).

## Resumen

Hoy el código está construido para **varias empresas dentro de una misma instalación**: una persona puede tener varias *memberships*, cambiar de empresa con `switch-tenant`, y el servidor separa las filas por prefijo `tenantId:` y, en Postgres compartido, por RLS (`MULTI_TENANT_SHARED=true`).

Ese modelo es el que añade peso y complejidad. Si cada cliente pasa a ser **su propio grupo de contenedores con su propia base de datos y su propio usuario**, la separación ya la da la base de datos y el contenedor. Casi todo el andamiaje de «varias empresas en un servidor» deja de ser necesario.

El código tocado por el modelo compartido es grande: `tenantId` aparece **3.790 veces** en `apps/server/src` (540 ficheros `.ts`). No es un borrado pequeño, pero sí es sobre todo **restar**: quitar capas, no reescribir negocio.

## 1. Qué existe hoy (evidencia)

| Capa | Dónde vive | Qué hace |
| --- | --- | --- |
| Resolución del tenant por petición | `apps/server/src/tenant-principal.ts` (200 líneas), usado en `app.ts` ~830–945 y ~1185–1205 | Elige empresa por JWT, sesión, membership primaria o `x-tenant-id`. Corta si no hay membership, si hay `TENANT_MISMATCH` o si la empresa está suspendida. |
| Servicio de empresas | `apps/server/src/engine/tenant.ts` (350) | Membership primaria, `user-tenants`, registro `tenant-membership`, `tenant-state`, `tenant-membership-mode`, caché, `companiesFor`, `membershipsFor`, `addMembership`, `removeMembership`, `canRequestGovernedSop`. |
| Selección de empresa | `apps/server/src/auth-routes.ts` (`POST /api/auth/switch-tenant`, `GET /api/auth/me` con `companies`) | Emite una sesión nueva apuntando a otra empresa. |
| Panel de plataforma | `apps/server/src/admin-tenants.ts` (345) | `GET/POST/PATCH/DELETE /api/admin/tenants`, members, suspender, reanudar, baja con lápida. **Ningún consumidor en `apps/web/src`.** |
| Almacén con prefijo | `apps/server/src/db-tenant.ts` (407), `tenant-scope.ts` (30) | Clave `${tenantId}:${owner}`, `AsyncLocalStorage` por petición, `scanPartitions`, `scanWithTenant*`, `scanByStatusWithTenant*`, `scanWithTenantCursor`, `allTenantPrefixes`. |
| RLS de Postgres | `apps/server/src/db-rls.ts` (147), `engine/cognition/v2/rls.ts` (91), `engine/transversal/rls.ts` (25), partes de `db.ts` | Columna `tenant_id`, índice, trigger, función `agntia_records_partition`, dos políticas y `set_config('app.tenant_id')` por transacción. Solo se activa con `MULTI_TENANT_SHARED=true` (`db.ts:56,674–681`). |
| Interruptor compartido | `MULTI_TENANT_SHARED` en ~15 ficheros (`db.ts`, `index.ts`, `app.ts`, `metrics-exporter.ts`, `notification-prefs.ts`, `computer-tools.ts`, `computer-routes.ts`, `kernel/audit/store-store.ts`, `cognition/v2/runtime.ts`, `cognition/v2/storage.ts`, etc.) | Rama de comportamiento para el modo compartido. `configure-prod-db.yml:147–150` escribe `MULTI_TENANT_SHARED=true` al aplicar en Fly. |
| Admin cruzado | `apps/server/src/admin-routes.ts` (`/api/admin/tenants/:tenantId/...`) | Uso, feedback, schema, auditoría, roles por empresa desde un admin de plataforma. |
| Clasificación de claves | `apps/server/src/engine/tenant-records.ts` (292) | `recordOwner`, `parseRecordOwner`, `assertRecordAccess`, plan de migración. Solo lo consume `scripts/migrate-vertical-slice-records.ts`. |
| Resolvers del kernel | `apps/server/src/kernel/tenancy/` (131 en total) | `ServiceTenantResolver` está cableado. `DefaultTenantResolver` solo queda en tests y constante. `DatabaseTenantResolver` (85) **no lo instancia nadie** (andamiaje Supabase). |
| Permisos internos de empresa | `apps/server/src/engine/authz/tenant-permissions.ts` (117) | Matriz `owner/admin/member` con `records.read`, `actions.prepare`, `actions.approve`, `members.manage`, `tenant.admin`. Útil aunque solo haya una empresa. |
| Auth alternativa | `AUTH_PROVIDER=session|supabase`, `apps/server/src/engine/auth/jwt.ts` (60), `jwt-principal.ts` (56), `jwt-verify.ts` (229) | JWT de Supabase con resolución de membership. |
| Copias | `apps/server/src/backup-tenant.ts` (173), `index.ts` (backup por tenant) | Backup por `dataDir/tenants/<tenantId>/...`; el arranque recorre `tenant-membership` para audit chain, informes y métricas (`index.ts:52,71,80,97,198`). |
| Scripts de migración | `scripts/migrate-tenant-*.ts`, `drop-tenant-id-column.ts`, `backfill-task-tenant.ts`, `provision-acme-tenant.ts`, `provision-agntia.ts`, `provision-vertical-slice.ts` | 1.276 líneas en total. Varios son de un solo uso. |
| UX de cambio de empresa | `apps/web/src/api/auth.ts:109`, `components/TopBarV2.tsx:42,94`, `App.tsx:300,543–545` | Menú «Tus empresas» y `switchCompany`. No tocar la web sin autorización; aquí solo se señala. |

## 2. Qué puede salir o simplificarse (candidatos)

La cifra es **código candidato**, no líneas que se borren enteras sin revisar. Varias piezas tienen partes útiles que se conservan.

| Estado | Pieza | Líneas aprox. | Motivo |
| --- | --- | --- | --- |
| `retirar` | `admin-tenants.ts` y rutas `/api/admin/tenants` | 345 | Administrar varias empresas de plataforma. Sustituido por la CLI y Docker Compose. No tiene UI que lo consuma. |
| `retirar` | RLS de filas: `db-rls.ts`, `cognition/v2/rls.ts`, `transversal/rls.ts` y ramas de `db.ts` | 263 + partes de `db.ts` | Con una base y un usuario por cliente, el aislamiento es la base. Quita `set_config` por transacción, la función de partición, el trigger y las políticas. |
| `retirar` | `MULTI_TENANT_SHARED` y sus ramas | ~15 ficheros | Deja de haber dos modos. Un solo camino de comportamiento. |
| `simplificar` | `TenantScopedStore` (`db-tenant.ts`) y `tenant-scope.ts` | 437 | Sobran `scanPartitions`, `scan*WithTenant*`, `allTenantPrefixes`, prefijos y comprobación de scope. Queda un envoltorio mínimo o el store directo. |
| `simplificar` | `engine/tenant.ts` | 350 | Sobran memberships múltiples, registro, caché y cambio de empresa. Queda el identificador fijo de la instalación y, si se quiere, un estado activo/bloqueado. |
| `simplificar` | `tenant-principal.ts` | 200 | Queda «usuario autenticado y activo de esta instalación». Sin JWT con empresa, sin selección de sesión, sin `TENANT_MISMATCH` entre empresas. |
| `retirar` | `switch-tenant`, `companiesFor`, `user-tenants`, `companies` en `/api/auth/me` | ~80 en servidor | Un usuario pertenece a la instalación; no hay a qué cambiar. |
| `retirar` (tras migrar datos) | `tenant-records.ts` y plan de migración | 292 | Herramienta de migración, no parte del modelo final. |
| `retirar` (web, con autorización) | `switchCompany`, `companies`, menú de empresa en `TopBarV2`, cableado en `App.tsx` | ~60 en web | Reflejo del selector que desaparece. |
| `archivar` | Scripts de migración de un solo uso | ~500 de 1.276 | Se conservan hasta terminar la migración; después pasan a histórico. `provision-vertical-slice.ts` (774) no es solo de tenant; revisar aparte. |
| `retirar` si no se usa | `AUTH_PROVIDER=supabase` + `engine/auth/jwt*.ts` | 345 | JWT con membership de Supabase. **Confirmar antes** si el login real lo usa; el login por sesión y OAuth pueden quedarse. |
| `andamiaje` | `DatabaseTenantResolver` (85) | 85 | Ya sin uso hoy. En el modelo nuevo se sustituye por un resolver constante. |
| `revisar` | Tests | 2.235 en 16 ficheros dedicados | 402 de 563 ficheros de test mencionan `tenant`. No borrar en bloque: adaptar los de multiempresa y conservar cobertura de aislamiento. |

Suma de candidatos claros de servidor y scripts: **unas 2.000 líneas** (hasta ~2.900 con JWT Supabase y scripts de un solo uso). Además, desaparece el coste de RLS en cada transacción.

## 3. Qué se conserva

- Usuarios, sesiones, login local, OAuth, OTP/signup que se usen, y el guard de usuario activo.
- La matriz de permisos internos `owner/admin/member` de `tenant-permissions.ts`, aplicada a la única empresa de la instalación.
- Kernel, runtime, eventos, store, ficheros, SOPs, negocio y observabilidad. Nada de eso cambia.
- El identificador del cliente (`panaderia`) como **etiqueta** en logs, métricas, backups y el informe de observabilidad. Deja de ser una frontera de seguridad.
- Copias: el contenido (`files`, perfiles) y el volcado de su base. El árbol por tenant se puede simplificar a la carpeta de la instalación.
- `personalSession` (Termux) puede apuntar a la empresa fija de la instalación.

## 4. Modelo ligero recomendado (un cliente por instalación)

1. **Contenedor o grupo por cliente** con la misma imagen, su `.env` y límites de CPU y memoria.
2. **Una base y un usuario por cliente** en el mismo Postgres. La frontera es la base. Para que sea real: `REVOKE CONNECT ON DATABASE cliente_x FROM PUBLIC` y dar `CONNECT` solo a su rol, sin superusuario ni `BYPASSRLS`. Sin eso, cualquier rol con `CONNECT` por defecto puede entrar a otra base del mismo clúster.
3. **Un solo tenant lógico fijo por proceso**: variable `AGENTE_TENANT_ID=panaderia`, leída y validada al arrancar. Un `StaticTenantResolver` mínimo sustituye a los tres resolvers actuales.
4. **Sin memberships ni selector**: el usuario existe en la base del cliente y pertenece a esa empresa. El alta de personas se hace dentro de esa instalación.
5. **Sin RLS y sin prefijo de tenant en filas nuevas**: claves simples (`owner/kind/id`). Para instalaciones nuevas no se crea `tenant_id`, ni trigger, ni políticas. Las claves viejas se migran una vez con un script dedicado.
6. **Pausar un cliente** = pausar o parar su contenedor; si se necesita un interruptor lógico, un único registro `install-state` en su base, no un registro de plataforma.
7. **Trabajadores**: sin recorrer particiones ni descubrir empresas. Un worker por cliente o el del grupo, apuntando a la misma base.
8. **Copia diaria por base** (`pg_dump`) y de ficheros, guardada fuera de Contabo, con restauración probada antes del primer cliente de pago.
9. **Alta, actualización, pausa y copia** con la CLI propuesta (`agntia-cliente ...`). El panel puede ir encima después.
10. **Frontend común** sin menú de empresas; el subdominio fija la instalación.

## 5. Orden seguro de trabajo

| Fase | Qué se hace | Qué no se toca |
| --- | --- | --- |
| 0. Medir y confirmar | Salida del comando del servidor; confirmar si producción usa hoy `MULTI_TENANT_SHARED=true` (el workflow lo escribe al aplicar) y si `AUTH_PROVIDER=supabase` está en uso. | Nada de código. |
| 1. Piloto nuevo | Crear una instalación nueva con `AGENTE_TENANT_ID`, base y usuario propios, sin RLS. Validar login, datos, worker y copia. | La instalación compartida actual. |
| 2. Migrar clientes uno a uno | Base y usuario nuevos; exportar datos y ficheros de ese cliente; importar; comprobar; cambiar Caddy. El despliegue viejo queda como respaldo durante la transición. | Los demás clientes. |
| 3. Retirar lo viejo | Solo cuando no queden clientes en el modelo compartido: quitar rutas, UI de selector, RLS del servidor y, tras copia, los objetos de RLS de la base vieja; archivar scripts y adaptar tests. | Datos sin copia; `docs/legacy`. |

## 6. Riesgos y avisos

- **Los tests son el mayor acoplamiento**: 402 de 563 ficheros mencionan `tenant`. La retirada es por fases, con pruebas de reemplazo, no por borrado masivo.
- **El workflow de producción ya escribe `MULTI_TENANT_SHARED=true`** (`configure-prod-db.yml`). Si se aplicó, la base actual tiene RLS y datos de varias empresas. Primero hay que leer esa base y migrar; no se puede quitar nada de allí a ciegas.
- **Quitar RLS sin separar bien las bases** baja la defensa. La base y su usuario, la red de Docker y los límites de recursos pasan a ser la frontera. Hay que revocar `CONNECT` a `PUBLIC`.
- **Claves de datos**: si se quita el prefijo `tenantId:`, hay que transformar claves en la migración o mantenerlo congelado al importar. No hacerlo en caliente sobre la base en uso.
- **Dos clientes en el mismo proceso** seguiría siendo posible si no se separan contenedores; el modelo asume un proceso por cliente.
- **Autenticación**: separar bases separa sesiones y contraseñas. El frontend común necesitará saber la URL de su API si deja de ser mismo origen.
- **Lo de la web no se toca** en esta auditoría; el selector de empresa solo se señala como candidato.

## 7. Evidencia de la comprobación

Comandos usados (solo lectura): `rg`, `wc -l`, `git status`. Referencias verificadas en este árbol de trabajo en la fecha indicada. No se ha ejecutado ningún servidor ni test para esta auditoría.
