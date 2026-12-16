# AG05 — Traspaso integral al fundador / Claude Code / Codex
Fecha: 2026-12-16. Orden del fundador: detener dispersión y dejar todo el trabajo recuperable en la rama inicial. Este informe está en campaign/transversal-v3/base; el código permanece en campaign/transversal-v3/ag05. No se ha hecho merge ni despliegue.

## Estado real
MT1 y MT2 entregados documentalmente bajo excepción explícita del fundador. MT3 parcial, MT4 no ejecutado. No hay certificación de compilación, tests, RLS real o E2E: NOT_RUN. No afirmar que la continuidad funciona en producción. Ningún cambio fuera del carril de código. Este documento es la excepción autorizada para informar en base.

## Recuperación de los 11 commits (orden cronológico)
1. e84c9b0acbab8c5cf138878a55942e8b0d84531c — esqueleto.
2. a4ee46584a2bb2ae8336c775fd1b113bcaa84e99 — tests iniciales.
3. 5b7b5f6f5e9f20be520e0ea6b3c32c306e67d0dd — MT1.
4. 1405cb73180bfb64ff41503af42f8635fa939019 — constructor funcional.
5. cdde4abd6dee278c781b481eadfb6731d55f6913 — fuente journal/RLS.
6. 902350c63d1045a45f347a0503cbb47af0351c70 — activación tests.
7. 0884d8ee9862f182df542821c11d5f3e605e119b — MT2.
8. bcc006b5e6f84a1313fb6590d0475b87b8b1e8ed — verificación recibo AG04.
9. 3e567dfcaa15c532c3b9e283c6e59417979644c4 — tests recibo.
10. f6df7bef64e69e776db5ee1c96452fafc980ee24 — revalidación contenido.
11. 5a014ff5af51f3358cd0238ecda65f8cd5a16473 — tests adaptador.

Recuperar mediante merge normal de la rama AG05 en rama de cableado basada en main, o cherry-pick de estos commits si conviene; comprobar ancestros y diff antes. No reset ni force push. No mezclar a ciegas si main avanzó.

## Inventario de ocho archivos
- apps/server/src/engine/transversal/bridge/index.ts: JournalContextBridgeBuilder, BridgeSource, BridgeInput, BridgeSegment, BridgeOmission. Implementa puerto congelado, selecciona últimos segmentos, máximo 12, UTF-8, omisiones, hash SHA256, render delimitado, autoridad none.
- apps/server/src/engine/transversal/bridge/journal-source.ts: JournalBridgeSource, VerifyTransfer. Consulta acotada a 100 runs con tenant/owner/actor/thread, omite no completados/revocados, recupera mediante journal existente, revalida texto y respuesta y recibo antes de devolver.
- apps/server/src/engine/transversal/bridge/verify-transfer.ts: verifyCurrentTransfer usa exclusivamente ThreadInterlocutorStore.read/history, último recibo aplicado, revisión vigente, actor, tenant, hilo, destino; admite duplicate legítimo, no stale.
- tests/transversal/ag05/bridge.test.ts: 7 tests activos + 2 TODO (adaptador real aislamiento e incompletos).
- tests/transversal/ag05/verify-transfer.test.ts: 3 tests activos con dobles.
- tests/transversal/ag05/journal-source.test.ts: 3 tests activos con dobles. Total 13 activos, 2 TODO; todos NOT_RUN.
- docs/operaciones/2026-12-16/transversal-v3/agentes/AG05/MT1.md.
- docs/operaciones/2026-12-16/transversal-v3/agentes/AG05/MT2.md.

## Arqueología verificada: reutilizar, no reescribir
Base de campaña main 410be41a, no asumir que es HEAD actual.
- apps/server/src/engine/cognition/v2/human-turns.ts:21–49 boundEvent valida identidad, owner, actor, tenant, hilo, hash y causalidad; 51–95 admit vincula evento raíz a run; 98–124 resolve valida origen y revocación; 127–142 readCompletedResponse verifica state, response_digest y recibo no revocado y reautoriza; 144–146 readReceipt; 151–205 recentCompleted conserva pares completos y aplica filtro persona_id/persona_digest (161,196). NO quitar ese filtro. 208–247 thread sirve lectura por secuencia, no sustituye recibos.
- storage.ts:41–45 chat_runs e input_event_id único; 60 índice de eventos por owner/hilo/secuencia; 88–92 snapshot_id,prompt_id,persona_id,persona_digest,response_digest. El hilo está en payload del evento; no inventar columna thread en chat_runs.
- rls.ts:86–90 withCognitionTenant aplica withRecordsTenant; no concede autoridad por sí solo.
- runtime.ts:97–98 construye PromptRegistry y HumanTurnJournal; 279 authorizedConversationProfile; 302–303 recentCompleted y retainedOrigins; 310 admisión; 347–353 lectura/revalidación de origen; 410–418 composición base y assembleFastPromptWithinBudget; 430–435 registro de prompt antes de ejecutar; 450–451 Fast recibe prompt registrado y tools vacías; 485–486 persiste respuesta y recibo. Conservar estas garantías. El puente debe ser segmento separado de datos, no memoria nueva ni instrucción.
- AG04 rama campaign/transversal-v3/ag04, apps/server/src/engine/transversal/thread/index.ts inspeccionado: DurableThreadInterlocutorStore, tablas transversal_ag04_thread_state y transversal_ag04_receipts, read/history acotados por actor/tenant/thread, CAS de revisión, recibos persistidos y duplicate. Este código existe, no he ejecutado sus tests ni auditado todo el carril.
- Contratos congelados packages/domain/src/transversal.ts y apps/server/src/engine/transversal/ports.ts: ContextBridgeBuilder.build(identity,{threadId,receipt,budgetBytes}) y render; ContextBridge max 12 segmentos, 100 omisiones, 4000 caracteres/segmento, 1..16000 bytes, authority none. TransferReceipt no incluye actorId: verificar mediante puerto durable, no confiar en JSON de recibo.
- DIAGNOSTICO.md y CABLEADO.md en base describen otros carriles y plan. AG11 es dueño del orquestador. No he auditado AG01–03/06–12 ni ramas históricas distintas de las mencionadas.

