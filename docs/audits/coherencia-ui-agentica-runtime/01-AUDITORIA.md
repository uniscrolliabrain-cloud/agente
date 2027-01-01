# 01 — Auditoría transversal

## 0. Método y límites

- Repositorio: `uniscrolliabrain-cloud/agente`.
- Base inspeccionada: `32e570357beeaf38443f8cabdd5253b46bd529e6` (main).
- Lectura focal de código actual: chat web, hook de turnos, transporte AG-UI, panel UX, vistas del chat, composición del servidor, ConversationAgent, Cognition V2, capability registry, orquestador, OperationExecutor, CapabilityRunner, AuthorityGate y LlmVerifier.
- También se consultaron mapas y auditorías históricas para localizar rutas y contrastar correcciones.
- No se ejecutó código. No se inspeccionaron todos los consumidores ni todas las rutas de cada capacidad. No se verificaron despliegues, variables reales, base de datos, RLS en PostgreSQL, proveedores externos ni comportamiento concurrente real.

### Etiquetas

- **[D] Defecto estático:** se desprende directamente del código inspeccionado.
- **[R] Riesgo de arquitectura:** la frontera existe, pero falta demostrar la garantía end-to-end.
- **[C] Cobertura/certificación:** no equivale a bug, pero impide afirmar coherencia.
- **P0:** puede comprometer autoridad, aislamiento o duplicación de efectos.
- **P1:** rompe coherencia funcional/operativa o puede producir estados engañosos.
- **P2:** deuda de simplicidad, rendimiento, mantenimiento o UX.

No se atribuye explotación remota a ningún hallazgo.

---

## 1. Hallazgos

### H01 — Dos backends de conversación con garantías no equivalentes [R, P0/P1]

**Evidencia:** `apps/server/src/agent.ts`, `makeRuntime()`.

La factory selecciona `HttpAgent` cuando `config.agentBackend === "agui"`; en el camino local selecciona `CognitionV2ChatAgent` o `ConversationAgent`. Por tanto, el mismo endpoint de chat puede acabar en un agente remoto o en el runtime local.

**Problema:** el código visible no demuestra que el backend remoto aplique la misma admisión de tenant, actor, persona, contexto, herramientas, aprobación, recibos, cancelación, revocación y trazabilidad que el camino local. Un selector de agente no es una certificación de paridad.

**Fix propuesto:** definir un contrato de ejecución de conversación independiente del proveedor: `TenantExecutionEnvelope`, `TurnAdmission`, `TurnOutcome`, `EffectReceiptRef`. Ambos backends deben pasar por el mismo adaptador de admisión y publicar el mismo sobre de eventos/resultados. Si el remoto no puede acreditar una propiedad, el modo debe quedar degradado explícitamente y sin capacidades de efecto.

**Pruebas:** matriz local/remoto para tenant A/B, actor revocado, cambio de sesión, herramientas, cancelación pre/post despacho, timeout incierto, recibo y replay.

### H02 — Cognition V2 y ConversationAgent conviven como rutas de semántica distinta [R, P1]

**Evidencia:** `agent.ts:chatAgent`; `conversation.ts:run/speak`.

La elección depende de `enabledForRequest()`, `servesTransversal()` y `servesPersona()`. El camino local todavía puede entrar en V1, V2 completo o V2 para una persona concreta.

**Problema:** la frontera de cutover está distribuida en varias condiciones. Esto multiplica combinaciones de comportamiento y dificulta explicar qué memoria, prompt, actor, grafo, eventos y recibos se aplican a un turno concreto.

**Fix:** resolver una sola vez un `ConversationMode` versionado al admitir el turno; incluir motivo, tenant, persona y versión de política. El resto del turno consume esa decisión inmutable. Evitar que módulos internos vuelvan a decidir el modo con condiciones diferentes.

**Tests:** tenant V1/V2, persona servida por V2 dentro de tenant V1, transversal on/off, fallback y cambio de configuración durante el stream.

### H03 — El tenant del orquestador llega por contexto ambiental, no por argumento [D/R, P0]

**Evidencia:** `service.ts` conecta `BusinessOSOrchestrator.capabilities.list` usando `currentTenantScope()`; `orchestrator.ts` invoca `capabilities.list()` sin pasar `ctx.tenantId`.

