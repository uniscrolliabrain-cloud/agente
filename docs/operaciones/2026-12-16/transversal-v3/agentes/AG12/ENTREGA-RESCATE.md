# AG12 — Entrega de rescate y continuación centralizada
Fecha: 2026-12-16. Orden del fundador: dejar el informe en la rama inicial para que Claude Code o Codex termine la campaña. No se realiza merge ni despliegue. Rama de entrega: campaign/transversal-v3/base. Rama con código propio: campaign/transversal-v3/ag12.

## 1. Estado Git comprobado
Comparación base...ag12 inmediatamente antes de este informe: diverged, 9 commits propios por delante, 6 por detrás; base HEAD e1a8b9c37ca43c2060c06111c575200f633d7951; ancestro común 3f3880b381d6691ae5064bdc99b652ffc6ce2c83. Nueve archivos nuevos, ningún archivo compartido modificado en el diff de AG12. No hacer reset ni force push. La rama inicial tiene otros avances que deben conservarse.
Código: https://github.com/uniscrolliabrain-cloud/agente/tree/05aa0b9683e5d8e5459bcb7e1fb3e223cf0908dd

| Commit (orden cronológico) | Archivo | Contenido |
|---|---|---|
| 07d387f2a421ec59f4e6b20e1b2b0c41506704d7 | tests/transversal/ag12/scenarios.test.ts | validación de TurnOrchestration, aserciones de transferencia y seis TODO iniciales |
| b7ec906fb23a59b465ae63cc699dd0700f0bf2dd | docs/operaciones/2026-12-16/transversal-v3/agentes/AG12/MT1.md | informe inicial, autorización del fundador de continuar sin controles locales |
| a4c3132268231569e2caee64dc73429fa8fa8ff1 | tests/transversal/ag12/reference-ports.ts | once puertos in-memory, reloj, directorio, clasificador, autoridad, estado, bridge, presenter, encargos, inbox, humanos, eventos |
| bb38e94aba1dcec388cdcd854bf21ccb1f711cea | tests/transversal/ag12/reference-orchestrator.ts | adaptador de prueba, NO orquestador productivo |
| 06d6be13653bee9b021dd36bbdbe6786f7588bb0 | tests/transversal/ag12/acceptance.test.ts | E01,E02,E04,E06,E07,E09 con dobles |
| e6133ddc412ee56cc75073f313878354c121614a | scripts/transversal/ag12/sonda-transferencia.ts | sonda SSE local, dos turnos, latencia, evento CUSTOM |
| a0ab8f5acbe59eda5f30873b22522444522a0b9f | docs/operaciones/2026-12-16/transversal-v3/agentes/AG12/CENSO.md | inventario parcial de R3/rescate, rutas y estados |
| 797c61064e35202739411bc582293c541141b846 | tests/transversal/ag12/censo.test.ts | cinco aserciones estáticas de baseline |
| 05aa0b9683e5d8e5459bcb7e1fb3e223cf0908dd | tests/transversal/ag12/negative.test.ts | duplicados, revisión obsoleta, revocación, cancelación previa, presupuesto |

## 2. Qué está hecho y qué no
Todos los archivos anteriores existen en GitHub. Todos los controles de ejecución (typecheck, ownership, tests propios, contrato congelado, servidor simulado) están NOT_RUN; fundador autorizó continuar sin los controles no disponibles. No hay PASS certificado. El diff de Git verifica rutas, no sustituye el check oficial. MT1–MT4 no cerrados formalmente; WIRING.md, cableado.patch y FINAL.md no fueron creados. Este documento es el traspaso de estado real.
E01: identidad manual/natural, desactivación, revocación previa. Falta homónimos y revocación a mitad del turno.
E02: conexión, recibo, continuidad de persona, retorno, evento en doble; falta prueba contra runtime/AG11 reales.
E04: recorrido LAIA-Ana-Marcos-LAIA, exclusión de otro actor/tenant; fixture no prueba procedencia de turnos completados ni restricciones de producción.
E06: humano offline, deduplicación, aislamiento; no persistencia real.
E07: Promise.all, encargo sin cambiar interlocutor, repetición de originRunId; no ejecución gobernada real.
E09: nueva instancia del adaptador sobre el mismo almacenamiento, no reinicio de proceso ni base de datos. Efecto no confirmado permanece no confirmado.
Negativos: cuatro tests escritos; falta revocación entre decisión y aplicación, ambigüedad, fallos de dependencias, cancelación en vuelo, concurrencia real.
Sonda: restringida a loopback, env TRANSVERSAL_PROBE_URL/TOKEN/TENANT/TARGET_NAME/TARGET_ID; nunca ejecutada. Detecta ausencia de evento, secuencia connecting/connected y límite 1500 ms, no demuestra prompt efectivo; segundo turno solo registra RUN_FINISHED, debe exigirlo y comprobar identidad/RAG con evidencia de backend. Falta servidor simulado y tests de SSE fragmentado, error y timeout. No usar credenciales reales en fixtures.
Los TODO del fichero scenarios.test.ts deben reconciliarse con acceptance.test.ts; evitar contarlos como cobertura extra. El adaptador y los puertos de referencia nunca deben importarse en runtime productivo. La autoridad simulada no equivale al kernel; no usarla para ejecutar operaciones. El doble de thread store no garantiza atomicidad ni revalidación real. Los tests del censo son regex de archivos específicos, no búsqueda exhaustiva ni prueba de conexión; al cablear sustituir las aserciones de ausencia por positivas.

