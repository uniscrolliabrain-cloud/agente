# Índice atómico complementario

274 entradas de granularidad fina, derivadas de lecturas anteriores de esta rama. Complementa el índice 12; hay solapamientos deliberados, no son capacidades independientes ni se deben sumar como funcionalidades únicas. Léxico incluye identificadores y descripciones de comportamiento, no todos son símbolos literales. Ver cortes 04–10 para SHA y límites. No se ha repetido inspección ni ejecutado tests. No acredita activación. No modifica código.

## Bus

Archivo inspeccionado anteriormente: `apps/server/src/engine/events/bus.ts`.

| ID | Mecanismo | Léxico técnico / pista |
|---|---|---|
| A001 | Validación de envelope | `eventEnvelopeSchema` |
| A002 | Validación de payload | `payloadSchemas` |
| A003 | Registro de esquemas | `globalSchemaRegistry` |
| A004 | Resolución de empresa | `resolveTenant` |
| A005 | Identidad de servicio | `currentServicePrincipal` |
| A006 | Identidad humana | `scopedActor` |
| A007 | Raíz causal explícita | `causal.kind root` |
| A008 | Antecedente causal | `causationId` |
| A009 | Correlación | `correlationId` |
| A010 | Prohibición persona como actor | `PERSONA_IS_NOT_AN_ACTOR` |
| A011 | Límite tamaño | `EVENT_SIZE_LIMIT` |
| A012 | Desacoplamiento objetos | `JSON serialization` |
| A013 | Reserva publicación | `insertIfAbsent` |
| A014 | Vinculación transición | `binding digest` |
| A015 | Conflicto publicación | `EVENT_PUBLICATION_CONFLICT` |
| A016 | Prueba publicación previa | `EVENT_PUBLICATION_EVIDENCE_MISSING` |
| A017 | TTL ruido | `DEDUPE_TTL_MS` |
| A018 | LRU ruido | `DEDUPE_MAX_ENTRIES` |
| A019 | Atomicidad reserva append | `transaction` |
| A020 | Resultado pendiente | `pendingCommit` |
| A021 | Commit incierto | `commitOutcome` |
| A022 | Notificación posterior | `afterCommit` |
| A023 | Preferencias notificación | `notification-prefs` |
| A024 | Telemetría rollback | `bus.rollback` |

## Suscriptores

Archivo inspeccionado anteriormente: `apps/server/src/engine/events/subscriber.ts`.

| ID | Mecanismo | Léxico técnico / pista |
|---|---|---|
| A025 | Suscripción usuario | `subscribe` |
| A026 | Suscripción usuario empresa | `subscribeScopedOwner` |
| A027 | Suscripción empresa | `subscribeTenant` |
| A028 | Suscripción global | `subscribeAll` |
| A029 | Filtro tipos | `types` |
| A030 | Clon aislado | `structuredClone` |
| A031 | Despacho asíncrono | `Promise.resolve` |
| A032 | Desuscripción | `unsubscribe` |
| A033 | Conteo suscriptores | `countScopedOwner` |
| A034 | Registro efímero | `globalSubscribers` |

## Replay

Archivo inspeccionado anteriormente: `apps/server/src/engine/events/sinks/store.ts`.

| ID | Mecanismo | Léxico técnico / pista |
|---|---|---|
| A035 | Append exclusivo | `insertIfAbsent` |
| A036 | Contador transaccional | `nextSequence` |
| A037 | Orden commit | `seq` |
| A038 | Cursor ausente | `EVENT_CURSOR_NOT_FOUND` |
| A039 | Cursor inválido | `EVENT_CURSOR_NOT_ORDERED` |
| A040 | Validación secuencia | `EVENT_REPLAY_INVALID_SEQUENCE` |
| A041 | Filtro antes límite | `pageTenant` |
| A042 | Lectura reciente | `recent` |
| A043 | Fallback memoria | `list` |
| A044 | Filtro proyecto | `projectId` |
| A045 | Filtro origen | `sourceId` |
| A046 | Filtro temporal | `since/until` |

## Memoria

Archivo inspeccionado anteriormente: `apps/server/src/engine/cognition/v2/memory.ts`.

