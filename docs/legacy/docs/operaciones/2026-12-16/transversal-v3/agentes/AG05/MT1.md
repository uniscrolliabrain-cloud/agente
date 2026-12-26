# AG05 — MT1
## Archivos
- apps/server/src/engine/transversal/bridge/index.ts: esqueleto del puerto y fuente inyectable.
- tests/transversal/ag05/bridge.test.ts: escenarios iniciales TODO.
## Reutilización
- human-turns.ts:98–124 resolve; 127–142 readCompletedResponse; 151–205 recentCompleted como referencia, sin editar el filtro de persona.
- storage.ts:41–45 y 88–92: chat_runs, persona_id, persona_digest, response_digest.
- rls.ts:86–90: withCognitionTenant.
## Evidencia
- Lectura de misión, contratos, diagnóstico, README y perímetro: PASS.
- Esqueleto: commit e84c9b0acbab8c5cf138878a55942e8b0d84531c.
- Tests: commit a4ee46584a2bb2ae8336c775fd1b113bcaa84e99.
- Tests propios, contrato, typecheck y script de propiedad: NOT_RUN (sin entorno local confirmado; excepción explícita del fundador).
- Revisión manual de rutas nuevas contra lanes.json: PASS (no sustituye script).
## Pendiente
MT2: implementar selección, presupuesto UTF-8, digest, render y fuente real que reusa journal y RLS.
MT3: casos negativos de aislamiento, recibos, revocación e inyección; comprobar límites y revalidación.
MT4: cableado propuesto, sin aplicar.
## Riesgos
El recibo de transferencia no incluye actorId: la fuente real debe verificarlo contra estado durable autorizado; no basta con validar tenant/thread. El contexto actual aún no está operativo. No se certifica compilación ni integración. Los tests TODO no constituyen PASS.