## 3. Arqueología R3 y rescate
Base histórica auditada: main 410be41a962fd566844ac7ff350326c4a1e6c5fe.
PR #137: actor-knowledge.ts, conversation-profile.ts, organization-instances.ts, routes.ts y tests de personas. PR #138: rescate amplio de Cognition, autoridad, runtime, capabilities, notificaciones, chat, paquetes y tests. Se consultó inventario de archivos, no todos los diffs.
Comparación de campaign/comunicacion-transversal/ag01..ag12 contra 410be41a: todas ahead=0; behind 190,193,188,197,187,193,191,184,181,181,195,198 respectivamente. campaign/comunicacion-transversal/rescate: ahead=0, behind=4. Las trece ramas son ancestros de la base histórica: NO volver a fusionarlas indiscriminadamente. Esto no demuestra que sus cambios sobrevivieran sin sobrescritura; revisar diffs concretos cuando sea necesario.
https://github.com/uniscrolliabrain-cloud/agente/pull/137
https://github.com/uniscrolliabrain-cloud/agente/pull/138

## 4. Código existente recuperable / reutilizable
Rutas y líneas verificadas por lectura directa en 410be41a (relocalizar en HEAD actual):
- apps/web/src/hooks/useChat.ts:89,151: estado y envío manual de personaId; conectado. apps/web/src/api/chat.ts: POST /api/copilotkit/run, Bearer, X-Tenant-Id, tools/context vacíos, state.personaId, SSE y comprobación de tenant de respuesta. Reutilizar, no inventar otro endpoint.
- apps/server/src/engine/cognition/v2/runtime.ts:272–282 valida persona solicitada con authorizedConversationProfile; :288 readPublishedActorProfessionalContext; :303 recentCompleted con persona y digest; :308 run persistido con persona; :340–346 prepareProfessionalProjection; :380 revalidación; :447–450 provider.stream con prompt.messages y tools vacíos. :495–496 timing. Perfil y composición existentes; preservar. Estado por run no equivale a interlocutor durable por hilo.
- apps/server/src/engine/agents/personas/conversation-profile.ts y actor-knowledge.ts: identidad y patrimonio autorizado, utilizados por runtime. No crear agentes residentes ni entidades persona/departamento duplicadas.
- apps/server/src/engine/cognition/v2/professional-prompt.ts:37 renderPublishedProfessionalContext, :71 recordProfessionalPrompt; :52 consulta profesional. Reutilizar evidencias del prompt.
- apps/server/src/engine/cognition/v2/rag.ts:34–110 prepareProfessional, pins y comprobaciones de publicación/autorización. Implementación localizada; traza completa por comprobar.
- apps/server/src/engine/cognition/v2/human-turns.ts:151–164 y :196–197 filtros tenant/actor/persona_id/persona_digest; no relajar; bridge separado como datos, no instrucciones.
- apps/server/src/engine/events/schemas.ts:820 registra conversation.routed. Productor global no verificado; diagnóstico común dice cero productores. No declarar conectado sin inspección.
- apps/server/src/engine/events/consumers/notifications.ts:40 projectNotificationEvent, :74 recoverNotifications, :92–101 startNotificationsConsumer y suscripción global; apps/server/src/app.ts:1263 importa notificationsStreamRoutes; apps/server/src/notifications-stream.ts:35. Reutilizar canal y recuperación; falta comprobar vínculo encargo/origen humano.
- apps/server/src/engine/cognition/v2/jev-egress.ts:37 DurableJevEgressGate, :115 reconciliación; jev-classifier.ts:43,118,125 clasificador y proveedor. Infraestructura existente; intención conversacional no certificada.
- Según DIAGNOSTICO.md (no comprobado independientemente en cada caso): PersonaRegistry.list/get, AuthorityPort, HandoffService, SlowCognitionQueue, delivery-recovery.ts; comprobar consumidores, no duplicar.
- Pruebas existentes listadas en PR #138: tests/r3-ag12-composition.test.ts, tests/rescate-fast-turn-composition.test.ts, tests/agntes-professional-prompt.test.ts, tests/agntes-professional-rag.test.ts, tests/r3-notification-projection.test.ts, tests/r3-notification-stream.test.ts, tests/cognition-v2-delivery-recovery.test.ts, tests/persona-chat-web-hybrid.test.ts. Ejecutar y leer antes de modificar.
No se inspeccionó exhaustivamente cada módulo ni flag. TRANSVERSAL_V3 no localizado en runtime inspeccionado. No se certifica el estado actual de producción.

