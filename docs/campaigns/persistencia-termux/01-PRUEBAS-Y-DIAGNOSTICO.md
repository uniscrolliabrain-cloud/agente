# Bloque 1 · Pruebas y diagnóstico

## 001 · Añadir PostgreSQL 18 al workflow existente

- **Lee** `.github/workflows/b01-rls-fixture.yml`, `package.json`, `tests/core-02/records-rls.test.ts` y los archivos cognitivos que el workflow ejecuta.
- **Edita** solo el workflow y el ledger. Haz que el job existente ejecute una matriz PG17/PG18 en `ubuntu-latest`, con `postgres:17-alpine` y `postgres:18-alpine`, `fail-fast: false`, mismo puerto por job y credenciales sintéticas. Conserva el servicio, permisos de solo lectura y las pruebas actuales. Añade la rama exacta a `push.branches`. Incluye los futuros archivos específicos de esta campaña en los filtros a medida que se añadan.
- **Comprueba** en Actions ambos jobs del mismo SHA. Los fixtures RLS restrictivos y Cognition deben ejecutarse con las URL del servicio de cada job. Un fallo exclusivo de PG18 se anota con el paso y mensaje exactos, nunca se excluye la versión para pasar.
- **Entrega** diff del workflow, dos enlaces/resultados y los tests realmente ejecutados. Siguiente 002.

## 002 · Fixture de datos mínimos recuperables

- **Lee** `tests/auth-personal-termux.test.ts`, `tests/auth-me-tenant.test.ts`, `apps/server/src/threads-routes.ts`, `apps/server/src/files.ts` y `tests/backup-restore.test.ts`.
- **Edita** un helper de fixture bajo `tests/helpers/` y `tests/termux-persistence.test.ts`. Usa Store y puertos existentes contra una base desechable local de CI con una variable exclusiva del fixture. Crea un usuario, dos empresas distinguibles, una membresía vigente, una conversación y un archivo con metadatos SQL más bytes en su ruta efectiva. Conserva los ID y hash sintéticos esperados. Añade solo la invocación del fixture al workflow existente. Dale base propia en cada job, como hace Cognition.
- **Comprueba** lecturas mediante los consumidores existentes. Asegura que la segunda empresa no aparece a través de la membresía de la primera. El modo CI debe fallar si falta la URL de fixture, y debe rechazar destinos ajenos al servicio desechable.
- **Entrega** fixture reutilizable y una prueba positiva y otra de aislamiento. Siguiente 003.

## 003 · Reproducir la detección errónea de PostgreSQL nativo

- **Lee** `apps/server/src/backup.ts` (`databaseMode`), `apps/server/src/db.ts` (`createStore`) e `index.ts`.
- **Edita** una prueba focal en `tests/backup-restore.test.ts` o un archivo de regresión explícito dentro de `tests/`. Reproduce una URL sintética con `localhost:55433/agntia_local?host=%2Fpath%2Fto%2Fsocket`. Contrasta con PostgreSQL TCP por loopback, PostgreSQL remoto sintético, URL ausente y DSN no válido. Restablece el entorno tras cada prueba.
- **Comprueba** el rojo orientado al comportamiento objetivo. Hasta 006, mantenlo como TODO con el motivo o en una prueba optativa ejecutable y documentada. El gate ordinario debe seguir ejecutando las demás pruebas. Registra la orden exacta para ver el rojo.
- **Entrega** diferencia entre lo que selecciona el Store y lo que dice el manifiesto. Siguiente 004.

## 004 · Reproducir la pérdida del árbol de documentos

- **Lee** `apps/server/src/files.ts`, `apps/server/src/backup.ts`, `apps/server/src/backup-tenant.ts`, `tests/trans04-tenant-backup.test.ts`.
- **Edita** solo la prueba focal de backup. Crea temporales `tenants/empresa-a/files/` y `tenants/empresa-b/files/`, un archivo legacy `files/` y un directorio irrelevante. Demuestra que el manifiesto y la salida global actuales omiten los dos primeros. Comprueba separación de raíces y limpia temporales.
- **Comprueba** rojo objetivo hasta 009 con la misma metodología del 003. El backup por tenant existente mantiene su alcance de archivos.
- **Entrega** evidencia reproducible con rutas sintéticas. Siguiente 005.

## 005 · Diagnóstico PostgreSQL de solo lectura

- **Lee** `scripts/diagnose-users.ts`, `apps/server/src/config.ts`, `apps/server/src/db.ts` y `apps/server/src/index.ts`.
- **Edita** un único comando focal `scripts/termux-db-status.ts` con prueba en `tests/termux-persistence.test.ts` y una invocación reproducible. Usa el driver actual con conexión corta a PostgreSQL y transacción de lectura. Resuelve la configuración mediante el código existente. Informa versión, modo socket/TCP sin ruta privada, estado, extensiones y tamaños agregados. Omite conteos costosos y toda lectura de contenidos. Un DSN ausente o inválido da un diagnóstico explícito. `createStore()` queda fuera de esta sonda porque inicializa esquema.
- **Comprueba** en PG17 y PG18, usando un rol restringido de fixture cuando proceda. Contrasta que el esquema permanece igual y que ninguna salida contiene DSN, nombre de usuario ni secretos.
- **Corte Codex** 001–005. Revisar el SHA, 2 jobs reales en CI, regresiones previas, exactitud de los rojos 003/004 y sonda sin escrituras. Ejecutar `pnpm typecheck` y pruebas focales. Después de certificar el corte, continuar al 006.
