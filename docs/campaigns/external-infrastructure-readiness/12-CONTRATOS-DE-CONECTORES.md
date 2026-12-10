# MT12 · Contratos técnicos de conectores

El [inventario](inventario.json) da un ID estable de diagnóstico por operación. `capabilityId` indica el ID
existente cuando se pudo identificar. Los IDs pendientes de alta deben salir del contrato canónico durante
A08/B08. Esta campaña añade dos sondas de lectura al diagnóstico existente. No incorpora un ejecutor externo.

## Puertos existentes

| Adaptador | Entrada / salida | Efectos y fallos |
| --- | --- | --- |
| [GoogleClient](../../../packages/integrations/src/google.ts) | ID de recurso tipado y token operativo, respuesta de Gmail/Drive/Calendar/Workspace. | OAuth por conexión. Lectura con backoff; mutación incierta se conserva como `OutcomeUnknownError` para reconciliar. |
| [ResendClient](../../../packages/integrations/src/resend.ts) | `EmailMessage` con remitente, destino, asunto, HTML/texto y clave opcional. Devuelve `EmailSendResult` con ID. | `POST /emails`, Bearer, remitente obligatorio. Timeout fijo del cliente. 408/429/5xx son resultado incierto. |
| [MetaWhatsAppClient](../../../packages/integrations/src/meta-whatsapp.ts) | Destinatario y texto validado. Devuelve ID del mensaje aceptado. | Graph versionado, Bearer, 20 s. Red/408/429/5xx pasan a incierto. Se reconcilia antes de reintentar. |
| [WhatsApp inbound](../../../apps/server/src/engine/whatsapp-inbound.ts) | Evento tipado y binding por canal. Devuelve recepción en inbox durable. | HMAC sobre cuerpo crudo en ruta de entrada, dedupe y resolución de empresa antes del efecto interno. |
| [AvatarProviderPort](../../../apps/server/src/engine/voice-v2/contracts.ts) | Sesión V2 y señal. Devuelve sesión, token efímero y caducidad; interrupción y cierre. | Consentimiento y presupuesto. Timeout/cancelación acotados, sin reutilizar sesiones entre empresas. |
| [Readiness](../../../scripts/trans-provider-readiness.mjs) | ID conocido, nombres requeridos y receptor de status HTTP. | GET de metadatos de Anam/Composio. Timeout 15 s, sin seguir redirecciones ni exponer respuesta o clave. |

Las rutas explícitas están en `endpoint` del inventario. Si la ruta no se probó, `officialDocs` es la
referencia oficial para fijarla. Los nombres observados y los permisos están en `variablesObserved` y
`authAndScopes`. Una clave presente no prueba elegibilidad productiva.

## Campos que debe aportar un nuevo adaptador

1. **Identidad y tipado.** ID de
   [capabilityContractSchema](../../../packages/domain/src/capability.ts) y versión C8. Definir Zod/DTO,
   input de negocio, salida mínima, vínculo al workspace y revisión del proveedor. Versionar un cambio de
   payload u operaciones. Conservar IDs de referencia de proveedor en el recibo, según política de datos.
2. **Credencial y destino.** Resolver endpoint, secret y cuenta desde configuración o binding por tenant.
   Validar audiencia y scopes; tratar la base URL como configuración confiable con TLS. Aplicar egress
   allowlist para clientes, nunca URL o connection ID arbitrarios de un modelo.
3. **Efectos y aprobación.** Clasificar lectura, escritura, coste, llamada, publicación, pago y administración.
   Conservar autoridad C5 y revisión C6 ligada al input. C7 ejecuta el paso y deja recibo. Para correo,
   cuenta, destinatario y contenido forman parte de la revisión. Para compra, éxito de API y cobro no son
   equivalentes sin estado/recibo verificable.
4. **Cuotas y tiempo.** Una llamada por operación certificadora, timeout explícito y cancelación propagada.
   Respetar `Retry-After` en lecturas transitorias, aplicar backoff con jitter y tope por proveedor/tenant.
   La cuota del plan procede de su consola o endpoint autorizado y no se presume.
5. **Errores y reintentos.** Traducir autorización inválida, permisos, recurso inexistente, validación,
   cuotas, indisponibilidad y resultado incierto sin cuerpos sensibles. Reusar idempotency key derivada
   de operación durable. Un timeout de escritura se reconcilia antes de una nueva tentativa.
6. **Webhooks.** Validar firma conforme al proveedor sobre bytes originales, timestamp, ventana antirreplay
   y event ID. Resolver tenant por binding verificado; conservar evento normalizado, dedupe y recibo.
   Especificar rotación administrada y comportamiento ante revocación o firmas inválidas.
7. **Verificación.** Probar permiso legítimo mínimo, denegación, dos empresas, idempotencia, límites y error
   incierto en fixture. Probar en entorno externo autorizado únicamente las operaciones cuya evidencia falte.

Composio y MCP usan C8 y el runner existente. Las variantes por proveedor quedan como documentos de diseño
hasta que se verifiquen sus endpoints y C5/C7 permitan ejecutar. La lista operativa por proveedor está en la
[matriz](15-MATRIZ-CERTIFICACION.md).
