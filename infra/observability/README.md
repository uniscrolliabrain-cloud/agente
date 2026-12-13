# Observabilidad de AgntiaPro

Tres capas que se complementan:

| Capa | Qué responde | Dónde |
| --- | --- | --- |
| **Informes de observación** | ¿Pasa todo por el runtime? ¿Los chats piensan juntos? ¿Cómo crece el conocimiento? ¿Cómo va el dogfooding? | `/api/observation/*`, mega-app Ciberseguridad → *Panorama cognitivo* e *Informes* |
| **Métricas** | Tendencias por empresa y latencia por etapa del kernel/runtime | `/metrics` (Prometheus) y OTLP → Grafana (`grafana/agntia-observabilidad.json`) |
| **Errores** | Fallos del proceso | Sentry |

## Informes

- `GET /api/observation/census?from&until&format=json|md`: censo cognitivo de la empresa de la sesión
  (solo administradores).
- `GET /api/observation/reports`: catálogo (`engine/observation/catalog.ts`). Un informe es una pregunta
  y una selección de lentes; añadir uno es añadir una entrada.
- `POST /api/observation/reports/:id/runs`: genera y guarda; si la empresa tiene Cognition V2, el informe
  entra como tarjeta privada de quien lo pidió.
- Informes diarios automáticos: `OBSERVATION_DAILY_REPORTS=dogfooding,circuito` en el proceso worker.
- Desarrollo del código: workflow `Observe · desarrollo del código` (diario y bajo demanda).

## Métricas y Grafana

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
