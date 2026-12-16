# AG08 — Informe de rescate y traspaso a Claude Code / Codex
Fecha: 2026-12-16. Orden del fundador: finalizar de forma centralizada. Este informe está en la rama inicial campaign/transversal-v3/base. No se ha fusionado código ni desplegado nada.

## 1. Inventario verificable
Rama fuente: campaign/transversal-v3/ag08. HEAD 2119423907e2b99573b181318bc2dd46a7376732 (último commit propio). Comparación GitHub previa al informe: base 10cacc18182cef9b5907bd8868880cc004c1d049; ancestro común 3f3880b381d6691ae5064bdc99b652ffc6ce2c83; AG08 cinco commits por delante y tres por detrás, cuatro archivos añadidos, 221 líneas; sin modificaciones a archivos existentes de la base común.
Commits en orden:
- ea706db515dffdb8498365ac214eb2c522da581b — esqueleto del puerto.
- 309fded80963ae756b5e12a07db4f2938494d41a — escenarios de prueba.
- a6a59a6482886e233442fc7e849745b147aa884d — MT1.md.
- cbd838cadb8f88836b6bc0c0115cba461a2b8972 — almacenamiento SQL.
- 2119423907e2b99573b181318bc2dd46a7376732 — servicio de admisión y delegación.
Recuperar mediante merge o cherry-pick controlado en rama de integración; no duplicar los dos commits de index.ts manualmente. Comparar primero con main actual y demás ramas.
Archivos:
- apps/server/src/engine/transversal/errands/index.ts (85 líneas): TransversalErrandService; implementa propose/read/listForThread; validación Zod, origen autorizado inyectado, digest de idempotencia, registro previo, directorio, ruta humana, Slow y AuthorityPort; CAS y emisión de eventos. Dependencias aún sin composición real.
- apps/server/src/engine/transversal/errands/storage.ts (72 líneas): ensureSchema, ErrandStorage; tabla transversal_ag08_errands, PK tenant/id, unique tenant/actor/idem, consultas acotadas, compareAndSet JSONB, RLS propuesta.
- tests/transversal/ag08/errands.test.ts (43 líneas): 12 TODO; cuatro aserciones iniciales, ocho marcadores. Actualmente instancia servicio sin dependencias; TODOS deben rehacerse con fixtures reales. No son pruebas aprobadas.
- docs/operaciones/2026-12-16/transversal-v3/agentes/AG08/MT1.md (21 líneas).
MT1 entregado documentalmente, MT2 parcial, MT3/4 no iniciados. No existe WIRING.md, cableado.patch ni FINAL.md. Este informe los sustituye como traspaso, no como certificación.

## 2. Código existente recuperable y evidencias
Rutas relativas al repo; inspección efectuada en AG08 desde base común (main de campaña 410be41a).
- apps/server/src/engine/authority/contract.ts:13-26, AuthorityPort.authorize y decide. Autoridad real sobre SOP publicado (versión) o capacidad publicada (digest); verifica tenant y política, revisión humana e idempotencia. Accepted significa ejecutado O encolado, nunca basta por sí mismo para marcar completed.
- packages/domain/src/operation-proposal.ts:19-77, operationTargetSchema, operationProposalSchema, authorityDecisionSchema. V2 exige rol ejecutor para ejecución; evidencia de mismo tenant; authority none; proponente humano de superficie chat-transversal. Resolver el rol publicado desde contexto autorizado, no desde el LLM.
- apps/server/src/engine/cognition/v2/slow.ts:22-29,48-78, SlowInput y SlowCognitionQueue.enqueue. Exige evidencia real (card/memory/event), identidad autorizada y origin verificado (threadId/runId/inputEventId); usa clave durable y contexto existente. No inventar evidencia ni cambiar actorId por personaId.
- apps/server/src/engine/authority/slow-proposals.ts:13-19,54-85, operationDraftSchema y proposeFromSlow. Worker vincula evidencia y rol ejecutor confiable; máximo tres propuestas. Reutilizar, no invocar desde Fast.
- apps/server/src/db.ts:41-91,123-129,519+,651+: Store, withRecordsTenant, rawQuery/select, transaction, createStore.
- apps/server/src/engine/cognition/v2/rls.ts:15-35,48-79,86-91: migración RLS, assertCognitionRls, withCognitionTenant. Registrar nuevas tablas en inventario de migración y verificación; no DDL con rol runtime compartido.
- apps/server/src/engine/cognition/v2/storage.ts:9-29,31+: digest/canonicalJson, prepareCognitionStorage, installCognitionV2; DurableProjector para cursor/lease/fence; infraestructura existente para recuperación.
- apps/server/src/engine/cognition/v2/delivery-recovery.ts: DeliveryRecoveryWorker, tick por tenant, cursor durable, reautorización actor y fencing; patrón recuperable, no equivale a DeliveryInbox AG09.
- tests/cognition-v2-delivery-recovery.test.ts:10-74: createStore/PGlite, recuperación tras reinicio, revocación, Postgres condicionado a COGNITION_TEST_POSTGRES_URL.
- apps/server/src/engine/handoff/service.ts: HandoffService.create/accept/messages/listForRole; persiste handoffs y agent-messages por roles. Legado útil para arqueología y migración, NO puerta de autoridad ni prueba de ejecución conversacional. No usarlo para eludir Kernel.
- packages/domain/src/transversal.ts y apps/server/src/engine/transversal/ports.ts: contratos congelados: Errand, TransversalDelivery, ContextBridge, ErrandService, InterlocutorDirectory, DeliveryInbox, HumanChannel, TransversalEventSink y TransversalClock. No modificados.
- DIAGNOSTICO.md de campaña identifica selector manual y composición Fast ya conectados en runtime.ts:272-393; historial human-turns.ts:161,196 protegido por persona_id/digest; conversation.routed registrado sin productor; faltaba intención, cambio durable, puente y orquestador. Son referencias documentales, no una nueva auditoría de esos archivos.
- CABLEADO.md: fase de integración prevista en campaign/transversal-v3/cableado, banderas TRANSVERSAL_V3=1 y TRANSVERSAL_V3_TENANTS, registro de tablas y eventos, composición central, runtime/chat, luego encargos y entrega. Revisar contra main actual.
No he auditado todas las ramas históricas ni los cambios de otros agentes. No afirmar que este inventario agota el patrimonio recuperable.