| ID | Mecanismo | Léxico técnico / pista |
|---|---|---|
| A047 | Proyección cinco memorias | `FiveMemories` |
| A048 | Memoria desde recibo | `receipt` |
| A049 | Episodio de tarea | `episodic` |
| A050 | Procedimiento desde SOP | `procedural` |
| A051 | Semántica desde cromo | `semanticFromCard` |
| A052 | Degradación epistémica | `reported_fact` |
| A053 | Truncado semántico | `2000 chars` |
| A054 | Selección autobiográfica | `20 episodes` |
| A055 | Ordenación temporal | `autobiographical` |
| A056 | Deduplicación episodios | `dedupe` |
| A057 | Resumen episodio | `240 chars` |
| A058 | Digest autobiográfico | `digest` |
| A059 | Patrón procedimental | `reportedPattern` |
| A060 | Ventana procedimientos | `100` |
| A061 | Similitud procedimientos | `Jaccard` |
| A062 | Hipótesis patrón | `hypothesis` |
| A063 | Lección error | `failureLesson` |
| A064 | Firma error | `error hash` |
| A065 | Causa desconocida | `unknown` |
| A066 | Caducidad trabajo | `TTL` |
| A067 | Recuperación memoria | `recall` |
| A068 | Filtro clase | `kind` |
| A069 | Filtro política | `policy` |
| A070 | Filtro público | `publicOnly` |

## Contexto

Archivo inspeccionado anteriormente: `apps/server/src/engine/cognition/v2/context.ts`.

| ID | Mecanismo | Léxico técnico / pista |
|---|---|---|
| A071 | Puntuación relevancia | `0.5 relevance` |
| A072 | Puntuación urgencia | `0.3 urgency` |
| A073 | Puntuación novedad | `0.2 novelty` |
| A074 | Coincidencia léxica | `substring` |
| A075 | Feedback acotado | `0.5–1.5 multiplier` |
| A076 | Feedback con recibo | `receipt` |
| A077 | Serialización presupuesto | `UTF8 bytes` |
| A078 | Candidatos no documentales | `maxRefs*8` |
| A079 | Techo candidatos | `200` |
| A080 | Cuota longitudinal | `quarter budget` |
| A081 | Consulta longitudinal | `500 chars` |
| A082 | Límite longitudinal | `40` |
| A083 | Cuota documentos | `half budget` |
| A084 | Omisión por presupuesto | `truncated` |
| A085 | Snapshot preparado | `prepared snapshot` |
| A086 | Validación watermark | `watermark` |
| A087 | Validación generación | `generation` |
| A088 | Validación feedback | `feedback` |
| A089 | Revalidación autorización | `assertAuthorized` |
| A090 | Resolución revisión | `resolve` |
| A091 | Perfil cromático presentado | `ontology.profile` |
| A092 | Disputa presentada | `disputed` |

## Almacenamiento cognitivo

Archivo inspeccionado anteriormente: `apps/server/src/engine/cognition/v2/storage.ts`.

| ID | Mecanismo | Léxico técnico / pista |
|---|---|---|
| A093 | Última revisión | `latest` |
| A094 | Filtro revocación | `revoked` |
| A095 | Filtro dependencias | `dependency` |
| A096 | Filtro visibilidad | `visibility` |
| A097 | Filtro caducidad | `TTL` |
| A098 | Filtro ciclo vida | `lifecycle` |
| A099 | Desempate identificador | `id` |
| A100 | Tokenización no documental | `split` |
| A101 | Normalización acentos | `document terms` |
| A102 | Rareza término | `log(1+N/df)` |
| A103 | Términos únicos | `24` |
| A104 | Presupuesto dependencias | `100 seen` |
| A105 | Cola dependencias | `10000` |
| A106 | Lote proyección | `100` |
| A107 | Ledger entrega | `CardDeliveryLedger` |

## RAG preparado

Archivo inspeccionado anteriormente: `apps/server/src/engine/cognition/v2/rag.ts`.

| ID | Mecanismo | Léxico técnico / pista |
|---|---|---|
| A108 | Identidad fuente | `sourceVersion` |
| A109 | Revisión fuente | `revision` |
| A110 | Huella contenido | `contentDigest` |
| A111 | Generación índice | `generation` |
| A112 | Frescura índice | `indexedAt` |
| A113 | Perfil fijado | `prepareProfessional` |
| A114 | Recibo activación | `receipt` |
| A115 | Fragmento privado | `reported_fact` |
| A116 | Título acotado | `160 chars` |
| A117 | Cuerpo acotado | `4000 chars` |
| A118 | Documento completo | `prepareSource` |
| A119 | Top general | `top5` |
| A120 | Top profesional | `top5` |
| A121 | Fusión resultados | `score merge` |
| A122 | Degradación explícita | `degraded` |

## Recuperador

Archivo inspeccionado anteriormente: `apps/server/src/engine/rag.ts`.

