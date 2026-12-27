# Observabilidad de AgntiaPro

Tres capas que se complementan:

| Capa | Qué responde | Dónde |
| --- | --- | --- |
| **Informes de observación** | ¿Pasa todo por el runtime? ¿Los chats piensan juntos? ¿Cómo crece el conocimiento? ¿Cómo va el dogfooding? | `/api/observation/*`, mega-app Ciberseguridad → *Panorama cognitivo* e *Informes* |
| **Métricas** | Tendencias por empresa y latencia por etapa del kernel/runtime | `/metrics` (Prometheus) y OTLP → Grafana (`grafana/agntia-observabilidad.json`) |
| **Errores** | Fallos del proceso | Sentry |

## Informes

- `GET /api/observation/overview?window=24h|7d|30d`: informe de entrada para la UX. Compone censo, alertas
  (`evaluateAlerts`) y salud de exportadores; devuelve estado, hallazgos con evidencia, fuentes, conexiones
  y el catálogo de los 30 espacios. Solo administradores de la empresa de la sesión. `format=md` para agentes.
  La salud de exportadores respeta la misma frontera de operador que `/api/cognition-v2/telemetry-health`;
  nunca devuelve tokens ni DSN.
- `GET /api/observation/census?from&until&format=json|md`: censo cognitivo de la empresa de la sesión
  (solo administradores).
- `GET /api/observation/reports`: catálogo (`engine/observation/catalog.ts`). Un informe es una pregunta
  y una selección de lentes; añadir uno es añadir una entrada.
- `POST /api/observation/reports/:id/runs`: genera y guarda; si la empresa tiene Cognition V2, el informe
  entra como tarjeta privada de quien lo pidió.
- `GET /api/observation/turns` y `GET /api/observation/turns/:inputEventId`: replay de un turno. Lo que
  provocó un mensaje humano en Fast, Slow, tarjetas, memorias y aristas, en orden y sin texto del chat.
- `GET /api/observation/alerts`: reglas de alerta como datos (`engine/observation/alerts.ts`) evaluadas
  sobre los últimos 7 días. `no-data` distingue silencio de avería.
- Lentes del censo: circuito, Slow por dentro, SOPs y procedimientos, consumo de modelos, operaciones del
  kernel, personas, agentes, tarjetas, memoria, grafo, atención, diario y empresa.
- Informes diarios automáticos: `OBSERVATION_DAILY_REPORTS=dogfooding,circuito` en el proceso worker.
- Desarrollo del código: workflow `Observe · desarrollo del código` (diario y bajo demanda).
- Observatorio de campañas (`scripts/observe/campaign-report.ts`, en el mismo workflow): archivos de
  código que tocan a la vez varios PR activos (los puntos de cirugía de la convergencia), lo que main
  ha cambiado desde que salió cada rama, entregas por agente y macroturno (`docs/campaigns/*/reports|handoff`),
  pendientes de cada `convergence/CONV*.md`, PR fuera de la convergencia en curso y actividad de la
  documentación (manual, operaciones, recursos, legacy y el catálogo del escribano cuando exista).
  En local: `npx tsx scripts/observe/campaign-report.ts --days 2`.
- **Observatorio diario** (`.github/workflows/observatorio.yml`, 03:17 UTC): ejecuta gates y auditorías,
  la suite completa, dependencias y 14 informes (`scripts/observe/*.ts`) y los publica en la rama
  `observatorio`, carpeta `informes/AAAA-MM-DD/`, con un README de señales de desvío frente al día
  anterior: biopsia diaria de los 30 dominios de la Biopsia-30 (criterios B01–B20 medibles), arquitectura
  y fronteras (kernel sin dominio, ciclos), rumbo frente a la hoja de ruta, salud de tests, superficie HTTP,
  configuración, documentación viva, superficies real/demo, capacidades, dependencias, ramas, código y campañas.
  Los dominios se ajustan en `scripts/observe/lib/domains.ts`.
