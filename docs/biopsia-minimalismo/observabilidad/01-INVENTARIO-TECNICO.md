# Biopsia minimalismo — inventario técnico de observabilidad de AgntiaPro

Fecha: 2026-12-19. Repositorio: uniscrolliabrain-cloud/agente. Base forense fija: `c783baed391d7df8bb1568dbeaee0a914629a8f6`. [Árbol fuente](https://github.com/uniscrolliabrain-cloud/agente/tree/c783baed391d7df8bb1568dbeaee0a914629a8f6).

Registro documental integral de la respuesta técnica del chat: archivos, lenguajes, símbolos, contratos, mecanismos, wiring, métricas, SQL, pruebas y patologías. Se conserva la granularidad de los 17 apartados. Las rutas relativas se resuelven desde el directorio indicado en cada apartado. No se autoriza implementación ni despliegue. Los archivos meramente localizados se distinguen de los inspeccionados; la presencia de código no demuestra funcionamiento en producción.

## 1. Observatorio estático y análisis del repositorio

Directorio: `scripts/observe/`. Stack: TypeScript, Node.js, tsx, Git CLI, filesystem, expresiones regulares, GitHub REST API.

| Archivo | Implementación concreta |
|---|---|
| lib/graph.ts | buildGraph(), cycles(). Grafo de dependencias mediante Map<string, Set<string>>, índices de importación entrantes y salientes, resolución de imports relativos y dinámicos literales. |
| lib/domains.ts | DOMAINS, domainsOf(). Clasificación de archivos mediante expresiones regulares en 30 dominios arquitectónicos. |
| lib/common.ts | git(), sourceFiles(), previous<T>(), writeReport(). Extracción Git mediante execFileSync, comparación histórica y serialización Markdown/JSON. |
| biopsia-diaria.ts | Análisis de módulos huérfanos, stubs, legacy, TODO, FIXME, any, densidad de pruebas y evolución por dominio. |
| arquitectura.ts | Detección de ciclos, fan-in, fan-out, dependencias externas y violaciones de fronteras Kernel/dominio. |
| api.ts | Extracción de app.route() y métodos HTTP mediante regex sobre código Hono. Diff de endpoints. |
| configuracion.ts | Extracción de process.env e import.meta.env. Contraste contra documentación, workflows y .env.example. |
| documentacion.ts | Resolución de rutas, enlaces rotos, existsSync() y comparación de timestamps mediante git log. |
| superficies.ts | Análisis heurístico de TSX: llamadas API, mocks, placeholders y superficies incompletas. |
| capacidades.ts | Extracción de instaladores, paquetes C8, dependencias SDK, workspaces y artefactos .tgz. |
| dependencias.ts | Parsing JSON de pnpm audit y pnpm outdated. Clasificación de vulnerabilidades por severidad. |
| rumbo.ts | git log --numstat, clasificación de commits por dominio y horizonte del roadmap. Ventanas de 1 y 7 días. |
| tests-salud.ts | Parser TAP mediante regex. Deltas de tests, regresiones, omisiones, tiempos y archivos excluidos. |
| run-gates.ts | spawnSync("bash", ["-lc", ...]). Timeout de 30 minutos por gate. Registro de exit status, duración y salida. |
| auditorias.ts | Ingestión de gates.json, comparación histórica y consolidación de resultados. |
| resumen.ts | Agregación de JSON de observación y generación de README.md. |
| direccion.ts | Proyección ejecutiva determinista. Genera 00-resumen-ejecutivo.md, ALERTAS.md y direccion.json. |

## 2. Observabilidad Git y campañas multiagente

Mismo directorio, TypeScript ejecutado sobre referencias Git.

| Archivo | Implementación concreta |
|---|---|
| ramas.ts | git for-each-ref, git rev-list --count. Divergencia ahead/behind, antigüedad y PR asociados. |
| convergencias.ts | git merge-tree. Simulación de conflictos sin modificar working tree, relaciones entre ramas y commits pendientes. |
| campaign-report.ts | Extracción de macroturnos, handoffs, entregas, CONV e intersección de archivos modificados por PR. |
| code-report.ts | git log --first-parent, git rev-list, actividad por autor y divergencia respecto a origin/main. |
| certificado.ts | Motor de veredicto basado en gates, TAP, conflictos y SHA. Emite CERTIFICADO.md y certificado.json. |
| repos-hijos.ts | GitHub REST API, timeout HTTP, HEAD, CI, PR, releases y hashing SHA-256 de paquetes vendorizados. |
| lib/notebook-delta.ts | compareRevisions(). Comparación de revisiones mediante índices Map, altas, modificaciones y bajas. |

## 3. Auditores de invariantes y calidad del código

Directorio: `scripts/audits/`.

| Archivo | Implementación concreta |
|---|---|
| contracts.ts | 292 líneas. Extrae contratos Zod, interfaces, tipos y enums; clasifica uso code, self, harness, orphan. |
| idempotency.ts | 512 líneas. extractMarks(), classify(). Detecta marcas de campaña huérfanas y bloques duplicados por aplicación repetida de patches. |
| anchors.ts | 205 líneas. Valida anclajes de sustituciones PowerShell contra archivos reales antes de aplicar patches. |
| tenant-default.ts | 153 líneas. Auditoría de patrones de tenant por defecto y excepciones autorizadas. |
| layers.ts | 90 líneas. Validación de dependencias entre domain, kernel, engine, DB y web. |
| bridges.ts | 88 líneas. Inspección de cableado transversal y puentes entre subsistemas. |
| bridge-wiring.ts | ts.createSourceFile(), TypeScript Compiler API, AST. hasExportedFunction(), importsAndCalls(). Comprueba importación y llamada efectiva a símbolos en el código fuente; no demuestra alcanzabilidad runtime. |
| no-console.ts | Escaneo recursivo del servidor mediante detectConsoleUsage(). |
| registry.ts | AUDIT_CHECKS, contrato AuditCheck, clasificación de auditorías bloqueantes e informativas. |
| coherence.ts | Ejecución de todas las auditorías mediante subprocesos, sin short-circuit ante el primer fallo. |

Distinción: bridge-wiring.ts utiliza AST real de TypeScript. lib/graph.ts utiliza análisis heurístico mediante regex. No tienen la misma precisión semántica.

## 4. Motor de observación cognitiva

Directorio: `apps/server/src/engine/observation/`. Stack: TypeScript, PostgreSQL, JSONB, SQL parametrizado, RLS, Store, Hono.

| Archivo | Símbolos y capacidad implementada |
|---|---|
| census.ts | cognitiveCensus(), publishCensusMetrics(), renderLenses(). Agregaciones SQL, 23 lentes, composición de informes. |
| circuit.ts | busCensus(), eventChain(), slowJob(), jevCensus(), thoughts(), graphNode(). Reconstrucción causal, cursores, leases, fencing, inbox, DLQ y grafo. |
| trace.ts | turnTrace(), recentTurns(), sessionsInPeriod(). Correlación de eventos mediante inputEventId y correlationId. |
| alerts.ts | evaluateAlerts(), publishAlertMetrics(). Evaluación determinista de umbrales y estados ok, firing, no-data. |
| capabilities.ts | setCapabilitySource(), capabilityCensus(). Inyección del registro de capacidades C8 y evidencia de instalación. |
| cards.ts | proposeReportCard(). Conversión de informes en tarjetas privadas de Cognition V2 mediante contrato Zod. |
| catalog.ts | ObservationReport, OBSERVATION_REPORTS, findReport(). Catálogo declarativo de 14 informes. |
| effects.ts | effectsCensus(). Agregación de idempotency-claims y clasificación de confirmaciones externas. |
| fast-timing.ts | recordFastTurnTiming(). Histograma de etapas Fast, sin I/O. |
| installed.ts | cognitionInstalled(). Detección de tablas mediante PostgreSQL to_regclass(), con caché por Store. |
| learning.ts | learningCensus(). Correlación de métodos, revisiones y sobres de prompts; estimación de consumo. |
| notebook.ts | notebookCensus(). Agregaciones JSONB de los 64 ejercicios y revisiones de métodos. |
| provider-usage.ts | observeProviderCall(), providerUsageCensus(). Captura de tokens declarados por proveedor, persistencia asíncrona mediante afterCommit(). |
| routes.ts | observationRoutes(). Router Hono con autenticación, autorización administrativa y aislamiento por tenant. |
| runs.ts | generateReportRun(). Persistencia idempotente mediante insertIfAbsent(). |
| scheduler.ts | generateDailyReports(), startObservationScheduler(), refreshObservationMetrics(), startObservationMetricsRefresh(). Scheduling, exclusión de ejecuciones concurrentes locales y procesamiento por tenant. |
| snapshots.ts | takeCompanySnapshot(), diffSnapshots(), evolutionCensus(). Versionado diario, digests y diferencias temporales. |
| sops.ts | sopInventory(), sopsMarkdown(). Inspección estática de SOPs, triggers, decisiones y ejecuciones. No ejecuta los SOPs. |

### Persistencia SQL inspeccionada

```sql
cognition_v2_events
cognition_v2_cursors
cognition_v2_inbox
cognition_v2_chat_runs
cognition_v2_slow_jobs
records
```

Clases de registros dentro de records:

```text
operation-decisions
idempotency-claims
tasks
sops
sop-trigger-state
company-notebook-pages
company-method-heads
company-method-revisions
observation-reports
observation-company-snapshots
observation-provider-usage
```

## 5. Instrumentación del Kernel y Runtime

Directorio base: `apps/server/src/`.

| Archivo | Implementación concreta |
|---|---|
| engine/observability/hooks.ts | KernelObservation, KernelTelemetrySink, registerKernelTelemetrySink(), observeKernel(). Patrón observer con sinks no bloqueantes. |
| engine/observability/batch-sink.ts | startBatchTelemetrySink(). Buffer acotado, batching, sampling, timeout, contabilidad de descartes y resultados inciertos. |
| engine/observability/lifecycle.ts | startProcessTelemetry(), readProcessTelemetryHealth(). Ciclo de vida de exportadores por proceso API/worker. |
| metrics/registry.ts | MetricsRegistry. Contadores, gauges, histogramas, cuantiles, cardinalidad máxima y agregación. |
| metrics-exporter.ts | metricsRoutes(). Serialización Prometheus, autenticación SHA-256 con timingSafeEqual(). |
| engine/metrics/collector.ts | MetricsCollector.record(), summary(). Métricas persistentes por tenant y agregaciones count/sum/avg/max. |
| engine/events/consumers/metrics.ts | startMetricsConsumer(). Suscripción al bus y actualización de contadores. |
| engine/events/consumers/audit.ts | projectBusAuditObservation(). Proyección idempotente de eventos de autenticación, políticas y sistema. |
| kernel/subscribers/metrics-consumer.ts | startKernelMetricsConsumer(). Métricas de turns y thoughts del Kernel. |
| kernel/subscribers/audit-consumer.ts | projectKernelAuditEvent(). Índice de auditoría por tenant. |

### Contrato de instrumentación

```typescript
type KernelStage =
  | "kernel.decision"
  | "kernel.denial"
  | "runtime.claim"
  | "runtime.result"
  | "runtime.reconciliation"
  | "bus.commit"
  | "bus.rollback";

type KernelStageStatus =
  | "ok"
  | "denied"
  | "failed"
  | "unknown";
```

### Límites implementados

| Parámetro | Valor por defecto |
|---|---:|
| Buffer local del Kernel | 256 observaciones |
| Capacidad del batch sink | 1024 muestras |
| Tamaño de lote | 64 muestras |
| Timeout de transporte | 5000 ms |
| Sampling rate | 1 |
| Cardinalidad máxima por métrica | 1000 series |

Son defaults de los componentes, no necesariamente configuración efectiva de los exportadores en producción.

## 6. Métricas instrumentadas

Identificadores extraídos del código:

```text
agente_kernel_observations_total
agente_kernel_stage_duration_ms
agente_kernel_telemetry_dropped_total
agente_kernel_thoughts_total
agente_kernel_turns_total

agente_fast_turn_ms
agente_http_request_duration_ms
agente_http_latency_p99_ms
agente_worker_running

agente_events_total
agente_event_failures_total

agente_observation_fast_turns
agente_observation_slow_jobs
agente_observation_kernel_decisions
agente_observation_cards
agente_observation_memories
agente_observation_graph_edges
agente_observation_observed_turn_ratio
agente_observation_slow_p95_ms
agente_observation_model_calls
agente_observation_sop_runs
agente_observation_alert_firing

agente_otel_enabled
agente_otel_config_invalid
agente_otel_stalled
agente_sentry_enabled
agente_sentry_config_invalid
agente_sentry_stalled
```

### Profiling de Fast

`apps/server/src/engine/observation/fast-timing.ts` registra:

```typescript
const STAGES = {
  admitMs: "admit",
  snapshotMs: "snapshot",
  dispatchMs: "dispatch",
  firstTokenMs: "first_token",
  totalMs: "total"
} as const;
```

Dimensiones: tenant, persona y etapa. Permite separar latencia de admisión, construcción del snapshot, despacho al proveedor, TTFT y duración total.

## 7. Audit trail criptográfico

Directorio: `apps/server/src/kernel/audit/`.

| Archivo | Implementación |
|---|---|
| entry.ts | auditEntrySchema, auditActionSchema, Zod, previousHash, hash. |
| store-store.ts | StoreAuditStore, 311 líneas. Persistencia transaccional, bloqueo de ancla, CAS, reintentos y verificación de cadena. |
| store.ts | Contrato de almacenamiento de auditoría. |
| in-memory-store.ts | Implementación de almacenamiento en memoria, localizada. |
| ../subscribers/audit-consumer.ts | Proyección de eventos del Kernel. |
| ../../engine/audit-trail/service.ts | AuditTrail. Registro de accesos denegados a campos restringidos. |

Primitivas comprobadas en store-store.ts:

```sql
SELECT id FROM records
WHERE owner=$1 AND kind=$2
AND id='__audit_anchor__'
FOR UPDATE
```

```typescript
db.insertIfAbsent(...)
db.compareAndSwap(...)
db.transaction(...)
```

Mecanismos: hash chaining, atomicidad, locking pesimista, CAS y backoff exponencial con jitter.

## 8. Exportadores y observabilidad distribuida

Directorio: `apps/server/src/engine/events/exporters/`.

| Archivo | Protocolo y capacidad |
|---|---|
| otel.ts | startOtelExporter(). OTLP/HTTP JSON, resourceMetrics, scopeMetrics, histogramas de duración, atributos de servicio e instancia. |
| sentry.ts | startSentryExporter(). Protocolo Sentry Envelopes, transporte HTTP minimalista, sin contenido empresarial. |
| kafka.ts | KafkaSink. Interfaz vacía. Stub, no implementado. |

### Infraestructura

| Archivo | Tecnología |
|---|---|
| infra/observability/docker-compose.yml | Docker Compose. |
| infra/observability/prometheus/prometheus.yml | Prometheus, scraping HTTPS cada 60 segundos. |
| infra/observability/prometheus/agntia-alertas.yml | PromQL, reglas y ventanas de persistencia. |
| infra/observability/grafana/agntia-observabilidad.json | Dashboard Grafana. |
| infra/observability/grafana/provisioning/datasources/prometheus.yml | Provisioning de datasource. |
| infra/observability/grafana/provisioning/dashboards/agntia.yml | Provisioning de dashboards. |
| ops/observability/otel-collector.yaml | Configuración OpenTelemetry Collector. |
| ops/observability/grafana/viva02-kernel.json | Dashboard especializado del Kernel. |

OTLP exporta métricas, no tracing distribuido completo. Sentry usa transporte minimalista, no SDK completo de captura automática. El código/configuración versionados no prueban entrega a sistemas externos.

## 9. Observer: diagnóstico semántico asistido por LLM

Directorio: `apps/server/src/engine/observer/`.

| Archivo | Implementación |
|---|---|
| dossier.ts | buildObserverDossier(). Proyección determinista de evidencia, clasificación recorded, derived, missing, referencias y digest. |
| diagnostic-session.ts | DiagnosticSession, evidenceSchema, DiagnosticPorts. Validación Zod, aislamiento entre evidencia e instrucciones. |
| admission.ts | createObserverAdmission(). Admisión de inferencia, control de resultados inciertos y estados terminales. |
| egress-policy.ts | createObserverEgressPolicy(), observerConsentId(). Consentimiento vinculado a tenant, actor, propósito, corpus y revisión de política. |
| composition.ts | composeObserver(). Composición de puertos diagnósticos y transporte LLM. |
| gemini-provider.ts | createObserverGeminiTransport(). Adaptador de inferencia Gemini. |
| history.ts | ObserverHistory. Persistencia transaccional e idempotente del historial diagnóstico. |
| runtime-binding.ts | bindObserver(). Adaptación al runtime Cognition V2, identidad, capacidad y límites. |
| ../../routes/observer.ts | Router Hono, validación de entrada, límites de body y autorización. |

Estados de admisión:

```typescript
type ObserverAdmissionState =
  | "provider_completed"
  | "not_dispatched"
  | "outcome_unknown"
  | "response_withheld";
```

Registros persistentes:

```text
observer-history
observer-egress-consent
observer-egress-admission
```

## 10. Otros observadores especializados

| Archivo | Implementación |
|---|---|
| apps/server/src/code/cognition/observer.ts | observeCodeProgress(), codeProgressSchema. Adaptador de observación específico de Agntia Code. |
| apps/server/src/kernel/observers/meta.ts | Clase Meta, metaRuleSchema, metaHintSchema. Motor de reglas y señales de progreso. |
| apps/server/src/engine/learning/observer.ts | LearningObserver, planSignature(), similarity(). Captura de patrones de ejecución y aprendizaje procedural. |
| apps/server/src/kernel/observers/presenter.ts | Observador de presentación, localizado. |
| apps/server/src/kernel/observers/presenter-sse.ts | Adaptador de presentación SSE, localizado. |

LearningObserver utiliza los registros learning-observations, learning-confirmed-successes y procedural-learning, con admisión mediante insertIfAbsent().

## 11. Sondas sintéticas y pruebas E2E

Directorio: `scripts/observe/`.

| Archivo | Implementación |
|---|---|
| chat-sonda.ts | Petición POST a /api/copilotkit/run, consumo SSE, correlación con turnos persistidos y validación de recibo. |
| recorrido-sonda.ts | Ejecución secuencial multiturno, mismo threadId, validación de contexto, métodos, documentos, revisiones y persona. |
| lib/runtime-client.ts | RuntimeClient. Login, Bearer token, selección de empresa, peticiones HTTP. |
| runtime-informes.ts | Extracción remota de censos, informes, SOPs, alertas, consumo, instalaciones y circuito. |
| infra-observabilidad.ts | Scraper HTTP de /metrics, allowlist de series, timeout de 15 segundos, límite de respuesta de 4 MiB. |

Las sondas de chat producen turnos reales. No son meros health checks.

## 12. Wiring de producción

| Archivo | Punto de composición |
|---|---|
| apps/server/src/app.ts:989-990 | bindObserver() → /api/observer. |
| apps/server/src/app.ts:1229 | observationRoutes() → /api/observation. |
| apps/server/src/app.ts:1268-1269 | metricsRoutes() → /metrics. |
| apps/server/src/index.ts:30-31 | Bootstrap de telemetría por rol de proceso. |
| apps/server/src/index.ts:67-71 | Scheduler de informes empresariales. |
| apps/server/src/index.ts:76-80 | Scheduler de refresco de métricas. |
| apps/server/src/index.ts:191-201 | Consumidores de métricas y auditoría del bus. |
| apps/server/src/worker-entry.ts:19-20 | Telemetría del worker independiente. |
| apps/server/src/worker-entry.ts:27 | Scheduler de observación del worker. |

### Variables de configuración

```text
OBSERVATION_DAILY_REPORTS
OBSERVATION_METRICS_REFRESH_MINUTES
AGENTE_PROCESS_ROLE

AGENTE_OTEL_ENABLED
AGENTE_OTEL_METRICS_ENDPOINT
AGENTE_OTEL_ALLOWED_ORIGIN
AGENTE_OTEL_BEARER_TOKEN
AGENTE_OTEL_BASIC_AUTH

AGENTE_SENTRY_ENABLED
AGENTE_SENTRY_ALLOWED_ORIGIN
AGENTE_SENTRY_CAPACITY
SENTRY_DSN

METRICS_TOKEN
METRICS_ALLOW_LOCAL_ADMIN
MULTI_TENANT_SHARED

AGNTIA_API_URL
AGNTIA_OBS_EMAIL
AGNTIA_OBS_PASSWORD
AGNTIA_CHILDREN_TOKEN
```

Solo nombres de variables, nunca valores ni secretos.

## 13. API de observación

```http
GET  /api/observation/census
GET  /api/observation/alerts
GET  /api/observation/sops
GET  /api/observation/sops/:id

GET  /api/observation/bus
GET  /api/observation/events/:id/chain
GET  /api/observation/slow/:jobId
GET  /api/observation/jev
GET  /api/observation/thoughts
GET  /api/observation/graph/:id

GET  /api/observation/turns
GET  /api/observation/turns/:inputEventId

GET  /api/observation/reports
POST /api/observation/reports/:id/runs
GET  /api/observation/reports/runs
GET  /api/observation/reports/runs/:runId

POST /api/observation/snapshots
GET  /api/observation/snapshots

PUT  /api/observer/consent
GET  /api/observer/history/:threadId
POST /api/observer/ask

GET  /metrics
```

## 14. Frontend de observabilidad

Directorio: `apps/web/src/workspaces/observability-v1/`. Stack: React, TypeScript, TSX, CSS, Fetch API, AbortController.

| Archivo | Componente |
|---|---|
| ObservabilityApp.tsx | Shell de la meta-app, 579 líneas. |
| RealObservability.tsx | Composición de paneles live, captura de sesión y cancelación de peticiones. |
| observability-read-model.ts | validateJourney(), mergeJourney(). Validación de cursores BigInt, secuencias monotónicas, deduplicación y ventana máxima de 200 eventos. |
| CensusPanel.tsx | Panel de lentes del censo. |
| CircuitPanel.tsx | Panel de circuito cognitivo. |
| ReplayPanel.tsx | Inspector de turnos. |
| ReportsPanel.tsx | Informes. |
| AlertsPanel.tsx | Alertas. |
| SopsPanel.tsx | Inspector de procedimientos. |
| CodePanel.tsx | Observación de ingeniería. |
| FactoryPanel.tsx | Fábrica de integraciones. |
| observability.css | Estilos de la meta-app. |

RealObservability.tsx declara explícitamente superficies pendientes de implementación para contexto, entregas, RAG, RLS, egress y cadena de auditoría.

## 15. Automatización CI/CD

Directorio: `.github/workflows/`.

| Archivo | Tecnología y ejecución |
|---|---|
| observatorio.yml | GitHub Actions, cron, Bash, Node, pnpm, 13 gates y publicación Git. |
| observatorio-vigilancia.yml | Watchdog de publicación. |
| observe-code.yml | Observación programada del desarrollo. |
| certificar.yml | Certificación de ramas por eventos push y ejecución manual. |
| sonda-chat.yml | Sonda sintética del chat. |
| fly-diagnostics.yml | Diagnóstico HTTP de Fly Machines, volúmenes y health del API. |

Gates ejecutados por observatorio.yml:

```bash
pnpm typecheck
pnpm --filter @agente/web exec tsc --noEmit
pnpm test:arquitectura
pnpm test:capacidades
pnpm audit:contracts
pnpm audit:idempotency
pnpm audit:anchors
pnpm audit:tenant-default
pnpm audit:coherence
pnpm secrets:check
pnpm build:server
pnpm --filter @agente/web build
pnpm lint
```

Adicionalmente ejecuta pnpm test, pnpm audit y pnpm outdated.

## 16. Harness de pruebas de observabilidad

Directorio: `tests/observacion/`.

```text
census.test.ts
circuito.test.ts
evolucion.test.ts
fast-timing.test.ts
informes-diarios.test.ts
observatorio.test.ts
profundidad.test.ts
provider-usage.test.ts
taller.test.ts
```

Pruebas transversales adicionales localizadas en tests/:

```text
trans01-audit-atomicity.test.ts
trans01-telemetry-hooks.test.ts
trans04-shared-metrics.test.ts
viva-batch-telemetry-accounting.test.ts
viva02-telemetry-boundary.test.ts
viva04-diagnostic-session.test.ts
viva-observer-corpus-consent.test.ts
viva-observer-dossier.test.ts
worker-metrics.test.ts
observer-status.test.ts
audit-bridge-integration.test.ts
audit-bridge-wiring.test.ts
kernel/lifecycle-audit.test.ts
```

## 17. Patologías de implementación detectadas

| Archivo | Defecto técnico o límite |
|---|---|
| apps/server/src/engine/observation/alerts.ts:67 | Conversión de no-data a gauge 0, indistinguible de ok. |
| apps/server/src/engine/observation/scheduler.ts:44-58 | Censo completo secuencial O(N tenants), sin presupuesto global de ejecución explícito. |
| apps/server/src/engine/observation/scheduler.ts:77 | Ejecución inmediata del refresco durante bootstrap, si está habilitado. |
| apps/server/src/engine/observation/census.ts:53-58 | Agregaciones históricas sin aplicar CensusPeriod. |
| apps/server/src/engine/observation/census.ts:234-235 | Ausencia de invalidación explícita de gauges cuando desaparece evidencia. |
| apps/server/src/metrics/registry.ts | Registry en memoria por proceso; requiere reconciliar métricas entre procesos independientes. |
| apps/server/src/metrics-exporter.ts:36 | agente_worker_running refleja el objeto worker local, no acredita salud del worker remoto. |
| scripts/observe/repos-hijos.ts:7 | Inventario hardcodeado de repositorios. |
| scripts/observe/lib/graph.ts | Parser regex, no resolución semántica completa mediante TypeScript Compiler API. |
| apps/server/src/engine/events/exporters/kafka.ts | Stub sin implementación. |
| infra/observability/prometheus/prometheus.yml:13 | Target placeholder api.example.invalid en configuración versionada. |

### Precisiones de verificación para la biopsia de minimalismo

- scheduler.ts:69-75 tiene guard local running; evita solapamiento dentro de una instancia. No demuestra coordinación entre máquinas. El void tick() de L77 no bloquea el bootstrap con await, pero puede competir por DB/CPU. No se ha medido el impacto.
- census.ts:222-241 publica únicamente estados presentes y valores no nulos; no se observa invalidación de series anteriores en esa función.
- metrics-exporter.ts:20-26 usa comparación de hashes y el modo compartido; L36 lee estado del worker local; L43-47 calcula y expone p99.
- batch-sink.ts:25 defaults 1024/64/5000/1; L36 y L89 retienen capacidad física incluso si el transporte ignora abort; distingue accepted, exported, rejected, discarded, uncertain. No se debe eliminar esta contabilidad al optimizar.
- provider-usage.ts:17-26 usa afterCommit y persistencia fire-and-forget; los tokens declarados no constituyen recibo de facturación.
- bridge-wiring.ts comprueba sintaxis y binding; no prueba alcanzabilidad efectiva.
- Las once entradas de este apartado no equivalen automáticamente a once bugs independientes: incluyen límites, configuración, riesgos y un stub deliberado; pueden solaparse con las biopsias previas. No se incrementa el total de hallazgos sin reconciliación.

## Alcance y fuentes

Inspección estática directa en GitHub con SHA fijo. No se ha ejecutado el software, sondas, benchmarks ni comprobado configuración efectiva de producción. No se ha modificado código, workflows, infraestructura ni producción. Los archivos indicados como localizados no se han auditado internamente en su totalidad. Las rutas y líneas corresponden a la base forense, no necesariamente al HEAD futuro.

- [scripts/observe](https://github.com/uniscrolliabrain-cloud/agente/tree/c783baed391d7df8bb1568dbeaee0a914629a8f6/scripts/observe)
- [scripts/audits](https://github.com/uniscrolliabrain-cloud/agente/tree/c783baed391d7df8bb1568dbeaee0a914629a8f6/scripts/audits)
- [engine/observation](https://github.com/uniscrolliabrain-cloud/agente/tree/c783baed391d7df8bb1568dbeaee0a914629a8f6/apps/server/src/engine/observation)
- [engine/observability](https://github.com/uniscrolliabrain-cloud/agente/tree/c783baed391d7df8bb1568dbeaee0a914629a8f6/apps/server/src/engine/observability)
- [engine/observer](https://github.com/uniscrolliabrain-cloud/agente/tree/c783baed391d7df8bb1568dbeaee0a914629a8f6/apps/server/src/engine/observer)
- [kernel/audit](https://github.com/uniscrolliabrain-cloud/agente/tree/c783baed391d7df8bb1568dbeaee0a914629a8f6/apps/server/src/kernel/audit)
- [engine/events/exporters](https://github.com/uniscrolliabrain-cloud/agente/tree/c783baed391d7df8bb1568dbeaee0a914629a8f6/apps/server/src/engine/events/exporters)
- [infra/observability](https://github.com/uniscrolliabrain-cloud/agente/tree/c783baed391d7df8bb1568dbeaee0a914629a8f6/infra/observability)
- [ops/observability](https://github.com/uniscrolliabrain-cloud/agente/tree/c783baed391d7df8bb1568dbeaee0a914629a8f6/ops/observability)
- [frontend observability-v1](https://github.com/uniscrolliabrain-cloud/agente/tree/c783baed391d7df8bb1568dbeaee0a914629a8f6/apps/web/src/workspaces/observability-v1)
- [tests/observacion](https://github.com/uniscrolliabrain-cloud/agente/tree/c783baed391d7df8bb1568dbeaee0a914629a8f6/tests/observacion)
- [Informe ejecutivo 2026-12-19](https://github.com/uniscrolliabrain-cloud/agente/blob/observatorio/docs/observabilidad/2026-12-19/00-resumen-ejecutivo.md)