En modo no legacy, la closure falla si no hay scope. En modo legacy consulta el registro global.

**Problema:** la identidad del tenant depende de un contexto ambiental implícito, mientras que el propio `runGoal` ya recibe `ExecutionContext.tenantId`. Una tarea reanudada, callback, test, job o ejecución fuera del contexto HTTP puede perder la asociación explícita. El fallo cerrado reduce el riesgo de fuga, pero produce una dependencia invisible y difícil de componer.

**Fix:** cambiar el puerto a `list(tenantId, filter)`; comprobar que `tenantId === ctx.tenantId` en el orquestador; pasar el scope explícitamente por planner, executor y verifier. Reservar AsyncLocalStorage para tracing, no para autoridad.

**Tests:** ejecutar dos goals concurrentes de tenants distintos, sin HTTP request, en worker/retry y con scope ausente o contradictorio. Cero lecturas cruzadas; error tipado si falta tenant.

### H04 — El modo de capacidades puede caer en legacy por omisión de configuración [D/R, P0/P1]

**Evidencia:** `capabilityScopeMode()` en `capabilities/registry.ts`; `service.ts` construye `capabilityMode` desde el entorno. Si no se exige publicación ni bundles, el modo resultante es `legacy`; en ese modo el orquestador ofrece capacidades del registro global.

**Problema:** la garantía de catálogo por tenant depende de flags de entorno. La omisión de configuración no equivale a una política explícita y segura. En el tenant único puede ser una decisión operativa actual, pero no es un invariante estructural.

**Fix:** declarar el perfil como configuración obligatoria y validada al arrancar. Para Agntia tenant, un bundle/version de tenant explícito, incluso si contiene el catálogo completo. Un fallback legacy debe ser una excepción temporal explícita, con métrica y gate de despliegue, nunca el valor por defecto silencioso.

**Tests:** entorno sin flags, flags inválidos, bundle ausente, bundle obsoleto y capability no instalada. El proceso debe fallar al arrancar o degradar con estado visible, no ampliar catálogo.

### H05 — El resolver tenant-scoped puede devolver el mismo bundle global a todos [D/R, P1]

**Evidencia:** comentario y código de `service.ts`: el resolver toma `globalCapabilities.list()`; en modo legacy devuelve ese conjunto con `version: 1`. En modo tenant/published la ruta cambia.

**Problema:** la abstracción tenant-scoped no garantiza por sí sola que el contenido sea específico del tenant. La separación de clave/cache no implica separación semántica del catálogo.

**Fix:** diferenciar capacidades base del sistema y capacidades instaladas/activadas por tenant. Componer ambos conjuntos mediante una política explícita y versionada; no confundir “disponible en el servidor” con “habilitada para Agntia”.

**Tests:** tenant con capacidad deshabilitada, capacidad no instalada, bundle revocado, versión nueva y capability base de solo lectura.

### H06 — Perfil legacy permite lecturas fuera de la misma disciplina que governed_v2 [R, P1]

**Evidencia:** comentarios de `CapabilityRunner` y selección de perfil desde `capabilityRunnerProfile()`.

En `legacy_v1`, la exigencia de principal/PDP/claims para lecturas no es la misma que en `governed_v2`; los efectos y las lecturas privilegiadas conservan reglas distintas.

**Problema:** una lectura puede parecer inocua, pero introducir datos privados en contexto, memoria, prompts o una operación posterior. La distinción “read vs effect” no es equivalente a “sin riesgo vs con riesgo”.

**Fix:** clasificar lecturas por sensibilidad, finalidad, ámbito y capacidad de exportación. Las lecturas que alimenten modelos, memoria compartida, documentos o efectos posteriores deben tener principal y scope autorizados. Mantener legacy solo para lecturas públicas/locales demostrables.

**Tests:** lectura tenant-scoped, reuso tras revocación, exportación a otro contexto, memoria compartida y reanudación después de reinicio.

### H07 — El cliente decide si el retry es seguro observando eventos AG-UI locales [D/R, P0]

**Evidencia:** `useChat.ts`: `unfinished()` establece `retryable = localTools.length === 0`; `localTools` se alimenta de `TOOL_CALL_START/END/RESULT` recibidos por el navegador.

