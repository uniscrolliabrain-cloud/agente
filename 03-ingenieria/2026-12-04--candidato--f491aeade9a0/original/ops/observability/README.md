# VIVA — Collector de métricas

Configuración de referencia para OpenTelemetry Collector contrib. No activa ningún proveedor ni modifica despliegues existentes.

El receptor HTTP escucha exclusivamente en loopback. Para recibir métricas de procesos remotos, instalar un proxy TLS autenticado con límites de tamaño y tasa delante del receptor; no publicar el puerto 4318 directamente. El exportador de Agente exige HTTPS y origen explícitamente autorizado.

Variables del collector: GRAFANA_OTLP_ENDPOINT (base OTLP HTTPS de la cuenta), GRAFANA_OTLP_AUTHORIZATION (cabecera completa, normalmente Basic). Inyectar mediante el gestor de secretos. No incluir credenciales en el YAML.

Variables de Agente: AGENTE_OTEL_ENABLED=true, AGENTE_OTEL_METRICS_ENDPOINT (URL HTTPS completa /v1/metrics), AGENTE_OTEL_ALLOWED_ORIGIN, AGENTE_OTEL_BEARER_TOKEN (si el proxy usa bearer). No confundir el endpoint base del collector con el endpoint de métricas del proceso.

Validar la configuración con la versión concreta del collector antes de arrancar. Verificar rechazo de solicitudes sin autenticación en el proxy, recepción OTLP, separación por service.name/service.instance.id y alertas de pérdidas. La aceptación HTTP del collector no certifica entrega a Grafana. Las colas son volátiles y los reintentos pueden duplicar métricas delta.

Este pipeline solo recibe métricas. No admite trazas, logs, prompts ni expedientes cognitivos. Sentry requiere una integración separada y sanitizada. No activar en producción sin gate de transporte y revisión de secretos.
