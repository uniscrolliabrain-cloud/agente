# Observación de la fábrica de integraciones (APIs, SDK, Composio, MCP, webhooks)

Estado: contrato de observación propuesto. Acompaña al diseño de la rama `composio-y-api`
(`docs/design/integraciones-universales/`, V0.1, authority:none). No crea tablas ni bus nuevos:
la fábrica usa el Store, el EventBus y la correlación que ya existen (§8 del diseño) y la
observación solo **proyecta** lo que ella registra. Observer proyecta, no decide.

## Qué queremos poder ver

1. **El almacén**: qué llega de cada proveedor (snapshots de catálogos, OpenAPI, tools de
   Composio o MCP, webhooks) aunque todavía no esté conectado a nada.
2. **El embudo F0 → F10**: cuántas acciones hay en cada fase, cuánto tardan en pasar de una a otra
   y dónde se atascan o se rechazan.
3. **Las conexiones**: cuentas conectadas por empresa y proveedor, generación vigente, scopes,
   revocaciones y caducidades. Nunca tokens.
4. **La ejecución**: lecturas y efectos por capacidad, resultado (confirmado, aceptado, incierto,
   rechazado), latencia, coste si lo hay y reconciliaciones pendientes.
5. **La deriva**: proveedores cuyo catálogo cambió frente al pin publicado (drift) y bindings suspendidos.

## Fases y lo que cada una debe dejar registrado

Cada fase escribe en el Store/EventBus existentes, con `tenantId` (o `system` para el diseño
industrial, que no usa datos de empresa), `correlationId` = id del lote o del borrador, y nada secreto.

| Fase | Registro mínimo para observarla | Lente / métrica |
| --- | --- | --- |
| F0 selección | intención, proveedor, finalidad, quién | embudo: `seleccionadas` |
| F1 adquisición | ProviderSnapshot: providerId, transportKind, sourceDigest, sourceVersion, observedAt, nº de acciones, completeness | almacén: snapshots por proveedor y transporte; `agente_integration_snapshots` |
| F2 normalización | acciones normalizadas por snapshot, rechazos con motivo | embudo: `normalizadas` / `rechazadas` |
| F3 diseño semántico | IntegrationActionDraft (digest, capabilityId, riesgo, efectos); job de Slow con su correlación | embudo; enlaza con la lente Slow (duración, intentos) |
| F4 revisión | ReviewEvidence: veredicto, hallazgos, revisor ≠ autor | embudo: `revisadas` / `devueltas` |
| F5 compilación | CompiledBinding digest, mappingDigest | embudo: `compiladas` |
| F6 pruebas | testRunRefs y resultado | embudo: `probadas` / `fallidas` |
| F7 aprobación de paquete | aprobación exacta del manifest (approval-requests existente) | embudo: `aprobadas`; tiempo en espera de humano |
| F8 instalación | pin y paquete C8 (capability-installations) | ya visible: capacidades instaladas |
| F9 publicación | bundle de empresa y rol | por empresa: capacidades publicadas |
| F10 ejecución | decisión del kernel → tarea → resultado/claim (circuito actual) | ya visible: lente de operaciones del kernel y replay |

Las conexiones (circuito B) añaden: connectionId, provider, externalAccountRef (opaco), generación,
scopes efectivos, estado, autorizante y fechas. Las ejecuciones (circuito C) añaden a los eventos
actuales: capabilityId/version/digest, binding digest, connection ref + generación, outcome,
clase de error, latencia y coste si el proveedor lo devuelve.

## Cómo entra en la observabilidad actual

- **Censo**: una lente `integraciones` que cuente por fase, proveedor y transporte, y liste los
  atascos (más de N días en una fase) y la deriva. Se activa cuando exista el primer registro;
  hasta entonces la mega-app muestra el embudo vacío como «sin fuente», no como cero.
- **Alertas** (como datos, `engine/observation/alerts.ts`): conexión revocada con capacidad
  publicada, deriva de proveedor sin suspender, efectos inciertos sin reconciliar más de 24 h,
  borradores parados en revisión humana más de 7 días.
- **Replay**: una ejecución de integración ya se reproduce por su correlación (decisión → tarea →
  resultado). Para el diseño industrial, el replay de un borrador recorre F1 → F7 por su digest.
- **Grafana**: `agente_integration_snapshots`, `agente_integration_funnel{phase}`,
  `agente_integration_calls{provider,transport,outcome}`, `agente_integration_connections{state}`.

## Decisiones que dependen de la fábrica

Los nombres de `kind` de los registros (ProviderSnapshot, IntegrationActionDraft, ReviewEvidence,
CompiledBinding, ReleaseEvidence) los decide su diseño (§11: no aprobar por anticipado una tabla
nueva). La lente se escribirá contra esos nombres cuando estén aprobados.