## 3. Defectos concretos de mi entrega (prioridad)
P0: No está cableada ni probada. El constructor acepta dependencias opcionales por compatibilidad temporal con tests; hacerlo obligatorio. Implementar authorizeOrigin y plan reales, ligados a sesión, política vigente, hilo/run, persona publicada, rol y evidencia. Verificar identidad completa de Slow y contexto PDP actor, no solo tenant; validar puente con procedencia/recibo y from/to, presupuesto y digest real, no confiar solo en esquema. Reautorizar read/list y antes de ejecución, revocación y entrega. Verificar respuesta del canal humano y de Slow, guardar identificadores de correlación. No confundir aceptación con resultado.
P0: El registro inicial se crea antes de delegar; si cae el proceso entre inserción, emisión, llamada y CAS, los duplicados retornan proposed sin recuperar. Introducir recuperación durable con lease/fence y reintentos idempotentes, reconciliar efectos inciertos con los recibos existentes, no repetir operaciones a ciegas. Persistir plan/proposalId/slowJobId/humanMessageId/reviewId y claves antes de enviar o con patrón outbox compatible con runtime existente. El id de propuesta debe ser estable al recuperar. No usar el bus como único registro.
P0: No hay máquina de estados completa ni actualización por resultado. Definir transiciones legales, aprobación/rechazo, running, failed, cancelled, completed solo con recibo final verificable y correlacionado. Puerto congelado solo ofrece propose/read/listForThread; añadir método interno de consumidor confiable, no cambiar contrato sin revisión.
P0: DeliveryInbox AG09 no inyectado; implementar entrega terminal idempotente al deliverTo original; persistir event/delivery outbox con recuperación. No entregar resultado a otro actor ni sintetizar ACK. Los eventos actuales solo llevan errandId/state y deben adecuarse a esquema real registrado.
P0: RLS de storage.ts habilita y reemplaza política directamente en ensureSchema para cualquier Postgres. Corregir para seguir separación schema-owner/runtime y validación de políticas; en Postgres sin recordsRls la política puede impedir operaciones o no estar correctamente ligada a tenant. Probar roles restringidos y no asumir RLS certificada.
P1: CAS protege algunos campos pero no todos los invariantes; restringir cambios a estado y metadatos de ejecución, validar transición y ámbito. Idempotencia basada en contenido y origen: decidir comportamiento de reintentos con puente actualizado; persistir snapshot autorizado. Validar entradas antes de invocar dependencias. Manejar fallos del directorio, eventos y dependencias con estado honesto. Añadir límites/paginación para listForThread si procede. Revisar imports relativos y typecheck.
P1: No se ha validado si Slow puede recibir perfil/heritage de profesional asignado con el contrato actual; no crear identidad persistente ni falsear actor. Aprovechar composición autorizada de perfil y RAG; documentar brecha transversal si requiere soporte adicional.
P1: deliverTo del puerto se fija al humano/hilo original. Si el usuario pide que Pedro se lo pase a LAIA, definir semántica real de destinatario profesional sin inventar otro actor ni cambiar contratos congelados unilateralmente.

## 4. Plan de finalización centralizado
1. Recuperar los 5 commits en rama de integración, revisar divergencia y entregas de AG01/05/09/10/11/12.
2. Inspeccionar composition root y worker actuales, reutilizar infraestructura existente; conectar directorio, autorización de origen, resolución de plan y roles, Slow, bus, entrega y canal humano.
3. Completar persistencia, recuperación, estado/recibo y RLS antes de habilitar efectos.
4. Reescribir tests con createStore y dobles concretos de AuthorityPort, Slow, HumanChannel, DeliveryInbox. Casos: accepted/pending/denied; humano; Slow; aislamiento tenant y actor; revocación; puente inválido; duplicados concurrentes; crash antes/después de dispatch; replay; aprobación obsoleta; cancelación; transiciones ilegales; entrega única; sin recibo no completed.
5. Ejecutar node scripts/transversal/check-ownership.mjs AG08 en rama de carril (si procede), npx tsx --import ./tests/setup.ts --test "tests/transversal/ag08/*.test.ts", test de contrato, pnpm typecheck; Postgres/RLS con entorno real. En integración ejecutar suite completa y escenarios AG12.
6. Cablear bajo flags, verificar en tenant founder: Marcos encarga a Ana, se registra decisión real, usuario vuelve a LAIA, resultado verificado aparece en hilo original, recarga conserva estado. Sin éxito ficticio.
## 5. Certificación
Todos los controles ejecutables: NOT_RUN (sin checkout/dependencias en este entorno; fundador autorizó commits remotos sin controles). No hay PASS de código, tests, RLS ni E2E. Cinco commits confirmados por GitHub; los cuatro archivos respetan visualmente el perímetro. No he ejecutado ownership. No hay merge, deploy, ejecución de SOP real ni pruebas con usuario real. El trabajo es material recuperable parcial, no funcionalidad terminada.
