# 03 — Segunda pasada: composición real, semántica de actividad y configuración

**Base:** `32e570357beeaf38443f8cabdd5253b46bd529e6`  
**Tipo:** ampliación de inspección estática. No se ejecutó código.

Esta pasada se centró en el wiring de `app.ts`, el registry de capacidades, la ruta de conversación, el timeline de Cognition y el composer de chat. Se han contrastado también notas históricas para no reabrir como bugs defectos que ya parecen corregidos.

## Hallazgos adicionales

### H31 — El chequeo de ontología valida contra tenant `default` aunque el catálogo que lee es global [D/C, P1]

**Evidencia:** `apps/server/src/app.ts`, bloque `ONTOLOGY_VALIDATE_WIRE_V1`: obtiene `agent.capabilities.list()` y llama a `validateAgainstMetamodel` con `tenantScope: "default"`, `entityKinds: []` y `relationKinds: []`. El bloque captura cualquier error, lo registra con `console.warn` y continúa el arranque.

**Problema:** el log “ontología validada” no certifica el dominio activo de Agntia. Valida un conjunto global de capabilities bajo scope literal default y sin inventario de entidades/relaciones. Además, el fallo no afecta readiness ni bloquea el uso del runtime. El resultado es más cercano a una comprobación parcial de vocabulario que a una validación de dominio del tenant.

**Fix:** convertirlo en un diagnóstico explícitamente parcial o sustituirlo por validación por tenant sobre el bundle publicado y sus entidades/relaciones reales. Publicar resultado estructurado (tenant, bundle digest, cobertura, errores) en health/readiness. No anunciar validación completa si solo se han validado capability IDs.

**Pruebas:** bundle Agntia, bundle vacío, vocabulario incompatible, entidad/relación desconocida, fallo de lectura y tenants con bundles distintos. Asegurar que un resultado parcial no se presenta como certificación.

### H32 — La carga de ontología está fijada al directorio `default` y no se vincula al tenant configurado [D/C, P1]

**Evidencia:** en el mismo `apps/server/src/app.ts`, `ontologyPath` se construye con `AGENTE_CLIENTS_DIR ?? "clientes"`, seguido de `"default/ontology.json"`. Se parsea el JSON y el error se captura con warning; no se ve selección por tenant en este bloque.

**Problema:** en una arquitectura donde las ontologías son parte del dominio de cada tenant, el arranque puede cargar una ontología distinta de la publicada/activa para Agntia o no cargar ninguna y seguir con normalidad. No afirmo que este archivo sea la fuente autoritativa del dominio: precisamente no queda enlazado aquí con el bundle publicado ni con el resolver tenant-scoped.

**Fix:** eliminar la ruta fija de este chequeo o resolver el artefacto por `tenantId + publicationDigest` desde el mismo sistema que resuelve el bundle. Si la carga es solo legacy/diagnóstica, renombrar el log y aislarla de cualquier claim de validez del dominio.

**Pruebas:** dos tenants con ontologías distintas, default ausente, digest cambiado, archivo corrupto y publicación nueva sin reinicio.

### H33 — El timeline de cognición es un feed de “análisis recientes”, no un timeline del turno actual [D/R, P2]

**Evidencia:** `apps/web/src/components/chat/CognitionTimeline.tsx` consulta `/api/cognition-v2/journey?after=...` con cursor local iniciado en cero. No envía `threadId`, `turnId` ni `correlationId`. `ChatOptions.tsx` lo monta dentro de las opciones del chat y recalcula `refreshKey` con threadId, número de mensajes y streaming.

**Problema:** cambiar de hilo reinicia el cursor y vuelve a leer el journey accesible al actor, pero no filtra por el hilo actual. El texto “Tus análisis recientes” es compatible con un feed personal/global; no sería correcto interpretarlo como evidencia de lo que ha ocurrido en la conversación abierta. El `refreshKey` puede sugerir un vínculo causal que la petición no establece.

