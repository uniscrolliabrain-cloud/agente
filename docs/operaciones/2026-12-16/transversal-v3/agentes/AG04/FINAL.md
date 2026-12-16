# AG04 — FINAL / MT4
Estado: ENTREGADO SIN CERTIFICAR. Excepción de controles no ejecutables autorizada por fundador.
MT1: 00e7facd, c5b8a3f8, 13e5e43c.
MT2: 030fb470, 9a249be7, 436b86ec.
MT3: bf10d30f, 8952f7cd, 00ce412b.
MT4: 9e30f26c WIRING, b21cc3d9 parche propuesto.
Implementado: estado por tenant/actor/thread, recibo, CAS, idempotencia, historial, afterCommit. Esquema y RLS propuestos.
NOT_RUN: pnpm typecheck; ownership ejecutable; tests AG04 y contrato; PostgreSQL/RLS; latencia; git apply --check; E2E real. No se declaran PASS, FAIL ni SKIP sin ejecución.
Parche textual, no aplicado ni generado con git diff. WIRING describe el constructor compartido pendiente. El hook de bus no garantiza entrega durable. Revocación y cancelación requieren orquestador/autoridad real; falta prueba de reinicio de DB y RLS restringido. Revisar migración si existe esquema previo MT2. La tabla de recibos es append-only por API, no por grants certificados.
Certificación: ejecutar node scripts/transversal/check-ownership.mjs AG04; pnpm typecheck; npx tsx --import ./tests/setup.ts --test tests/transversal/contract.test.ts; npx tsx --import ./tests/setup.ts --test 'tests/transversal/ag04/*.test.ts'; repetir con COGNITION_TEST_POSTGRES_URL y rol restringido; aplicar parche revisado y ejecutar E02/E04/E09. No habilitar tenant hasta verificar.
No se han modificado archivos existentes de la base ni main.
