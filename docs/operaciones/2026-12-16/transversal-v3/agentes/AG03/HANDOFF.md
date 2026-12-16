# AG03 — Traspaso de autoridad de transferencia
Fecha: 2026-12-16. Orden del fundador: detener trabajo distribuido y entregar recuperación a Claude Code/Codex.
Repositorio: uniscrolliabrain-cloud/agente.
Rama fuente: campaign/transversal-v3/ag03. Rama receptora de este informe: campaign/transversal-v3/base.
Base común comprobada por compare: 3f3880b381d6691ae5064bdc99b652ffc6ce2c83.
HEAD de trabajo: cba7e815dad77478ca01288181bbc4b5e102ab47.
Compare antes de este informe: ahead 6, behind 0; cuatro archivos nuevos, 228 líneas, cero eliminaciones. No se ha hecho merge ni cherry-pick.

## 1. Recuperación exacta
Commits en orden:
- 9c9892b87c8a236dbfab7f2e6b72854b2b03053a — esqueleto y digest.
- 2757e86d4d51d3405bb2475557cd84ed7a84fd9c — tests iniciales.
- 21e3831b4eea268977722a5828d228b37f2399b4 — lógica de decisión.
- f5c9453fb0c632412842cb1480958872e3433199 — adaptadores del kernel.
- 099f1671c7c4b7a2d03f5048f885f1ab71147789 — persistencia RLS.
- cba7e815dad77478ca01288181bbc4b5e102ab47 — pruebas adicionales.
Recuperar mediante cherry-pick ordenado o merge controlado en rama de integración, después de inspeccionar cambios de todos los carriles. No aplicar ambas vías. No reescribir historia.
Inspección: git diff 3f3880b381d6691ae5064bdc99b652ffc6ce2c83..cba7e815dad77478ca01288181bbc4b5e102ab47

Archivos recuperables:
- apps/server/src/engine/transversal/authority/index.ts (58 líneas): factory createTransferAuthority, dependencias inyectables, digest, validación Zod, comprobaciones de tenant/actor, identidad, política, destino, confianza, igualdad, resultado.
- apps/server/src/engine/transversal/authority/kernel-adapter.ts (52): reutiliza perfil, contexto profesional, PDP y ContextServingFacade; membership humano inyectado.
- apps/server/src/engine/transversal/authority/decision-store.ts (39): ensureSchema, tabla transversal_ag03_decisions, RLS, registro durable, clave tenant/actor/idempotencyKey, conflicto de digest, protección parcial de replay.
- tests/transversal/ag03/authority.test.ts (79): 13 casos declarados con dobles, no ejecutados.

## 2. Misión y contratos
Misión: docs/operaciones/2026-12-16/transversal-v3/agentes/AG03.md.
PROMPT-MAESTRA.md y MACROTURNOS.md leídos. Contratos congelados packages/domain/src/transversal.ts y apps/server/src/engine/transversal/ports.ts intactos.
TransferAuthority.decide(identity, proposal): Promise<TransferDecision>.
Kernel decide allowed/denied/clarify; propuesta authority:none. Runtime AG04 aplica, no AG03. AG11 orquesta. AG01 resuelve interlocutores. AG06 presenta hechos reales.
No crear un agente persistente, un segundo kernel, router, motor de memoria ni bus.
LAIA=Manager, Marcos=Ventas; cada invocación usa perfil/contexto autorizado. No conceder permisos desde personalidad o LLM.

