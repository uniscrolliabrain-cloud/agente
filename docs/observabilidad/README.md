# Observabilidad operativa

Los informes generados se consultan en la [rama observatorio](https://github.com/uniscrolliabrain-cloud/agente/tree/observatorio/docs/observabilidad), por día. No se escriben en main.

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

Estado MT03: configuración preparada; acceso directo a Doppler/Fly y escritura de secretos no disponibles en esta sesión. No activado ni certificado.