**Problema:** la ausencia de evento observado por el navegador no demuestra que el servidor no haya despachado un efecto. La conexión puede cortarse después del efecto y antes de que llegue el evento. Al reintentar se genera un nuevo `runId`; por tanto, la idempotencia del mismo requestId no demuestra deduplicación entre dos turnos distintos. Puede ofrecerse un retry aparentemente seguro cuando el resultado real es incierto.

**Fix:** retirar la inferencia de seguridad basada en `localTools.length`. El servidor debe emitir un `TurnRetrySafetyReceipt` autoritativo: `no_effect_started`, `read_only`, `effect_started`, `unknown`, ligado a tenant/thread/turn/claims. En ausencia de recibo, bloquear retry y ofrecer reconciliación/consulta del turno. Reutilizar idempotencia canónica, no inventar un segundo ledger.

**Tests:** cortar SSE en cada frontera: antes del claim, tras claim, justo antes del proveedor, tras aceptación, antes del evento TOOL_CALL_START y durante persistencia. El navegador nunca habilita retry si el servidor no acredita seguridad.

### H08 — La UI tiene dos modelos de recibos: chat-recibos y recibos de operaciones [R, P1]

**Evidencia:** `ChatViews.tsx`/ `api/chat-views.ts` leen `/api/chat-views` y renderizan `ReciboCard`; el servidor monta `chatViewsRoutes(..., recibosDe(...))`. La autoridad de operaciones expone una vista distinta mediante `authorityRoutes` y `operationEffectView()`. No se localizó un cliente web que consuma esa vista canónica de operaciones.

**Problema:** la conversación presenta recibos derivados de herramientas/chat, mientras el Kernel conoce decisiones, tareas, claims y reconciliaciones de operaciones. No hay evidencia de una proyección unificada que correlacione ambos. Esto puede dejar operaciones gobernadas sin representación conversacional canónica o mostrar recibos que no explican el estado completo de la operación.

**Fix:** no fusionar almacenes. Crear una proyección autorizada `ConversationActivity` que referencie `operationReceiptId`, `chatReceiptId`, `taskId`, `threadId` y `messageId`; la fuente de verdad sigue siendo cada ledger propietario. El UI renderiza el mismo vocabulario de estados: pendiente, aprobado, iniciado, aceptado no confirmado, confirmado, parcial, sin efecto, incierto, reconciliado.

**Tests:** SOP, acción, herramienta chat y operación externa; comprobar que no se duplica efecto ni recibo y que el UI muestra el estado canónico y su procedencia.

### H09 — La detección de “hecho sin recibo” es heurística textual [D/R, P1]

**Evidencia:** `ChatViews.tsx` usa `diceHecho(here.content)` para decidir si mostrar `SinRecibo`, y contrasta con recibos de la vista del chat.

**Problema:** el texto del asistente no es un evento operativo. La heurística puede generar falsos positivos (explicación, futuro, negación, cita) y falsos negativos (afirmación implícita). Además, el conjunto de recibos consultado no representa necesariamente todos los tipos de operación fuera de chat.

**Fix:** el servidor debe clasificar afirmaciones operativas mediante salida estructurada y correlacionada con la operación; la UI no debe deducir éxito ni ausencia de recibo por regex/heurística. Si no hay evidencia suficiente, mostrar “sin evidencia operativa asociada” solo cuando la consulta canónica sea completa y autorizada.

**Tests:** negación, condicional, futuro, cita de usuario, texto irónico, operación de fondo, operación externa y resultado incierto.

### H10 — Historial enviado al modelo tiene dos políticas distintas según persona [D/R, P1]

**Evidencia:** `useChat.ts` limita el historial a los últimos 16 mensajes cuando `personaId` está activo, pero envía todo `history` cuando no lo está. `chat.ts` transmite lo recibido al servidor sin ventana común.

**Problema:** la semántica de contexto cambia por el estado de selección de persona y no por un contrato central de presupuesto. Los hilos largos pueden exceder límites del runtime o tener un contexto desproporcionado; cambiar de persona altera de forma abrupta el historial enviado.

**Fix:** el servidor debe construir un `ContextSnapshot` versionado y acotado por tokens/bytes/mensajes, con resumen/procedencia y reglas uniformes. El cliente envía el turno nuevo y referencias; no decide la ventana semántica del historial.

**Tests:** 1, 16, 100 y >100 mensajes; >24KB; adjuntos; cambio de persona; mensajes citados; revocación de fuentes y continuidad de resumen.

