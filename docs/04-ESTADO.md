# Estado — 1 diciembre 2026

**NO_GO operativo.** GO solo para preparación de integración y pruebas aisladas. Los HEAD del padre se contrastaron directamente en GitHub. Las cifras de hijos son las comunicadas por el founder en la actualización aportada; no se ejecutaron suites ni se verificaron nuevamente sus árboles en esta pasada.

| Rama | SHA | Estado |
|---|---|---|
| main | [8257d669](https://github.com/uniscrolliabrain-cloud/agente/commit/8257d6699eaca2b2951cefc3ac360e49405b1a7a) | Baseline documental; incluye WSpain futuro |
| integration/agntes | [c8909181](https://github.com/uniscrolliabrain-cloud/agente/commit/c890918189766e3ab6b52e5ca85aefe41c563c25) | 47/49 abordadas, no certificadas |
| integration/viva-codex | [a56c0464](https://github.com/uniscrolliabrain-cloud/agente/commit/a56c04648612ffa7f64f6165dd1c63ffb0eef338) | 53/53 abordadas; candidato de código 0105fdde, auditoría independiente pendiente |
| campaign/code | [16180389](https://github.com/uniscrolliabrain-cloud/agente/commit/16180389b0926deeac0b3359bb664bd730ddf4c7) | Orquestación de hijos, padre diferido |
| campaign/actors-fractal-consolidation | [34b7db38](https://github.com/uniscrolliabrain-cloud/agente/commit/34b7db38ddb67d9f34cca5868ed995c40857f77b) | Corpus e identidades/contratos, no autoridad |
| campaign/agntes-canonical | [bd5d63b3](https://github.com/uniscrolliabrain-cloud/agente/commit/bd5d63b31a94247310d3f2336a7bc2ffb3c06785) | Diseño y handoff |
| TRAINING | [608b3344](https://github.com/uniscrolliabrain-cloud/agente/commit/608b3344dc139f4d4141c80d68d3f5c7cb78bb96) | Mandato; activación posterior |

## Qué conservar y qué falta

Trans00–07: baseline, causalidad/PDP/receipts, Cognition V2, integraciones, observabilidad, montaje, verdad y convergencia. Gate histórico 10/10 no se traslada a nuevos SHA. Cognition C00–C15: cinco memorias, RAG, atención, cards, JEV, Observer, voz y visión en distintas etapas; C15 no certificado, JEV fixture vs proveedor externo pendiente. No reconstruir estos subsistemas.

AGNTES: compilador founder-first, composición de dominios, resolución de alias, RAG profesional autorizado, perfiles Fast/Slow, contratos de runtime/reintentos, SOPs, grafo de resultados, catálogo de hijos, cálculo monetario BigInt, restricciones UI y analítica con corte temporal. Pendiente G25–26 (compilador nativo y publicación draft), G02–07 (publicación durable/membership), G08–18 (semántica/corpus/consumidores), G19–24/G27–32 (runner/aprobación/outcomes), G33–40 (instalación de hijos seleccionados), G41–46 (UI autorizada), G47–48 (fixture y Observer). [Ledger](https://github.com/uniscrolliabrain-cloud/agente/blob/c8909181/docs/agntes/IMPLEMENTATION-LEDGER.md) · [Gate](https://github.com/uniscrolliabrain-cloud/agente/blob/c8909181/docs/agntes/CONTINUATION-GATE.md).

VIVA: recuperación durable, revocación, fences, claims, autorización, reconciliación y escenarios de aceptación. Nueve bloqueadores: P0 RLS, composición, identidad canónica, representación; P1 UI, datos profesionales, catálogo, observabilidad, recuperación. Los 20 errores TS y 88 fallos del candidato previo 87e868ae son evidencia histórica, no resultado del nuevo. [Ledger](https://github.com/uniscrolliabrain-cloud/agente/blob/a56c0464/docs/viva/consolidation/07-EXECUTION-LEDGER.md).

FRACTAL: 24 actores propuestos, 217 declaraciones/216 IDs, 36 SOP candidatos, 96 residuales; 106 superficies nominales, 100 observadas/104 nodos en reconciliación VIVA, 87 categorías y 278 campos profesionales. No son capacidades ejecutables. Mantener cuarentena de identidades homónimas y conservar corpus.

CODE: Sandbox 37221d68 (54 commits sobre main), IADev ea8afe5c (22), Ciberseguridad 5d48121a (12), WebStudio 913e4c79, IAMotion TYPO-MOTION 627f3167 (185). Cifras aportadas, no pruebas superadas. Proteger TYPO-MOTION hasta reconciliar contratos. Ver [capacidades](06-CAPACIDADES.md).

Estados válidos por unidad: diseñado, código publicado, verificado en SHA, operativo en entorno. Nunca inferir los dos últimos de los primeros. Actualizar solo este documento con cambios de estado y enlace a evidencia; no mantener otro status duplicado.
