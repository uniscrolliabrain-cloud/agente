# Corte 10 — Bus, grafos y Meta
2026-12-23. Lectura estática de rama. NOT_RUN. SHA de blobs.
## 04 Bus
apps/server/src/engine/events/bus.ts a278659f5c9f02f3c19bfe1a2155ba9fdbe813e0.
- Esquemas de envelope/payload, causal root/derived explícito, antecedente mismo tenant/owner/correlación, actor humano autenticado o principal de servicio; persona no equivale a actor. Tamaño máximo 1 MiB.
- Dedupe de ruido opt-in TTL default 60s, LRU default 64; hechos no deduplicados por defecto. publicationKey estable ligada a digest de transición, recibo y secuencia, conflicto explícito; no combinar con dedupeKey. Reserva y append atómicos. Resultado distingue persisted, pendingCommit, commitOutcome unknown, duplicate y delivered.
- Notificación postcommit; error de notificación no deshace journal. Preferencias de notificación con fallback null al fallar lectura: evaluar comportamiento esperado. No confundir delivered con consumo durable.
apps/server/src/engine/events/subscriber.ts 6f33f10a0f61d8cad7020a3e94dbd12e0fd137a6.
- Suscripciones owner, tenant+owner, tenant, all y filtro tipos. Clon por callback; bufferSize legacy sin buffer/ACK. Callback async no esperado, fallo registrado. Riesgo de acumulación de promesas bajo ráfaga; medir, no afirmar pérdida del journal. Censar callers owner sin tenant, autorización y recuperación por cursor.
apps/server/src/engine/events/sinks/store.ts 3bf4b0b6338e769a55623ead8b6b5caa38a20550.
- Append insertIfAbsent, secuencia por tenant en misma transacción; lock serializa commits. Legacy sin contador no promete orden. pageTenant cursor por seq, filtro SQL antes de límite 200, deniega cursor ausente/inválido. recent default 100 máximo 200, orden timestamp, fallback lista completa en memoria ante error SQL. No confundir recent con replay. Medir contención del contador, tamaño, índices, fallback, retención y cursor tras purga.
## 09 Grafos
graph.ts 8ff27b0bfef18037feb67896fbdd528073f74414: tres capas evidencia, representación, organización profesional. Evidencia verifica digest de arista, evento, secuencia, revisiones y revocación; traversal derived_from; revalida nodos y aristas al terminar. Riesgo de amplificación de consultas por arista, medir con EXPLAIN y trazas. Organización parent/peer publicada con aprobación, máximo 1000 nodos/10000 relaciones, devuelve 50; representación devuelve 50 superficies. Ninguna concede autoridad. No confundir organigrama con colaboración real.
## 15–17 Meta
apps/server/src/kernel/observers/meta.ts 352982f537919131bd17deccee4781504ac71530.
- Hints ready/failed/progress/nothing, idle default 1000ms, longNoOutput 30000ms; valida progress, descarta futuro. seenHints local hasta 1000, consume explícito, no ACK durable. Contrastar con ledger V2, no duplicar.
- detectAttentionConflict compara representante inicial por tenant/owner/turn con siguientes, overlap <.3, ignora atención vacía. No compara todos los pares ni acredita contradicción factual. Evaluar dependencia del orden y utilidad de diversidad de perspectivas.
## 19–22 Coordinación
Diseño candidato: acontecimiento durable → proyección autorizada → selección de relevancia por profesional/objetivo → propuesta de trabajo → autoridad kernel → ejecución runtime → recibo → memoria y atención. No broadcast de prompts ni inferencia por cada evento. Censar productores/consumidores, ACK/cursor, agenda y SOP existentes antes de implementar. Experimentos: ráfagas, caída consumidor, replay, duplicados, reinicio, revocación, retraso, coordinación real de dos profesionales sobre una tarea, coste por evento y recuperación de evidencia. No modificar código ni main.
