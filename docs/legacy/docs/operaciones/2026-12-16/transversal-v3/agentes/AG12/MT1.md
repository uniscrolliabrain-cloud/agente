# MT1 — avance inicial (abierto)

- Misión, contratos congelados, README, DIAGNOSTICO y reglas de propiedad leídos.
- `tests/transversal/ag12/scenarios.test.ts`: validación del resultado mediante `turnOrchestrationSchema`, aserciones de transferencia y seis escenarios TODO.
- Referencias de reutilización: `apps/server/src/engine/transversal/ports.ts` (TransversalOrchestrator y TransversalPorts); `packages/domain/src/transversal.ts` (turnOrchestrationSchema e INTERLOCUTOR_EVENT_NAME). El diagnóstico común señala runtime.ts:272-393 para perfil y human-turns.ts:161,196 para aislamiento; todavía no comprobadas independientemente.
- Commit inicial: 07d387f2a421ec59f4e6b20e1b2b0c41506704d7.
- Ownership, typecheck, ejecución de tests y contrato: NOT_RUN. Founder autoriza continuar sin controles no disponibles. No equivale a PASS.
- Pendiente: dobles de los once puertos, escenarios ejecutables, censo y sonda. No se certifica el runtime real.
- No se modifican archivos compartidos.