### H11 — El cliente replica datos de identidad/contexto en headers y body [R, P1]

**Evidencia:** `api/chat.ts` envía `X-Tenant-Id` y campos `roleId`, `personaId`, `workspaceReference`, `navigationContext` en `state`; compara la respuesta con el tenant capturado.

**Problema:** el tenant del cliente es una afirmación de contexto, no autoridad. La comprobación de respuesta solo es útil si el header de respuesta se genera desde el tenant resuelto por middleware, no si refleja el header entrante. El código leído no certifica esa procedencia en todas las rutas AG-UI.

**Fix:** middleware resuelve tenant/actor una vez desde sesión autenticada; el runtime construye un envelope servidor. Validar que referencias de workspace, persona y navegación pertenecen al tenant y al actor en cada request. Documentar explícitamente que `X-Tenant-Id` es selector/consistencia, nunca grant.

**Tests:** header/body discordantes, tenant cambiado en otra pestaña, token válido con tenant antiguo, workspace reference cross-tenant y respuesta con header incorrecto.

### H12 — El turno de Kernel se abre con identidad de usuario, no con persona seleccionada [D/C, P1]

**Evidencia:** `conversation.ts` construye `KernelContext` con `role: "user"`, `actorId: owner`; el comentario indica que la selección de persona es presentación y que no se pasa `personaId` al contexto Kernel mientras no exista un resolver durable autorizado.

**Problema:** puede ser una decisión correcta de seguridad, pero la interfaz permite seleccionar personas/agentes. La identidad visible del interlocutor y el actor/rol de ejecución no quedan representados por el mismo contrato. No debe inferirse que “habla Marcos” implica que el principal operativo es Marcos.

**Fix:** mantener separado `humanPrincipal`, `agentPersona`, `executorPrincipal` y `delegationGrant`. Añadir un vínculo autorizado y auditable entre ellos cuando una persona actúe como ejecutora. Mientras no exista, la UI debe representar persona como interlocutor/estilo y no como autoridad delegada.

**Tests:** persona seleccionada, persona revocada, delegación a otro agente, acción aprobada por humano y acción propuesta por Slow.

### H13 — La UI agéntica no tiene un único timeline operativo de punta a punta [R, P1]

**Evidencia:** `ChatPanelUX` compone `ChatOptions`, `ChatViews`, `AgentTimeline`, `CognitionTimeline`, `CodeWorkDock`, `TransversalInbox`; la actividad de operaciones está en rutas/contratos separados.

**Problema:** cada panel representa una parte distinta (cognición, herramientas AG-UI, vistas, recibos chat, CodeWork, interlocutor). El usuario no puede reconstruir necesariamente una única cadena causal desde intención → contexto → propuesta → decisión → ejecución → efecto → recibo → memoria.

**Fix:** construir una proyección de actividad con eventos correlacionados, no un dashboard nuevo. Una línea compacta por turno y un inspector bajo demanda con fuente, actor, tenant, capability, approval, task, claim, outcome y freshness. No exponer chain-of-thought; solo eventos y evidencias operativas autorizadas.

**Tests:** un mismo turno con lectura, propuesta Slow, aprobación, ejecución, resultado parcial y reconciliación; UI y API deben reconstruir la misma secuencia.

### H14 — Los selectores de persona y rol viven en estado de UI y se envían como hints [R, P1]

**Evidencia:** `useChat.ts` mantiene `roleId` y `personaId` en estado React; `chat.ts` los serializa en `state`. El servidor debe resolver y autorizar cada turno.

**Problema:** selección visual, identidad de interlocutor, rol de trabajo y permiso de ejecución son conceptos diferentes. Si no se conserva la revisión de la selección, un cambio de rol/persona durante un stream o tras recargar puede hacer difícil explicar qué contexto fue usado.

**Fix:** congelar al admitir el turno un `TurnContextSnapshot` con role/persona IDs, revisions, resolved persona, tenant, actor y policy digest. La UI presenta “usado en este turno” distinto de “seleccionado para el siguiente”.

**Tests:** cambiar selector durante stream, recargar, abrir hilo en otro dispositivo, revocar persona/rol y reintentar turno.

### H15 — El contexto de navegación/workspace es transportado por el cliente [R, P1]