- **Taller del director**: informe `taller` (cada conversación del día con lo que provocó, SOPs con su
  ensayo, decisiones del kernel, tarjetas, memoria y Slow) e inspector de SOPs `GET /api/observation/sops[/:id]`
  (`?format=md`): qué hace cada paso, qué efectos tendría y cómo han ido sus ejecuciones. El ensayo es una
  lectura del SOP: no ejecuta nada. Informe `procesos` para la arquitectura de procesos.
- **Runtime desplegado en el observatorio**: con los secretos `AGNTIA_API_URL`, `AGNTIA_OBS_EMAIL` y
  `AGNTIA_OBS_PASSWORD` (un usuario de observación administrador de las empresas de dogfooding), el informe
  diario trae para cada empresa el taller, el censo, los SOPs y las alertas a `informes/<día>/runtime/<empresa>/`.
- **Sonda de chat** (`.github/workflows/sonda-chat.yml`, cada hora en el minuto 23 si existe `AGNTIA_PROBE_ENABLED=1`, y a mano siempre): manda un mensaje a un agente del
  runtime desplegado y deja en `sondas/` de la rama observatorio la respuesta o el error, los eventos del
  stream y la traza del turno. Sirve para saber exactamente por qué un chat no responde.
- **Profundidad por turno**: el replay muestra lo que vio el modelo (sobres de prompt Fast/Slow con bytes,
  mensajes y segmentos de contexto con su revisión) y, cuando existe, el contexto transversal del turno:
  dónde estabas (superficie, workspace, sección, ejercicio, recurso), método confirmado aplicado con su
  revisión, fuentes citadas (documento, revisión, fragmento) y lo omitido. Nunca el texto.
- **Cuaderno y métodos**: avance de los 64 ejercicios por área, versiones, últimas ediciones y métodos
  confirmados o retirados (`company-notebook-pages`, `company-method-heads/-revisions`). Informe `empresa-compilada`.
- **Capacidades**: contratos del registro C8 con riesgo, efectos y aprobación, ejecutores, herramientas sin
  ejecutor y la evidencia de instalación de los repos hijos cuando la composición la entrega.
- **Mapa de convergencia** (`scripts/observe/convergencias.ts`, diario): ramas de entrega/cierre/convergencia,
  qué contiene cada una, conflictos REALES con main y entre ellas (`git merge-tree`), ramas de agente sin
  recoger y trabajo por scope de commit.
- **Certificación automática** (`.github/workflows/certificar.yml`): cada push a `campaign/**/entrega`,
  `cierre` o `convergencia*` ejecuta instalación, typecheck, arquitectura, capacidades, auditorías, builds,
  suite completa, conflictos con main y convergencia, y publica `CERTIFICADO.md` (APTA / NO APTA con el SHA)
  en `observatorio/certificaciones/`. A mano: Actions → Certificar rama de entrega → rama.
- **Empresa compilada en el tiempo**: una foto diaria por empresa (huellas, nunca texto) de ejercicios,
  métodos, SOPs, publicación y capacidades, y lo que cambió de un día a otro (`GET/POST /api/observation/snapshots`,
  informe `empresa-compilada`). La toma el refresco de métricas (`OBSERVATION_METRICS_REFRESH_MINUTES`).
- **Entrenamiento agéntico**: qué métodos confirmados usan los turnos, cuántas veces, con qué revisión y si
  está obsoleta (informe `entrenamiento`, alerta `metodo-obsoleto`).
- **Consumo estimado**: tokens de entrada y salida por carril y persona (≈4 bytes/token) y coste si se
  define `OBSERVATION_MODEL_PRICES` (`{"fast":{"in":0.3,"out":1.2}}`, € por millón).
- **Efectos de negocio**: recibos por capacidad (confirmado, aceptado sin confirmar, pendiente, sin efecto,
  incierto) y lista por reconciliar (informe `efectos`, alerta `efectos-inciertos`).
