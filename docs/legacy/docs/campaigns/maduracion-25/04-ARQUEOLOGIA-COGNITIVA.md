# Corte 04 — Arqueología estática de cognición V2
2026-12-23. Lectura directa de archivos en campaign/maduracion-25. Identificadores siguientes son SHA de blob, no commits. Pruebas NOT_RUN. No se acredita montaje, rendimiento ni regresión. Las hipótesis de impacto no son bugs reproducidos.

## 11 Memorias — memory.ts (b55c8a903ee048862f63a0dd79562cd692a88a16)
- L1–69: FiveMemories reutiliza journal/proyecciones; autorización, evidencia scoped, revocación, conflicto de propuesta, digest idempotente. Repetir fuente no renueva grant. Recibos de runtime no acreditan efecto externo. SOP step puede producir episódica/procedimental; action/task episódica.
- L75–84: semanticFromCard conserva referencia y epistemología; verified_fact pasa a reported_fact en derivado; cuerpo 2000 caracteres con indicador truncated.
- L86–99: autobiographical máximo 20 episodios de entrada, dedupe, orden temporal determinista, resumen 240 caracteres por episodio, digest por actor/política/revisiones. Hipótesis: fragmentación autobiográfica longitudinal; medir cobertura, no ampliar ciegamente.
- L102–125: reportedPattern consulta 100 memorias procedimentales, resuelve evidencia, reutiliza firmas/Jaccard, propone hipótesis de patrón de dos operaciones; no publica SOP ni autoridad.
- L127–151: failureLesson conserva firma hash de error, causa/corrección/efecto desconocidos; evita exponer texto sensible. Hipótesis: firma exacta no agrupa causas similares; no confundir similitud con causa.
- L153–168: working TTL 1000–3600000 ms, recall consulta hasta 2000 filas filtradas por kind/política/tiempo/publicOnly. Verificar paginación y coste de resolución.
## 12–14 RAG — rag.ts (abdce7df41ad871b7c199798e01a3eef99c38689)
- L8–39: sourceVersion vincula id/revisión/contentDigest/indexedAt/updatedAt/status/generation. valid comprueba actor, scope, pins, autorización, versión indexed y revocación antes/después.
- L40–69: prepareProfessional fija publicación, digest, revisión de activación y recibo; revalida publicación en cada lectura. No confundir pin con permiso.
- L70–100: fragmento publicado como memoria semántica reported_fact privada; título 160 caracteres, cuerpo 4000, ID incorpora versión y política. Revisar pérdida de información y citas exactas.
- L102–129: prepareSource permite preparación por documento; no confundir límite de búsqueda con límite total de ingestión.
- L130–192: búsqueda general/profesional top 5, mezcla ordenada por score y recorte a cinco, degraded explícito. Hipótesis: scores de retrievers no necesariamente comparables, pérdida de evidencia complementaria. Medir recall@5/10/20, diversidad, latencia, coste, abstención y revocación.
## 07–08 Atención/contexto — attention.ts (d8ee3f32a61bec1e9b43f0d744030541a4e1a5b3), context.ts (fa9cf7ee24b9e81607b12cf1f09349e633e93df3)
- attention.ts L37,56–58: reutiliza contextScorer y snapshot; select maxRefs por defecto 50.
- context.ts L64–88: ranking = 0.5 relevancia + 0.3 urgencia + 0.2 novedad + número de palabras de consulta presentes por substring, multiplicado por feedback 0.5–1.5 solo en memorias de recibo con vínculo task/sop. Hipótesis: coincidencias léxicas dominan señales, palabras cortas y consultas largas sesgan. Medir contra ranking semántico y normalización; no afirmar fallo sin corpus.
- L157: presupuesto cuenta bytes UTF-8 como cota conservadora, no tokens reales. Medir infrautilización por idioma/modelo.
- L328: candidatos no documentales Math.min(200,maxRefs*8)+1 con query enviada al store; no afirmar que son exclusivamente recientes sin leer storage.latest. Verificar selección SQL y axiomas antiguos.
- L346–371: longitudinal hasta 1/4 presupuesto, consulta 500 caracteres, límite 40; documentos hasta mitad, descontando narrativa. Evaluar presupuestos adaptativos por intención.
- L381–409: omite registros que exceden presupuesto, digest y truncated. Medir starvation de registros largos.
- L416–442: prepared por defecto 4000/10; si longitudinal.resolveSegment existe vuelve a getSnapshot; de otro modo examina hasta cinco snapshots por consulta y revalida feedback, presupuesto, generación y watermark. Hipótesis: menor reutilización con longitudinal montada; medir TTFT y consultas DB.
- L458–483: revalidación de presupuesto, digest y segmentos. Preservar garantías.
## 09 Grafo — graph.ts (8ff27b0bfef18037feb67896fbdd528073f74414)
- L32–92: profundidad 0–3, máximo 250 aristas examinadas, 50 por nodo (consulta 51 para detectar truncamiento), 50 nodos. Solo derived_from se acepta en traversal de evidencia; otras relaciones marcan truncated. Verifica nodos, revisiones, pruebas y revocación antes de devolver authority:none. Hipótesis: ontología rica no equivale a traversal relacional rico.
- L95–114: evidencePulseReport un salto, 1–5 refs, default 3, solo card/memory sin runtimeOutcome.
- L116–168: capas descriptivas representation y professional-organization separadas, digest/revisión/publicación, hasta 50 resultados; relaciones parent/peer sin autoridad. No fusionar capas indiscriminadamente.
## 24 Próximas pruebas y decisiones
Prioridad: leer storage.latest y retriever real engine/rag.ts; seguir montaje runtime/knowledge/longitudinal y consumidores Fast. Medir consultas SQL por snapshot, corpus antiguo/reciente, recall, coste de revalidación, bytes vs tokens y calidad de grafos. Preservar aislamiento, procedencia, límites y fail-closed. No sustituir módulos por otro framework. No modificar código ni main.
