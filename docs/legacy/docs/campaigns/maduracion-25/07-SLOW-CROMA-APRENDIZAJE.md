# Corte 07 — Slow, CROMA y aprendizaje
2026-12-23. Lectura estática, NOT_RUN. SHA de blobs. No acredita configuración efectiva.
## 15 Slow
v2/slow.ts blob ffa2ed211cb4d791f0507ac6368d053346fc10a4.
- L239–270: claim durable SKIP LOCKED, fence, máximo cinco intentos, monitor cada 100 ms. Medir carga y recuperación.
- L274–315: contexto y salida limitados a 32000 bytes cada uno; evidencia resuelta, origen verificado, digest de contexto y output, checkpoint antes de clasificación; rechazo de evidencia fabricada.
- L317–336: clasificación opcional con timeout 500 ms, fallback rules con causa explícita; valida refs y digest. Medir tasa de fallback y latencia real JEV.
- L338–362: captura Thought kernel y evento card en transacción; card privada, señales iniciales relevance .5, confidence 0, novelty .5, urgency 0, contradiction 0. Investigar consumidores de annotation y actualización de señales; no concluir desconexión sin seguir projector.
- L363–386: candidato longitudinal solo con skill y origin y cuerpo <=4000 caracteres, delta serializado <=16000, memoria semántica propuesta, authority none. No muta anchors. Medir tasa de candidatos omitidos y promoción posterior.
- L390–405: errores terminales explícitos, backoff exponencial, saturación/cuota no consume intento; cuota reprograma a medianoche UTC. Verificar métricas y fairness.
## 16–18 Observación y skills
v2/slow-observation.ts blob 7c977b14cd946c5f4d4828afddf6eb38282629d3.
- L29–49: turno completado con recibo, evidencia humana, selección de skill por texto, guía/version/digest congelados en job; documentos opcionales. No ejecuta acciones.
- L51–89: observación de card/memory activa requiere recibo autorizado, propietario y revisión; excluye runtimeOutcome, slow:/outcome:/hint:, hipótesis/unknown/contradicted. Protege contra bucles; evaluar si limita revisión de hipótesis y aprendizaje de resultados por esta ruta (pueden existir otras).
## 05–06–10 Ontología
chromatic/card-ontology.ts blob 4aa04bdca6b4a6433605efdc1d13f978ed0d17cf; ontology-registry.ts blob 55534209ad4080d24fd048d8dae37b44ddfbc9fb.
- Aprobación founder-20261116-card-ontology-001 ligada a digest, registro durable y revocación. Bootstrap no permite nueva aprobación por modelo.
- annotate valida refs/digest, conserva assessments Slow y rules/JEV con versión y fecha, abstención null si no hay evaluaciones, resolveCardAssessments, review proposed.
- Investigar resolución de desacuerdo, consumidores reales de polos/dimensiones y relación con ranking. No confundir anotación con dinámica cromática activa.
## Siguiente
Localizar worker real (v2/worker.ts devolvió 404), proveedor JEV, projector, selector longitudinal y consumidores de annotation. Medir cobertura del ciclo turno→Slow→card→memoria→atención→Fast, fallback, coste, aprendizaje y revocación. Sin cambios de código ni main.
