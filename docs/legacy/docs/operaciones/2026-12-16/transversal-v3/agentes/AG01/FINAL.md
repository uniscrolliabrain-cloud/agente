# AG01 — Entrega final para convergencia

Rama campaign/transversal-v3/ag01. Implementación escrita, NO certificada.

## Código
- directory/index.ts: resolución local, autorización nativa, ambigüedad, ámbito de identidad.
- directory/members.ts: snapshot de miembros por turno, servicios nativos, política de visibilidad inyectada.
- tests/transversal/ag01/directory.test.ts: resolución, homónimos, aislamiento, revocación, duplicados, presupuesto.

## Revisión cruzada
AG11 orchestrator/index.ts, blob d61331b5cf15052f39422dfcba165ef1a687eae1, consume list/resolve y remite el candidato a authority.decide. No prueba integración real. El clasificador recibe únicamente displayName; roles/alias no se exportan como vocabulario en el contrato congelado. Convergencia debe probar «ventas», «la publicista», alias y selector manual. No cambiar contrato unilateralmente.

## Estado
PASS: escritura GitHub confirmada. NOT_RUN: ownership, typecheck, pruebas unitarias, contrato, latencia, integración y E2E. Excepción de controles no ejecutables autorizada por fundador. TODO: proveedores gobernados de alias/avatar, política humana real, reconciliación de activaciones, factory por turno, medición preparación DB. cableado.patch es propuesta parcial de composición, no montaje real.

No merge ni deploy. No afirmar que el cambio funciona en producción. Certificar revocación entre snapshot y decisión, latencia con registry real, y coste global de preparación. Revisar WIRING.md.
