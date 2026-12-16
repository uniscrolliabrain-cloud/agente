# Recuperación temática — Arquitectura cognitiva y continuidad

Fecha: 2026-12-16. Contraste estático sobre la rama de curación. No se han ejecutado pruebas ni verificado configuración de producción.

## Fuentes

- [MASTER conversacional](../docs/auditoria-integral-30-angulos/03-harness-conversacional/00-ARQUITECTURA-COGNITIVA-CONVERSACIONAL-MASTER.md), blob f75c2fa6: dos circuitos, contexto preparado y separación de autoridad.
- [Tarjetas, atención y memorias](../docs/auditoria-integral-30-angulos/03-harness-conversacional/01-TARJETAS-RAC-RAG-ATENCION-MEMORIA.md), blob eb257acc: diseño incremental, vigencia y presupuestos.
- [Mapa Cognition V2](../docs/implementation/cognition-v2/IMPLEMENTATION-MAP.md), blob da79456b: fotografía histórica de consumidores C01–C15.

## Contraste con código

| Componente | Evidencia actual | Límite |
|---|---|---|
| [ContextServingFacade](../../../apps/server/src/engine/cognition/v2/context.ts) (76743b58) | Selección autorizada antes del ranking; exclusión de thought_ref y entity_ref; límites, referencias, revisión, digest, watermark y revalidación | No garantiza latencia determinada ni disponibilidad universal |
| [GlobalAttentionWorkspace](../../../apps/server/src/engine/cognition/v2/attention.ts) (d8ee3f32) | Vista attention-v2.3 vinculada a snapshot, identidad, revisión y puntuación; replay recalcula y comprueba digest | Atención no es autoridad ni prueba de verdad |
| [FiveMemories](../../../apps/server/src/engine/cognition/v2/memory.ts) (b55c8a90) | Propuestas privadas con referencias y protección contra conflicto/revocación | Un informe runtime no certifica efectos externos |
| [PreparedRagContext](../../../apps/server/src/engine/cognition/v2/rag.ts) (735097d5) | Recuperación fuera de Fast, fuente indexada, versión fijada, verificación previa y posterior | Una referencia profesional declarada no constituye permiso |
| [Contratos V2](../../../packages/domain/src/cognition-v2.ts) (287d0910) | Identidad, visibilidad, estados epistémicos, cinco clases de memoria y referencias | No confundir esquema con activación real |

## Ciclo de contexto

El código conserva la idea de separar preparación cognitiva e interacción. El servicio prepared puede reutilizar un snapshot compatible con consulta, actor, revisión de política, presupuesto, generación de fuente, watermark y pesos de feedback. Cuando no puede reutilizarlo, selecciona datos locales acotados; no invoca Slow, embeddings ni RAG externo en ese camino de arranque frío. Con resolución longitudinal habilitada, toma la vía de selección nueva.

Los valores por defecto observados son 4.000 tokens y 10 referencias en prepared; las instantáneas nuevas caducan a los 60 segundos. Son valores de esa función, no presupuesto universal del prompt ni SLA. Los segmentos entregados están marcados como untrusted_data. Ante CONTEXT_CHANGED_RETRY se reintenta hasta cinco intentos con espera incremental; si persiste, falla cerrado. La documentación histórica de tarjetas de aproximadamente 1.000 tokens no fija estos valores.

## Cinco memorias

| Clase | Materialización observada | Precaución |
|---|---|---|
| Episódica | Eventos de tarea, acción y pasos admitidos como informes de runtime | effectConfirmation: not_established |
| Procedimental | Pasos SOP completados con identidad y payload válidos | No es código SOP ejecutable |
| Semántica | Derivación de card autorizada; patrones y lecciones propuestas; RAG preparado | Una síntesis de hecho verificado pasa a reported_fact, conservando atribución |
| Autobiográfica | Agrupación ordenada de episodios autorizados, hasta 20 entradas de entrada | No equivale a experiencia subjetiva |
| De trabajo | Registro temporal con TTL de 1 segundo a 1 hora | No es conocimiento permanente |

Todas reutilizan el store de proyecciones y bus de origen. El recall vuelve a resolver las revisiones y comunica degradación por límite de consulta. Los patrones procedimentales repetidos se conservan como hipótesis sin autoridad y las lecciones de error usan firmas sin declarar causa raíz ni corrección confirmada.

## RAG profesional

El puente profesional exige publicación, digest, revisión y recibo de activación válidos. Los pins fijan fuente y versión. Antes del top-K restringe el conjunto de fuentes elegibles, y vuelve a comprobar publicación, identidad, generación, revisión y revocación. El resultado preparado es memoria semántica privada con procedencia documental, no una ampliación automática de permisos.

## Relaciones y diferencias históricas

- El ciclo Observe/Normalize/Relate/Attend/Interpret/Present/Publish/Inject/Expire/Audit es una descomposición conceptual, no una promesa de diez llamadas por turno.
- La taxonomía de tarjetas del anexo de noviembre es histórica. El manual 09 recoge por separado la ontología aprobada; no mezclar los dos catálogos ni expandir RAC sin fuente.
- El ledger de entrega, la inferencia Fast, la cola Slow y su montaje requieren una lectura específica posterior. No declarar aquí que todo el circuito está operativo.
- No convertir las pruebas propuestas en mandatos ni añadir infraestructura paralela.
