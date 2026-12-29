<!-- Lo escribe scripts/mapa-codigo.ts. No se edita a mano: los resúmenes se corrigen en docs/mapa/codigo/resumenes.json. -->
# Bus y vigilancia

Avisos de todo lo que pasa, informes, métricas y diagnóstico. 57 archivos, 6672 líneas. [Volver al mapa](../CODIGO.md).

## apps/server/src/alerts

Alertas de la empresa y cuándo saltan.

- [definitions.ts](../../../apps/server/src/alerts/definitions.ts) · 146 líneas · lo usa index.ts · 2 pruebas — Las 5 alertas mínimas del roadmap 02. Dentro: `createAlertSnapshotReader`, `buildAlertDefinitions`, `AlertSnapshot`, `AlertDeps`.
- [service.ts](../../../apps/server/src/alerts/service.ts) · 133 líneas · lo usan 2 · 3 pruebas — Motor de alertas declarativas. Dentro: `AlertService`, `LogAlertHandler`, `PersonAlertHandler`, `AlertDefinition`, `AlertFired`.

## apps/server/src/engine/audit-trail

Registro de quién hizo qué.

- [service.ts](../../../apps/server/src/engine/audit-trail/service.ts) · 36 líneas · solo lo usan pruebas · 1 prueba — Registra cada escritura y cada intento de leer datos reservados. Dentro: `AuditTrail`, `AuditTrailEntry`.

## apps/server/src/engine/events

Bus de avisos.

- [bus.ts](../../../apps/server/src/engine/events/bus.ts) · 508 líneas · lo usan 10 · 13 pruebas — Bus de avisos: cada cosa que pasa se publica, se guarda y se reparte. Dentro: `globalSchemaRegistry`, `UNASSIGNED`, `EventBus`, `CausalLink`, `EmitOptions`.
- [index.ts](../../../apps/server/src/engine/events/index.ts) · 22 líneas · lo usan 18 · 13 pruebas — Entrada del bus: reúne lo que usa el resto del código.
- [operational-facts.ts](../../../apps/server/src/engine/events/operational-facts.ts) · 126 líneas · solo lo usan pruebas · 2 pruebas — Cuenta trabajos y avisos reales de un periodo. Solo lo usan las pruebas. Dentro: `readOperationalFacts`, `readExecutionFacts`, `ExecutionFactQuery`, `ExecutionFactRow`.
- [retention-purge.ts](../../../apps/server/src/engine/events/retention-purge.ts) · 41 líneas · lo usan 2 — Borra los avisos caducados. Dentro: `purgeKernelRetention`, `retentionDaysForEvent`, `PurgeReport`.
- [retention.ts](../../../apps/server/src/engine/events/retention.ts) · 72 líneas · lo usa retention-purge.ts · 1 prueba — Cuánto tiempo se guarda cada tipo de aviso. Dentro: `RETENTION_RULES`, `retentionDaysFor`, `groupTypesByRetention`, `RetentionRule`.
- [schema-registry.ts](../../../apps/server/src/engine/events/schema-registry.ts) · 42 líneas · lo usan 2 — Registro consultable del formato de cada aviso. Dentro: `SchemaRegistry`, `EventSchema`.
- [schemas.ts](../../../apps/server/src/engine/events/schemas.ts) · 1189 líneas · lo usan 7 · 2 pruebas — Formato exacto de cada tipo de aviso. Dentro: `slowStatusPayloadSchema`, `promptRenderedPayloadSchema`, `payloadSchemas`, `causalLinkSchema`, `eventSourceSchema`.
- [service-principal.ts](../../../apps/server/src/engine/events/service-principal.ts) · 72 líneas · lo usan 2 — Identidad de los procesos internos en el bus. Dentro: `registerServicePrincipal`, `currentServicePrincipal`, `runAsServicePrincipal`, `ServicePrincipal`.
- [subscriber.ts](../../../apps/server/src/engine/events/subscriber.ts) · 161 líneas · lo usan 17 · 10 pruebas — Permite seguir el bus en directo, por empresa o conversación. Dentro: `EventSubscriberRegistry`, `globalSubscribers`, `SubscriberHandle`, `SubscribeOptions`.
- [types.ts](../../../apps/server/src/engine/events/types.ts) · 226 líneas · lo usan 33 · 27 pruebas — Lista de todos los avisos que existen. Dentro: `SYSTEM_EVENT_TYPES`, `SystemEventType`, `SystemEventSource`, `SystemEvent`, `EventFilter`.
- [ulid.ts](../../../apps/server/src/engine/events/ulid.ts) · 39 líneas · lo usan 2 — Genera identificadores ordenados por tiempo. Dentro: `ulid`, `timestampOf`.

