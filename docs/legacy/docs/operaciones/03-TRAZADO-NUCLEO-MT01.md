# MT01 — Trazado de composición y ciclo de vida
Fecha: 2026-12-13. Snapshot main: a9f8dc34ac3d2e20bda70ae6ee9af5c821b1e275. Lectura estática de entrypoints completos y tramos de composición; no pruebas nuevas, ni lectura de configuración productiva, ni cambios funcionales. Cuaderno acumulativo, no certificación.

## Recorridos observados
| Productor | Puerto / consumidor | Evidencia |
|---|---|---|
| index.ts, worker-entry.ts, cognition-worker-entry.ts | readConfig → createStore → buildCapabilityInstallations → createApp | Raíz de composición común; instancias separadas; workers separados exigen DATABASE_URL. |
| createApp | TenantService → TenantScopedStore → Files, GoogleAuth, RAG, WorkspaceService | app.ts 104–174; scope de petición preferente, fallback por owner. |
| createApp | CognitionV2Runtime → DurableEventSink → EventBus | app.ts 205–215; condicionado a tenants. |
| createApp | BusinessGraph → BusinessTruth, StateMachineEngine, GraphPort | app.ts 266–315. |
| AgentService | registro global → bundle resolver → PatternCatalog y PatternCompiler | service.ts 255–320; perfiles published, tenant y legacy. |
| createApp | AuthorityGate → slow.operationCatalog y slowProposalCurrent | app.ts 467–520; rol de operador y catálogo gobernado. |
| createApp | paquetes → agent.capabilities y agent.toolExecutors → resolución bundle | app.ts 499–520; instalación no legacy. |
| /api/cognition-v2 | readOperationDrafts → proposeFromSlow → AuthorityGate | app.ts 930–945; rol y evidencia del servidor. |
| Slow | capture → kernel.captureAsyncResult | app.ts 959–963; identidad y correlación. |
| makeRuntime | CognitionV2ChatAgent o ConversationAgent | agent.ts; selección por tenant, variante HttpAgent configurada. |
| AgentService.start | TaskWorker, reacciones, maintain cada 60s | service.ts 514–575; recuperación y reconciliación sin reenviar efectos inciertos. |
| runCognitionWorkers | projection, slow, delivery, receipts | workers.ts; bucles por tenant y carril, heartbeat y backoff. |

## Descubrimientos
- **D001 — composición común.** Los tres entrypoints pasan CAPABILITY_PACKAGE_PINS a la misma factoría. No prueba igualdad de variables efectivas. Mapa estático vacío en snapshot; integración de hijos en curso.
- **D002 — diferidos.** index.ts instancia DeferredActions y tick de un segundo; callback explícitamente negativo deferred_dispatch_unwired. No disponible para despacho real; distinto de ejecución inmediata.
- **D003 — consumidores.** API registra listeners y consumidores de métricas/audit/notificaciones y otros; worker operativo arranca AgentService; cognitivo sus cuatro carriles. Seguir bus y persistencia antes de juzgar cobertura entre procesos.
- **D004 — JEV.** createApp solo construye openRouterJevFactory si options.jevEgressPolicies existe. Ninguno de los tres entrypoints inspeccionados pasa esa opción. Una clave JEV sola no conecta el clasificador a Slow por este camino. La factoría aplica política por tenant y deniega tenant no configurado. Conexión pendiente para LAIA, no fallo de transporte probado.
- **D005 — perfiles.** registry.ts selecciona published con VIVA_DOMAIN_PUBLICATION_REQUIRED=true, tenant con TENANT_CAPABILITY_BUNDLES=required y legacy en otro caso. No legacy rechaza runner legacy_v1. createApp rechaza paquetes hijos en legacy, exige dominio publicado en published y bloquea V2 completo con MULTI_TENANT_SHARED=true. No eludir barreras.
- **D006 — readiness cognitivo.** workers.ts exige heartbeat reciente de cuatro carriles por tenant y ausencia de retry/dead_letter de tres consumidores; no acredita backlog vacío ni proveedores operativos. Slow drena trabajos admitidos aunque falle observación, sin ocultar el error de salud.
- **D007 — MemoryService.** app.ts crea una instancia para ContextEngine; AgentService crea otra. Determinar si son adaptadores sin estado local antes de proponer refactoring.
- **D008 — ciclo de vida.** createApp inicia runtimeSweepTimer y kernel init asíncrono; AgentService.stop detiene worker, maintenance y pool business. Entry points tienen shutdown distintos. Seguir propiedad y limpieza de timers, listeners y readiness; no demuestra fuga.
- **D009 — grafo.** GraphPort resuelve referencias no-entidad por forma y devuelve timeline vacío. Rastrear consumidores; distinguir resolución sintáctica de existencia/autorización.
- **D010 — Slow no ejecuta directamente.** Catálogo por rol explícito; envío de borradores por ruta cognitiva con revalidación de procedencia. Cola Slow y TaskWorker son carriles distintos. Seguir guards del endpoint y decisión/ejecución.

## Continuidad
Seguir Store, TenantScopedStore, ALS, identidad/PDP y puertos de persistencia. Después bus, Fast/Slow/JEV, runner/SOP, integraciones y Mi Empresa. Registrar productores, consumidores, estados, persistencia, límites y pruebas existentes. No emitir porcentaje de robustez sin evidencia.

## Fuentes exactas
- [index.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/a9f8dc34ac3d2e20bda70ae6ee9af5c821b1e275/apps/server/src/index.ts)
- [worker-entry.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/a9f8dc34ac3d2e20bda70ae6ee9af5c821b1e275/apps/server/src/worker-entry.ts)
- [cognition-worker-entry.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/a9f8dc34ac3d2e20bda70ae6ee9af5c821b1e275/apps/server/src/cognition-worker-entry.ts)
- [app.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/a9f8dc34ac3d2e20bda70ae6ee9af5c821b1e275/apps/server/src/app.ts)
- [engine/service.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/a9f8dc34ac3d2e20bda70ae6ee9af5c821b1e275/apps/server/src/engine/service.ts)
- [agent.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/a9f8dc34ac3d2e20bda70ae6ee9af5c821b1e275/apps/server/src/agent.ts)
- [capability-installations.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/a9f8dc34ac3d2e20bda70ae6ee9af5c821b1e275/apps/server/src/capability-installations.ts)
- [engine/capabilities/registry.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/a9f8dc34ac3d2e20bda70ae6ee9af5c821b1e275/apps/server/src/engine/capabilities/registry.ts)
- [engine/cognition/v2/runtime.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/a9f8dc34ac3d2e20bda70ae6ee9af5c821b1e275/apps/server/src/engine/cognition/v2/runtime.ts)
- [engine/cognition/v2/workers.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/a9f8dc34ac3d2e20bda70ae6ee9af5c821b1e275/apps/server/src/engine/cognition/v2/workers.ts)
- [engine/cognition/v2/jev-composition.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/a9f8dc34ac3d2e20bda70ae6ee9af5c821b1e275/apps/server/src/engine/cognition/v2/jev-composition.ts)
