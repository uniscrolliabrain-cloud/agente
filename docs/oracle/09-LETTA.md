# 09 — Letta, persistencia y metacognición

TRAINING ya documenta referencias de Letta, MemFS, bloques de memoria, compactación, dreaming, estado persistente y skills. ORACLE hereda esa investigación, no la repite como infraestructura autónoma. Leer docs/training/README.md en TRAINING (SHA 608b3344dc139f4d4141c80d68d3f5c7cb78bb96). Las referencias upstream allí listadas son antecedentes; en esta preparación no se han vuelto a auditar su código ni licencias actuales.

## Adaptación a nuestro estilo
| Patrón a estudiar | Adaptación candidata |
|---|---|
| Identidad con estado persistente | Canon del Oráculo, revisión y continuidad en personas/memorias nativas |
| Memory blocks / read-only | Proyecciones de cards y contexto con permisos; canon protegido |
| MemFS/Git | Artefactos editoriales y patrones no sensibles, diffs y rollback; nunca conversaciones privadas en Git |
| Recall/compaction | Atención, snapshots y referencias a evidencia, medición de pérdida |
| Dreaming | Observer + Slow proponen consolidación, revisión y metacognición bajo cuotas |
| Shared memory | Catálogo transversal aprobado; no leer memorias de tenants por compartir actor |
| Skills aprendidas | Propuesta a SOP Factory, pruebas y registro; no autohabilitación |

No copiar harness con herramientas autónomas hacia Fast, no importar autoridad de edición de memoria a prompts, no sustituir kernel ni runtime. Portabilidad de identidad no significa comportamiento idéntico entre modelos.

## Trabajo de investigación futuro
Fijar upstream SHA y licencia/NOTICE por archivo, localizar símbolos, dependencias, storage, borrado, aislamiento, tests, modos cloud vs local. Comparar equivalentes nativos y usar prototipo aislado con fixtures. Medir recall, grounding, coste, coherencia, corrección, restart, revocación y migración de LLM. Clasificar hallazgos como patrón, código adaptable, dependencia justificada o descartado. Compartir dossier con TRAINING; si su implementación nativa satisface la necesidad, no incorporar Letta. No elegir versión o licencia definitiva antes de inspección.

## Metacognición y continuidad
El Oráculo puede identificar huecos, contradicciones, falta de vigencia y temas de interés. No se autoatribuye capacidad ni certeza. Slow propone revisiones y experimentos; el runtime ejecuta trabajo aprobado y mantiene un ledger. La identidad conserva propósito, método y canon editorial, no acceso perpetuo. Si una fuente pierde permiso, se excluye incluso de respuestas retrospectivas salvo base autorizada distinta. La memoria persistente debe poder corregirse y revocarse.

