# AG08 — MT1
## Entregables
- apps/server/src/engine/transversal/errands/index.ts: esqueleto del puerto congelado, commit ea706db5.
- tests/transversal/ag08/errands.test.ts: 12 escenarios TODO, cuatro con aserciones y ocho pendientes de fixtures, commit 309fded8.
## Reutilización comprobada
- engine/authority/contract.ts:24 AuthorityPort.authorize; accepted puede significar encolado, no completado.
- packages/domain/src/operation-proposal.ts:38,69: propuesta v2 con rol ejecutor gobernado y decisiones.
- engine/cognition/v2/slow.ts:22,67: SlowInput exige evidencia autorizada; enqueue verifica identidad y origen. No se inventarán referencias ni se sustituirá actorId por personaId.
- engine/authority/slow-proposals.ts:54: proposeFromSlow requiere evidencia vinculada y rol confiable.
- engine/cognition/v2/rls.ts:86: withCognitionTenant.
- engine/transversal/ports.ts: ErrandService, InterlocutorDirectory, HumanChannel, DeliveryInbox, TransversalEventSink y TransversalClock.
## Diseño MT2
Persistencia aislada transversal_ag08_errands, idempotencia por digest de identidad y petición, estado inicial durable antes de delegar. Resolver destinos y roles mediante contexto confiable. SOP/capacidad publicada: AuthorityPort; deliberación: SlowCognitionQueue con evidencia y contexto real; humano: HumanChannel. No usar HandoffService legado. Mantener separación entre admisión y efecto confirmado. Entregas terminales y eventos con recuperación/idempotencia; transiciones restringidas y recibo de ejecución verificable.
## Pruebas y riesgos
- Tests, contrato, typecheck y ownership ejecutable: NOT_RUN (sin checkout; fundador autoriza continuar).
- Los doce escenarios están TODO, no certificados.
- No se ha cableado nada ni alterado contratos.
- El puerto congelado carece de método de actualización por resultado: se prevé método interno del módulo, invocado únicamente por consumidor confiable tras cableado.
- El puerto no incluye objetivo publicado ni evidencia Slow: resolverlos mediante dependencias confiables, denegar si no existen.
## Cierre
Entregables iniciales registrados; criterio de cierre técnico sin certificar. Continuar MT2 sin esperar a otros carriles.
