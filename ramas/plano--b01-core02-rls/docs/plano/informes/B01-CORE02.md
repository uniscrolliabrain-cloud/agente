# B01 MT10 · CORE02 · RLS real y separación de empresas

Fecha 2026-12-10 · base main a3def598 · rama plano/b01-core02-rls.

## Estado actual, comprobado por lectura

| Garantía | Evidencia | Estado |
|---|---|---|
| Partición lógica | db-tenant.ts compone tenant:owner, comprueba scope | Existe, no equivale a RLS |
| RLS records | db-rls.ts ENABLE/FORCE y política de tenant_id | Parcial, sin certificación |
| Backfill | columna NOT NULL DEFAULT default; Store escribe solo owner/kind/id/data | No preserva procedencia de empresas |
| Contexto SQL | withTenantRls usa transacción y set_config local | Búsqueda de llamadas: solo definición, no wiring productivo localizado |
| Rol SQL | enableRls ejecuta DDL con Store de aplicación | No hay prueba del rol productivo restringido |
| Cognition V2 | installCognitionRls, tablas de voz/cyber opt-in, tests PG | Existe por módulo; no cubre records |
| Activación compartida | app.ts bloquea V2 completo con MULTI_TENANT_SHARED, desactiva personas V2 | No retirar guard |
| Worker independiente | worker-entry.ts createStore y recoverInterruptedActions, sin enableRls localizado | Revisar bootstrap antes de activar shared |

Los scripts migrate-tenant-id, migrate-tenant-scope y drop-tenant-id-column
son históricos y no sirven como migración certificada actual. Prohibido
ejecutarlos sobre datos de producción: asignación global default y borrado
de columna contradicen una migración multiempresa con procedencia.

## PS1: prueba de realidad

tests/core-02/records-rls.test.ts reproduce el DDL real y el Store real,
con dos empresas, mismo actor e ID, fila de sistema y rol NOLOGIN
NOSUPERUSER NOBYPASSRLS. Siete subcasos: ausencia de scope, procedencia de
backfill, lectura bajo scope, escritura, wiring automático, ownership
incompatible y ausencia de fuga de contexto. El flujo normal sin URL
omite este test. Nuevo workflow focal con Postgres 17 efímero,
credenciales locales de fixture, permiso contents:read; nunca usa
secretos ni conexiones del usuario. No se toca CI general ni se relajan gates.
Las expectativas rojas son hipótesis hasta obtener logs.

## Decisión pendiente del founder (P0 E)

Distinguir múltiples empresas por instalación de una base compartida
entre instalaciones/clientes. Mantener el aislamiento actual mientras
se caracteriza PG. No activar MULTI_TENANT_SHARED en producción.
Si se autoriza el modelo compartido: migración explícita de procedencia,
separación de identidades globales y datos de tenant, roles de migración
y runtime distintos, política USING/WITH CHECK y binding de owner,
contexto transaccional desde principal resuelto, inventario de SQL
privilegiado, pruebas de worker/recovery, pooling y concurrencia.
La activación requiere backup, dry-run, rollback y verificación real.
No conceder BYPASSRLS al runtime ni dar scope system por defecto.

## Otros residuales CORE02

- P1 F/T10: cursor y fair share del worker; CORE03/B10.
- P1 G: cognición por instalación; A02/A08/A10, B11.
- T09: inventario rawQuery/select; A05/J08, previa clasificación.
- T14: suspensión durante refresh Google; B08/A05.
- T16: volúmenes entre réplicas; B09/B10.
- T17: cachés RAG/navegador/Computer; B02/B09/B10.
- Lápida, retención y reutilización de ID: decisión founder, sin borrado.
- Literal laia: A16/A17, confirmar contrato humano/actor, no renombrar.
- Enlaces v1: regeneración, verificar test actual; A19 no sustituye RLS.
Asignaciones propuestas, aún no cierre certificado.

## Checkpoint otras ramas
R01 verde 48578153521. R02/R03 verde 48585569076: 1589 tests,
1559 pass, 0 fail, 25 skip, 5 TODO. R05 readiness verde
48581078393; fence de admisión por empresa no cerrado.
R04 c9d748c9 en CI 48587118312.
No merge, deploy, migraciones reales ni cambios en flags.
