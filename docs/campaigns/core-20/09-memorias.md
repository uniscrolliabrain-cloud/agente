# 09 — Cinco memorias
Base campaign/convergence-core-01-08 f1c1d4b5a1a90b6942941b82c34af924dde09def. Compare main al inicio: 70 ahead / 0 behind. Protocolo 09–20 aplicado; auditoría original 09 releída, 70 subaspectos. Inspección focal de código vigente, no certificación.
| PS | Defecto | Cambio | Commit |
|---|---|---|---|
| 01 | Legacy soft forget no excluía recall | filtro expiry antes ranking y fallback, fecha inválida excluida | 386efcaf |
| 02 | publishProfileFact ignoraba resultado insertIfAbsent | devolver ganador real o conflicto de misma versión | 85147cf |
| 03 | M15 fromEvent admitía fuente ya revocada | consultar tombstone existente antes de propuesta | 6dfd547d |
| 04 | M11 episodios repetidos alteraban identidad autobiográfica | dedupe previo a resolución | 6dfd547d |
Tests previos 0a6e4e5f y 2db53880, cuatro comprobaciones agrupadas en tres tests. PS03/04 comparten commit por archivo. No rojo/verde, typecheck ni suite ejecutados. PS02 test concurrente puede no reproducir carrera determinísticamente; añadir barrera de lectura si necesario. Confirmar retorno TenantScopedStore.insertIfAbsent. PS03 no elimina carrera revocación concurrente: projector/serving conservan tombstones. PS01 no cubre otros lectores ni purga; PS04 no resuelve presupuesto de cuerpo.
## Validación
Ejecutar tests/core-09/*.test.ts con setup tsx, typecheck, cognition-v2-memory-attention, trans02-serving-regressions, longitudinal, tests de bootstrap y perfil, suite completa. Fixtures tres empresas, mismo actor multiempresa, owner distinto del actor, profesionales y roles, rebootstrap concurrente con conflicto, memoria expirada y revocación. No tocar datos reales. PGlite no certifica RLS. 
## Residuales
M05/M13 ámbito profesional y working, M07 revisión/grants, M09/M61 aprendizaje de receipt real tras terminal, M63/M64 aprendizaje verificado e idempotente, M17–21 corrección y supresión integral, M29 upgrade longitudinal, M35 manifest, M39/M40 atención/Slow longitudinal (contrato transversal 10/11), M37 relevancia español, dedup legacy destructivo y otros lectores, M69 UI, M70 migración. No habilitar shared RLS ni crear almacenes. Mantener canon profesional separado de memoria y no conceder permisos por persona. No se modifican empresas ni despliegues.
