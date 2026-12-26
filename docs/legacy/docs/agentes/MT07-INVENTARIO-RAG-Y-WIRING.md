# MT07 — Inventario inicial de fuentes y punto de conexión RAG
Estado: manifiesto editorial de candidatos, no bindings, no ingesta, no permisos. Tenant previsto agntia. Fuentes originales preservadas. Los SHA siguientes son blobs verificados en MT01, no revisiones de publicación ni sourceIds.
| Identidad | Fuente original | Blob | Clasificación candidata |
|---|---|---|---|
| agntia-laia | docs/legacy/docs/LAIA/system-prompt-v0.1.md | fded3cfba1916f18f988e71782e3d776916b4f66 | identidad editorial; no recuperar como instrucciones privilegiadas |
| agntia-laia | clientes/agntia/personas/laia/training/meetings/001-2026-11-30-first-creation-meeting.md | 6ac69a237e6370a91e3e0239c9653ac7869f443d | conversación mixta; extraer decisiones founder verificadas, no indexar indiscriminadamente |
| agntia-laia | docs/operaciones/agentes/laia/README.md | 68bf10824553d1e19f2d7b02a18ec1f9774baa04 | mandato profesional candidato |
| agntia-marcos | clientes/agntia/personas/marcos/projects/02-venture-studio/00-CONVERSACION-INTEGRA.md | c8a5907df095934c53c5bd65830dd049432e45d3 | conversación mixta; separar hipótesis y decisiones |
| agntia-marcos | docs/operaciones/agentes/marcos/README.md | fa8e8c09600ba6dfa1bc08273adc0edff4f68632 | mandato profesional candidato |
| agntia-pedro | docs/operaciones/agentes/pedro/README.md | 88ac49e4443a6a9b9916caa69a64c96b02728ad8 | mandato profesional candidato |
| agntia-antonio | docs/operaciones/agentes/antonio/README.md | 8a2f86c214a03a997f615eb78f70520b42251b80 | mandato profesional candidato |
| agntia-juan-gestoria | docs/operaciones/agentes/juan/README.md | ff645063a6ed4516e8ae0280299099dfe4f82603 | mandato profesional candidato |
| agntia-juan-gestoria | clientes/agntia/personas/juan/01-identidad.md | 88f75787389b707c1d17ddfda527de232e981f1e | cuarentena narrativa, homónimo financiero; no binding |
| agntia-ana-publicista | clientes/agntia/personas/ana-publicista/MASTER-PROMPT.md | da3c0be7dc424a182faaee1e6ad5629d534cdea2 | instrucción editorial y proyectos mixtos; separar |
| agntia-ana-publicista | docs/operaciones/agentes/ana/README.md | d0d482c4522fc8084e76ce1128001f468639ed08 | mandato profesional candidato |
| agntia-carla | clientes/agntia/personas/carla/knowledge/BRAND-VOICE.md (rama dogfooding/carla-community-manager; copia en expediente) | 3f05788e49a75cfa2140247fcb4554e216eb81bc | criterios profesionales candidatos |
| agntia-carla | clientes/agntia/personas/carla/knowledge/SYSTEM-PROMPT-EDITORIAL.md (misma rama histórica) | 5cff38039ba0e52e902c3df29a3270f04829a950 | especificación editorial; no elevar a instrucción privilegiada |
| agntia-carla | clientes/agntia/departamentos/branding-redes/06-campanas/launch-2026-12/00-MANDATO.md (misma rama histórica) | a7d9843849a4e161ac78a6aef2677d584f9beac5 | proyecto candidato |
Para cada fuente: verificar commit/ruta/blob, revisar vigencia y clasificación, aprobar alcance, indexar mediante servicio existente, registrar sourceId/version y vinculación autorizada antes de declarar knowledgeRefs. No usar blobs como sourceIds. Los expedientes MT01/MT02 son candidatos editoriales, no hechos operativos ni aprobación. Inventario inicial de 14 fuentes, no corpus exhaustivo.
## Punto de conexión real
runtime.ts blob 1a5115f9742cce77be282caa876480e63729f3eb líneas 313–359 resuelve principal humano y persona autorizada/publicación; 364–375 admite turno humano; 377–382 genera query con temas y snapshot preparado; 473–478 incorpora snapshot y perfil; 497 registra prompt. No llama prepareProfessional. context.ts blob 76743b58fb3a4fb5c494238a57aa95222bd9433a líneas 323–348 conserva Fast sin embeddings ni RAG externo. cognition-v2-routes.ts /rag/prepare usa prepare(actor,query) general, no profesional. slow.ts blob 3baab99cae88581c81e0d51a70bfac1118c9fee0 líneas 269–287 resuelve evidencia preparada, no selecciona referencias departamentales.
## Riesgo de aislamiento
El principal de RAG preparado es el humano autenticado. IDs de referencia se derivan de tenant, actor humano, fuente y versión. No incluyen identidad departamental. Una fuente preparada para A podría competir en un snapshot general del mismo humano al conversar con B si no hay filtros adicionales. No se afirma fuga real: requiere prueba de integración. No cambiar actorId por personaId ni introducir una mente persistente. Necesitamos que selección/serving comprueben ámbito profesional y publicación vigente, incluso en cache/replay. El topic supplement es señal de relevancia, no filtro.
## Siguiente implementación mínima
Localizar port autorizado para bindings, definir scope de snapshot profesional sin romper snapshots generales, prueba A/B/A con misma identidad humana, mismo tenant y fuentes disjuntas; comprobar revocación y reindexación. Preparación fuera de Fast, con publicación revalidada, sin inventar permisos. No conectar prepareProfessional indiscriminadamente al chat. Sin cambios de runtime ni DB en este MT.