**Fix:** elegir explícitamente una de dos semánticas:
- Mantenerlo como feed personal de análisis y moverlo a una superficie de actividad personal, quitando la falsa dependencia de threadId; o
- Convertirlo en timeline de turno y exigir `tenantId`/actor resueltos por servidor más `threadId`/turn correlation autorizados, con cursor por stream.

No mezclar ambas vistas.

**Pruebas:** dos hilos simultáneos, actividad de otro hilo, actividad tardía, cambio de persona y paginación/reconexión. La vista de turno nunca debe atribuir eventos globales al hilo activo.

### H34 — El polling del timeline mantiene una suscripción independiente de la actividad conversacional [D, P2]

**Evidencia:** `CognitionTimeline` gestiona su propio `setTimeout`, visibilidad de documento, conectividad, cursor y reintentos (1–3 segundos), mientras que `useChat` y las vistas del chat mantienen sus propios ciclos de actualización.

**Problema:** no hay un coordinador de frescura compartido. El timeline puede seguir consultando mientras la conversación está idle, y abrir/cerrar opciones monta/desmonta el feed. No es un fallo de consistencia del ledger, pero añade solicitudes y cursores independientes que complican el estado observado.

**Fix:** si se mantiene el feed, usar un único ActivityFeed client/store compartido por tenant/sesión, con un cursor por stream, deduplicación por eventId y polling de respaldo adaptativo. Si el panel no está visible, pausar salvo que exista una necesidad explícita de notificación.

**Pruebas:** múltiples paneles abiertos, dos pestañas, hidden/online/offline, reconexión y eventos fuera de orden.

### H35 — El diagnóstico de ontología es fail-soft sin estado de degradación consumible [D/C, P2]

**Evidencia:** ambos bloques de ontología de `app.ts` capturan excepciones y escriben `console.warn`; el bloque de health profundo inspeccionado no incorpora un resultado tipado de validación ontológica.

**Problema:** operadores y UI no pueden distinguir “dominio validado”, “validación parcial”, “no cargado” y “falló”. El silencio funcional mantiene el proceso vivo, pero también elimina una señal útil de incoherencia.

**Fix:** exponer un estado diagnóstico no autoritativo y no sensible: `not_configured | partial | valid | invalid | stale`, con tenant, digest y timestamp. La política de arranque decide por perfil si es warning o gate. Nunca convertir el estado diagnóstico en permiso de ejecución.

**Pruebas:** health/liveness separados, fallo de fichero, mismatch de digest, validación parcial y bundle correcto.

## Correcciones de precisión respecto a la primera pasada

1. **Composer/borrador:** el código actual de `ChatComposerUX` documenta `onSend` como boolean/void y conserva el borrador cuando devuelve `false`. `deliver()` limpia el borrador solo si no recibe false. Por tanto, la observación histórica de “limpia siempre antes de admisión” no se debe registrar como defecto actual de este composer.
2. **CognitionTimeline:** la ausencia de `threadId` no es automáticamente un bug: el componente se titula “Tus análisis recientes”. El hallazgo es semántico: no se debe presentar como evidencia causal del hilo actual.
3. **Persona en Kernel:** se mantiene la separación intencional entre actor humano y persona presentada. El fix no consiste en pasar `personaId` directamente como actor; se requiere una delegación autorizada y explícita.
4. **LLM verifier:** la protección estricta encontrada en el código actual se mantiene; el antiguo bug de coerción no se reabre.
5. **Capability registry:** la protección contra colisiones y las copias defensivas están presentes; no se reabre el hallazgo histórico de sobrescritura silenciosa.

## Recomendación añadida

Antes de rediseñar pantallas, corregir la semántica de los datos que la UI consume. Un diseño minimalista no puede compensar un feed sin alcance, una validación de ontología parcial presentada como completa o una fuente de tenant que no identifica el bundle exacto.

La UI debería renderizar tres cosas y solo tres: **qué turno es**, **qué estado está acreditado**, **qué evidencia autorizada lo demuestra**. Todo lo demás se abre bajo demanda.
