# Corte 05 — Almacenamiento, recuperación y memoria longitudinal
2026-12-23. Lectura estática de campaign/maduracion-25; SHA indicados son blobs. NOT_RUN. Hipótesis no equivalen a fallos reproducidos.

## 07–08–11 Storage
apps/server/src/engine/cognition/v2/storage.ts, c01f3ab505bfc8bbacdb88fddeeaa823118b74a5.
- L407–428: latest selecciona última revisión por ID, filtra revocación directa y dependencias, visibilidad, tipo, política, expiración y lifecycle; ordena por coincidencias substring y señales .5/.3/.2, desempate ID. Corrige hipótesis anterior: no es exclusivamente recencia. Sin query ordena por ID, no por fecha. Tope 2000.
- Tokenización SQL previa split /\W+/u no equivale a Unicode de contextScorer; evaluar español, tildes, duplicados y consultas largas.
- L386–406: documents usa hasta 24 términos únicos, normalización de tildes, rareza log(1+N/df), recupera todos los matches antes de top-k. No hay vector en esta fase. Medir cardinalidad, coste SQL y calidad.
- L319: presupuesto de dependencias 100 vistos/10000 cola; probar cadenas y revocación amplia.
- L181: batch proyector default 100. Medir backlog, no modificar garantías.

## 12–13 RAG real
apps/server/src/engine/rag.ts, 5e83d9f6b5c4add56e0423904b13c71402a41f10.
- L14–25: chunk 900 caracteres, overlap 120, dimensión 768, concurrencia 4, máximo 1000 chunks/fuente, página 100; configurables salvo concurrencia. L80–103: párrafos y corte de largos; verificar pérdida de contexto semántico y truncamiento de fuentes.
- L249–310: detección pgvector cacheada, dimensión comprobada, embeddings JSONB y coseno SQL, fallback si falla. No acreditar índice ANN por comentario; comprobar DDL/EXPLAIN.
- L358–387: recorte de chunks antes de embeddings, espejo nativo no autoritativo según comentario.
- L500–613: filtro de fuentes máximo 100, exclusión de professional: sin pins, embedding de consulta, registro por fuente, revalidación de texto/generación/revisión antes de retorno.
- L548–559: pgvector sin sourceIds retorna ranking vectorial, no híbrido. Puede retornar menos de k tras filtrado/revalidación; medir.
- L561–611: fallback paginado recorre corpus, acumula candidates, calcula IDF sobre candidatos y combina 0.7*coseno+0.3*BM25 normalizado. Paginación no limita memoria total de candidatos. Con sourceIds usa esta ruta aunque exista pgvector. Comparar planes, memoria pico, latencia, recall y consistencia entre motores.
- degraded señala ausencia de vector de consulta o pérdida de hits al revalidar; no necesariamente toda ausencia de embeddings de chunks o cambio de algoritmo. Verificar observabilidad.

## 13 Embeddings
apps/server/src/engine/embeddings.ts, 3a2486b4e8dbde7eb6ea7fcef9697160d4db1efc.
- Modelo por defecto text-embedding-004; base Google v1beta; variables globales de modelo/base, clave override por tenant con fallback global; máximo texto 10000 caracteres, timeout 15s, null por falta de clave/error/HTTP no OK.
- Hipótesis: misma dimensión no garantiza mismo espacio vectorial; verificar metadatos modelo/versionado en ingestión, migraciones y búsqueda. No asumir proveedor activo ni disponibilidad del modelo.
- Medir degradación, errores diferenciados sin secretos, latencia, coste, normalización y reindexación atómica.

## 11 Memoria longitudinal
apps/server/src/engine/cognition/v2/longitudinal/memory.ts, 3ca38f08ffb2cc1a3b39451ffd24280a3f6212f4.
- L238–289: query literal completa lower/strpos, máximo 500 caracteres, límite default 200 (1–1000), candidatos hasta min(4001,limit*4+1), recencia DESC. ContextServing llama con límite 40 (corte 04). Riesgo de perder paráfrasis y recuerdos antiguos; medir con corpus longitudinal.
- Verifica supresión, digest de segmento, fuente original, offsets y resegmentación; cache local por fuente, dedupe, prioridad 50, grupo narrative, mandatory false. Preservar procedencia literal.
- L341–347: packLongitudinalContext con presupuesto default 8000 y cuotas. Leer packer antes de proponer cambios.

## Siguiente
Censar montaje y consumidores Fast/Slow, packer longitudinal, DDL pgvector, conocimiento preparado, pruebas y métricas. Comparar búsqueda literal, léxica, vectorial e híbrida con corpus común; evitar nuevo motor. Sin cambios de código ni main.