## 5. Instrucción de continuación para Claude Code / Codex
1. Fetch remoto, preservar base actual y todas las ramas V3. Comparar cada carril ag01..ag12 contra base; inventariar commits exclusivos y archivos, revisar conflictos. Este informe solo certifica inventario de AG12; no presupone avances de otros carriles. Integrar archivos propios de AG12 desde los nueve commits anteriores, verificando si ya existen; no aplicar duplicados. Preferir cherry-pick selectivo o restauración de rutas en rama de integración acordada. No modificar main directamente.
2. Leer PROMPT-MAESTRA.md, MACROTURNOS.md, CABLEADO.md, contratos congelados packages/domain/src/transversal.ts y apps/server/src/engine/transversal/ports.ts. Resolver contract requests conscientemente, sin inventar motores ni buses.
3. Ejecutar pnpm typecheck, node scripts/transversal/check-ownership.mjs AG12 (sobre carril propio), npx tsx --import ./tests/setup.ts --test tests/transversal/contract.test.ts y npx tsx --import ./tests/setup.ts --test "tests/transversal/ag12/*.test.ts". Corregir errores reales; registrar PASS/FAIL/SKIP/TODO/NOT_RUN. Para convergencia multisector, usar comprobación por carril antes de mezclar, no exigir ownership AG12 al conjunto integrado.
4. Sustituir adaptador de referencia por AG11 real mediante inyección, primero con dobles y después con puertos reales. Completar casos negativos y sonda local. Usar createStore y Postgres/RLS de tests Cognition V2; SKIP explícito si falta COGNITION_TEST_POSTGRES_URL.
5. Cablear según CABLEADO.md, detrás de TRANSVERSAL_V3=1 y TRANSVERSAL_V3_TENANTS. No copiar los dobles a producción. El runtime debe llamar al orquestador en cada turno relevante; propuesta sin autoridad, decisión kernel, recibo durable, bridge autorizado, eventos reales, composición de Fast. El navegador solo representa. No eliminar selector manual ni filtros del historial.
6. Certificar con evidencia de backend: mismo hilo LAIA → Marcos → Ana → LAIA, natural y manual mismo ID, identidad real de siguiente turno, prompt profesional correcto, RAG permitido, revisión y recibo, ningún dato ajeno; encargos, mensajes offline, reinicio de servidor y entrega al humano original; flags off, revocación a mitad de turno, homónimos, concurrencia, stale, idempotencia, fallo de dependencias. Medir connecting <=1500 ms con reloj de sonda y evidencia de servidor; diferenciar latencia local/red.
7. No aceptar una respuesta textual que diga «soy Marcos» como evidencia. Verificar perfil/digest, selección de system prompt, referencias RAG y puente en traza autorizada; sin registrar contenidos privados ni credenciales. C1 contrato, C2 circuito con dobles, C3 integración real son estados separados. No certificar C3 con C1/C2.
8. Actualizar informe FINAL.md con SHA, archivos, evidencia de ejecución, fallos y limitaciones. No desplegar hasta validación del fundador.

## 6. Resultado
AG12 entrega código de certificación recuperable y arqueología parcial. No hay bloqueo de acceso a GitHub; la limitación es falta de ejecución verificada. La convergencia debe completar y verificar, no empezar de cero ni dar por terminada la campaña.
