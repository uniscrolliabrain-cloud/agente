# AG04 — Traspaso integral a Claude Code / Codex
Fecha: 2026-12-16. Mandato del fundador: finalizar la campaña mediante un único integrador, recuperar trabajo real, no reiniciar.
## 1. Estado y fuentes
Repositorio uniscrolliabrain-cloud/agente. Rama inicial campaign/transversal-v3/base (este informe); código recuperable en campaign/transversal-v3/ag04. Último commit de entrega AG04 dbaee819944af000a02b17057d49451d1bdfc729. Base original de código main 410be41a según documentación de campaña. No se ha hecho merge, despliegue ni modificación de main. Cuatro macroturnos entregados sin certificación.
## 2. Inventario de commits propios
- 00e7facdf5521fc4caf811aecf751bd79c09613b: esqueleto puerto.
- c5b8a3f8054339c5faeb32e8a06067d7e547807d: tests iniciales.
- 13e5e43cf0d33465b2189326ff10b4fedd4d49ad: MT1.
- 030fb4701c538a8c1a3dc8c3117c6b7d0d0517a0: implementación SQL transaccional.
- 9a249be758a34c75a2541258b62d18036317ee8c: tests funcionales, concurrencia, rollback y latencia.
- 436b86ec427dca40d78d049f25db1ea350024aec: MT2.
- bf10d30f58fa32d7de12735c045d3fa69537f4b0: endurecimiento idempotencia y stale.
- 8952f7cd13eb8e919fa237ba284e5e0ec2058e50: pruebas negativas.
- 00ce412bf94b2b0b0635d3b540a53ca16cb0d22a: MT3.
- 9e30f26cef8d2320e24f3dbdfbe61411c2f16792: WIRING.
- b21cc3d9b553d8da6b23579c12700d8d754ba6ed: cableado.patch.
- dbaee819944af000a02b17057d49451d1bdfc729: FINAL.
Recuperar la rama completa (verificar HEAD actual y diff con base); no cherry-pickear a ciegas todos los commits si ya se integraron. No repetir el esqueleto.
## 3. Archivos recuperables
- apps/server/src/engine/transversal/thread/index.ts: DurableThreadInterlocutorStore, ensureSchema. Implementa read/apply/history del puerto congelado, tablas transversal_ag04_thread_state y transversal_ag04_receipts, aislamiento tenant/actor/thread, bloqueo de fila + CAS, recibos, idempotencia por proposalId/idempotencyKey con digest, historial, afterCommit.
- tests/transversal/ag04/thread.test.ts: 13 casos escritos (contar en checkout), lectura por defecto, aplicación, duplicado/stale, concurrencia, aislamiento, historial, rollback y reconstrucción del servicio, medición, Postgres condicionado, conflictos de reintento, política/decisión inválida, stale inicial, límites.
- docs/operaciones/2026-12-16/transversal-v3/agentes/AG04/{MT1.md,MT2.md,MT3.md,WIRING.md,cableado.patch,FINAL.md}.
## 4. Infraestructura preexistente comprobada por lectura GitHub
- apps/server/src/db.ts:40–85 Store, afterCommit y withRecordsTenant; :129 rawQuery; :516–555 transaction, conexión AsyncLocalStorage, hooks postcommit y rollback; :651 createStore. No crear motor paralelo. transaction.ts mencionado en misión devuelve 404, no es necesario.
- apps/server/src/engine/cognition/v2/rls.ts: withCognitionTenant, installCognitionRls, assertCognitionRls y requiredCognitionTables. Separar DDL por propietario y gate de rol restringido. RLS de tenant no sustituye autorización de actor.
- apps/server/src/engine/cognition/v2/storage.ts:20–31 prepareCognitionStorage e installCognitionV2; canonicalJson/digest existentes (valorar reutilizar en vez de duplicar helper).
- tests/cognition-v2-delivery-recovery.test.ts: patrón createStore, pruebas PGlite y Postgres condicionadas a COGNITION_TEST_POSTGRES_URL.
- apps/server/src/engine/events/schemas.ts:820 conversation.routed ya existe con esquema passthrough. No duplicar evento ni bus.
- apps/server/src/engine/cognition/v2/runtime.ts:272–282 selección/validación authorizedConversationProfile; :285–303 contexto profesional e historial; :308 registro de chat run; :376–393 revalidación; :447 provider.stream.
- Diagnóstico de campaña: useChat.ts:89,151 estado persona local y envío, :161–190 consumo SSE; ChatPanelUX.tsx:89 selector. human-turns.ts:161,196 filtro persona_id/persona_digest (mantener); bridge autorizado aparte. PersonaRegistry y JEV ya existentes.
- Contratos congelados packages/domain/src/transversal.ts y apps/server/src/engine/transversal/ports.ts. ThreadInterlocutorStore no decide autoridad ni construye contexto. CognitiveIdentity viene de fuente confiable.
## 5. Hallazgos cruzados comprobados
AG11: leído apps/server/src/engine/transversal/orchestrator/index.ts en campaign/transversal-v3/ag11. Lee threads.read al inicio incluso en turnos normales, detecta selección manual, clasifica, resuelve, pide decisión, aplica, vuelve a leer estado, verifica recibo y construye bridge. Compatible estructuralmente con AG04, no probado. WIRING de AG11 devolvió 404 en el momento de consulta.
- Riesgo de reintento: AG11 crea proposalId/idempotencyKey deterministas por tenant/actor/thread/run, pero reconstruye createdAt, from y expectedRevision a partir del estado actual. AG04 calcula digest de propuesta y decisión completas (incluye fechas). Un retry completo puede ser rechazado como conflicto o reclasificado. Resolver con replay de propuesta/decisión original persistida o semántica de idempotencia explícita que no permita alterar destino/autoridad. No relajar comparaciones indiscriminadamente. Probar mismo run antes/después de commit y tras otro cambio.
- AG11 compara referencias con JSON.stringify (riesgo orden de propiedades tras JSONB); usar comparación semántica. AG04 ya canonicaliza.
- AG11 acumula presentations y devuelve al final: comprobar que connecting llegue antes de connected y antes de terminar el bridge/stream, no simular tiempos.
- AG11 consulta status pero no transmite resultados a Fast (contrato sin colección). Encargos bridge:null. Humanos: envía solicitud de conversación, no demuestra presencia/lectura. Son hallazgos del código leído, no auditoría completa de esos carriles.
AG07: leído docs/operaciones/2026-12-16/transversal-v3/agentes/AG07/WIRING.md en campaign/transversal-v3/ag07. Reconoce necesidad de GET thread con transversalInterlocutor validado, inexistencia de endpoint confirmado, selección explícita vs continuidad sin resolver, reconcile tras cancelación/error, aclaración por ID pendiente. Si navegador reenvía persona histórica como selectedPersonaId AG11 interpreta transferencia manual; el servidor debe ser fuente de verdad. Diferenciar selección explícita de simple hidratación, y proteger la revisión ante dos pestañas.
## 6. Defectos propios / riesgos que integrador debe revisar
- Sin checkout local no se ejecutó typecheck, ownership, tests, RLS, latencia ni git apply. Todos NOT_RUN. Fundador autorizó publicar sin esos controles, no equivale a aprobación de producción.
- SQL revisarlo con PGlite y Postgres reales. Especialmente identificador current, tipos/aliases JSONB, concurrencia y hooks dentro de transacciones anidadas. Prueba de reconstrucción de servicio no es reinicio real.
- RLS actual ensureSchema instala políticas si recordsRls; no comprueba políticas inesperadas por sí mismo. Integrar inventario y gates existentes, evitar DDL desde runtime restringido. Revisar grants append-only de recibos (hoy solo por API).
- Esquema MT3 cambia columnas de recibos respecto a borrador MT2: si se instaló antes, migración explícita, no confiar en CREATE IF NOT EXISTS.
- afterCommit garantiza no emitir antes de commit, no entrega durable de evento; fallo del bus puede perder notificación. Store registra error de hook, no revierte commit. Reusar outbox/replay existente si garantía necesaria. No inventar otro bus.
- apply recibe decisión allowed y valida policyRevision, pero no puede revalidar actor revocado/persona desactivada sin autoridad real. Revalidación en orquestador y perfil antes de Fast; revisar ventana TOCTOU. AbortSignal no existe en puerto store; cancellation después de commit no puede fingir rollback.
- El parche propuesto es textual, no generado con git diff ni validado. Revisar hunks y ajustar a HEAD real. Cambia storage y rls de forma propuesta; decidir instalación de tablas y compatibilidad flag apagada, no introducir obligación de schema ausente en despliegues existentes. WIRING detalla constructor compartido (no existe en AG04).
- No he inspeccionado todas las ramas históricas ni ejecutado una búsqueda exhaustiva de código anterior R3. No atribuir a AG04 recuperación de código no comprobado. DIAGNOSTICO.md de base contiene censo de infraestructura y es punto de partida.
## 7. Plan de continuación para integrador
1. Fetch de todas las ramas y snapshot de SHAs. Comparar diffs vs base original y main actual, rescatar componentes reales no solo informes. Preservar informes de todos los agentes. Evitar merge de cambios fuera de perímetro sin revisión.
2. Integrar carriles en rama separada siguiendo CABLEADO.md; ejecutar ownership previo a cableado, typecheck y tests de contrato/carriles. Resolver errores reales, no eliminar tests para obtener verde.
3. Revisar esquema y migración por propietario, inventario RLS y gate de rol restringido. Probar PGlite, Postgres con dos conexiones y tenant/actor distintos, reinicio real. Usar createTransversalPorts con Store, reloj y EventSink reales; enlazar constructor de AG04. No crear agentes residentes.
4. Cablear AG11 antes de composición Fast y AG07 con snapshot autorizado del servidor. Preservar authorizedConversationProfile y filtros del historial; usar puente AG05 y prompt/RAG pertinentes. Kernel decide, runtime aplica y Fast comunica. No confiar en modelo ni browser.
5. Resolver reintentos, cancelación, revocación y conectando real. Probar transferencia y retorno LAIA/Marcos, recarga, dos pestañas, continuidad, encargo concurrente, resultado diferido y humano desconectado. E02/E04/E09 y demás escenarios AG12 según alcance.
6. Feature flags TRANSVERSAL_V3=1 y TRANSVERSAL_V3_TENANTS solo tras verificar. Certificar tenant real con evidencia de recibo/revisión, perfil y contexto correcto; no solo CI ni mensajes de pantalla.
Comandos: node scripts/transversal/check-ownership.mjs AG04; pnpm typecheck; npx tsx --import ./tests/setup.ts --test tests/transversal/contract.test.ts; npx tsx --import ./tests/setup.ts --test 'tests/transversal/ag04/*.test.ts'; repetir con COGNITION_TEST_POSTGRES_URL y rol restringido; git apply --check (antes de aplicar cualquier patch).
## 8. Resultado
AG04 entregado sin certificar. El código está en su rama, este informe en la rama inicial. No repetir campaña ni reiniciar implementación: recuperar, corregir, conectar y probar.