**Evidencia:** `api/chat.ts` envía `workspaceReference` y `navigationContext` dentro de `state`; `useChat.ts` toma snapshot del contexto local.

**Problema:** son hints útiles, pero no pueden constituir prueba de que el actor puede leer la entidad/recurso. La interfaz puede estar obsoleta al momento del despacho.

**Fix:** el servidor debe re-resolver cada referencia en tenant/actor actual, comprobar revisión y autorización y devolver un resultado explícito: válido, obsoleto, revocado, no autorizado o no encontrado. El modelo recibe únicamente el contexto ya filtrado.

**Tests:** cambiar tenant entre selección y envío, borrar/revocar recurso, mover entidad, revisión obsoleta y referencia fabricada.

### H16 — La cancelación del stream no equivale a cancelación del efecto [R, P0/P1]

**Evidencia:** `useChat.ts` aborta el `AbortController`; `chat.ts` propaga señal al fetch/SSE. OperationExecutor y CapabilityRunner tienen sus propias fronteras de guard/claim/despacho.

**Problema:** el usuario ve una acción de “cancelar” mientras que un efecto externo ya despachado puede haber sido aceptado o quedar incierto. El cliente no debe presentar el aborto HTTP como rollback operativo.

**Fix:** separar `stop_generation`, `cancel_before_dispatch`, `cancel_task` y `reconcile_effect`. Tras despacho, la UI muestra “se detuvo la respuesta; el efecto puede seguir en curso” hasta leer estado canónico.

**Tests:** cancelar antes del claim, entre claim y despacho, durante llamada externa, después de aceptación y antes de recibir el recibo.

### H17 — Los eventos de herramientas vistos por la UI no sustituyen al ledger [R, P1]

**Evidencia:** `useChat.ts` construye `ToolCall[]` a partir de eventos AG-UI y los guarda en el mensaje final. `CapabilityRunner` conserva claims/receipts separados.

**Problema:** ToolCall es una representación de interacción, no evidencia durable del efecto. Puede faltar por desconexión, duplicarse o no incluir estado de proveedor/reconciliación.

**Fix:** cada ToolCall debe incluir una referencia de operación/claim si existe; el UI consulta la proyección canónica para el estado final. Sin referencia, etiquetar como “actividad de herramienta observada”, no como ejecución acreditada.

**Tests:** evento duplicado, evento perdido, resultado fuera de orden, tool call sin claim y claim sin evento UI.

### H18 — La respuesta final se guarda en el hilo por un canal distinto al journal del Runtime [R, P1]

**Evidencia:** `useChat.ts` hace stream y después llama `saveThreadMessages(threadId, finalHistory, expectedUpdatedAt)`; el Kernel abre/cierra su turno y escribe eventos/Thoughts desde ConversationAgent.

**Problema:** hay al menos dos persistencias con semánticas distintas: historial conversacional y journal/Kernel. El orden, atomicidad y recuperación entre ambos no se demuestran en la inspección. Un stream completado pero guardado fallido bloquea historial en UI, pero puede haber turno Kernel cerrado y efectos ya ejecutados.

**Fix:** mantener stores separados, pero vincularlos con `turnId/runId/messageId` y una máquina de estados de admisión/cierre. Añadir reconciliador idempotente para turno terminado sin mensaje persistido y mensaje persistido sin cierre Kernel. Nunca volver a ejecutar efectos por reparar la proyección del chat.

**Tests:** crash entre RUN_FINISHED, closeKernelTurn, saveThreadMessages y ACK; reinicio y replay.

### H19 — IDs temporales de turno y mensaje usan Date.now + Math.random [D/R, P2]

**Evidencia:** `uid()` en `useChat.ts` construye IDs con timestamp y `Math.random()`; se usa para mensajes, runId y IDs de respaldo de tool calls.

**Problema:** no es una fuente robusta para identidad distribuida/idempotencia. No es un secreto criptográfico, pero estos IDs pueden convertirse en claves de correlación entre reintentos, stores y proveedores.

**Fix:** usar `crypto.randomUUID()` para IDs de cliente; el servidor debe emitir el ID canónico de turno/operación y devolverlo al cliente. No usar IDs del navegador como prueba de autoridad.

**Tests:** generación concurrente multi-tab, duplicado de submit, replay y colisión simulada.

