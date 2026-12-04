# VIVA — Cierre de 24 macroturnos adicionales

Estado: IMPLEMENTATION_INCOMPLETE / NOT_CERTIFIED.
Rama: integration/viva-codex. Sin merge a main ni despliegue.
No se han ejecutado pruebas en esta pasada.

## Representación
- packages/domain/src/semantic-lexicon.ts: familias, referencias y correspondencias nativas.
- packages/domain/src/representation-ontology.ts: composición y relaciones tipadas.
- cognition/v2/representation-publication.ts: publicación versionada con puerto de aprobación y evento.
- cognition/v2/graph.ts: descubrimiento limitado a 50 superficies, validación de digest y evento durable.
- cognition/v2/representation-selection.ts: selección determinista y procedencia; no otorga autoridad.

## Límites explícitos
No se han conectado datos ni modificado las 34 superficies demo, 18 espacios principales o tres metaapps. No se ha realizado inventario exhaustivo de identificadores reales. ACTORS permanece separado.
La publicación requiere composición con el mismo Store transaccional del bus y una política real de aprobación. La selección requiere política real de superficie. No hay todavía consumidor de propagación, recibo durable de selección, integración Slow/Observer ni renderer conectado. La lectura exige que el evento siga retenido; definir retención/revocación antes de activar. No confundir digest con autorización.

## Pendientes de implementación (no delegar como simples tests)
- Completar composición de publicación/selección con kernel y políticas existentes.
- Inventario declarativo de superficies sin modificar UI; validar correspondencias reales.
- Propagación y procedencia de selección hasta observador.
- Completar instalación del owner existente y publicación de dominios, SOPs y capacidades; verificar compatibilidad de contratos y tipos de instalador.
- Verificar rutas de observador, consentimiento, egress, integración de telemetría y broker.
- Mantener RLS fail-closed y no ejecutar provisionamiento real sin autorización.

## Gates posteriores
Typecheck, build, suites existentes y pruebas específicas de aislamiento, revisión, revocación, concurrencia, rollback, causalidad, ausencia de autoridad, y abstención ante truncamiento. Probar bus y Store compartiendo transacción y fallo de sink. No declarar GO por compilación solamente. No activar proveedores ni conectar datos UI en esta fase.
