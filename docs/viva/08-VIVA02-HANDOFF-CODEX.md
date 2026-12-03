# Handoff Codex — VIVA02
Actúa como ingeniero de integración, no rediseñes Trans00–07. Lee README, plan 06-VIVA02 y ledger de viva/01-baseline. Trabaja exclusivamente en esta rama.
## Código real
- apps/server/src/engine/observability/hooks.ts: proyección allowlist y métricas locales.
- apps/server/src/engine/observability/batch-sink.ts: cola acotada, single flight, timeout cooperativo, contabilidad.
- apps/server/src/engine/events/exporters/otel.ts: nuevo adaptador OTLP HTTP JSON de histogramas delta (edf7ef02). No genera spans ficticios.
- tests/viva02-batch-sink.test.ts: pruebas escritas, no ejecutadas.
## Remate obligatorio
1. Releer diff y consumidores de OtelExporter. Verificar tipos TS, especificación OTLP, timestamps de intervalo (actualmente iguales, corregir con inicio real), límites de sumas finitas, respuesta parcial y cuerpo vacío válido según protocolo. No declarar entrega si falla.
2. Integrar en bootstrap real index.ts y worker-entry.ts, revisar createApp para evitar duplicación. Configuración explícita opt-in, HTTPS, allowlist de origen, secretos solo entorno; sin proveedor configurado mantener métricas locales. No iniciar red en tests.
3. Shutdown acotado, contabilizar descartes e incertidumbre; transporte no cooperativo no debe multiplicar envíos. No reintentar a ciegas. Exponer salud agregada en registry existente sin IDs.
4. Grafana: reutilizar endpoint agregado y dashboards existentes, métricas de cola, latencia, drops y stalled. Sentry: localizar integración existente o añadir adaptador opt-in con scrubber y sin prompts, payloads, identificadores o credenciales. No confundir telemetría agregada con expediente VIVA03.
5. Pruebas con transporte inyectado: JSON OTLP, atributos cerrados, error HTTP, parcial, timeout, cancelación, overflow, shutdown, sin credenciales en logs, API y worker sin duplicación. Verificar conservación received=accepted+rejected y accepted=exported+discarded+uncertain+queued+inFlight.
6. Ejecutar typecheck, tests focales, gate y gate:cognition-v2. Documentar comandos, resultados y SHA. No activar proveedores reales ni modificar main.
Aceptación: exporter conectado opt-in, métricas locales preservadas, fallos externos no cambian resultados durables, pruebas verdes, evidencia reproducible. Estado inicial NO CERTIFICADO.