- **Sonda del recorrido** (workflow Sonda de chat, campo «recorrido» = `defecto` o plan JSON): varios turnos
  en el mismo hilo cambiando de pantalla y comprobaciones sobre la traza (responde, Cognition V2, conserva el
  hilo, reconoce dónde estás, aplica método, cita fuentes).
- **Avisos al móvil**: si el observatorio diario levanta señales, las publica en el issue fijo
  «Observatorio: señales de desvío» (la app de GitHub notifica).
- **Circuito determinista** (informe `circuito-determinista`; mega-app: Bus, JEV, Thoughts, Grafo):
  `GET /api/observation/bus` (cursor, retraso y bandeja de cada consumidor, reintentos y cartas muertas),
  `/events/:id/chain` (cadena causal y estado en cada consumidor), `/slow/:jobId` (fases, salida ligada,
  clasificación, propuesta y objetos), `/jev` (clasificador, familias, revisión, respuestas por pregunta con
  confianza y recibos de salida), `/thoughts` y `/graph/:id?depth=1..3` (vecindario por capas con el evento
  que creó cada arista). Alertas `bus-cartas-muertas` y `bus-retraso`. Nunca cuerpos de texto.
- Fábrica de integraciones: contrato de observación en [FABRICA-INTEGRACIONES.md](FABRICA-INTEGRACIONES.md).

## Métricas y Grafana

Arranque rápido local: `docker compose -f infra/observability/docker-compose.yml up` (Prometheus + Grafana
con el dashboard ya cargado; ver la cabecera del fichero).

- `/metrics` exige la cabecera `x-metrics-token` = `METRICS_TOKEN`. Prometheus 3 la envía desde un fichero
  (`prometheus/prometheus.yml`, `http_headers`).
- `OBSERVATION_METRICS_REFRESH_MINUTES=15` en el proceso API: recalcula censo y alertas de cada empresa,
  aunque nadie abra la app, para que Grafana tenga series vivas.
- Reglas de Prometheus: `prometheus/agntia-alertas.yml` (las mismas que ve la mega-app en *Alertas*).

1. Prometheus raspa `GET /metrics` del API y del worker. Las series `agente_observation_*` se actualizan
   cada vez que se genera un censo o informe (también los diarios).
2. OTLP (opcional): `AGENTE_OTEL_ENABLED=true`, `AGENTE_OTEL_METRICS_ENDPOINT=https://…/v1/metrics`,
   `AGENTE_OTEL_ALLOWED_ORIGIN=https://…`, y `AGENTE_OTEL_BEARER_TOKEN` o `AGENTE_OTEL_BASIC_AUTH`.
   Exporta `agente.kernel.stage.duration` por etapa (`kernel.decision`, `runtime.result`, …).
3. Importa `grafana/agntia-observabilidad.json` en Grafana y elige el datasource Prometheus.

## Sentry

`AGENTE_SENTRY_ENABLED=true`, `SENTRY_DSN`, `AGENTE_SENTRY_ALLOWED_ORIGIN` y, opcional,
`AGENTE_SENTRY_SAMPLE_RATE` (0–1, por defecto 0.1). El estado de ambos exportadores se ve en la mega-app,
espacio *Métricas y SLO*.

## Pendiente (stubs)

| Pieza | Qué falta |
| --- | --- |
| Informe de código dentro de la app | Token de GitHub de solo lectura en el servidor; hoy enlaza a GitHub Actions. |
| Lanzar auditorías o biopsias desde la app | `workflow_dispatch` con token; botón en construcción. Diseño en [2026-12-24-diseno-botones-auditoria.md](../../docs/legacy/docs/observabilidad/2026-12-24-diseno-botones-auditoria.md). |
| Contexto, entregas, RAG, RLS, egress, auditoría | Espacios reservados en la mega-app, marcados «en construcción». |
| Despliegue | Prometheus, Grafana, colector OTLP y `SENTRY_DSN` en producción. |