## 3. Arqueología y código nativo reutilizable
Rutas relativas a repo; referencias de líneas de la base inspeccionada:
- apps/server/src/engine/cognition/v2/runtime.ts:260-305, especialmente 276-293: resuelve identidad; reconcilePersonaActivation; authorizedConversationProfile; assertAuthorized antes/después de readPublishedActorProfessionalContext; digest({profile,professionalContext}); revalida perfil y contexto al usar. Este es el consumidor real. La ruta engine/conversation/runtime.ts NO existe.
- apps/server/src/engine/agents/personas/conversation-profile.ts:21-37: definición REAL de authorizedConversationProfile (la misión la atribuía imprecisamente a actor-knowledge). Comprueba tenant, owner, enabled y canStartWork; si falta canStartWork y hay identidad gobernada, deniega. conversationProfile y renderConversationProfile son descriptivos, no autoridad.
- apps/server/src/engine/agents/personas/actor-knowledge.ts: readPublishedActorProfessionalContext (aprox. 60-114), usa consulta MVCC y verifica contexto, instancia, publicación, plan, head, receipt, activation, proyección y drift. No sustituir por lectura superficial ni resolver referencias de conocimiento sin autorización.
- apps/server/src/engine/agents/personas/registry.ts:120 canStartWork; 147 get; cache por tenant. Reconciliar activación antes de autorizar.
- apps/server/src/engine/cognition/v2/storage.ts:14-15 canonicalJson/digest SHA256; reutilizado directamente. El digest de runtime incluye el objeto COMPLETO devuelto por readPublishedActorProfessionalContext (o null), no solo su propiedad context.
- apps/server/src/engine/cognition/v2/context.ts:134 assertAuthorized; identidad cognitiva requiere tenantId, actorId, owner, policyRevision, purpose (packages/domain/src/cognition-v2.ts:11-15).
- apps/server/src/engine/authz/pdp.ts:63 PolicyDecisionPoint; currentContext y can verifican actor y tenant, membresía fresca si configurada, deny-overrides y default deny. PolicyContext necesita Actor real, no inventado desde CognitiveIdentity. packages/domain/src/policy.ts:5-13 define acciones y recursos; no existe recurso transfer. Seleccioné provisionalmente update/thread, verificar reglas reales y ownership del hilo; no crear allow global.
- apps/server/src/engine/authority/gate.ts: patrón de operación gobernada, scope, membresía, digest de petición, idempotencia, auditoría y revalidación antes de liberar. No editar ni duplicar gate/operation-proposal.
- apps/server/src/engine/cognition/v2/representation-selection.ts: también importa las dos funciones de perfil/contexto; revisar para reutilización adicional.
- tests/agntes-conversation-profile.test.ts: fixtures nativas y verificación de identidad gobernada; reutilizar como referencia.
- apps/server/src/engine/cognition/v2/rls.ts:15-32 instalación RLS, 48 assertCognitionRls, 86 withCognitionTenant. db.ts:129 rawQuery, 519 transaction, 651 createStore. Revisar también tests/cognition-v2-delivery-recovery.test.ts para PGlite/Postgres (COGNITION_TEST_POSTGRES_URL).
- scripts/transversal/check-ownership.mjs y lanes.json: perímetro AG03 authority/**, tests/transversal/ag03/** y documentación propia. Inspeccionados, no ejecutados.

## 4. Defectos y tareas de convergencia (no ocultar)
1. Factory acepta dependencias opcionales por esqueleto; sin ellas lanza error. Componer adaptadores reales de current/policy/target/options/record/clock. No existe montaje real en runtime.
2. Contrato clarify obliga 2..5 opciones; baja confianza con cero/una opción no puede expresarse como clarify. Solución provisional denied TARGET_AMBIGUOUS, no inventar candidato. Documentar CONTRACT-REQUEST y acordar solución con AG01/AG11. Asegurar que options está filtrado por autorización y corresponde a mención real, no lista indiscriminada. Verificar coincidencia entre candidato resuelto y proposal.to.
3. CRÍTICO: index.ts usa finish/record incluso para tenant o actor incorrecto. Evitar que una propuesta ajena contamine claves de decisiones válidas o pueda recuperar un allow; separar auditoría de denegaciones de replay normal. Revisar también atomicidad de autorización y persistencia y scope del hilo, actor autenticado, propósito chat, intent.kind válido y estado/revisión actual. Validación Zod falla con excepción, consumidor debe gestionar fail-closed.
4. Idempotencia parcial: INSERT ON CONFLICT + SELECT bajo withCognitionTenant; verificar transacción y concurrencia reales. Digest incluye createdAt y proposalId; definir qué es repetición legítima. Si allow anterior y autorización cambió, store lanza TRANSFER_AUTHORITY_CHANGED (no devolver allow), pero el contrato no expresa esa excepción: resolver y auditar. Replay de clarify/denied también puede quedar obsoleto; no exponer candidatos revocados. No reusar decisión para otro actor/tenant. No confundir idempotencia con autorización eterna.
5. Auditoría: tabla guarda decisión y revisión de política; no hay emisión durable transversal.transfer.decided ni prueba de atomicidad con bus existente. No decir auditoría completa. No guardar texto humano. Auditar también denegaciones, conflictos y revisión/regla, sin fugas.
6. RLS: ensureSchema es borrador con ENABLE/FORCE y policy; falta comprobar rol de conexión sin BYPASSRLS, políticas inesperadas y comportamiento PGlite/PG, tomando assertCognitionRls como patrón. No registrar tabla en archivos compartidos hasta cableado.
7. Revocación: adapter revalida identidad y perfil tras lectura, pero no vuelve a leer contexto profesional ni destino justo antes de persistir/aplicar; replicar garantías del runtime, revalidación en AG04/consumidor, y garantizar pertenencia activa del humano destino. No tratar offline como impedimento.
8. policyContext, reconcile y activeHuman necesitan dependencias reales; localizar composición en app/runtime y servicio de membresía. update/thread es una selección provisional, puede no existir permiso adecuado. No introducir permiso por defecto para hacer pasar pruebas.
9. Tests son dobles locales: digest compara misma función, NO fixture real de registro y contexto. Añadir fixture real y comparación con runtime; positivos humanos/default, desactivación durante turno, política explícita deny, ambigüedad válida y opciones autorizadas, duplicados concurrentes, conflictos, revocación después de decisión, revisión obsoleta en AG04, errores de store/auditoría, RLS cross-tenant, latencia camino corto. Puerto no acepta AbortSignal; no inventar ampliación unilateral; coordinar cancelación con AG11. Medir, no afirmar latencia.
10. No hay MT1.md/MT2.md/MT3.md formal ni WIRING.md/cableado.patch/FINAL.md; este informe sustituye traspaso, NO certifica cierre de macroturnos. No se ha integrado nada en main.
11. Revisar importaciones, tipos, fixtures y todos los diffs con compilador real; ninguna prueba ejecutada desde este chat.

## 5. Comprobaciones y orden de cierre
Fundador autorizó continuar commits sin controles que no podían ejecutarse en esta interfaz. Estado: typecheck NOT_RUN; ownership NOT_RUN; tests AG03 NOT_RUN; tests contrato NOT_RUN; Postgres/RLS NOT_RUN; integración E2E NOT_RUN. Ningún PASS inferido. Seis commits verificados por compare. MT1/MT2 desarrollados parcialmente, MT3 en curso, MT4 no realizado.
Ejecutar en checkout del carril antes de convergencia:
- node scripts/transversal/check-ownership.mjs AG03
- npx tsx --import ./tests/setup.ts --test "tests/transversal/ag03/*.test.ts"
- npx tsx --import ./tests/setup.ts --test tests/transversal/contract.test.ts
- pnpm typecheck
- pruebas Postgres con COGNITION_TEST_POSTGRES_URL; SKIP explícito si no disponible.
Tras arreglar y cablear, E2E real: usuario autenticado pide a LAIA "pásame con Marcos"; propuesta sin autoridad -> decisión kernel -> recibo durable AG04 -> contexto autorizado AG05 -> evento AG06 connecting/connected -> Fast con perfil y tarjetas RAG correctas. Comprobar retorno, revocación, otro tenant, humano offline y ausencia de efectos al denegar. Feature flags TRANSVERSAL_V3=1 y TRANSVERSAL_V3_TENANTS; apagado por defecto. No desplegar ni declarar campaña completada sin evidencia.
No he inspeccionado en esta sesión las entregas de otros agentes ni ramas antiguas en profundidad; no atribuyo a AG03 código que no he visto. El inventario nativo anterior corresponde a código efectivamente consultado. El siguiente agente debe preservar commits de todos los carriles y comprobar su compatibilidad real.
