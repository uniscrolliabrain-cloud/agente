# AG11 — MT1 — cierre provisional

## Evidencia
- 14e1be20750ca0b4e23f83deb1e78742c7349715: esqueleto tipado.
- 6c2fbb5918ff728376d0963a2d9b5a35c311ad2a: inventario de pruebas, dos casos escritos y trece TODO.

## Código existente leído
- apps/server/src/engine/cognition/v2/runtime.ts:272-293: selección y autorización de perfil, contexto profesional y digest.
- runtime.ts:315: RUN_STARTED.
- packages/domain/src/transversal.ts: contrato congelado.
- apps/server/src/engine/transversal/ports.ts: TransversalOrchestrator y TransversalPorts.
- scripts/transversal/lanes.json: propiedad AG11.

## Verificación
- Check de propiedad: NOT_RUN.
- Typecheck: NOT_RUN.
- Tests AG11: NOT_RUN; trece escenarios TODO.
- Test del contrato: NOT_RUN.
- Founder autoriza continuar sin ejecutar controles inaccesibles. No equivale a certificación.
- Ningún archivo preexistente modificado.

## Pendientes y riesgos
- Completar dobles tipados y escenarios reales; los TODO actuales son marcadores, no pruebas funcionales.
- Implementar camino principal en MT2.
- Reconciliar estado durable si el puente falla después de apply; no afirmar rollback inexistente.
- Idempotencia por tenant, actor, thread y run; no repetir efectos.
- Cableado posterior, sin modificar runtime en esta rama.
- Estado MT1 provisional, no certificado.
