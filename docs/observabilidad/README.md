# Observabilidad operativa

Los informes generados se consultan en la [rama observatorio](https://github.com/uniscrolliabrain-cloud/agente/tree/observatorio/docs/observabilidad), por día. No se escriben en main.

## Entrega 2026-12-24

- [Paquete de entrega y auditoría 2026-12-24](../legacy/docs/observabilidad/entregas/2026-12-24/README.md): relación del trabajo de ayer y hoy, archivos tocados, catálogo de descubrimientos, preparación para auditar con Claude CLI, verificación y [`hallazgos.json`](../legacy/docs/observabilidad/entregas/2026-12-24/hallazgos.json).
- API del informe de entrada: `GET /api/observation/overview?window=24h|7d|30d&format=json|md` (administrador de la empresa; salud de exportadores bajo frontera de operador). Guía en [infra/observability/README.md](../../infra/observability/README.md).
- Diseños: [UX de observabilidad](../legacy/docs/observabilidad/2026-12-24-diseno-ux-observabilidad.md) y [botones de auditoría](../legacy/docs/observabilidad/2026-12-24-diseno-botones-auditoria.md).

## Activación de producción

Doppler es la fuente de configuración del despliegue existente. No reutilizar el config DEV de .doppler.yaml para producción. Verificar el config efectivo del entorno production del workflow deploy.yml (prd por defecto) mediante un operador autorizado.

- API Fly: OBSERVATION_METRICS_REFRESH_MINUTES=15.
- Worker Fly: OBSERVATION_DAILY_REPORTS=taller,dogfooding.
- GitHub Actions: AGNTIA_API_URL, AGNTIA_OBS_EMAIL, AGNTIA_OBS_PASSWORD. Cuenta dedicada, limitada a tenants de dogfooding autorizados. No usar credenciales del fundador.
- AGNTIA_CHILDREN_TOKEN: token de lectura limitado a los repos hijos autorizados; no reutilizar token de despliegue.

Los valores de configuración no secretos pueden mantenerse en la configuración de despliegue; los secretos se provisionan por canal seguro. No imprimir valores ni guardarlos en commits, logs o informes. No copiar el conjunto completo de secretos de Doppler al observatorio.

Antes de activar publicación de datos de producción, comprobar que el repositorio y sus artefactos tienen acceso restringido a los destinatarios autorizados para todos los tenants observados. Si no puede acreditarse, dejar la recopilación desactivada. Los informes detallados pueden contener datos empresariales y deben permanecer dentro de su frontera de acceso.

## Gate de activación

1. Confirmar nombres y config Doppler, sin revelar valores.
2. Confirmar API y worker objetivo; aplicar configuración mediante el procedimiento de despliegue existente.
3. Verificar autenticación de observación y cobertura explícita de tenants.
4. Confirmar informes persistidos, métrica actualizada y alerta de no-datos.
5. Registrar SHA, run, fecha y estado de cada comprobación. Ausencia de datos no equivale a éxito.



## MT14 — Acta de activación (2026-12-15)

- GitHub confirma que el repositorio padre es **público**. Las ramas, los issues y los artefactos de Actions no constituyen una frontera privada. Por tanto, en este repositorio solo se publicará observación técnica que no contenga datos empresariales privados.
- Decisión del fundador (2026-12-16): las empresas observadas son suyas y acepta publicar sus informes en este repositorio público. Se activa de forma explícita con la variable de repositorio `AGNTIA_OBS_PUBLIC_OK=1`; sin ella, el bloqueo sigue vigente. Las credenciales nunca se publican, solo los informes (metadatos, sin texto de conversaciones ni prompts). Revisar esta decisión antes de observar empresas de terceros.
- Las sondas de chat y los informes del runtime quedan bloqueados en Actions si el destino no es privado y no existe `AGNTIA_OBS_PUBLIC_OK=1`. Los informes detallados necesitan un destino privado aprobado, `AGNTIA_OBS_PRIVATE_OUTPUT=1` y la lista explícita `AGNTIA_OBS_TENANTS`. Los secretos de acceso a hijos y métricas se retienen también en workflows públicos.
- Doppler: conexión autorizada al config de desarrollo de la campaña; acceso a `prd` denegado. No se han leído valores de secretos ni se ha intentado ampliar permisos. No reutilizar el token de desarrollo para producción.
- GitHub: existen DOPPLER_TOKEN, FLY_API_TOKEN y credenciales de Grafana/Sentry. No aparecen AGNTIA_API_URL, AGNTIA_OBS_EMAIL, AGNTIA_OBS_PASSWORD, AGNTIA_CHILDREN_TOKEN ni METRICS_TOKEN en el inventario de secretos del repositorio. El entorno production no tiene secretos propios registrados. Las variables DOPPLER_PROJECT y DOPPLER_CONFIG apuntan a agntiapro/prd.
- Fly: API iniciada en fra, worker separado detenido en fra. El manifiesto de API declara worker operativo y cognitivo embebidos; esto no acredita que el despliegue actual cumpla esa configuración. No iniciar el worker separado hasta verificar leases, rol e imagen efectiva.
- El despliegue existente importa secretos de Doppler y aplica fly.toml/fly.worker.toml. No se ha modificado la configuración efectiva ni se ha reiniciado producción.

### Pendientes para cerrar la activación

1. Certificar código y decidir destino privado de informes detallados; conservar en el padre público únicamente información técnica publicable.
2. Provisionar usuario de observación dedicado y tenants de pruebas, no reutilizar ADMIN_PASSWORD ni el token de despliegue.
3. Autorizar configuración prd mediante un operador competente y sincronizar únicamente claves necesarias; no exportar valores a logs o archivos del repositorio.
4. Aplicar refresco de métricas y catálogo de informes al rol correcto, comprobar recepción efectiva de métricas y exportadores. Verificar el scheduler sobre el proceso activo antes de escalar un worker adicional.
5. Ejecutar preflight de configuración, sonda en tenant de pruebas y observatorio diario, con SHA/run/resultado. Revisar la entrega privada antes de habilitar avisos automáticos.

Estado (2026-12-15, MT14): bloqueado para datos reales. La decisión del fundador del 2026-12-16 permite publicar informes en el repositorio público solo con `AGNTIA_OBS_PUBLIC_OK=1`; los pendientes anteriores siguen abiertos hasta comprobarlos en GitHub y en el despliegue. No certificado.
