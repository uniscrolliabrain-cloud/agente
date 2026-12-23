# Índice semántico-técnico — 25 categorías

121 entradas. 2026-12-23. I: archivo inspeccionado en cortes anteriores; B: ubicación localizada por búsqueda de main o referencia de trabajo, pendiente de verificar en rama; H: documento histórico, nombre de archivo como pista. PENDIENTE: sin ubicación acreditada. No equivale a censo exhaustivo de consumidores ni certificación de ejecución. Los nombres técnicos incluyen símbolos y términos de búsqueda, no todos son identificadores literales. Consultar cortes 02–10 para SHA y evidencia. Tests NOT_RUN. No modificar main.

## 01 Kernel e invariantes

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 001 | Autoridad de operaciones | AuthorityGate; deny-by-default; PDP | `apps/server/src/engine/authority/gate.ts` (B)<br>`apps/server/src/engine/authority/routes.ts` (B) |
| 002 | Identidad autenticada | currentServicePrincipal; actorKind; persona != actor | `apps/server/src/engine/events/bus.ts` (I) |
| 003 | Revocación de conocimiento | assertAuthorized; revoked; resolve | `apps/server/src/engine/cognition/v2/context.ts` (I)<br>`apps/server/src/engine/cognition/v2/storage.ts` (I) |
| 004 | Autoridad de propuestas | authority:none; captureAsyncResult | `apps/server/src/engine/cognition/v2/slow.ts` (I)<br>`apps/server/src/engine/cognition/v2/graph.ts` (I) |
| 005 | Recibos verificables | receipt; digest; evidence | `apps/server/src/engine/cognition/v2/runtime.ts` (I)<br>`apps/server/src/engine/cognition/v2/graph.ts` (I) |

## 02 Runtime determinista

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 006 | Ejecución gobernada | OperationExecutor | `apps/server/src/engine/authority/operations.ts` (B) |
| 007 | Cola de tareas | TaskWorker | `apps/server/src/engine/worker.ts` (B) |
| 008 | Ejecución SOP | SOP executor; governed_v2 | `apps/server/src/engine/sop-executor.ts` (B) |
| 009 | Reintentos cognitivos | SKIP LOCKED; fence; backoff | `apps/server/src/engine/cognition/v2/slow.ts` (I) |
| 010 | Resultado de ejecución | RuntimeOutcomeProjector | `apps/server/src/engine/cognition/v2/graph.ts` (I)<br>`apps/server/src/engine/cognition/v2/runtime-outcome.ts` (B) |

## 03 Persistencia

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 011 | Almacenamiento PostgreSQL | Store; TenantScopedStore | `apps/server/src/db.ts` (B)<br>`apps/server/src/db-tenant.ts` (B) |
| 012 | Journal cognitivo | DurableProjector; CognitiveProjectionStore | `apps/server/src/engine/cognition/v2/storage.ts` (I) |
| 013 | Backup | backup tenant; dump | `apps/server/src/backup.ts` (B)<br>`scripts/backup-tenant.ts` (B) |
| 014 | Restauración | restore | `scripts/restore.ts` (B) |
| 015 | Reinicio y replay | nextSequence; pageTenant | `apps/server/src/engine/events/sinks/store.ts` (I) |

## 04 Event Bus

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 016 | Bus durable | EventBus; emit | `apps/server/src/engine/events/bus.ts` (I) |
| 017 | Causalidad | CausalLink; causationId; correlationId | `apps/server/src/engine/events/bus.ts` (I) |
| 018 | Deduplicación ruido | dedupeKey; DEDUPE_TTL_MS | `apps/server/src/engine/events/bus.ts` (I) |
| 019 | Idempotencia transición | publicationKey; binding | `apps/server/src/engine/events/bus.ts` (I) |
| 020 | Entrega postcommit | afterCommit; pendingCommit; commitOutcome | `apps/server/src/engine/events/bus.ts` (I) |
| 021 | Suscripciones | EventSubscriberRegistry; subscribeTenant; subscribeAll | `apps/server/src/engine/events/subscriber.ts` (I) |
| 022 | Replay ordenado | StoreSink; StoreQuery; pageTenant | `apps/server/src/engine/events/sinks/store.ts` (I) |

