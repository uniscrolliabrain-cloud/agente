# Corte 03 — Evidencia histórica, brechas y certificación cognitiva
Fecha 2026-12-23. Fuentes: [estado C00–C15](../../legacy/docs/implementation/cognition-v2/CAMPAIGN-STATUS.md), [informe C15](../../legacy/docs/implementation/cognition-v2/C15/EXECUTION-REPORT.md). No se ejecutaron pruebas nuevas: NOT_RUN. Los informes C04/C06/C10 bajo el nombre IMPLEMENTATION-REPORT.md devolvieron 404; localizar rutas reales antes de atribuirles contenido.

## Evidencia por categoría
| Categoría | Evidencia histórica | Brecha |
|---|---|---|
| 01 Kernel | Captura Thought idempotente concurrente, pérdida de membership 403, spoof 422, lectura cruzada 404 | Contrastar rutas actuales y autoridad de herramientas |
| 03 Persistencia | PG17: rollback concurrente, 20 commits ordenados, cursor excluyente; RLS 16 tablas con rol restringido 1/1 | RLS integrado HTTP/workers y retención/rebuild |
| 04 Bus | Replay 501 eventos, crash, fence, retry/DLQ; harness reforzado persisted=true por tipo y total exacto, 3/3 | Repetir con catálogo actual, carga y retención |
| 05 CROMA | Diseño aprobado, contratos/registro/revocación/Slow/proyección/contexto integrados según estado histórico | Ablaciones, calidad, escala |
| 06 JEV | Puerto y baseline rules; C08 BLOCKED_EXTERNAL | Verificar API/SDK reales y calibración; no asumir que bloqueo sigue vigente |
| 07 Attention | Scoring versionado, selección persistida, hints durables | Calibración multiagente, reglas metacognitivas, axiomas antiguos |
| 08 Workspace | ContextServing facade/snapshot/delta/refs | Todos los collectors, tokenizer real, escala |
| 09 Grafos | Referencias/revisiones, consultas autorizadas, revocación | Consolidación semántica avanzada y escala |
| 11 Memorias | Cinco tipos funcionales, TTL, aislamiento y revocación; ledger lease/fence/render/ACK/restart | Retención, cobertura, migración masiva, operación prolongada |
| 12 RAG | RAG real preparado fuera de Fast, revisión/generación y revocación probadas | Recall a escala, fuentes múltiples, citas, coste |
| 15 Fast/Slow | Jobs/output/Thought/Card recuperables, circuitos/cuotas/cancelación independientes | Proveedor real, coste, extracción avanzada y herramientas de negocio |
| 21 Integraciones | Voz interna 4/4 sin Anam/media real; Cyber padre 5/5, bus-contexto 1/1, Python-SDK 9/9 loopback | Proveedores reales, sandbox, broker y piloto |
| 23 UX | Chromium 390px, SVG 16 círculos, reduced motion; timeline incremental con cursor, dedupe, 503 y denegación | WCAG integral y estados empresariales |
| 24 Certificación | C15 NO_GO histórico | Nueva matriz de aceptación con SHA exacto |

## Serie histórica de gates
| SHA | Tests | PASS | FAIL | Gate |
|---|---:|---:|---:|---|
| 13caec2 | 817 | 799 | 1 | Fallo fixture bus, corregido después en 019ca7d |
| 24b4e8d | 818 | 801 | 0 | 8/10 |
| 55eb692 | 30 | 30 | 0 | Suite V2 focal, no gate general |
| 11b3ebd | 827 | 810 | 0 | 8/10; V2 37/37 |
| af3b16d | 832 | 815 | 0 | 8/10; backfill gobernado |
Los gates generales incluyen 12 skip y 5 TODO. Bridges 12/16 y seis contratos huérfanos eran bloqueos heredados. Estado de campañas registra integración posterior en main autorizada con gate 10/10, sin despliegue ni aceptación integral. No confundir ambos momentos. DNS_UNAVAILABLE del browser worker tampoco certifica navegación externa. Métricas locales de diez muestras no representan SLA real.

## Hallazgos de migración que no deben perderse
Legacy sin recibo queda unknown; actor=owner validado; IDs largos se adaptan por hash determinista scoped. Corpus histórico 2/2 con ocho combinaciones status/scope. No hubo cutover real, migración de ledger ni resolución completa de EntityRefs/memoryIds/metadatos cromáticos. W4 probó planes, cambios, revocación, rollback y concurrencia. No ejecutar backfill masivo sin inventario, autorización y restauración probada.

## Propuesta de matriz experimental (no resultados)
- M01 Memorias: corpus de episodios, hechos, procedimientos, autobiografía y trabajo; medir precisión, contradicción, TTL, revocación, duplicados, continuidad tras restart y coste de consolidación.
- R01 RAG: corpus español con preguntas exactas, semánticas, temporales, relacionales y sin respuesta; comparar léxico, vectorial, híbrido y grafo; medir recall@k, precisión, citas, abstención, latencia y coste.
- A01 Atención: comparar recencia, ranking base y scoring contextual; insertar axiomas antiguos y distractores recientes; medir cobertura, diversidad, tokens y estabilidad.
- J01 CROMA/JEV: ablación A/B/C/D de C05; calibrar dimensiones y abstención; separar clasificación de verdad.
- G01 Grafo: evaluar relaciones, revocación transitiva, contradicciones temporales, ciclos, profundidad y coste; no inferir causalidad de similitud.
- B01 Bus: duplicados, out-of-order, crash antes/después de commit, replay, DLQ y backpressure; medir retraso de proyección y recuperación.
- F01 Fast/Slow: contexto preparado vs reconstrucción, TTFT, p95, cancelación, pérdida de proveedor y recuperación de jobs.
- E01 End-to-end: vídeo o documento → conocimiento versionado → memoria/grafo → contexto → propuesta → autoridad → runtime → recibo → aprendizaje.
Cada prueba exige SHA, fixture, configuración, baseline, métrica, resultado PASS/FAIL/SKIP/TODO/NOT_RUN y límites. No fijar umbrales de mejora sin baseline; autoridad y revocación son condiciones duras.

Siguiente nodo: inspeccionar módulos actuales memory.ts, rag.ts, attention.ts, graph.ts y context.ts; separar hallazgos vigentes de históricos y registrar rutas y líneas. No cambiar código.
