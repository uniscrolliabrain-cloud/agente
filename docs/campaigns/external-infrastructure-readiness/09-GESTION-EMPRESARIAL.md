# MT09 · CRM, gestión y comercio

El [manifiesto de workspaces](../../../packages/workspaces/MANIFEST.yaml) contiene HubSpot, Airtable,
Notion, Stripe, Shopify, Holded, Odoo, Factorial y otros espacios. Un scaffold o contrato de workspace no
acredita una cuenta, API ni una operación externa. Google Sheets cuenta con cliente y scopes comprobados;
la lectura de un spreadsheet requiere ID y rango de prueba. Google Workspace se detalla en MT04.

| Prioridad | Candidato | Recurso y autorización que faltan |
| --- | --- | --- |
| Alta | GoHighLevel, HubSpot | Ubicación/cuenta CRM de prueba, OAuth por empresa, scopes de contactos y oportunidades, webhooks y deduplicación. |
| Alta | Airtable, Notion | Base o páginas de pruebas, scopes de lectura y ownership exacto. Acreditar conexiones seleccionadas. |
| Alta | Calendly y reservas | Tipo de evento de prueba, lectura de disponibilidad y acuerdo de identidad de asistentes. |
| Alta | Stripe y Shopify | Test mode/tienda dev, cuenta de prueba, scopes de lectura y firma webhook. |
| Media | WooCommerce, Microsoft 365 | Sitio staging/tenant Entra de pruebas. Separar ficheros, correo, inventario y pedidos. |
| Media | Holded y Odoo | Empresa/base sintética y roles separados de facturas, inventario, compras y contabilidad. |
| Media | Linear, Trello, DocuSign | Tablero/proyecto/entorno demo. Escribir issues o enviar sobres requiere decisión de autoridad. |
| Condicionada | Factorial y Personio | Tenant de pruebas y minimización de datos personales. Scope y autorización antes de consultar fichas. |

Stripe dispone de [cliente HTTP](../../../packages/integrations/src/stubs/stripe.ts) y receptor de
[firma](../../../apps/server/src/billing-routes.ts). `STRIPE_API_KEY` y `STRIPE_WEBHOOK_SECRET` no figuran en
la configuración visible. La prueba futura empieza por metadatos de test mode, binding de cuenta
`tenant → customer`, deduplicación de evento y reconciliación. Una acción CODER o importación no concede
autoridad de cobro. Facturación, descuentos, movimientos de inventario y reembolsos pasan por aprobación
exacta, recibo y entorno separado antes de habilitar.

[Temas CRM y comercio en la matriz](15-MATRIZ-CERTIFICACION.md)