## apps/server/src/engine/events/audits

Comprobaciones de estilo sobre el código.

- [no-console.ts](../../../apps/server/src/engine/events/audits/no-console.ts) · 27 líneas · lo usa no-console.ts — Comprueba que el código usa el registro y no `console`. Dentro: `detectConsoleUsage`, `ConsoleAuditHit`.

## apps/server/src/engine/events/consumers

Quién escucha el bus y qué hace.

- [audit.ts](../../../apps/server/src/engine/events/consumers/audit.ts) · 67 líneas · lo usan 2 — Escucha el bus y apunta en el registro lo que no pasa por el kernel. Dentro: `projectBusAuditObservation`, `startAuditConsumer`, `AuditConsumerHandle`.
- [index.ts](../../../apps/server/src/engine/events/consumers/index.ts) · 7 líneas · ningún archivo lo importa — Lista de quienes escuchan el bus.
- [metrics.ts](../../../apps/server/src/engine/events/consumers/metrics.ts) · 49 líneas · lo usan 2 — Escucha el bus y suma métricas. Dentro: `startMetricsConsumer`, `MetricsConsumerHandle`.
- [notifications.ts](../../../apps/server/src/engine/events/consumers/notifications.ts) · 153 líneas · lo usan 5 · 4 pruebas — Escucha el bus y crea los avisos que debe ver el usuario. Dentro: `projectNotificationEvent`, `recoverListener`, `notificationsListener`, `recoverNotifications`, `retrySetAside`.
- [state-changed.ts](../../../apps/server/src/engine/events/consumers/state-changed.ts) · 34 líneas · lo usan 2 — Escucha los cambios de estado. Dentro: `startStateChangedConsumer`.
- [state-denied.ts](../../../apps/server/src/engine/events/consumers/state-denied.ts) · 45 líneas · lo usan 2 — Escucha los cambios de estado denegados. Dentro: `startStateDeniedConsumer`.
- [verification-disagreement.ts](../../../apps/server/src/engine/events/consumers/verification-disagreement.ts) · 39 líneas · lo usan 2 — Escucha desacuerdos del verificador. Hoy nadie los envía. Dentro: `startVerificationDisagreementConsumer`.

## apps/server/src/engine/events/exporters

Envío de avisos a sistemas externos.

- [otel.ts](../../../apps/server/src/engine/events/exporters/otel.ts) · 109 líneas · lo usa lifecycle.ts · 1 prueba — Envía métricas a un sistema externo (OpenTelemetry). Dentro: `startOtelExporter`, `OtelExporter`.
- [sentry.ts](../../../apps/server/src/engine/events/exporters/sentry.ts) · 37 líneas · lo usa lifecycle.ts · 1 prueba — Envía errores a Sentry sin datos de la empresa. Dentro: `startSentryExporter`.

## apps/server/src/engine/events/sinks

Dónde se guardan los avisos.

- [store.ts](../../../apps/server/src/engine/events/sinks/store.ts) · 247 líneas · lo usan 3 · 4 pruebas — Guarda y consulta los avisos; solo se añaden, no se cambian. Dentro: `StoreSink`, `StoreQuery`.

## apps/server/src/engine/metrics

Cifras por empresa.

- [collector.ts](../../../apps/server/src/engine/metrics/collector.ts) · 59 líneas · lo usa service.ts — Métricas por empresa. Dentro: `MetricsCollector`, `Metric`.

## apps/server/src/engine/observability

Telemetría de los procesos.

- [batch-sink.ts](../../../apps/server/src/engine/observability/batch-sink.ts) · 111 líneas · lo usan 2 · 2 pruebas — Envía telemetría por lotes sin perder la cuenta. Dentro: `startBatchTelemetrySink`, `TelemetrySample`, `TelemetryExportResult`.
- [hooks.ts](../../../apps/server/src/engine/observability/hooks.ts) · 111 líneas · lo usan 5 · 6 pruebas — Puntos donde la telemetría se engancha al resto. Dentro: `registerKernelTelemetrySink`, `observeKernel`, `startKernelMetricsSink`, `KernelStage`, `KernelStageStatus`.
- [lifecycle.ts](../../../apps/server/src/engine/observability/lifecycle.ts) · 96 líneas · lo usan 5 · 1 prueba — Enciende y apaga la telemetría de cada proceso y dice cómo está. Dentro: `startProcessTelemetry`, `readProcessTelemetryHealth`.