## Defectos pendientes detectados / revisión obligatoria
- El constructor prioriza último humano pero si supera 4000 caracteres o presupuesto lo omite completo. Implementar truncado seguro por puntos de código y bytes, marcar omisión parcial, definir comportamiento si ni metadatos caben. Preservar el contexto humano más reciente autorizado. El turno actual no completado no debe entrar en puente; runtime ya tiene el mensaje actual.
- Rendimiento: hasta 100 filas y varias consultas por fila/revalidación, potencial latencia excesiva. Medir; seleccionar candidatos acotados antes de resolver y revalidar solo retenidos, sin debilitar aislamiento. Registrar ventana y omisiones sin fingir cobertura exhaustiva.
- Render usa JSON doblemente escapado y hash de JSON.stringify. Revisar legibilidad para Fast y canonicalización estable de claves; hash no equivale a firma/autorización. Escape de delimitadores no certifica resistencia a prompt injection.
- Revalidación actual solo cubre hasta retorno del adaptador; conectar guardia de origen/transferencia al despacho Fast y su ciclo de revalidación, impedir TOCTOU. Revisar también persona_id/digest de cada origen y autorización vigente de destino. Revocaciones o cambios deben denegar/degradar honestamente.
- Verificador usa history y read por separado; revisar consistencia concurrente, orden de adquisición de locks/transacciones, nesting withRecordsTenant; no duplicar AG04.
- Tests con dobles solo prueban parámetros y ramas; faltan pruebas reales de Postgres RLS, actores/tenants distintos, origen revocado, cambios concurrentes, persona deshabilitada, caída de dependencias, latencia y flujo E2E. Dos TODO de bridge.test.ts no están resueltos por los dobles.
- No se ejecutó typecheck. Revisar imports relativos, tipos, fixtures completos CognitiveIdentity, node:test, compatibilidad de rawQuery y contexto transaccional. No asumir PASS.
- No se hizo WIRING.md ni cableado.patch formal. Este informe contiene propuesta de cableado, no diff aplicado.

## Cableado propuesto para finalizador
1. Integrar ramas en campaign/transversal-v3/cableado (desde main actualizado, comprobar diferencias con 410be41a). No activar flags todavía.
2. Crear puertos reales de campaña en engine/transversal/index.ts, según CABLEADO.md. Instanciar AG05 con `new JournalContextBridgeBuilder(new JournalBridgeSource(db, humanTurns, verifyCurrentTransfer(threads)))`. humanTurns es instancia existente de Cognition V2; threads es puerto AG04 real. No tablas AG05.
3. Orquestador AG11: tras decisión del kernel y recibo aplicado/duplicate vigente, invocar bridge.build; no invocar con stale. Devolver ContextBridge por TurnOrchestration. Si falla, no fabricar contexto ni éxito; manejar estado de transferencia ya aplicada y comunicar degradación real.
4. runtime.ts: antes de selección/composición del perfil, ejecutar orquestación bajo TRANSVERSAL_V3=1 y tenant en TRANSVERSAL_V3_TENANTS. Revalidar destino con authorizedConversationProfile. Mantener recentCompleted con filtros intactos. Añadir bridge.render como segmento de datos acotado a assembleFastPromptWithinBudget (base 418), respetar presupuesto global y traza PromptRegistry (430). Evitar duplicados de historial del destino. Revisar snapshot/orígenes y revocaciones hasta dispatch. No enviar historial privado a canal humano sin autorización específica.
5. Conservar bus y presentación AG06/AG07: mensajes de conexión únicamente a partir de hechos confirmados. No dar herramientas/autoridad a Fast por este cambio.
6. Ejecutar node scripts/transversal/check-ownership.mjs AG05 antes de integración (sobre rama carril), npx tsx --import ./tests/setup.ts --test "tests/transversal/ag05/*.test.ts", npx tsx --import ./tests/setup.ts --test tests/transversal/contract.test.ts, pnpm typecheck. Después de cableado ejecutar suites transversales completas y Postgres con COGNITION_TEST_POSTGRES_URL, sin falsos PASS.
7. Certificación real con tenant founder: hablar con LAIA sobre una campaña, pedir Ana, verificar que Ana sabe de qué se hablaba; pasar a Marcos y volver LAIA, verificar perfil/prompt/RAG correctos, recibo, traza, contenido pertinente; recargar; probar otro actor/tenant y revocación. Medir latencia. Solo entonces declarar operativo.

## Mandato arquitectónico
LAIA=Manager, Marcos=Ventas; instancias efímeras materializadas por prompts/contexto/tarjetas RAG. El puente no crea agentes persistentes ni otro motor de memoria. Slow/JEV propone, kernel autoriza, runtime ejecuta, Fast comunica. Conservar infraestructura existente.
