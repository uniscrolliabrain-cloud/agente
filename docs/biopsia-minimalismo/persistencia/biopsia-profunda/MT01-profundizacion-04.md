# MT01 — Profundización 04: empresa, documentos y capacidades
Base c783baed391d7df8bb1568dbeaee0a914629a8f6. Inspección estática, sin modificaciones funcionales. Rutas relativas a apps/server/src. Los límites de Store.list son 1000 salvo override; los riesgos de integridad requieren fixture reproducible.

| ID | Prioridad | Evidencia | Diagnóstico |
|---|---|---|---|
| DB-069 | P0 | engine/business/graph.ts:389-422 | Cardinalidad de relaciones comprobada sobre lista de 1000 y filtro JS; relaciones antiguas fuera de límite pueden violar one-to-one/one-to-many aun con transacción. |
| DB-070 | P0 | engine/business/graph.ts:220-237 | Borrado de entidad recorre lista truncada de relaciones y elimina individualmente sin transacción explícita en método; riesgo huérfanos y borrado parcial. |
| DB-071 | P1 | engine/business/graph.ts:425-450,216-217 | Neighborhood trae entidades/relaciones completas (acotadas implícitamente), recorre todas por nivel y puede devolver grafo incompleto. |
| DB-072 | P1 | files.ts:222-279 | Importación con UUID nuevo aun si bytes idénticos; hash usado para integridad de intent, no dedup global. Archivos texto duplican contenido en disco y chunks JSON con embeddings; ingesta por fila y catch silencioso puede dejar parcial. No atribuir bytes del disco a Supabase. |
| DB-073 | P1 | files.ts:320-340 | Fill PDF lee 500 artifacts para dedup por parentId/source; no incorpora valores del formulario en clave, puede devolver resultado incorrecto al cambiar valores, duplicados concurrentes y antiguos fuera del límite. |
| DB-074 | P0 | rag-routes.ts:22-52; db.ts Store.list | GET sources recupera hasta 20000 chunks completos (incluidos texto y vector pese al tipo TS reducido) para agrupar por fuente; además recupera hasta 20000 registros rag-sources. Truncamiento distorsiona conteo. |
| DB-075 | P1 | threads-routes.ts:169-225; engine/response-revisions.ts:21-32 | Revisión de presentación guarda originalContent y cada contenido completo; toda serie del hilo reescrita por edición, hasta 2 MB; CAS transmite también estado anterior completo. Hasta 100 revisiones por mensaje. |
| DB-076 | P1 | threads-routes.ts:377-386; engine/cognition/v2/human-turns.ts:62-83 | Borrado del hilo elimina tres categorías y vínculo de automatización; no se observa revocación/retención cognitiva en esta ruta. Trazar política integral antes de afirmar datos huérfanos o borrado incompleto. |
| DB-077 | P1 | company-routes.ts:145-178 | Inicialización 64 páginas con autorización por página y una inserción por página; PUT guarda y devuelve bloques completos, no delta. Tiene guard de concurrencia y GET read-only, preservar. |
| DB-078 | P1 | company-routes.ts:181-220 | Bundle activo y copia histórica completa por revisión. Diseño de auditoría intencionado; medir repetición de IDs y ausencia/presencia de lifecycle global. |
| DB-079 | P1 | engine/agents/personas/actor-knowledge.ts:65-118 | Cada lectura profesional recupera seis JSON completos (context, instance, publication, staged, head, receipt), reparsea y canonicaliza; persona completa está en instance y plan (igualdad exigida). Confirmar frecuencia de invocación por turno y ahorro posible sin debilitar autoridad. |
| DB-080 | P1 | engine/capabilities/domain-publication.ts:58-80 | Lee publicación, bundle e histórico completos dos veces para detectar cambio de digest; medir coste de validación y snapshots, mantener consistencia. |
| DB-081 | P1 | engine/agents/personas/activation.ts:157-182 | Cambiar activación reescribe instance con persona completa, contexto profesional completo, head y añade receipt; amplificación de escritura y almacenamiento histórico. |
| DB-082 | P1 | engine/sop-triggers.ts:163-196 | Follow-up recupera conjunto de seguimientos, filtra abiertos, lee correo completo y busca respuesta por seguimiento; límite implícito puede ocultar coincidencias. |
| DB-083 | P0 | engine/service.ts:1880-1896 | Pausar objetivo recupera 1000 tareas y filtra después; tareas antiguas fuera del límite no se pausan; errores control se silencian y goal se guarda paused. Comentario afirma transacción pero método no la abre. |
| DB-084 | P1 | engine/service.ts:1985-2065,700-713 | Refresh ideas periódico usa workspace.snapshot (Google, caché y múltiples colecciones) aunque necesita correo/tareas/objetivos; escaneo truncado para detectar completadas y retirar ideas, coste ocioso y duplicados potenciales. |
| DB-085 | P1 | engine/rag.ts:466-474 | sources carga 20000 metadatos completos y reordena; removeSource sí borra chunks y fence transaccionalmente: hallazgo positivo, no afirmar falta de borrado RAG. |

## Resultado
85 entradas acumuladas, con solapamientos y riesgos pendientes. DB-069/070/083 son especialmente graves por impacto en invariantes, no solo latencia. No se ha ejecutado fixture, medido Supabase ni cambiado Fly. El MT01 continúa abierto.