### H20 — El fallback de tenant `default` en ConversationAgent puede ocultar un montaje incompleto [D/R, P0/P1]

**Evidencia:** `conversation.ts` usa `currentTenantScope()?.tenantId ?? tenantService?.tenantIdFor(owner) ?? "default"` para enlazar automation binding; en la apertura del Kernel también cae a `"default"` si no hay TenantService.

**Problema:** un chat puede seguir funcionando por la ruta no fatal mientras el contexto Kernel/automation usa un tenant por defecto. En un producto de tenant único, el tenant debe ser Agntia explícito, no una inferencia ni fallback silencioso. La caída a default puede desalinear el tenant de la sesión con el del contexto auxiliar.

**Fix:** exigir tenant resuelto en la frontera HTTP antes de crear el agente. En rutas reales, ausencia de tenant debe producir error tipado; reservar default solo para fixtures aisladas. No degradar el turno sin declarar qué capacidades de Kernel se han perdido.

**Tests:** TenantService ausente, lookup sin resultado, scope/header discordantes, sesión demo y sesión real.

### H21 — Error de contexto del orquestador puede quedar como resumen libre, no como causa estructurada [D, P2]

**Evidencia:** `orchestrator.ts` captura errores de `context.assemble` y devuelve `blocked` con `summary` textual que incluye `error.message`.

**Problema:** el estado está tipado, pero la causa no. Mensajes internos pueden variar, dificultar métricas/agrupación y filtrar detalles de infraestructura a la capa de presentación.

**Fix:** devolver `blockedReason` enum + `correlationId` + detalle interno en log protegido. Fast/UI traducen el código; no parsean strings.

**Tests:** contexto ausente, autorización denegada, timeout, store down y schema inválido.

### H22 — El replanner repite la verificación/aprendizaje con semántica distinta [R, P1]

**Evidencia:** `orchestrator.ts` crea un `Outcome` para el primer plan y otros para replan; el camino inicial llama observer también cuando la verificación es falsa; el camino de replan llama observer solo dentro de `if (nextVerification.verified)` (fragmento inspeccionado).

**Problema:** los resultados de aprendizaje pueden tener sesgo de selección: se observan fallos iniciales, pero los replans solo se observan si se verifican. Además, el outcome del replan no registra de forma obvia el historial completo de intentos ni el enlace con el outcome previo.

**Fix:** una sola función `finalizeAttempt` que registre cada intento con estado, verificación, evidence refs y relación `supersedes/continues`; política de aprendizaje explícita para éxito/fallo/unknown, sin tratar observación como ground truth.

**Tests:** primer plan fallido + replan fallido, replan verificado, error del verifier y observer no disponible.

### H23 — El orquestador acepta un plan y ejecuta con un contexto que no queda congelado [R, P1]

**Evidencia:** `runGoal(ctx, goal)` ensambla contexto, lista capacidades, pide plan y ejecuta; el contrato de `Plan` no aparece ligado aquí a un digest de contexto, bundle de capacidades o revisión de política.

**Problema:** entre planificación y ejecución puede cambiar el bundle, la policy, el rol o la fuente. El runner puede validar cada capacidad, pero no se demuestra que el plan completo esté vinculado a la instantánea que lo originó.

**Fix:** `PlanEnvelope` con `tenantId`, `actorId`, `goalDigest`, `contextDigest`, `capabilityBundleVersion`, `policyRevision`, `planner/modelVersion`, `createdAt`. Antes de ejecutar, revalidar el envelope y volver a planificar o pedir revisión si cambió una condición material.

**Tests:** bundle/policy revocado entre plan y ejecución, cambio de rol, contexto revocado y retry tras reinicio.

### H24 — La interfaz presenta “persona” como entidad de conversación, pero el Kernel registra al humano [D/C, P1]

**Evidencia:** el UI presenta interlocutor/persona; `conversation.ts` crea `KernelContext` con actor humano y rol user, y el comentario deja la persona fuera del Kernel hasta tener resolver durable.

**Problema:** no es incorrecto, pero falta una semántica compartida visible: quién habla, quién propone, quién autoriza, quién ejecuta y a quién se atribuye el resultado.

**Fix:** modelo explícito de atribución con cinco campos independientes y referencias durables. La UI debe mostrar atribución operativa solo cuando haya prueba; en otro caso “asistente representado como X, bajo la sesión de [actor]”.

