# AG06 — FINAL

Implementación: entregada. Presenter determinista, seis fases, trece motivos, validación de evidencias, Zod y AG-UI CUSTOM; tests escritos y activos. MT1–MT4 entregados documentalmente.

Estado real: comparación GitHub del perímetro realizada; script ownership NOT_RUN; typecheck NOT_RUN; tests locales NOT_RUN; contrato NOT_RUN; medición NOT_RUN; E2E NOT_RUN. Exención founder para controles no ejecutables, no certificación. No se modificó ningún archivo congelado ni existente en base. No se aplicó cableado.

Pendiente: construir factoría y cablear runtime con AG11, consumir evento con AG07, reconciliar CONTRACT-REQUEST, certificar E02/E04 y aislamiento de tenant, latencia real y flags. El Presenter no reemplaza autoridad ni valida identidad por sí solo.

Ejecutar tras integración: node scripts/transversal/check-ownership.mjs AG06 (en rama individual), npx tsx --import ./tests/setup.ts --test 'tests/transversal/ag06/*.test.ts', npx tsx --import ./tests/setup.ts --test tests/transversal/contract.test.ts, pnpm typecheck; luego escenarios AG12 con puertos reales.