| ID | Mecanismo | Léxico técnico / pista |
|---|---|---|
| A123 | Chunking párrafos | `chunk` |
| A124 | Longitud chunk | `900` |
| A125 | Solapamiento | `120` |
| A126 | Dimensión vector | `768` |
| A127 | Concurrencia embeddings | `4` |
| A128 | Máximo chunks fuente | `1000` |
| A129 | Paginación | `100` |
| A130 | Detección pgvector | `pgvector` |
| A131 | Fallback JSONB | `cosine` |
| A132 | Validación dimensión | `dimension` |
| A133 | Recorte antes embed | `chunk` |
| A134 | Límite fuentes | `100 sourceIds` |
| A135 | Pins profesional | `professional pins` |
| A136 | Revalidación texto | `source registry` |
| A137 | Búsqueda vectorial | `vector` |
| A138 | Escaneo paginado | `fallback` |
| A139 | IDF candidatos | `BM25` |
| A140 | Mezcla híbrida | `70/30` |
| A141 | Normalización puntuación | `score` |

## Embeddings

Archivo inspeccionado anteriormente: `apps/server/src/engine/embeddings.ts`.

| ID | Mecanismo | Léxico técnico / pista |
|---|---|---|
| A142 | Modelo por defecto | `text-embedding-004` |
| A143 | Proveedor Google | `v1beta` |
| A144 | Clave por empresa | `tenant key` |
| A145 | Fallback global | `global key` |
| A146 | Límite texto | `10000 chars` |
| A147 | Timeout | `15s` |
| A148 | Fallo explícito | `null` |

## Longitudinal

Archivo inspeccionado anteriormente: `apps/server/src/engine/cognition/v2/longitudinal/memory.ts`.

| ID | Mecanismo | Léxico técnico / pista |
|---|---|---|
| A149 | Consulta literal | `substring` |
| A150 | Consulta acotada | `500 chars` |
| A151 | Límite recuperación | `1–1000` |
| A152 | Ventana candidatos | `limit*4+1` |
| A153 | Orden recencia | `DESC` |
| A154 | Verificación fuente | `source` |
| A155 | Verificación offsets | `offsets` |
| A156 | Verificación digest | `digest` |
| A157 | Supresión | `suppression` |
| A158 | Deduplicación | `dedupe` |
| A159 | Prioridad narrativa | `50` |
| A160 | Narrativa opcional | `mandatory false` |
| A161 | Presupuesto inicial | `8000` |

## Empaquetado longitudinal

Archivo inspeccionado anteriormente: `apps/server/src/engine/cognition/v2/longitudinal/pack.ts`.

| ID | Mecanismo | Léxico técnico / pista |
|---|---|---|
| A162 | Grupo anclas | `anchor` |
| A163 | Grupo resumen | `brief` |
| A164 | Grupo narrativa | `narrative` |
| A165 | Grupo general | `general` |
| A166 | Prioridad acotada | `0–100` |
| A167 | Máximo elementos | `1000` |
| A168 | Máximo bytes | `64000` |
| A169 | Conflicto referencia | `dedupe` |
| A170 | Orden obligatorio | `mandatory` |
| A171 | Cuotas grupo | `group quota` |
| A172 | Cláusulas indivisibles | `JSON` |
| A173 | Degradación obligatorios | `degraded` |

## Slow

Archivo inspeccionado anteriormente: `apps/server/src/engine/cognition/v2/slow.ts`.

| ID | Mecanismo | Léxico técnico / pista |
|---|---|---|
| A174 | Claim durable | `SKIP LOCKED` |
| A175 | Fence | `fence` |
| A176 | Máximo intentos | `5` |
| A177 | Monitor cancelación | `100ms` |
| A178 | Contexto acotado | `32000 bytes` |
| A179 | Salida acotada | `32000 bytes` |
| A180 | Checkpoint digest | `digest` |
| A181 | Rechazo referencias inventadas | `evidence` |
| A182 | Clasificador opcional | `classifier` |
| A183 | Timeout clasificación | `500ms` |
| A184 | Fallback reglas | `rules` |
| A185 | Evidencia no anclada | `unanchored_evidence` |
| A186 | Contexto incompatible | `context_mismatch` |
| A187 | Respuesta inválida | `invalid_response` |
| A188 | Error proveedor | `provider_error` |
| A189 | Captura Thought | `captureAsyncResult` |
| A190 | Publicación cromo | `record.proposed` |
| A191 | Señales iniciales | `relevance confidence novelty urgency contradiction` |
| A192 | Delta longitudinal | `longitudinal_delta_v1` |
| A193 | Límite cuerpo delta | `4000` |
| A194 | Límite serializado delta | `16000` |
| A195 | Backoff | `exponential` |
| A196 | Cuota sin intento | `quota` |
| A197 | Reinicio cuota | `UTC midnight` |

## JEV

Archivo inspeccionado anteriormente: `apps/server/src/engine/cognition/v2/jev-classifier.ts`.