**Tests:** delegación, propuesta Slow, ejecución por rol, aprobación humana y respuesta final.

### H25 — El timeline de cognición está escondido en opciones y no se enlaza causalmente con operaciones [D/R, P2]

**Evidencia:** `ChatOptions.tsx` monta `CognitionTimeline` dentro de un `details` cerrado por defecto. El timeline se refresca con threadId, número de mensajes y streaming, no con un cursor común de eventos de Runtime.

**Problema:** la UI prioriza minimalismo visual, pero la explicación del sistema queda desconectada y bajo demanda no garantiza mostrar el mismo orden causal que el Runtime.

**Fix:** conservar la conversación limpia; añadir un indicador compacto de actividad solo si hay eventos relevantes y un inspector que lea un cursor/correlationId canónico. No hacer polling independiente en cada panel.

**Tests:** eventos nuevos durante stream, operación que sigue tras respuesta, revocación, paginación y cambio de hilo.

### H26 — Las vistas del chat usan polling y fuentes paralelas, no una suscripción común a cambios [D/R, P2]

**Evidencia:** `useChatViews` hace lecturas tras fin de turno y activa intervalos para creaciones/recibos pendientes; `CognitionTimeline`, CodeWork y TransversalInbox tienen su propio wiring.

**Problema:** cada panel tiene su propia frecuencia, reglas de frescura y tratamiento de errores. Pueden divergir o hacer solicitudes repetidas. La actividad que empieza después de que el turno termine puede no aparecer si no queda un recibo/creación en estado que active polling.

**Fix:** feed de actividad paginado por tenant/thread con cursor monotónico, SSE opcional y polling de respaldo compartido. Un solo hook/store de lectura, invalidación por eventos y estado `stale` explícito.

**Tests:** actividad tardía, stream desconectado, evento perdido, cursor repetido, reconexión y dos pestañas.

### H27 — La UI puede no distinguir una operación “aprobada” de una “liberada para ejecutar” [R, P1]

**Evidencia:** AuthorityGate distingue `accepted` y `releasedAt`; `view()` convierte accepted con `releasedAt === null` y review ligada en `pending_approval`.

**Problema:** el contrato de decisión tiene estados históricos/compatibles y el UI consume modelos de acciones distintos. No se ha demostrado una representación homogénea en todas las pantallas.

**Fix:** mantener un único mapper de estado del servidor a DTO público, con estado + fase + razón; prohibir que la UI infiera estado a partir de `status` aislado.

**Tests:** accepted no released, released, expired, task running, task failed, claims uncertain y reconciled.

### H28 — El Runtime de operaciones tiene recibos ricos, pero no un adaptador de conversación probado [R/C, P1]

**Evidencia:** `OperationExecutor` produce `operationOutcome`, claims y evidence; `effects.ts` calcula `EffectStage`; AuthorityGate sirve `operationEffectView`. La UI conversacional utiliza el endpoint de chat-views y tipos `Recibo`.

**Problema:** existen piezas suficientes para representar la operación, pero la integración completa (evento causal → referencia de operación → tarjeta conversacional → estado actualizado) no está acreditada.

**Fix:** adapter de proyección, sin nueva fuente de verdad; incluir IDs canónicos y estado calculado por `effectStage`.

**Tests:** aprobación y ejecución desde chat, desde UI de operaciones y desde trigger; todos deben converger en el mismo receiptId y timeline.

### H29 — El estado “persona seleccionada” se usa para truncar el historial del prompt [D, P1]

**Evidencia:** `useChat.ts` hace `.slice(personaId ? -16 : 0)`.

**Problema:** el tamaño del contexto queda acoplado a un dato de presentación/selección de agente. Esto mezcla dos dimensiones: identidad del interlocutor y presupuesto de contexto.

**Fix:** mover el recorte al servidor con política por modelo/tenant, nunca usar personaId como selector indirecto del límite.

**Tests:** misma conversación con y sin persona, mismo presupuesto de contexto, mismas referencias obligatorias y comportamiento explícito de truncamiento.

### H30 — El resultado del verificador LLM actual es advisory, no certificación, pero el nombre híbrido puede confundir [D/C, P2]

