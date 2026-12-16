# AG11 — Traspaso final al fundador / Claude Code / Codex
Fecha: 2026-12-16. Estado: desarrollo parcial, no certificado, no desplegado.
Rama origen: campaign/transversal-v3/ag11. Rama de entrega documental: campaign/transversal-v3/base.
Último commit propio confirmado: 17357b204aed2a3c87b5fa396349c8d2e4191175. Se releyeron index.ts y orchestrator.test.ts en origen antes de este informe. No se ha integrado código en base.

## Recuperación
No reescribir desde cero. Desde un clon con acceso:
```sh
git fetch origin
git log --oneline origin/campaign/transversal-v3/base..origin/campaign/transversal-v3/ag11
git diff --stat origin/campaign/transversal-v3/base...origin/campaign/transversal-v3/ag11
git diff origin/campaign/transversal-v3/base...origin/campaign/transversal-v3/ag11 -- apps/server/src/engine/transversal/orchestrator tests/transversal/ag11
```
Revisar el diff y recuperar los tres archivos de código indicados abajo en una rama de convergencia. No aplicar todos los commits ciegamente ni sobreescribir el informe FINAL de base. Si se usa git restore --source=17357b204aed2a3c87b5fa396349c8d2e4191175 -- <rutas>, revisar antes de commit.
Commits propios confirmados, en orden:
- 14e1be20750ca0b4e23f83deb1e78742c7349715 — esqueleto tipado.
- 6c2fbb5918ff728376d0963a2d9b5a35c311ad2a — inventario de pruebas.
- e644417bde0d3fbc20ff252cfb4ea0975487a563 — MT1 provisional.
- f10588850bbe3cc7a15d6c9f1b8fe5cc56fcc4ee — transferencia digital.
- 416105af531a775ccaad5e83478730265aea3a74 — encargos y contacto humano.
- c4c5a73aac8799c630e32a4b6c9cb92f84e700a1 — limitaciones de contrato.
- 6bc7052534d8e4cad4000556420de57b6c881a6a — reconciliación y validación de puente.
- 133ab5c52d47f7f62294fcaf6ed3ad07de52c558 — dobles.
- 900c98f0a6dee1c631ea8a871ed942b101eba9e8 — pruebas de transferencia, denegación, recuperación.
- 17357b204aed2a3c87b5fa396349c8d2e4191175 — pruebas negativas adicionales.

Archivos recuperables:
- apps/server/src/engine/transversal/orchestrator/index.ts: createTransversalOrchestrator(ports), implementa interfaz congelada. Lee hilo, selector manual o clasificación, resolución, propuesta SHA256 de tenant/actor/thread/run, autoridad, apply, relectura, puente, presentación, salida Zod. Contiene caminos parciales de encargo, humano y estado.
- tests/transversal/ag11/fakes.ts: dobles tipados de todos los puertos, reloj fijo, estado en memoria, recibos, registro de llamadas. NO son implementación real.
- tests/transversal/ag11/orchestrator.test.ts: 12 tests escritos sin TODO y 5 marcadores TODO. Ninguno ejecutado.
- docs/operaciones/2026-12-16/transversal-v3/agentes/AG11/MT1.md y CONTRACT-REQUEST.md: recuperar para trazabilidad.
No existe WIRING.md ni cableado.patch de AG11; este documento describe la integración pendiente. MT2 y MT3 parciales; MT4 sin ejecutar.