## 05 CROMA

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 023 | Seis polaridades | chromatic profile; explore/apply; generate/verify; expand/protect | `apps/server/src/engine/cognition/chromatic/card-ontology.ts` (I)<br>`packages/domain/src/card-ontology.ts` (I) |
| 024 | Ontología cromática aprobada | ontology registry; founder approval | `apps/server/src/engine/cognition/chromatic/ontology-registry.ts` (I) |
| 025 | Campo semántico | field; mean square; threshold | `apps/server/src/kernel/cromos/physics/field.ts` (I) |
| 026 | Atracción y repulsión | attracts; repels; resonates; damps | `C05-CROMOS-ONTOLOGIA-SEIS-POLARIDADES-MOTOR-V2.md` (H) |

## 06 JEV

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 027 | Clasificación externa | jev-classifier; OpenRouter Decisions | `apps/server/src/engine/cognition/v2/jev-classifier.ts` (I) |
| 028 | Consentimiento de salida | DurableJevEgressGate; grant; expiry | `apps/server/src/engine/cognition/v2/jev-composition.ts` (I)<br>`apps/server/src/engine/cognition/v2/jev-classifier.ts` (I) |
| 029 | Evaluación discreta | unknown; absent; weak; moderate; strong | `apps/server/src/engine/cognition/v2/jev-classifier.ts` (I) |
| 030 | Diez dimensiones | relevance; evidence support; impact; urgency; novelty; readiness; uncertainty; conflict; freshness; cost | `packages/domain/src/card-ontology.ts` (I)<br>`PROPOSAL-ONTOLOGY-V1.md` (H) |
| 031 | Discrepancias entre modelos | resolveCardAssessments; disputed | `packages/domain/src/card-ontology.ts` (I) |

## 07 Attention

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 032 | Vector de atención | AttentionVector; attentionOverlap; totalAttention | `apps/server/src/kernel/graph/attention.ts` (I) |
| 033 | Foco y periferia | focus; weighted Jaccard; divergence | `apps/server/src/kernel/graph/attention.ts` (I) |
| 034 | Ranking contextual | contextScorer; relevance; urgency; novelty | `apps/server/src/engine/cognition/v2/attention.ts` (I)<br>`apps/server/src/engine/cognition/v2/context.ts` (I) |
| 035 | Búsqueda de candidatos | latest; query; maxRefs | `apps/server/src/engine/cognition/v2/storage.ts` (I)<br>`apps/server/src/engine/cognition/v2/context.ts` (I) |
| 036 | Conflicto de atención | detectAttentionConflict | `apps/server/src/kernel/observers/meta.ts` (I) |

## 08 Global Workspace

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 037 | Espacio de trabajo | GlobalAttentionWorkspace | `apps/server/src/engine/cognition/v2/attention.ts` (I) |
| 038 | Snapshot autorizado | ContextServingFacade; getSnapshot | `apps/server/src/engine/cognition/v2/context.ts` (I) |
| 039 | Presupuesto | byte budget; maxRefs; truncated | `apps/server/src/engine/cognition/v2/context.ts` (I) |
| 040 | Contexto preparado | prepared snapshot; watermark | `apps/server/src/engine/cognition/v2/context.ts` (I)<br>`apps/server/src/engine/cognition/v2/runtime.ts` (I) |
| 041 | Entrega de cromos | CardDeliveryLedger | `apps/server/src/engine/cognition/v2/storage.ts` (I)<br>`apps/server/src/engine/cognition/v2/runtime.ts` (I) |

## 09 Grafos

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 042 | Grafo de evidencia | CognitiveGraphQuery; neighbors; derived_from | `apps/server/src/engine/cognition/v2/graph.ts` (I) |
| 043 | Prueba de arista | verifyEdge; edge_digest; source_sequence | `apps/server/src/engine/cognition/v2/graph.ts` (I) |
| 044 | Pulso de evidencia | evidencePulseReport; evidencePulse | `apps/server/src/engine/cognition/v2/graph.ts` (I) |
| 045 | Grafo semántico | representations; discoverRepresentations | `apps/server/src/engine/cognition/v2/graph.ts` (I)<br>`packages/domain/src/representation-ontology.ts` (B) |
| 046 | Grafo organizativo | professionalRelations; professional-parent; professional-peer | `apps/server/src/engine/cognition/v2/graph.ts` (I) |

