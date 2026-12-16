# AG06 — MT1

- Esqueleto: `apps/server/src/engine/transversal/presenter/index.ts`, clase `DeterministicInterlocutorPresenter`.
- Tests: `tests/transversal/ag06/presenter.test.ts` (20 casos TODO: seis fases, trece motivos, longitud/privacidad y SSE; los casos negativos se agrupan dentro de los tests).
- Reutilización: `ports.ts`, interfaz `InterlocutorPresenter`; `packages/domain/src/transversal.ts`, `interlocutorPresentationSchema`, `INTERLOCUTOR_EVENT_NAME`, `transversalErrorCodeSchema`; `apps/web/src/api/chat-stream.ts:16`, `readChatEventStream`.
- Commits de esqueleto y tests: `20cc5687`, `49e8d94c`.
- Typecheck, tests, contrato y script de propiedad: NOT_RUN. El fundador autorizó omitir los controles no ejecutables desde el conector. No se certifican como PASS.
- Pendiente MT2: implementación determinista, validación de evidencias, evento CUSTOM y medición de latencia. MT3: endurecimiento. MT4: cableado propuesto.
- Riesgo contractual: resolving requiere evidencia JEV en proposal.intent; si el orquestador emite antes de contar con propuesta no puede demostrarla con este puerto. No inventar evidencia.
