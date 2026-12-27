# MT05 — Circuito cognitivo y activación de LAIA

Fecha: 2026-12-13. Snapshot analizado: 4b6554ac1f70afbdc3b69dc72490065337731714. Continuación de [MT04](06-TRAZADO-NUCLEO-MT04.md). Análisis estático; no activaciones ni pruebas nuevas.

## Trazado
Fast → HumanTurnJournal → ContextServing → PromptRegistry → InferenceLane → proveedor de texto → recibo durable + ACK de tarjetas → observation_pending → SlowObservationBridge → SlowCognitionQueue → proveedor Slow → clasificación JEV o reglas → captura Kernel → evento de propuesta → CognitiveProjector → objetos y aristas → ContextServing.

Es un recorrido posible, no una cadena obligatoria para todos los eventos. Los workers de proyección, Slow, entrega y recibos tienen bucles separados por tenant.

## Descubrimientos

| ID | Evidencia y consecuencia |
|---|---|
| D047 | runtime.ts 299+: admisión del run y diario humano en transacción; historial anterior reconstruido desde recibos del servidor. |
| D048 | runtime.ts 378+: prompt persistido antes de despacho; snapshot y prompt ligados al run. |
| D049 | runtime.ts 395+ y provider.ts: tools vacías y canal público exclusivamente textual; no ejecución empresarial por Fast. |
| D050 | runtime.ts 428+: texto transmitido coincide con respuesta; recibo durable y ACK en transacción; observation_pending=true. No prueba recepción por navegador. |
| D051 | runtime.ts 171–200 y slow-observation.ts: lock por tenant, presupuesto horario y observación del turno completado con evidencia autorizada; skill y versión congeladas en job. Con límite cero se consume el pendiente sin inferir. |
| D052 | workers.ts: cuatro lanes independientes por tenant; heartbeat y backoff; readiness no prueba proveedor ni backlog vacío. |
| D053 | slow.ts 39–56: RulesClassifier predeterminado; distinguir clasificación por reglas de JEV externo. |
| D054 | slow.ts 232+: cola durable, lease, fence, cancelación, revalidación; presión de admisión no consume intento de inferencia. |
| D055 | slow.ts 267–305: salida validada persistida con digest de contexto y resultado antes de clasificación; evidencia inventada rechazada; reutilización de salida válida tras interrupción. |
| D056 | jev-egress.ts y jev-classifier.ts: autorización explícita por tenant, minimización, cuotas, grant, versión de modelo y recibos; reconciliación de reservas expiradas. |
| D057 | context.ts 134+: revalidación de identidad, evidencia, procedencia, revisiones y revocación. |
| D058 | context.ts 373+: ledger de entrega, lease, rendered, ACK y recuperación; ACK no equivale a lectura humana. |
| D059 | slow.ts 307–325: clasificación externa limitada a 500 ms y fallback explícito; medir latencia y proporción real de JEV antes de ajustar. |
| D060 | slow.ts 336–348 y projector.ts: tarjeta privada, thought y dependencias; propuesta no puede publicar verified_fact ni resultado runtime. |
| D061 | slow.ts 349–371: propuesta longitudinal opcional basada en tarjeta y skill, sin mutar automáticamente anclas. |
| D062 | provider.ts 83+: adaptador compartido por perfiles, catálogo gobernado opcional, hasta tres propuestas con evidencias y revisión humana; no autoridad del modelo. |
| D063 | llm-config.ts y jev-classifier.ts: FAST_LLM_* y SLOW_LLM_* separados; MUSE_API_KEY y OPEN_ROUTER_API_KEY son alternativas específicas; JEV_OPENROUTER_API_KEY y JEV_MODEL independientes. No se han leído secretos ni verificado cuentas. |
| D064 | context.ts 224–345: snapshot persistente, digest, watermark, generación, política, expiración 60 s; defaults 4000 tokens y 10 refs. Recuperación local acotada, sin inferencia externa en este camino. Con longitudinal activo se prepara snapshot nuevo. |
| D065 | runtime.ts 77–90, 155–165: política privada self-read, no compartir por mera pertenencia al tenant; MULTI_TENANT_SHARED=true denegado en creación V2. Longitudinal requiere flag explícito. |

## Valoración y activación
Preservar la infraestructura. Verificar selección de ruta V2 y tenant habilitado, perfiles Fast/Slow, composición JEV y política egress, readiness de workers y rol ejecutor explícito para propuestas. No activar ni alterar cuentas o permisos en esta auditoría. Medir turnos, recibos, retraso de proyección, fallback JEV y revocaciones. D045/D046 del MT04 siguen como puntos a contrastar antes de confiar en escrituras externas y observación completa.

Pruebas nuevas: NOT_RUN. Proveedores reales: NOT_RUN. No se certifica autonomía ni producción.

## Fuentes
Todas en el snapshot indicado: [runtime](https://github.com/uniscrolliabrain-cloud/agente/blob/4b6554ac1f70afbdc3b69dc72490065337731714/apps/server/src/engine/cognition/v2/runtime.ts), [slow](https://github.com/uniscrolliabrain-cloud/agente/blob/4b6554ac1f70afbdc3b69dc72490065337731714/apps/server/src/engine/cognition/v2/slow.ts), [context](https://github.com/uniscrolliabrain-cloud/agente/blob/4b6554ac1f70afbdc3b69dc72490065337731714/apps/server/src/engine/cognition/v2/context.ts), [workers](https://github.com/uniscrolliabrain-cloud/agente/blob/4b6554ac1f70afbdc3b69dc72490065337731714/apps/server/src/engine/cognition/v2/workers.ts), [projector](https://github.com/uniscrolliabrain-cloud/agente/blob/4b6554ac1f70afbdc3b69dc72490065337731714/apps/server/src/engine/cognition/v2/projector.ts), [config](https://github.com/uniscrolliabrain-cloud/agente/blob/4b6554ac1f70afbdc3b69dc72490065337731714/apps/server/src/llm-config.ts).

Siguiente: MT06, SOPExecutor, Pattern Factory, publicación y composición de capacidades.