## 10 Ontología

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 047 | Familias de cromos | observation; hypothesis; risk; opportunity; procedure; decision; outcome; knowledge_gap | `packages/domain/src/card-ontology.ts` (I)<br>`PROPOSAL-ONTOLOGY-V1.md` (H) |
| 048 | Estado epistémico | reported_fact; verified_fact; hypothesis; unknown | `apps/server/src/engine/cognition/v2/memory.ts` (I)<br>`apps/server/src/engine/cognition/v2/projector.ts` (I) |
| 049 | Proyección cognitiva | CognitiveProjector; record.proposed | `apps/server/src/engine/cognition/v2/projector.ts` (I) |
| 050 | Identidad semántica | semanticIdentitySchema | `apps/server/src/engine/cognition/v2/graph.ts` (I)<br>`packages/domain/src/semantic-lexicon.ts` (B) |

## 11 Memorias

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 051 | Cinco memorias | FiveMemories | `apps/server/src/engine/cognition/v2/memory.ts` (I) |
| 052 | Memoria episódica | episodic; task/action receipt | `apps/server/src/engine/cognition/v2/memory.ts` (I) |
| 053 | Memoria semántica | semanticFromCard | `apps/server/src/engine/cognition/v2/memory.ts` (I) |
| 054 | Memoria procedimental | reportedPattern; Jaccard | `apps/server/src/engine/cognition/v2/memory.ts` (I) |
| 055 | Memoria autobiográfica | autobiographical; digest | `apps/server/src/engine/cognition/v2/memory.ts` (I) |
| 056 | Memoria de trabajo | working; TTL; recall | `apps/server/src/engine/cognition/v2/memory.ts` (I) |
| 057 | Lecciones de errores | failureLesson; error hash | `apps/server/src/engine/cognition/v2/memory.ts` (I) |
| 058 | Memoria longitudinal | source offsets; suppression; narrative | `apps/server/src/engine/cognition/v2/longitudinal/memory.ts` (I) |
| 059 | Anclas persistentes | anchor; brief; narrative; general | `apps/server/src/engine/cognition/v2/longitudinal/pack.ts` (I) |

## 12 RAG

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 060 | RAG preparado | PreparedRagContext; sourceVersion | `apps/server/src/engine/cognition/v2/rag.ts` (I) |
| 061 | Recuperación profesional | prepareProfessional; pins | `apps/server/src/engine/cognition/v2/rag.ts` (I) |
| 062 | Documento completo | prepareSource | `apps/server/src/engine/cognition/v2/rag.ts` (I) |
| 063 | Recuperación híbrida | cosine; BM25; pgvector; JSONB | `apps/server/src/engine/rag.ts` (I) |
| 064 | Recuperación léxica de documentos | rarity; document candidates | `apps/server/src/engine/cognition/v2/storage.ts` (I) |
| 065 | GraphRAG candidato | evidencePulse; graph traversal | `apps/server/src/engine/cognition/v2/graph.ts` (I) |

## 13 Embeddings

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 066 | Proveedor embeddings | text-embedding-004; dimension 768 | `apps/server/src/engine/embeddings.ts` (I)<br>`apps/server/src/engine/rag.ts` (I) |
| 067 | Segmentación | chunk 900; overlap 120 | `apps/server/src/engine/rag.ts` (I) |
| 068 | Indexación | indexPending; contentDigest | `apps/server/src/engine/rag.ts` (I)<br>`apps/server/src/engine/cognition/v2/knowledge.ts` (I) |
| 069 | Degradación | fallback; null embedding; degraded | `apps/server/src/engine/embeddings.ts` (I)<br>`apps/server/src/engine/rag.ts` (I)<br>`apps/server/src/engine/cognition/v2/rag.ts` (I) |

