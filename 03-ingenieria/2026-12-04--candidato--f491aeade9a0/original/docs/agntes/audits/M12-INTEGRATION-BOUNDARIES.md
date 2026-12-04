> **Evidencia histórica, no mandato de implementación.** Los nombres nativos Actor, AgentActor, persona y actorId describen contratos observados, no entidades autónomas. El runtime común ejecuta el trabajo informático; los personajes representan y comunican. Las referencias P01–P33 y los pendientes de auditoría son históricos, no obligaciones. UI Lab no es referencia activa. Consultar [misión vigente](../README.md).

> **Nota de lectura posterior — subordinado a [misión AGNTES](../README.md).** Elegir verticales hijos por necesidades profesionales y comerciales; origen de datos es secundario al contrato y destino. Evidencia y propuestas locales no fijan prioridades globales. Revalidar contra código actual cuando sea necesario; no asumir ejecución ni crear infraestructura duplicada.

# M12 — Integraciones y repos hijos
Snapshot VIVA 956f5ed54faf5a16d0162181bc015eb57cbdcb9f.
Inventario árbol packages/integrations: google, google-maps, meta-whatsapp, pdf, resend, vapi, vault; stubs stripe/whatsapp/gmb/social. packages/backends: openbot.
- google.ts 12b2dcbef13c937e1ed56e79af287fd6c3c5cd44 (primeros 6500/38210 caracteres): schemas Gmail/Calendar/Drive, límites adjuntos/texto, imports retry/circuit, OutcomeUnknownError. No cobertura completa.
- meta-whatsapp.ts 91c94f0b914cf1be83de0e2b9c701f18ffecb284 completo: sendText/markRead, timeout 20s, 408/429/5xx/red outcome unknown, rechazo definitivo distinto, id de aceptación no entrega.
- vault.ts 8c3ac3c9df3040e69c4ea2945f56924e0b166447 completo: AES-256-GCM v1, AAD constante, clave 32 bytes; no prueba de aislamiento/rotación.
- stubs/README.md b540fc107d5f4c6c055314945d8bdd3bbe38265b completo: interfaces 503, no contar como integración; afirmación de ausencia de imports documental no verificada.
- backends/src/openbot.ts ec570d69995c077ba6942de132218a930df6389e (6500/10579): transporte autenticado por persona, contrato fijado, probe no certifica ejecución, seam futuro, unsupported Gmail/calendar/pdf/approval persistence.
- engine/security-v2/sdk-adapter.ts e2431b38acdb9a756e169cb084e64031dcecd428 completo: CyberClient @agntia/ciberseguridad, grants one-use, tenant/actor/agent/policy/resource, revalidación, max1000 resultados, no proxy arbitrario ni garantía de seguridad. Referencia de delegación remota, no plantilla obligatoria universal.
- kernel/config/provider-spec.ts 5f6bde9096a2b24c36be9a182f90bc74609fb6d1 completo: provider/model/apiKey/baseUrl, enum google/anthropic/openai/openrouter/meta; no prueba de disponibilidad.
- google-maps.ts a5cd25328794557499cd8b7fbd2aa03c75099d58 (5000/5632): searchLeads, PlaceLead, field mask, max20, dedupe placeId, timeout.
P10/P11/P29: integrar bajo demanda por contrato/función existente; no framework universal. Separar consulta convencional, ejecución gobernada y delegación remota. No inspeccionados individualmente los 16 repos hijos en este turno; pendiente sus contratos, composición efectiva, credenciales y consumidores. Cinco archivos completos, tres parciales. Sin tests, efectos externos ni cambios funcionales.
