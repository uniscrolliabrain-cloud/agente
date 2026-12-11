# AG2 — Entrega candidata para convergencia de las cinco campañas

Fecha: 2026-12-11. Founder dispone trasladar las cinco campañas a una rama conjunta de certificación con main. Se termina la fase de construcción independiente sin esperar cada CI. Esto **no es certificación productiva** ni cierre de todos los mecanismos.

## Rama y estrategia
- Rama acumulativa: `plano/ag2-a03-recibos-memoria`; base de campaña d5cb375cac2804f620bc09340081599b6a0c8298.
- Último commit de código: 573c3e0853a69661504699a3822959f75c1aa783; el commit que contiene este documento es el punto de entrega, resolver su SHA desde la rama antes de integrar.
- No fusionar por separado plano/ag2-a02-encender-slow: ya es ancestro. No fusionar ramas de coordinación como código.
- No modificar main, ni desplegar, ni borrar legacy. La integración se hace sobre rama conjunta desde main actual, reconciliando tres vías con los demás candidatos y preservando sus avances.

## Macroturnos
| MR | Evidencia | Estado de construcción |
|---|---|---|
| 01 | 7cd68ed, a819b89, 5437949, f3e3494, b2d3570, 046737f, d80ec48 | observación, 5 memorias, patrones, fallos, Meta y deltas candidatos |
| 02 | d80ec48, 9a6a5a9 | atención, snapshot, prompt, presupuesto |
| 03 | ae297e4 | RAG histórico, vector scope, pins |
| 04 | 9df31a9 | pulso grafo autorizado |
| 05 | ce72911 | query profesional y ruta de pulso |
| 06 | 573c3e0 | port de representación y ruta con recibo |
| 07 | este handoff | candidato único y residuales |

## Inventario 46 mecanismos
Los símbolos/rutas siguientes son anclas de revisión, no una afirmación de ejecución o prueba exhaustiva. Las rutas cortas se entienden bajo apps/server/src/engine/cognition/v2 salvo indicación.

| # | Mecanismo | Ancla | Disposición |
|---|---|---|---|
| 1 | Fast | runtime.ts | existente, contexto y timing preservados |
| 2 | Slow | slow.ts / slow-observation.ts | observación durable conectada |
| 3 | Colas durables | workers.ts / storage.ts | existentes, consumidor receipt-memory añadido |
| 4 | Journal | human-turns.ts | origen de observación y recibos |
| 5 | Recibos cognitivos | runtime-outcome.ts / receipt-memory.ts | estado Slow verificado; efecto empresarial no establecido |
| 6 | Snapshots/replay | context.ts / attention.ts | deltas, replay y referencias longitudinales |
| 7 | Registro de prompts | prompts.ts | CORE11 PS04 recuperado |
| 8 | Presupuesto inferencia | inference.ts / runtime.ts | existente; C11 pendiente |
| 9 | Episódica | memory.ts | proyección desde reportes |
| 10 | Procedimental | memory.ts | SOP steps compatibles con productor task |
| 11 | Semántica | memory.ts / rag.ts | cards, RAG, patrones y lecciones |
| 12 | Autobiográfica | receipt-memory.ts | retrospectiva acotada |
| 13 | Working | memory.ts | TTL existente |
| 14 | Longitudinal | longitudinal/memory.ts | montaje existente opcional; deltas propuestos |
| 15 | LearningObserver | engine/learning/observer.ts | firmas reutilizadas, no doble contador |
| 16 | Patrones | experience.ts | hipótesis de secuencia reportada |
| 17 | Jaccard | experience.ts | reutilizado; ranking aproximado pendiente |
| 18 | Lecciones de errores | memory.ts | firma sin texto de proveedor |
| 19 | FeedbackScoring | engine/feedback/scoring.ts | ranking privado y snapshot |
| 20 | MetaHintsStore | meta-receipt.ts / projector.ts | reglas Meta recuperadas; reconciliar store/ACK histórico |
| 21 | Croma | chromatic/card-ontology.ts | existente, no alterar aprobación |
| 22 | JEV | jev-*.ts | existente, egress y evaluación pendientes |
| 23 | Evidencia | context.ts / graph.ts | referencias exactas y revalidación |
| 24 | Contradicción | longitudinal/selector.ts | skill y clasificación existentes; ciclo de revisión pendiente |
| 25 | Incertidumbre | slow.ts | estado epistémico conservado |
| 26 | Deltas | longitudinal/proposal.ts | add-only propuesto, no mutación de anchors |
| 27 | 13 habilidades | longitudinal/selector.ts | selector y binding durable; profundidad individual pendiente |
| 28 | GAW | attention.ts | replay y pulso optativo |
| 29 | Vectores de atención | kernel/graph/attention.ts | existentes; no duplicados; integración ponderada pendiente |
| 30 | Presupuesto contexto | context.ts | reserva narrativa hasta 25% |
| 31 | RAG | engine/rag.ts / v2/rag.ts | CORE11 recuperado, pins antes de ranking |
| 32 | Recuperación semántica | engine/rag.ts | BM25/IDF y coseno existentes |
| 33 | Embeddings | engine/embeddings.ts / engine/rag.ts | scope físico; validación real pendiente |
| 34 | Segmentación narrativa | longitudinal/segments.ts | existente y servida con refs |
| 35 | Grafo polimórfico | graph.ts | evidencia y representación existentes; pulso acotado |
| 36 | Propagación tarjetas | graph.ts / attention.ts | lectura optativa, no propagación automática |
| 37 | Relaciones profesionales | graph.ts | lector existente, C9 real pendiente |
| 38 | Identidades | runtime.ts / personas/actor-knowledge.ts | publicación y activación existentes |
| 39 | System prompts | professional-prompt.ts / runtime.ts | perfil y contexto descriptivo |
| 40 | Memoria rol | context.ts | default privado; política compartida pendiente |
| 41 | Fragmentos chat | human-turns.ts / longitudinal/memory.ts | autorizados; selección específica por rol pendiente |
| 42 | Conocimiento empresa | rag.ts / actor-knowledge.ts | pins y temas; C9/C10 compartido pendiente |
| 43 | Intención | slow-observation.ts / representation-selection.ts | observación y objetivo semántico explícito; C4 AG1 pendiente |
| 44 | Representación | representation-selection.ts | selector existente, port nuevo |
| 45 | Publicación interfaces | representation-publication.ts | lector existente; PDP/composición AG5 pendiente |
| 46 | Presentación resultado | presenter.ts / representation-receipts.ts | recibos existentes y ruta select; UI AG5 pendiente |