## Arqueología y código existente reutilizable
Lectura directa de runtime.ts:250-330 en la rama AG11, blob 14d46c364b804e78d58ea8894a1e05989cb04a1c:
- identity(scope.tenantId, scope.actorId, owner, "chat") y AbortController antes de procesar.
- key = digest([identity.tenantId, identity.actorId, request.threadId, request.runId]); latest user message y humanText.
- runtime.ts:272-293: requestedPersona de request.state, validación de tipo/longitud, comparación con prepared.personaId, authorizedConversationProfile, reconcilePersonaActivation, readPublishedActorProfessionalContext, assertAuthorized, digest de perfil y contexto.
- assertPersonaCurrent vuelve a comprobar perfil/contexto durante stream; no eliminar.
- humanTurns.recentCompleted con personaId y profileDigest: aislamiento del historial correcto. No relajar.
- Inserción cognition_v2_chat_runs con ON CONFLICT DO NOTHING y humanTurns.admit dentro de transacción; RUN_ALREADY_ACCEPTED ante repetición. RUN_STARTED después de admitir (aprox.315). Context snapshot después.
- Riesgo de integrar literalmente antes de personaId: hoy la admisión idempotente está DESPUÉS; una transferencia/encargo podría ejecutarse antes de detectar run repetido. Resolver mediante reserva idempotente/admisión o efecto durable idempotente, no desactivar el control.
Otras referencias según DIAGNOSTICO.md de campaña (no todas inspeccionadas directamente por AG11):
- apps/web/src/components/chat-ux-v2/ChatPanelUX.tsx:89 PersonaSelector; apps/web/src/hooks/useChat.ts:89,151 estado y envío personaId; 161-190 consumidor eventos.
- runtime.ts:276-363 perfil, readPublishedActorProfessionalContext, prepareProfessionalProjection; :376-393 revalidación; :410 composición de prompt según misión; :450 Fast tools:[].
- agents/personas/registry.ts:147-153 PersonaRegistry.list/get.
- engine/authority/contract.ts AuthorityPort; packages/domain/src/operation-proposal.ts:19-35; engine/authority/slow-proposals.ts.
- jev-classifier.ts:21,68-71 clasificador de familias de tarjetas, no intención conversacional en el diagnóstico base.
- engine/events/schemas.ts:820 y types.ts:97 conversation.routed registrado, sin productores según diagnóstico.
- human-turns.ts:161,196 historial filtrado; engine/handoff/service.ts legado por roles, no sustituye autoridad; delivery-recovery.ts y notifications-stream.ts.
- packages/domain/src/transversal.ts y apps/server/src/engine/transversal/ports.ts: contratos congelados leídos completos.
- scripts/transversal/lanes.json: AG11 solo orchestrator/**, tests/transversal/ag11/** y docs propias.
No se ha hecho arqueología exhaustiva de ramas antiguas ni verificado trabajo de otros carriles. Se confirmó que existen base y ag01-ag12.

## Defectos y limitaciones concretas que debe resolver convergencia
1. TurnOrchestration no transporta listas de encargos/entregas: status actualmente llama y DESCARTA resultados. No certificar consulta de estado. Incorporar salida gobernada y filtrada por hilo/origen.
2. HumanChannel no tiene openConversation: send envía texto fijo "Solicitud de conversación". No es conexión humana ni entrega confirmada. Validar autorización, destinatario y resultado, acordar UX y contenido; no enviar de forma inesperada.
3. ErrandService.propose recibe bridge:null porque bridge.build requiere recibo de transferencia. No inventar recibos; implementar continuidad de encargo autorizada y revisar que el servicio pasa por kernel, validar resultado y estado antes de comunicar éxito. Actualmente no hay presentación de encargo.
4. Presenter devuelve array al final; connecting no se emite en tiempo real. Se necesita emisión real durante circuito, ordenada respecto de RUN_STARTED y recibo. No simular con temporizadores. El puerto events no se usa en AG11 todavía.
5. Apply puede haber tenido efecto aunque falle bridge. Código relee estado y bloquea Fast; si falla relectura propaga excepción. Revisar cancelación posterior a apply, reconciliación y UX; jamás afirmar rollback inexistente.
6. Idempotencia: clave estable sí, pero reconstruir proposal con from/revision/createdAt distintos en reintento puede colisionar con AG03/AG04 reales. El doble tolera esto y solo prueba revisión, no ausencia de llamadas/efectos. Recuperar decisión/recibo previo de forma durable y comprobar mismo contenido, concurrencia y reuso malicioso de runId.
7. Validación de datos: validar intent/proposal/decision/receipt/bridge con schemas ANTES de efectos; hoy solo salida final, checks parciales. Comprobar receipt.to contra target, receipt.from y revisiones, digest autorizado, bridge.from y presupuesto, identidad del errand/humanMessage y datos de directorio. Comparaciones JSON.stringify mejor sustituir por igualdad semántica. Fallos de puertos hoy se mapean genéricamente a POLICY_DENIED/CONTEXT_BUDGET, no siempre causa real.
8. Lectura inicial de hilo falla fuera de try; no hay estado fiable para degradar, conservar fail-closed. No resolver con default inventado.
9. Selector manual debe resolver ID exacto (no alias) y soportar IDs hasta 200: mentions.text máximo 120; revisar contrato. Solo se usa primera mención; no ignorar ambigüedad múltiple. Directory.list solo entrega displayName al classifier, no alias explícitos.
10. Stale receipt: se conserva connecting en array seguido de denied; revisar estado real y no sugerir que se conectó. Ante errores de presentación no fabricar éxito. No hay medición de presupuesto lexicon 15 ms / JEV 1200 ms / connecting 1500 ms.
11. Contrato permite default, persona y human; revisar regreso a LAIA, cambios al mismo interlocutor, humano no debe convertirse en persona Fast. Revalidación de revocación en runtime debe permanecer.
12. En código actual no hay composición de system prompts/RAG ni conexión real de Fast: AG11 devuelve destino y bridge; la infraestructura existente debe componer perfil, tarjetas y contexto profesional del destino. Marcos = Ventas, LAIA = Manager; no instancias persistentes ni modelos propios.
13. Revisar tipos/rutas de importación con typecheck real, fixtures identity con casts mínimos y tests con identidades completas. Ningún test certificado.
14. No asumir que las otras ramas cumplen el contrato: comparar interfaces, exports y adaptadores reales de AG01-AG12 antes de cablear.

## Plan de cableado para Claude Code / Codex
- Crear rama de convergencia a partir de base acordada con founder. Inventariar commits/diffs de todos los carriles; conservar trabajo útil, no reescribir infraestructura ni crear otro motor.
- Construir TransversalPorts con implementaciones reales de AG01-06, AG08-10, EventBus y reloj. AG07 consume presentación; AG12 certifica. Revisar imports reales y registro de schemas, tablas y RLS.
- Gate TRANSVERSAL_V3=1 Y tenant en TRANSVERSAL_V3_TENANTS; apagado debe conservar conducta previa.
- En Cognition V2 runtime, tras autenticación y validación del turno humano, y con protección de admisión/idempotencia antes de efectos, llamar orchestrateTurn(identity,{threadId,runId,text:humanText,selectedPersonaId,signal}). Revisar prepared persona para evitar discrepancias y cliente enviando selector antiguo en cada turno; no tratar estado pasivo como nueva orden.
- Resolver personaId autorizado desde nextInterlocutor para componer Fast por camino existente, comprobar profileDigest y conservar revalidación/aislamiento. Bridge como segmento de datos, no instrucciones, dentro de presupuesto; no fusionar historial de otra persona sin autorización.
- Emitir AG-UI CUSTOM agntia.interlocutor.v1 de hechos reales después de RUN_STARTED y con connecting antes de aplicar, coordinando nueva interfaz si hace falta. Si continueWithFast=false, cerrar run/journal/stream de manera coherente sin generar respuesta del interlocutor equivocado. Nunca dejar run colgado.
- Conectar bus real, entregas asíncronas y UI; actualizar identidad visible y estado local solo por eventos autorizados. No confundir presentación con autorización.
- Prioridad del founder: prueba vertical real «Pásame con Marcos», respuesta de Marcos con su system prompt y tarjetas RAG correctas, «vuelve con LAIA», continuidad, sin depender de un selector manual. Después encargo, estado y humano. Verificar tenant founder y tenant autorizado de prueba; flag apagado y tenant no autorizado.
- Ejecutar check de propiedad sobre rama original si procede, npx tsx --import ./tests/setup.ts --test "tests/transversal/ag11/*.test.ts", npx tsx --import ./tests/setup.ts --test tests/transversal/contract.test.ts, pnpm typecheck, pruebas E2E AG12 y mediciones. Validar PostgreSQL/RLS, reintento, cancelación, revocación, caída de puerto y presupuesto. No declarar PASS por mocks.

## Estado de verificación
- Escritura GitHub: diez commits confirmados en origen.
- Check propiedad, typecheck, test contrato, tests unitarios y E2E: NOT_RUN.
- Tests pendientes TODO: retorno LAIA, encargo confirmado, humano conserva Fast, estado autorizado, fallos de cada dependencia. Faltan además revocación, presupuesto, pruebas de latencia y pruebas reales.
- Founder autorizó continuar sin ejecutar controles inaccesibles; no es certificación.
- Ningún archivo preexistente fuera de carril fue modificado por AG11; contratos congelados intactos en sus commits. No merge ni despliegue. No hay evidencia de funcionamiento de chat real.
- Este informe sustituye el traspaso de MT4 pendiente, no equivale a cumplimiento de MT4.
