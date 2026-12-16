# AG04 — MT1
Entrega parcial de implementación, publicada por autorización expresa del fundador de omitir controles no ejecutables.
- Esqueleto: apps/server/src/engine/transversal/thread/index.ts (00e7facd).
- Pruebas iniciales: tests/transversal/ag04/thread.test.ts (c5b8a3f).
- Reutilización: apps/server/src/db.ts:129 (rawQuery), :516–555 (transaction y hooks); apps/server/src/engine/cognition/v2/rls.ts (withCognitionTenant); tests/cognition-v2-delivery-recovery.test.ts (createStore y Postgres condicionado).
- transaction.ts indicado en misión devuelve 404; se utiliza Store.transaction.
- Contrato y rutas congeladas leídos. Cambios exclusivamente en rutas AG04.
- Typecheck, ownership ejecutable, tests de carril y contrato: NOT_RUN (sin checkout ejecutable). Los casos de aplicación, duplicado, stale, concurrencia, aislamiento e historial están TODO; lectura por defecto NOT_RUN.
- Pendiente MT2: esquema, persistencia transaccional, recibos, evento postcommit; completar casos de rollback, reinicio, Postgres/RLS y medición.
- No se declara PASS ni cierre certificado. No hay cableado ni cambios en main.
