# MT08 · Composio, MCP y automatización

## Proyecto del producto

`COMPOSIO_API_KEY` figura en Doppler. Dos GET al backend oficial v3 devolvieron 401 con `x-api-key`:
`/connected_accounts?limit=100` y `/toolkits?limit=100`. La prueba acredita alcance de red y rechazo de
autenticación. No hay un recuento válido de cuentas o toolkits de ese proyecto. Confirmar el proyecto y
la vigencia del token con el founder antes de rotar o autorizar conexiones.

El [inventario existente](../../../scripts/lib/connections.ts) ya registra la variable. Se añadió una
sonda acotada al [diagnóstico transversal](../../../scripts/trans-provider-readiness.mjs), con respuestas
sanitizadas. El runtime del padre no tiene un ejecutor Composio. La campaña de conectores anterior describe
opciones y propagación, no una instalación productiva.

## Sesión alojada

El descubrimiento de herramientas en esta sesión devolvió Gmail, Google Drive y Slack como conexiones
activas pertinentes. Solo se consultó su descubrimiento. Estas conexiones no certifican el proyecto de
AgntiaPro. No aparecieron herramientas pertinentes de Resend, Outlook o Teams en esa consulta; se conserva
la alternativa oficial directa. Los identificadores y datos de cuentas quedan fuera de este informe.

## Frontera propuesta

1. Crear OAuth de una empresa de prueba y registrar un binding inyectado por el servidor con tenant,
   toolkit, cuenta conectada, acciones permitidas, scopes y versión del manifiesto. La selección de cuenta
   no acepta IDs aportados por un prompt, URL o cuerpo.
2. Mantener Google directo para las operaciones ya cableadas y Resend directo para email de plataforma.
   Evaluar Slack, Outlook, Notion y CRM vía Composio cuando el toolkit permita el alcance de datos exigido.
3. Preparar una capacidad por acción aprobada con esquema de entrada/salida y riesgo. Kernel autoriza;
   Runtime resuelve la cuenta y ejecuta la llamada, comprueba los resultados, registra recibo y reconcilia
   efectos inciertos. El modelo no obtiene un ejecutor genérico, una sesión MCP o credenciales.
4. Probar preparación de lectura de dos empresas, desactivación de una conexión, autorización cruzada
   denegada y caché separada. No asumir cuotas, regiones, egress ni límites hasta verificar el plan.
5. MCP, n8n y Make requieren la misma lista de acciones y bindings. Los webhooks usan firma, ventana
   antirreplay, deduplicación y resolución de identidad antes de entrar al bus. No se detectaron
   credenciales n8n ni Make en la configuración consultada.

B06/A08 posee la instalación del paquete y B08 su integración. A05/A07 fijan la ejecución. El catálogo
puede inventariarse antes de resolver esas dependencias.

[Composio API](https://docs.composio.dev/) · [Protocolo MCP](https://modelcontextprotocol.io/specification)