## 14 Compilación conocimiento

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 070 | Preparación asíncrona | KnowledgePreparation | `apps/server/src/engine/cognition/v2/knowledge.ts` (I)<br>`apps/server/src/engine/cognition/v2/runtime.ts` (I)<br>`apps/server/src/app.ts` (B) |
| 071 | Dossier profesional | professional dossier; signature | `apps/server/src/engine/cognition/v2/knowledge.ts` (I)<br>`apps/server/src/engine/agents/personas/professional-brief.ts` (B) |
| 072 | Brief empresarial | company brief; reported_fact | `apps/server/src/engine/cognition/v2/knowledge.ts` (I)<br>`tests/company-brief.test.ts` (B) |
| 073 | Revocación de versiones | revokeSuperseded; publication digest | `apps/server/src/engine/cognition/v2/knowledge.ts` (I)<br>`apps/server/src/engine/cognition/v2/rag.ts` (I) |
| 074 | Vídeo SOP empresarial | Loom; Gemini; Juan | PENDIENTE localizar circuito completo |

## 15 Fast Slow Meta

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 075 | Composición runtime cognitivo | runtime; prepared RAG; longitudinal flag | `apps/server/src/engine/cognition/v2/runtime.ts` (I) |
| 076 | Journal humano | HumanTurnJournal | `apps/server/src/engine/cognition/v2/runtime.ts` (I)<br>`apps/server/src/engine/cognition/v2/human-turns.ts` (B) |
| 077 | Cola Slow | SlowCognitionQueue; claim; checkpoint | `apps/server/src/engine/cognition/v2/slow.ts` (I) |
| 078 | Observación Slow | selectJournalSkill; source receipt | `apps/server/src/engine/cognition/v2/slow-observation.ts` (I) |
| 079 | Meta | Meta; evaluateWithProgress; consumeHint | `apps/server/src/kernel/observers/meta.ts` (I) |

## 16 Skills cognitivas

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 080 | Primeros principios | first_principles | `apps/server/src/engine/cognition/v2/longitudinal/selector.ts` (I) |
| 081 | Perspectivas | perspectives | `apps/server/src/engine/cognition/v2/longitudinal/selector.ts` (I) |
| 082 | Abstracción | abstraction | `apps/server/src/engine/cognition/v2/longitudinal/selector.ts` (I) |
| 083 | Concretización | concretization | `apps/server/src/engine/cognition/v2/longitudinal/selector.ts` (I) |
| 084 | Contradicción | contradiction | `apps/server/src/engine/cognition/v2/longitudinal/selector.ts` (I) |
| 085 | Deriva | drift | `apps/server/src/engine/cognition/v2/longitudinal/selector.ts` (I) |
| 086 | Causalidad | causal | `apps/server/src/engine/cognition/v2/longitudinal/selector.ts` (I) |
| 087 | Contrafactual | counterfactual | `apps/server/src/engine/cognition/v2/longitudinal/selector.ts` (I) |
| 088 | Síntesis | synthesis | `apps/server/src/engine/cognition/v2/longitudinal/selector.ts` (I) |
| 089 | Estrategia | strategy | `apps/server/src/engine/cognition/v2/longitudinal/selector.ts` (I) |
| 090 | Metacognición | meta_review | `apps/server/src/engine/cognition/v2/longitudinal/selector.ts` (I) |
| 091 | Feedback | feedback | `apps/server/src/engine/cognition/v2/longitudinal/selector.ts` (I) |
| 092 | Seis marcos | six_frame | `apps/server/src/engine/cognition/v2/longitudinal/selector.ts` (I) |
| 093 | Selección y catálogo | selectSkills; selectJournalSkill; cognitiveSkillCatalogDigest | `apps/server/src/engine/cognition/v2/longitudinal/selector.ts` (I) |

## 17 Aprendizaje

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 094 | Patrones de experiencia | reportedPattern; failureLesson | `apps/server/src/engine/cognition/v2/memory.ts` (I) |
| 095 | Feedback de ranking | feedback multiplier; receipt | `apps/server/src/engine/cognition/v2/context.ts` (I) |
| 096 | Propuesta de delta | longitudinal_delta_v1 | `apps/server/src/engine/cognition/v2/slow.ts` (I)<br>`apps/server/src/engine/cognition/v2/longitudinal/selector.ts` (I) |
| 097 | Prevención bucles | slow:/outcome:/hint: exclusions | `apps/server/src/engine/cognition/v2/slow-observation.ts` (I) |