| ID | Mecanismo | Léxico técnico / pista |
|---|---|---|
| A198 | Grant proveedor | `provider` |
| A199 | Grant modelo | `model` |
| A200 | Grant contexto | `context digest` |
| A201 | Grant evidencia | `evidence` |
| A202 | Grant política | `policy` |
| A203 | Caducidad grant | `expiry` |
| A204 | Texto autorizado | `8192 bytes` |
| A205 | Bundle familia y polos | `family profile` |
| A206 | Payload acotado | `16384 bytes` |
| A207 | Versión modelo | `model version` |
| A208 | Distribución probabilidades | `probabilities` |
| A209 | Validación argmax | `argmax` |
| A210 | Revalidación salida | `grant` |
| A211 | Contabilidad durable | `accounting` |
| A212 | Abstención | `unknown null` |
| A213 | Ausencia | `absent 0` |
| A214 | Intensidad débil | `weak 1/3` |
| A215 | Intensidad moderada | `moderate 2/3` |
| A216 | Intensidad fuerte | `strong 1` |
| A217 | Calibración no verificada | `not_locally_verified` |

## Grafo

Archivo inspeccionado anteriormente: `apps/server/src/engine/cognition/v2/graph.ts`.

| ID | Mecanismo | Léxico técnico / pista |
|---|---|---|
| A218 | Profundidad acotada | `0–3` |
| A219 | Nodos acotados | `50` |
| A220 | Aristas por nodo | `50` |
| A221 | Escaneo aristas | `250` |
| A222 | Conjunto visitados | `visited` |
| A223 | Prueba arista | `verifyEdge` |
| A224 | Digest arista | `edge_digest` |
| A225 | Evento origen | `source_event_id` |
| A226 | Secuencia origen | `source_sequence` |
| A227 | Relación probada | `derived_from` |
| A228 | Revalidación final | `GRAPH_CHANGED_RETRY` |
| A229 | Pulso un salto | `evidencePulseReport` |
| A230 | Pulso acotado | `1–5` |
| A231 | Exclusión outcome | `runtimeOutcome` |
| A232 | Representación publicada | `readActiveRepresentation` |
| A233 | Manifiesto organización | `manifestDigest` |
| A234 | Relación padre | `professional-parent` |
| A235 | Relación par | `professional-peer` |
| A236 | Autoridad nula | `authority none` |
| A237 | Completitud evidencia | `complete` |

## Meta

Archivo inspeccionado anteriormente: `apps/server/src/kernel/observers/meta.ts`.

| ID | Mecanismo | Léxico técnico / pista |
|---|---|---|
| A238 | Idle Fast | `fastIdleMs` |
| A239 | Espera Slow | `longNoOutputMs` |
| A240 | Hint listo | `slow_ready_fast_idle` |
| A241 | Hint fallo | `slow_failed_urgent` |
| A242 | Hint progreso | `slow_long_no_output` |
| A243 | Silencio | `nothing_to_report` |
| A244 | Consumo hint | `consumeHint` |
| A245 | Estado local acotado | `seenHints` |
| A246 | Conflicto atención | `detectAttentionConflict` |
| A247 | Umbral divergencia | `0.3` |
| A248 | Ámbito comparación | `tenant owner turn` |
| A249 | Validación temporal | `progress timestamp` |

## Preparación

Archivo inspeccionado anteriormente: `apps/server/src/engine/cognition/v2/knowledge.ts`.

| ID | Mecanismo | Léxico técnico / pista |
|---|---|---|
| A250 | Lote documentos | `10` |
| A251 | Espera worker | `5s` |
| A252 | Firma dossier | `signature` |
| A253 | Brief propietario | `owner` |
| A254 | Procesamiento miembros | `sequential` |
| A255 | Progreso durable | `version policy` |
| A256 | Caché local | `settled` |
| A257 | Indexación previa | `indexPending` |
| A258 | Exclusión perfil | `professional:` |
| A259 | Fallo fuente | `next:null` |
| A260 | Revocación obsoletos | `revokeSuperseded` |
| A261 | Marca actualización | `count max updated` |

## Runtime cognitivo

Archivo inspeccionado anteriormente: `apps/server/src/engine/cognition/v2/runtime.ts`.

| ID | Mecanismo | Léxico técnico / pista |
|---|---|---|
| A262 | Flag longitudinal | `COGNITION_V2_LONGITUDINAL_ENABLED` |
| A263 | Journal humano | `HumanTurnJournal` |
| A264 | Historial reciente | `recentCompleted 9` |
| A265 | Presupuesto historial | `24000 bytes` |
| A266 | Snapshot adaptativo | `8000/4000` |
| A267 | Monitor revocación | `500ms` |
| A268 | Reserva entrega | `CardDeliveryLedger` |
| A269 | Inyección perfil | `professional profile` |
| A270 | Inyección conocimiento | `knowledge` |
| A271 | Dossier opcional | `dossier` |
| A272 | Registro digest | `digest` |
| A273 | Historial acotado | `20` |
| A274 | Revalidación despacho | `authorization` |