## apps/server/src/engine/observation

Informes, censo, consumo y auditorías que se ven en Observabilidad.

- [alerts.ts](../../../apps/server/src/engine/observation/alerts.ts) · 72 líneas · lo usan 2 — Reglas de alerta como datos, evaluadas sobre el censo de la empresa. Dentro: `ALERT_RULES`, `evaluateAlerts`, `publishAlertMetrics`, `AlertRule`.
- [capabilities.ts](../../../apps/server/src/engine/observation/capabilities.ts) · 41 líneas · lo usan 3 · 1 prueba — Qué capacidades hay de verdad en este servidor. Dentro: `POR_OTRA_VIA`, `setCapabilitySource`, `capabilityCensus`, `InstalledEvidenceLike`, `CapabilitySource`.
- [cards.ts](../../../apps/server/src/engine/observation/cards.ts) · 30 líneas · lo usa routes.ts — Un informe generado entra en Cognition V2 como tarjeta privada de quien lo pidio. Dentro: `proposeReportCard`, `ReportCardRuntime`.
- [catalog.ts](../../../apps/server/src/engine/observation/catalog.ts) · 48 líneas · lo usan 3 — Lista de informes disponibles. Dentro: `OBSERVATION_REPORTS`, `findReport`, `ObservationReport`.
- [census.ts](../../../apps/server/src/engine/observation/census.ts) · 340 líneas · lo usan 6 — Primer informe de observacion: censo cognitivo y del circuito de una empresa. Dentro: `cognitiveCensus`, `publishCensusMetrics`, `ALL_LENSES`, `LENS_MARKDOWN`, `renderLenses`.
- [circuit.ts](../../../apps/server/src/engine/observation/circuit.ts) · 187 líneas · lo usan 2 · 2 pruebas — Estado del bus, los procesos y las colas. Solo lee. Dentro: `busCensus`, `setAside`, `retryDeadLetter`, `unassignedEvents`, `eventChain`.
- [effects.ts](../../../apps/server/src/engine/observation/effects.ts) · 36 líneas · lo usa census.ts — Efectos por capacidad: confirmados, pendientes o dudosos. Dentro: `effectsCensus`, `EffectsCensus`.
- [fast-timing.ts](../../../apps/server/src/engine/observation/fast-timing.ts) · 18 líneas · lo usa runtime.ts · 1 prueba — El tiempo de cada etapa de un turno de Fast como histograma (por empresa, persona y etapa). Dentro: `recordFastTurnTiming`.
- [installed.ts](../../../apps/server/src/engine/observation/installed.ts) · 18 líneas · lo usan 3 — Comprueba qué tablas existen antes de preguntar. Dentro: `cognitionInstalled`.
- [learning.ts](../../../apps/server/src/engine/observation/learning.ts) · 54 líneas · lo usa census.ts — Qué métodos se reutilizan y cuánto se gasta. Dentro: `learningCensus`, `LearningCensus`.
- [notebook.ts](../../../apps/server/src/engine/observation/notebook.ts) · 47 líneas · lo usa census.ts — Cuánto del cuaderno de Mi Empresa está rellenado. Dentro: `NOTEBOOK_AREAS`, `notebookCensus`, `NotebookCensus`.
- [overview.ts](../../../apps/server/src/engine/observation/overview.ts) · 239 líneas · lo usa routes.ts · 2 pruebas — Informe de entrada: compone censo, alertas y salud de exportadores en un resumen corto para personas y agentes. Dentro: `OVERVIEW_WORKSPACES`, `readToolLinks`, `buildObservationOverview`, `overviewMarkdown`, `OverviewWindow`.
- [provider-usage.ts](../../../apps/server/src/engine/observation/provider-usage.ts) · 61 líneas · lo usan 3 · 2 pruebas — Apunta el consumo que declara cada proveedor de modelos. Dentro: `PROVIDER_USAGE_KIND`, `topeDelDia`, `TopeDelDia`, `gastadoHoy`, `enElTope`.
- [routes.ts](../../../apps/server/src/engine/observation/routes.ts) · 163 líneas · lo usa app.ts — Rutas de los informes, solo para quien administra la empresa. Dentro: `observationRoutes`.
- [runs.ts](../../../apps/server/src/engine/observation/runs.ts) · 28 líneas · lo usan 3 — Genera y guarda un informe, a mano o programado. Dentro: `RUNS_KIND`, `runsOwner`, `generateReportRun`, `ReportRun`.
- [scheduler.ts](../../../apps/server/src/engine/observation/scheduler.ts) · 102 líneas · lo usan 2 · 1 prueba — Informes diarios automáticos por empresa. Dentro: `parseDailyReports`, `generateDailyReports`, `refreshObservationMetrics`, `startObservationMetricsRefresh`, `startObservationScheduler`.
- [snapshots.ts](../../../apps/server/src/engine/observation/snapshots.ts) · 76 líneas · lo usan 3 · 1 prueba — La empresa compilada en el tiempo. Dentro: `SNAPSHOT_KIND`, `takeCompanySnapshot`, `listSnapshots`, `diffSnapshots`, `evolutionCensus`.
- [sops.ts](../../../apps/server/src/engine/observation/sops.ts) · 114 líneas · lo usan 2 — Explica cada procedimiento: pasos, disparador y efectos. Dentro: `sopInventory`, `sopsMarkdown`, `SopInspection`.
- [trace.ts](../../../apps/server/src/engine/observation/trace.ts) · 117 líneas · lo usan 2 — Recorrido de un turno: todo lo que provocó un mensaje, en orden. Dentro: `recentTurns`, `turnTrace`, `sessionsInPeriod`, `TurnSummary`, `TurnTrace`.

