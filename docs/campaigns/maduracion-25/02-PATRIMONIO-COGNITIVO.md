# Patrimonio cognitivo — segundo corte (2026-12-23)

Fuentes leídas en esta rama: [propuesta C05](../../legacy/docs/implementation/cognition-v2/C05/PROPOSAL-ONTOLOGY-V1.md), [mapa C01–C15](../../legacy/docs/implementation/cognition-v2/IMPLEMENTATION-MAP.md), [estado histórico V2](../../legacy/docs/implementation/cognition-v2/README.md), [manual cognición](../../manual/09-COGNICION.md). Evidencia documental, no ejecución ni certificación actual. Pruebas NOT_RUN.

## Índice cruzado con las 25 categorías

| Campaña histórica | Patrimonio | Categorías |
|---|---|---|
| C01 | contratos cognition-v2.ts | 10,15 |
| C02 | journal, StoreSink, proyector durable, fencing, 501 eventos | 3,4 |
| C03 | projector.ts, graph.ts, referencias Cards/Memory/Thought | 9,10 |
| C04 | FiveMemories, PreparedRagContext, contentDigest | 11,12,13 |
| C05 | ontology-registry, aprobación semántica | 5,6,10 |
| C06 | GlobalAttentionWorkspace, snapshots, meta_hint | 7,8 |
| C07 | Slow durable, checkpoint, Thought, captureAsyncResult | 15 |
| C08 | RulesClassifier/SemanticClassifier, timeout/fallback | 6 |
| C09 | CognitiveProjectionStore, CardDeliveryLedger | 4,8,11 |
| C10 | ContextServing auth-first, delta, validez transitiva | 7,12 |
| C11 | pools, presupuestos, cancelación y Fast | 15 |
| C12 | Presenter factual, SVG, reduced motion | 23 |
| C13 | VoiceTurnCoordinator, CognitionFastVoiceAdapter | 21,23 |
| C14 | SDK ciberseguridad, relay, delegación de un uso | 1,21 |
| C15 | gate cognitivo y pruebas | 24 |

## 05 CROMA
Conservar seis polos independientes: explore/apply, generate/verify, expand/protect. Null es desconocido; no forzar suma uno. Demanda simultánea no es contradicción factual. La propuesta recomienda funciones puras, ranking acotado y evaluar por separado física semántica, osciladores y geometría. No declarar activación del motor por registro de ontología. Experimento: baseline A tipos/evidencias; B añade dimensiones; C polos; D JEV real.

## 06 JEV
Diez dimensiones: relevancia, respaldo, impacto (beneficio y daño separados), urgencia basada en fecha comprobada, novedad relativa al actor, preparación sin permiso, incertidumbre, conflicto, vigencia y coste. Cada evaluación debe conservar escala, fuente, refs, fecha, objetivo, revisión, versión de método y calibración cuando exista. Confianza de etiqueta no equivale a probabilidad de verdad. Abstención y fallback determinista; minimizar datos enviados. No asumir operaciones comerciales del proveedor. Cache por ámbito autorizado, digest, revisión, ontología, política, versión y contexto; revocación invalida. Evaluar coste, precisión, falsos conflictos, calibración y latencia.

## 07–08 Atención y Global Workspace
C06/C10: snapshot autorizado, referencias revisadas, presupuesto, invalidación. Filtrar ACL, vigencia y revocación antes de ranking. Candidatos por entidades, objetivos, tipos y recuperación; reranking por evidencia, diversidad, urgencia y relevancia. Evitar comparar todas las tarjetas entre sí. Complementar evidencia, procedimiento y laguna en lugar de diez resúmenes repetidos. Separar preparación asíncrona de Fast. El manual describe documentos compitiendo por palabras y ocupando como máximo mitad del contexto: verificar contra código. Recuperar diseños de atención periférica y vectores; evaluar retención de axiomas antiguos y degradación.

## 09–10 Grafos y ontologías
Entidades: objetivo, indicador, empresa/cliente/proveedor, persona/rol, proyecto, proceso/SOP, tarea/acción, documento, activo, control, recurso/presupuesto. Reutilizar IDs del dominio. Relaciones: about, derived_from, supports, contradicts_candidate, depends_on, answers, recommends, produces, supersedes. Referencias con ámbito, tipo, ID y revisión. Causalidad no se deriva de similitud. Dedupe exacto por digest; semántico propone agrupación sin borrar fuentes. Contradicción compara sujeto/predicado, periodo, unidad y alcance. Ocho familias de tarjetas: observation, hypothesis, risk, opportunity, procedure, decision, outcome, knowledge_gap. Separar epistemología (unknown, reported_fact, hypothesis, inference, verified_fact), disputa, vida del conocimiento, decisión, ejecución y entrega. Recibo acredita solo su alcance. Migración con dry-run, mapping explícito, shadow, backfill reanudable y rollback.

## 11 Memorias
Cinco memorias históricas: trabajo (TTL), episódica, semántica, procedimental y autobiográfica. No confundir familias de tarjetas con memorias. No duplicar ocho copias ni compartir memoria privada por defecto. Consolidar semántica con evidencia; autobiografía atribuida al actor. Revocación transitiva preserva auditoría. C04/C09/C10 vinculan memoria, fuentes, proyecciones y ledger; ACK de entrega no prueba comprensión. Manual: historia profesional es deseo/identidad narrativa, no recuerdo ni hecho; no entra en grafo. Evaluar contradicción, dedupe, expiración, recuperación después de reinicio y continuidad longitudinal.

## 12–14 RAG, embeddings, compilación
C04: contentDigest y PreparedRagContext; C10: snapshots, deltas, referencias y registry. Recuperación por consulta o documento completo, fuera de Fast. Manual: KnowledgePreparation publica fragmentos como reported_fact con versión, prepara ficha profesional y company-briefs; worker explícito necesario. Cambiar fuente deniega lectura antes de revocación asíncrona. Slow recibe hasta tres fragmentos del turno según manual; verificar contrato. Propuesta de vídeo empresarial: original durable, transcripción, segmentación, embeddings versionados, tarjetas y SOP candidato; revisión de Juan/propietario. Evaluar híbrido, grafo, temporal, multimodal y profesional frente a baseline, citas literales, reindexación y coste.

## 15–18 Cognición y aprendizaje
C07: Slow lease/fence, output persistido, extracción estricta, Thought idempotente y evento en transacción; C11: Fast independiente con revalidación antes de dispatch, streaming, recibo durable y ACK. Selector longitudinal: señales, coste y parada. Observer observa y JEV evalúa; ninguno autoriza. Patrones de analogía, contraste, abstracción y causalidad componibles con ejemplos/contraejemplos. Evaluar aprendizaje con partición independiente; no afirmar experiencia subjetiva ni eficacia sin pruebas.

## 24 Estado histórico y siguiente nodo
El README V2 registra PARTIAL_IMPLEMENTED y C15 NO-GO en su snapshot, 818 tests/801 PASS/0 FAIL y 8/10 controles en 24b4e8d; no extrapolar a main. El mapa registra 27 casos nuevos sin afirmar PASS. El proveedor de voz no estaba activo según mapa histórico. La allowlist V2 y restricciones RLS históricas requieren contraste actual. No activar flags.

Siguiente nodo: recuperar informes C04, C06, C10 y C15; censar código actual y productores/consumidores; conservar hallazgos con SHA, ruta, evidencia, estado y criterio de aceptación. No implementar ni fusionar.
