# MT05 · Comunicaciones empresariales

## Resend

`GET /domains` devolvió un dominio verificado en `eu-west-1`. El detalle del dominio confirmó cuatro
registros verificados, incluidos SPF y DKIM según Resend. La consulta DNS del dominio devolvió SPF en el
ápice. La de `_dmarc` devolvió NXDOMAIN. Estos resultados describen la fecha de la bitácora.

El adaptador existente es [ResendClient](../../../packages/integrations/src/resend.ts). Lo consume
[auth-signup](../../../apps/server/src/auth-signup.ts) para el correo de verificación, con clave
`signup-verify-<id>`. `RESEND_API_KEY` existe. `EMAIL_FROM`, el remitente que lee el runtime,
requiere aprovisionar una dirección del dominio verificado. La clave actual permite lectura de dominios.
La entrega, recepción, límites de envío, bounce y webhook siguen pendientes.

Para verificar el circuito futuro, usar una clave del entorno de prueba y destinatario de prueba de
Resend o autorizado por el founder. Reusar `Idempotency-Key` y preservar el resultado incierto en el
runtime. Antes de recibir eventos, verificar firma Svix sobre el cuerpo crudo, timestamp y event ID;
resolver la empresa por el dominio o referencia de mensaje enlazada al recibo. B08 posee el cableado de
correo. A05/A06/A07/A18 poseen la autoridad del correo empresarial y sus aprobaciones.

[Resend Domains](https://resend.com/docs/api-reference/domains/list-domains) ·
[Resend webhooks](https://resend.com/docs/dashboard/webhooks/introduction)

## WhatsApp Cloud API y Evolution

- El ID coincide con un número Cloud API. Calidad GREEN, verificación del número `EXPIRED`.
- Health de Meta muestra `BLOCKED` en WABA y BUSINESS, y `AVAILABLE` en PHONE_NUMBER y APP.
- El WABA devuelve cinco plantillas `APPROVED` y dos apps suscritas. Esto acredita inventario; el número
  de prueba, el remitente productivo, la URL efectiva del webhook y los permisos de envío necesitan evidencia adicional.
- [config.ts](../../../apps/server/src/config.ts) normaliza los alias de token y phone ID. La salida requiere
  `APP_MODE=live`, `WHATSAPP_OUTBOUND_ENABLED=true` y la aprobación ligada a la revisión exacta. La condición
  del número y las restricciones del proveedor pueden bloquearla aunque se cumpla la autorización local.
- El webhook [valida HMAC](../../../apps/server/src/whatsapp-routes.ts) del cuerpo crudo y usa
  [bindings por canal](../../../apps/server/src/engine/whatsapp-inbound.ts). El token de verificación y
  app secret aparecen en Doppler. `WHATSAPP_WEBHOOK_BINDINGS` no aparece. No se envió ni se recibió un mensaje real.
- Evolution conserva [adaptador](../../../packages/integrations/src/stubs/whatsapp.ts). Faltan
  `WHATSAPP_API_KEY`, `WHATSAPP_BASE_URL` y la instancia autorizada en el alcance observado.

[Meta WhatsApp Cloud API](https://developers.facebook.com/docs/whatsapp/cloud-api/)

## Resto de canales

| Canal | Estado y recorrido |
| --- | --- |
| Gmail | Perfil autorizado probado. Reusar Google OAuth y `ActionService`. Las escrituras requieren borrador revisado y recibo. |
| Meet | Lectura de registros de conferencia aceptada. Permisos de creación visibles en OAuth; requiere recurso de prueba para probar escritura. |
| Slack | Toolkit de la sesión alojada disponible. Credencial y workspace del producto pendientes. OAuth por empresa, scopes de lectura propios. |
| Outlook / Teams | Microsoft Graph o toolkit aprobado. App Entra y cuenta de prueba por empresa; declarar `Mail.Read` y scopes de calendario/Teams según recurso. |
| Zoom | OAuth por cuenta y scopes de lectura de reuniones. Crear invitaciones requiere aprobación, sandbox/entorno de prueba y binding. |
| Telegram | Bot dedicado de pruebas, secret token del webhook y chat allowlisted por tenant. |
| Discord | Bot de pruebas en servidor autorizado, scopes e intents mínimos; permisos de envío separados. |

B08 conserva la integración de canales. Los registros de la sesión alojada se documentan aparte de las
credenciales del producto. [Composio y MCP](08-COMPOSIO-MCP.md)