## 18 Cognición temporal

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 098 | Persistencia conceptual | anchor; narrative; longitudinal pack | `apps/server/src/engine/cognition/v2/longitudinal/pack.ts` (I)<br>`apps/server/src/engine/cognition/v2/longitudinal/memory.ts` (I) |
| 099 | Presupuesto longitudinal | mandatory; priority; group quota | `apps/server/src/engine/cognition/v2/longitudinal/pack.ts` (I) |
| 100 | Reconstrucción episodios | autobiographical; episodic | `apps/server/src/engine/cognition/v2/memory.ts` (I) |
| 101 | Simulación futura y error predicción | future simulator; prediction error; pattern completion | PENDIENTE localizar implementación específica |

## 19 Profesionales

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 102 | Perfil profesional | professional-brief; dossier | `apps/server/src/engine/agents/personas/professional-brief.ts` (B)<br>`apps/server/src/engine/cognition/v2/knowledge.ts` (I) |
| 103 | Agenda | AgendaWorkspace; ProfessionalSheet | `apps/web/src/workspaces/agenda-v1/AgendaWorkspace.tsx` (B)<br>`apps/web/src/workspaces/agenda-v1/ProfessionalSheet.tsx` (B)<br>`apps/server/src/agenda-routes.ts` (B) |
| 104 | Profesionales API | professional routes | `apps/server/src/professional-routes.ts` (B) |

## 20 SOPs y pipelines

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 105 | Ejecutor SOP | sop-executor | `apps/server/src/engine/sop-executor.ts` (B) |
| 106 | Pasos tipados | Zod; governed_v2; ordered steps | `08-RUNTIME.md` (H)<br>`apps/server/src/engine/sop-executor.ts` (B) |
| 107 | Catálogo de sprints | 784 sprints; profesionales | PENDIENTE localizar catálogo vigente |

## 21 Integraciones

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 108 | WhatsApp | webhook; API | `apps/server/src/whatsapp-routes.ts` (B)<br>`apps/web/src/api/whatsapp.ts` (B)<br>`scripts/provision-whatsapp.ts` (B) |
| 109 | Codex | Codex App Server | `apps/server/src/code/codex-app-server.ts` (B) |
| 110 | Google y Computer | Gmail; Drive; Calendar; browser | PENDIENTE censo |

## 22 Recorridos empresariales

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 111 | Paquete ventas | sales-bootstrap; artifact() | `apps/server/src/engine/capabilities/sales-bootstrap.ts` (B)<br>`tests/capacidades/sales-package.test.ts` (B) |
| 112 | Cierre trabajo evidencia | runtime outcome; receipt | `apps/server/src/engine/cognition/v2/graph.ts` (I)<br>`apps/server/src/engine/cognition/v2/memory.ts` (I) |

## 23 UX

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 113 | Chat | ChatPanel | `apps/web/src/components/ChatPanel.tsx` (B) |
| 114 | Tareas legacy | TasksView | `apps/ui-lab/src/legacy-web/components/TasksView.tsx` (B) |
| 115 | Agenda profesional | AgendaWorkspace | `apps/web/src/workspaces/agenda-v1/AgendaWorkspace.tsx` (B) |
| 116 | Mi Empresa, WeLabs, joystick, cámara | workspace; popup; slide; capture | PENDIENTE censo actual |

## 24 Observabilidad

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 117 | Telemetría bus | observeKernel; bus.commit; bus.rollback | `apps/server/src/engine/events/bus.ts` (I) |
| 118 | Fallos asíncronos | backgroundFailure | `apps/server/src/engine/events/subscriber.ts` (I) |
| 119 | Certificación cognitiva | gate-cognition-v2; C15 | `IMPLEMENTATION-MAP.md` (H)<br>`EXECUTION-REPORT.md` (H) |

## 25 Jardinería

| ID | Concepto | Léxico técnico | Archivos / pistas |
|---|---|---|---|
| 120 | Inventario de patrimonio | maduracion-25; protección código latente | `docs/campaigns/maduracion-25/INVENTARIO.md` (B) |
| 121 | Simplificación | legacy; duplicidad; consumidores; ablation | `docs/campaigns/maduracion-25/11-ESTRATEGIA-Y-COGNICION-LONGITUDINAL.md` (B) |