**Evidencia:** `llm-verifier.ts` ahora veta el camino LLM si el determinista falla, exige `verified` booleano y retorna `verified: false` para la opinión del modelo.

**Problema:** la corrección histórica del bug de coerción parece presente; no debe contarse como defecto vigente. Sin embargo, `method: "hybrid"` y el reporte de opinión pueden interpretarse aguas abajo como una verificación certificada aunque `verified` sea false.

**Fix:** separar `deterministicResult` y `modelAdvisory` en el DTO; prohibir que los consumidores usen `method` como señal de verificación. Solo una prueba externa/criterio determinista puede elevar `verified`.

**Tests:** advisory true/false, parse inválido, timeout, base failed y consumidores que reciben method=hybrid con verified=false.

---

## 2. Riesgos transversales no contabilizados como bugs confirmados

1. **Concurrencia de turnos:** confirmar que `ConversationAgent` siempre se instancia/clonea por request. Contiene campos mutables de turno (`currentCtx`, hints y estado de interlocutor); compartir instancia entre streams podría contaminar contexto. No se ha demostrado que ocurra con la factory actual.
2. **Atomicidad Kernel ↔ hilo:** crash entre cierre del turno y persistencia de mensajes. Requiere test de fallo inyectado.
3. **RLS y Store:** no se verificó la configuración PostgreSQL real ni el rol efectivo del worker.
4. **Cachés y revocación:** revisar todas las vistas/selecciones cuando se deshabilita una persona, capability o bundle.
5. **Herramientas remotas:** paridad del HttpAgent, autenticación de salida y trazabilidad de proveedores.
6. **Prompt injection:** navegación, adjuntos, documentos y vistas deben entrar como datos no confiables con procedencia, no como instrucciones.
7. **Observabilidad:** los IDs de tenant/actor no deben convertirse en labels de alta cardinalidad ni logs con payload sensible.

---

## 3. Hallazgos históricos contrastados

- **LlmVerifier O76:** el informe histórico registró que `Boolean(parsed.verified)` podía convertir la cadena `"false"` en true y sobreescribir un criterio fallido. En el código actual inspeccionado, existe veto determinista, comprobación de booleano estricto y el resultado LLM permanece `verified: false`. **No se registra como bug vigente.**
- **CapabilityRegistry colisiones:** la versión actual inspeccionada rechaza colisiones y clona contratos; no se repite el antiguo hallazgo de sobrescritura silenciosa.
- **Chat session:** `api/chat.ts` exige tenant en sesión real, cancela por cambio de sesión y compara el tenant de respuesta. Esto es un avance; falta acreditar que el header de respuesta venga del contexto resuelto en todas las rutas.
- **Retry:** el cliente ya bloquea retry cuando observa tool calls, pero esa señal no acredita ausencia de efectos cuando se pierde el stream.
- **CognitionTimeline:** está disponible en el menú de opciones del nuevo panel, no desapareció; el problema es su falta de correlación canónica, no su inexistencia.

---

## 4. Resumen cuantitativo de este corte

| Grupo | Hallazgos |
|---|---:|
| Autoridad, tenant y capacidades | 6 |
| Turnos, retry, stream y persistencia | 7 |
| UI, recibos y actividad | 8 |
| Contexto, identidad y orquestación | 6 |
| Verificación y certificación | 3 |
| **Total** | **30** |

Los 30 incluyen solapamientos deliberados entre causa y manifestación (por ejemplo H10/H29). No deben sumarse como 30 bugs independientes. Hay defectos estáticos, riesgos y brechas de prueba; no son 30 vulnerabilidades confirmadas.

## 5. Prioridad recomendada

**P0 antes de ampliar automatización**
- H07: retry seguro basado en recibo autoritativo.
- H03/H04: tenant explícito y perfil de capacidades no legacy por omisión.
- H16: separar cancelación de stream y cancelación de efecto.
- H01: paridad de autoridad entre backend local y remoto.

**P1 para convergencia**
- H08/H09/H17/H28: recibo canónico y representación conversacional.
- H10/H29: presupuesto de contexto server-side.
- H11/H12/H14/H15/H24: envelope de identidad y contexto.
- H18/H22/H23: correlación, intentos y replay.

**P2 para simplificación**
- H13/H25/H26: un feed de actividad y un inspector compacto.
- H19: IDs canónicos.
- H21/H30: errores/verificación estructurados.