## apps/server/src/engine/observer

Observer: diagnóstico de un turno con un modelo, con consentimiento.

- [admission.ts](../../../apps/server/src/engine/observer/admission.ts) · 59 líneas · lo usan 2 · 1 prueba — Pide permiso y cupo antes de un diagnóstico. Dentro: `createObserverAdmission`, `ObserverAdmissionState`, `ObserverEgressPolicy`.
- [composition.ts](../../../apps/server/src/engine/observer/composition.ts) · 47 líneas · lo usan 2 — Une las piezas del Observer. Dentro: `composeObserver`, `ObserverAdmission`.
- [diagnostic-session.ts](../../../apps/server/src/engine/observer/diagnostic-session.ts) · 73 líneas · lo usan 5 · 3 pruebas — Sesión de diagnóstico: preguntas sobre pruebas, sin actuar. Dentro: `evidenceSchema`, `OBSERVER_INSTRUCTIONS`, `DiagnosticSession`, `DiagnosticEvidence`, `DiagnosticHistory`.
- [dossier.ts](../../../apps/server/src/engine/observer/dossier.ts) · 92 líneas · lo usan 2 · 1 prueba — Reúne todo lo que pasó en un turno. Dentro: `buildObserverDossier`.
- [egress-policy.ts](../../../apps/server/src/engine/observer/egress-policy.ts) · 59 líneas · lo usan 4 · 2 pruebas — Comprueba el consentimiento para mandar datos al diagnóstico. Dentro: `observerCorpusSchema`, `observerConsentSchema`, `observerConsentId`, `createObserverEgressPolicy`, `ObserverCorpus`.
- [gemini-provider.ts](../../../apps/server/src/engine/observer/gemini-provider.ts) · 63 líneas · lo usa composition.ts — Llama a Gemini para el diagnóstico. Dentro: `createObserverGeminiTransport`.
- [history.ts](../../../apps/server/src/engine/observer/history.ts) · 53 líneas · lo usa runtime-binding.ts · 1 prueba — Historial de diagnósticos. Dentro: `ObserverHistory`.
- [runtime-binding.ts](../../../apps/server/src/engine/observer/runtime-binding.ts) · 115 líneas · lo usan 2 · 1 prueba — Conecta el Observer con la mente y los límites diarios. Dentro: `bindObserver`.

## apps/server/src/metrics

Contadores del servidor.

- [registry.ts](../../../apps/server/src/metrics/registry.ts) · 316 líneas · lo usan 17 · 11 pruebas — Contadores y medidas acumuladas del servidor. Dentro: `MetricsRegistry`, `globalMetrics`.
