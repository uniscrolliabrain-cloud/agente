# MT14 · Oportunidades y conectores pendientes

La [matriz estructurada](inventario.json) incluye API oficial, permisos propuestos, workspace, dueño y
siguiente paso por candidato. Un plan comercial gratuito solo figura cuando se verificó de forma explícita.
Los endpoints públicos de Coinbase y Binance respondieron sin credencial. Los casos de dashboard, OSS o
sandbox descritos requieren comprobar elegibilidad, cuota, términos y región en la cuenta escogida.

| Prioridad | Oportunidad | Motivo y camino de coste acotado |
| --- | --- | --- |
| Alta | Resend y Meta WhatsApp | Canales ya cableados. Completar remitente/DMARC o desbloqueo WABA/BUSINESS y probar en entorno autorizado. |
| Alta | Composio, Gmail y Google Drive | Alto aprovechamiento de cuentas existentes. Confirmar proyecto y coste de toolkit sin duplicar operaciones nativas. |
| Alta | Sheets, Docs, Slides y Calendar | Scopes/workspace ya presentes. Obtener recursos de prueba antes de cualquier escritura. |
| Alta | HubSpot o GoHighLevel y Airtable | CRM y seguimiento comercial. Empezar por exportación o sandbox oficial de lectura, después OAuth por tenant. |
| Alta | Search Console y Analytics | Evidencia útil para Agntia Webdesign y Marketing. Usar propiedad de prueba y scopes de solo lectura. |
| Media | Notion, Slack, Linear, Trello | Espacios de trabajo con contratos ya inventariados. Priorizar una instalación de pruebas por producto. |
| Media | Stripe y Shopify | Integración de test mode/tienda dev. No extrapolar permisos de producción. |
| Media | WordPress, LinkedIn, YouTube, TikTok | Staging y desarrollo con APIs oficiales. La revisión de app y publicación se certifican aparte. |
| Media | Groq, DeepSeek, Qwen, NVIDIA, Bedrock y Vertex | Comparar latencia/región/modelo con las interfaces existentes. Cotejar costes del modelo y plan primero. |
| Condicionada | Runway, fal.ai y Document AI | Presupuesto, retención y proyecto aprobados; pruebas sintéticas con un solo artefacto cuando se autorice. |
| Condicionada | eToro, Sego Finance y fuentes económicas | Lectura oficial y derechos de datos, o enlace externo cuando la API no esté acreditada. |

SDK y alcance orientativos: clientes REST con `fetch` y Zod cuando ya hay contrato, Google Workspace directo,
Microsoft Graph SDK para M365, Stripe SDK si el adaptador vigente lo requiere, Shopify Admin GraphQL y
`google-auth-library`/ADC para GCP. Un SDK no justifica otra cola ni un cliente global sin binding.

Composio es candidato para CRM, comunicación y gestión si admite la acción, scopes, aislamiento y rendimiento
que necesita el contrato. La disponibilidad del toolkit de producto se confirma con la API v3 cuando
la credencial se restablezca. Mantener proveedores sin cuenta en estado pendiente y enlazar su API oficial.