## Contratos de convergencia
AG1: C3 reportes != efectos confirmados. Reconciliar receipt-memory con recibo canónico, fence, attempt y outcome; no generar SOP de hipótesis. AG1 conserva C4–C7, ejecución y activación. Comparar cambios simultáneos en Slow, worker, schemas y rutas; no perder las transacciones de recibos, cancelación y presupuesto. AG3: C1/C8 registry y bundle fresh; inyectar provider real para representación, no registry paralelo. AG4: C9, perfil publicado, organización versionada; C10 hoy mantiene private self-read. Implementar política explícita para role/company con PDP y pruebas de revocación, no tratar topics o pertenencia como grants. AG5: conservar rutas existentes; GET /attention/:id/related y POST /representation/select. El segundo responde 503 si falta port confiable; composición debe instanciar RepresentationSelection con PDP target+surface y RepresentationReceipts con HumanTurnJournal. No exponer selección sin autorización. No afirmar renderizado por recibo de selección. /representation/discover permanece fail-closed. No autoejecución.

## Gates para la fase conjunta
1. Resolver conflictos y typecheck raíz/worker/web. Ejecutar unit y suites focales core-09, core-11, viva-graph-provenance, agntes-professional-*, viva-c10-*, trans02 y contratos.
2. Revisar CI #1134/1135/1138/1146/1154 verdes históricas; posteriores #1162/#1167 y nuevos SHAs no certificados en esta entrega. Consultar logs, no dar verde por ancestro.
3. PostgreSQL17 real: RLS, tenants, pgvector físico, reindexación concurrente/atómica, revocaciones, retries y lease fencing. Validar fuentes Drive/Files, ACL/egress, límites y vectores no finitos, pins y stale antes de ranking. No indexar binarios sin extractor.
4. C11: medir firstTokenMs y totalMs con contextos frío/caliente, perfiles y longitudinal habilitado, compare baseline. No retrieval remoto ni inferencia Slow en Fast.
5. Validar las 13 skills, revisión longitudinal con anchors reales y MetaHintsStore/ACK; retener propuestas sin promoción automática. Revisar patrón de pasos parciales y retries, lecciones sin causa demostrada, feedback con origen verificable. No activar procedimientos a partir de similitud.
6. C9/C10 real y prueba dos empresas/roles; scope de memoria profesional, documentos y fragmentos, revocación de perfil. No ampliar acceso por mera etiqueta.
7. C4/C5–C7, C8, interfaz AG5 y representación: recorrido humano→Fast→Slow→propuesta→Kernel→Runtime→recibo→presentación. B11 global y A22 jardinería después de convergencia y autorización.
8. Validar pulse de grafo con consumidor UI, límites, referencias, revisión y revocación; no propagar autoridad ni publicar pensamientos internos.

## Pendientes que no se deben ocultar
MR03–06 son incrementos, no certificación. No hay cobertura exhaustiva de ramas antiguas ni prueba de equivalencia de todo mecanismo histórico. No se ha implementado política de conocimiento compartido ni montaje productivo de representación; no se autoriza usar esos caminos hasta completar dependencias. El selector histórico de skills no ejecuta trece procedimientos complejos completos. No se ha medido C11 ni PG real en esta entrega. No se añade nueva infraestructura, no se modifica main. La fase conjunta debe comprobar los gates antes de promover.
