# AG02 — MT1

Esqueleto del puerto IntentClassifier, corpus de 62 frases y tests de contrato con TODO para la implementación pendiente. Cancelación previa implementada en el esqueleto.

## Reutilización
- `apps/server/src/engine/transversal/ports.ts`: IntentClassifier.
- `packages/domain/src/transversal.ts`: conversationalIntentSchema, TRANSVERSAL_LATENCY_BUDGET_MS.
- `apps/server/src/engine/cognition/v2/jev-classifier.ts`: JevEgressGate, jevTargetSchema, openRouterJevFromEnvironment. El adaptador actual contiene preguntas fijas de ontología; la adaptación de choice de intención está pendiente.

## Estado
- Escritura en rutas AG02: realizada.
- Tests de corpus y extracción: TODO.
- Test de cancelación, typecheck, contrato compartido y script de propiedad: NOT_RUN (sin entorno de ejecución del monorepo; fundador autorizó omitir los controles no ejecutables).
- No se modificaron contratos congelados.

## Pendiente
Implementación léxica, adaptación JEV gobernada, pruebas de timeout, egress, latencia y degradación. MT1 entregado con validación pendiente, no certificado.
