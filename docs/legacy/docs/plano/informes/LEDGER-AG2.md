# Ledger AG2 · Cognición

> Prompt: [agentes/AG2.md](../agentes/AG2.md) · Reparto: [07](../07-REPARTO-5-AGENTES.md) · Rama de carril: `plano/ag2-cognicion` · Base `main` `761686a8`.

## 1. Macroturnos

| Macroturno | Aspecto | Rama | SHA integrado | CI | Estado |
| --- | --- | --- | --- | --- | --- |
| AG2-1 | A02 | plano/ag2-a02-encender-slow | — | #1128 verde | CANDIDATO |
| AG2-2 | A03 | plano/ag2-a03-recibos-memoria | — | #1129 verde base; nuevo pendiente | CANDIDATO parcial |
| AG2-3 | B02 | — | — | — | PENDIENTE |
| AG2-4 | A14 | — | — | — | PENDIENTE |
| AG2-5 | A17 | — | — | — | PENDIENTE |

## 2. Decisiones del founder anotadas

| Fecha | Decisión | Bloquea | Estado |
| --- | --- | --- | --- |

## 3. Notas para los otros carriles

(dependencias entregadas, enganches pedidos o concedidos)

## 4. Matriz de aprovechamiento cognitivo (founder 2026-12-11)

| Mecanismo existente | Origen | Macroturno | Estado |
| --- | --- | --- | --- |
| Observación durable, journal y cola | cognition/v2/{human-turns,slow-observation,slow,workers}.ts | A02 | candidato |
| Ontología cromática y JEV | cognition/chromatic, cognition/v2/jev-* | A02 | clasificación existente reutilizada; prueba de card propuesta publicada |
| 13 skills, deltas y selección | cognition/v2/longitudinal/{selector,proposal}.ts | A02/A03 | selector montado; delta add-only validado y persistido como propuesta semántica; revisión de anchors pendiente |
| Cinco memorias, memoria longitudinal y recibos | cognition/v2/{memory,runtime-outcome,longitudinal} | A03 | recibos episódicos/procedimentales montados; semántica y autobiografía selectivas en candidato; working existente |
| Aprendizaje por experiencia, Jaccard, feedback, meta hints | learning/observer.ts, feedback/* | A03 | feedback privado montado en ranking V2 y replay de atención; patrones pendientes; coordinar AG1 A13 |
| Atención, presupuesto, segmentación, RAG | cognition/v2/{attention,context,rag,longitudinal/pack}.ts | B02 | pendiente |
| Grafo, relaciones profesionales, propagación | cognition/v2/graph.ts | A14 | pendiente; C9 AG4 |
| Selección de representación | cognition/v2/representation-selection.ts | A17 | pendiente; C4 AG1 y AG5 |

## MR01 reanudación
- CI 1130/1131/1133 roja por consolidación autobiográfica; candidato fija watermark del consumidor antes de leer, orden canónico y grouping acotado, pruebas conservan expectativa. CI nueva pendiente. No se afirma causa definitiva hasta verde.

- CI #1134 verde: regresión autobiográfica resuelta. MR01 siguiente patch: productor real SOP emite source.kind task con taskId, se recupera compatibilidad C3; firmas/Jaccard históricos en candidatos semánticos privados, sin contabilizar éxitos ni activar SOP. Prueba end-to-end publicada; CI pendiente. Recibo confirmado AG1 sigue siendo dependencia para aprendizaje verificado.

- MR01: lecciones de fallo V2 derivadas de episodios y evento task.failed autorizado, firma histórica acotada y digest sin texto de proveedor, causa/corrección desconocidas, idempotencia y revocación; no contador adicional. Patrón restringido a mismo tenant/owner incluso en helper puro. Delta opcional no invalida card por tamaño serializado. CI anterior #1135 aún en curso al consultar; nuevo candidato pendiente.

- CI #1135 verde (patrones); #1138 en curso. MR01 recupera Meta.evaluateWithProgress en proyección de recibos terminales Slow, sin otro almacén ni progreso inventado. MR02 inicia soporte referencias longitudinales tipadas en atención/replay, conserva scoring común y revalidación de snapshot; tests focales publicados. No certifica MetaHintsStore histórico ni ACK de consumo, ni C11/PG17. Pendientes se mantienen en inventario.

- MR02: CI #1138 verde. CORE-11 11 commits ahead/171 behind del candidato d80ec487; recuperado PS04 (b363bc6b) con prueba histórica: binding refId/trust y autoridad de lectura histórica de prompts. PS06 ya superado por atención longitudinal explícita, no se cherry-pickea código antiguo. Selección narrativa reserva exclusivamente bytes/ref reales hasta 25%, evita que cards consuman toda capacidad, delta compara fuente y contenido, Fast evita resolver excerpt como card. PS01/02/03/05 RAG se reservan MR03. No medición C11 ni PG17 todavía; CI nuevo candidato pendiente.

- MR03: CI #1146 y #1154 verdes. Recuperación CORE11 PS01/02/03/05: chunking validado, scope físico y sourceId antes de LIMIT SQL, límites HTTP/servicio, MIME y UTF-8 estricto en reingesta, tests históricos. Extensión: pins profesionales vigentes antes de ranking con filtro de conjunto en retriever existente, sin otro índice; escritura vector nativa con scope físico. CI nueva pendiente, PG17/pgvector real no certificado, atomicidad de generaciones/egress/ACL externo y recorrido acotado pendientes. No tocar proveedores ni Fast.

- MR04: viva/08-propagation 5aefc549 ancestral (0 ahead, 2153 behind); revisados kernel/graph attention/views y pruebas VIVA. No merge indiscriminado ni duplicación kernel. Nuevo pulso de evidencia acotado 1 salto, 3 refs por defecto, usando prueba existente, revisión exacta y revocación. Contexto lo vincula a snapshot autorizado; GlobalAttentionWorkspace.related lo consume como lectura optativa (no recorrido en Fast). Prueba VIVA ampliada. Falta consumidor productivo externo de related, C9 real AG4, representación y propagación histórica completa; no declarar cierre. CI MR03 #1162 en curso al consultar.

- MR05: recupera temas profesionales de la publicación AGNTES ya validada por runtime, añade señal descriptiva acotada a query del snapshot (sin grants, sin RAG remoto, sin store paralelo); mantiene snapshots preparados explícitos y revalidación de perfil. Ruta GET /attention/:id/related consume pulso MR04 con identidad de sesión/no-store. Prueba focal publicada. C9 de AG4, permisos role/company C10 y pins publicados siguen pendientes de convergencia; no se amplía default privado.

- MR06: A17 ruta de selección con recibo existente (RepresentationReceipts), origin exacto y actor de sesión. Port de composición confiable opcional en runtime; por defecto 503, sin PDP inventado ni permisos implícitos. Prueba de frontera. C4 AG1 y montaje real PDP/AG5 quedan a convergencia. No se convierte intención LLM en autorización.

## MR07 — entrega para convergencia
Founder prioriza traslado de las cinco campañas a rama conjunta, no esperar CI aislada. Entrega candidata acumulativa desde 573c3e0, inventario 46 y pendientes en HANDOFF-AG2-CONVERGENCIA.md. No se afirma certificación ni completitud; no merge main. La tabla inicial es histórica, prevalecen los incrementos y el handoff.
