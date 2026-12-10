# Adaptadores y contratos de integración

| Fichero | Uso actual |
| --- | --- |
| `stripe.ts` | Adaptador usado por `/api/billing/*` para clientes, enlaces de pago y facturas. Sin credencial devuelve 503. Los webhooks quedan pendientes. |
| `whatsapp.ts` | Adaptador Evolution usado por el servicio y el envío saliente de WhatsApp. Sin credencial o URL devuelve 503. |
| `gmb.ts` | Contrato de Google Business Profile. Sus métodos devuelven 503 y el servidor no lo monta. |
| `social.ts` | Contrato de publicación social. Sus métodos devuelven 503 y el servidor no lo monta. |

El proveedor Meta usa `../meta-whatsapp.ts`. El flujo saliente selecciona
el proveedor según la conexión de la empresa y vincula la aprobación al envío.
