# Cognition Realtime — arqueología complementaria C10–C13

Fecha: 2026-12-17. Complemento independiente al RECAP-PARA-CLAUDE.md, que permanece intacto. Auditoría estática de main; no se han ejecutado pruebas ni benchmarks.

## Patrimonio previo recuperado

Directorio: `docs/legacy/docs/auditoria-integral-30-angulos/03-harness-conversacional/campanas-redisenio-v2/`.

- C10-CONTEXT-SERVING-FACADE-SNAPSHOTS-DELTAS-REFERENCIAS.md: fachada única, snapshots autorizados, presupuestos, deltas vinculados a base y revisión de política, invalidación, deadlines y caché segura.
- C11-FAST-SLOW-APIS-INDEPENDIENTES-LATENCIA-STREAMING.md: carriles independientes, backpressure, correlación causal, fallback seguro y medición de latencia.
- C12-PRESENTER-UX-STREAMING-ESTADOS-SVG-ACCESIBILIDAD.md: eventos de fase, deltas, recibos y finalización; comunicar estados reales, no progreso ficticio.
- C13-ANAM-AVATAR-VOZ-REALTIME-INTERRUPCIONES-SESIONES.md: prewarm por sesión, transcripción parcial/final, cancelación por epoch y separación entre reproducción y operaciones empresariales.

Son documentos de diseño históricos, no evidencia de implementación completa.

## Código vivo recuperable

`apps/server/src/engine/cognition/v2/context.ts`:

- L211–215: singlePass comparte comprobaciones dentro de una operación.
- L239–318: selección, autorización y persistencia de snapshots.
- L323–348: prepared/prepareOnce, recuperación de snapshot por consulta y presupuesto, revisión de generación, watermark y feedback.
- L335: cuando existe resolveSegment longitudinal se construye un snapshot nuevo; estudiar su impacto antes de optimizar.
- L350: readSnapshot para comprobar vigencia.

`tests/cognition-v2-context-cache.test.ts` L8–24: prueba existente para reutilización por consulta, invalidación y separación entre actores. No se ha ejecutado.

## Consecuencia arquitectónica

No crear otra caché cognitiva independiente ni otro Context Serving. Extender el existente con preparación anticipada y cancelable, reutilizando su selección y validación. Separar artefactos especulativos efímeros de snapshots definitivos y evitar persistir borradores. La coincidencia semántica entre borrador y mensaje final no concede autorización: comprobar consulta definitiva, actor, tenant, propósito, interlocutor, dependencias y revisión de política.

C10–C13 ya anticipaban partes importantes del proyecto. La novedad de Cognition Realtime consiste en combinar preparación durante la entrada humana, Express opcional y relevo semántico trazable.

## Secuencia experimental propuesta

1. Baseline: medir Fast actual con caché fría/caliente, consultas SQL, preparación, primer token y primera información útil.
2. Hot context: anticipar lo estable al abrir hilo; conservar validación y revocación.
3. Pre-Slow: recuperación de solo lectura por revisiones de borrador, cancelación y presupuesto. Sin efectos ni memoria permanente.
4. Express: una invocación corta opcional con contexto mínimo autorizado; Fast prepara contexto concurrentemente y recibe el texto publicado como prefijo antes de generar la continuación.
5. Evaluar carrera especulativa solo tras certificar el relevo básico; evitar concatenar respuestas independientes sin reconciliación.
6. Voz: reutilizar fencing por epoch, distinguir recepción del servidor y reproducción efectiva.
7. Certificación: aislamiento, cambios de permisos, cancelación, cambio de interlocutor, caídas, replay, duplicados, contradicciones, p50/p95/p99 y coste.

Sin modificaciones de código hasta evaluación independiente de Claude.