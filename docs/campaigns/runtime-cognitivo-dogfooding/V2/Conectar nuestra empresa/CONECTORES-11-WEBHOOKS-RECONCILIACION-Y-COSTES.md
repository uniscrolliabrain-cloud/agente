# 11 — Webhooks, reconciliación, límites y coste de conectores
Fecha 2026-12-02. Fuentes: integration/viva-codex @ a56c04648612ffa7f64f6165dd1c63ffb0eef338; CODE @ 7fcdbabef180cc2c8082716cd939e2566333bcb0 (metered transport del informe 09). Investigación estática; UX demos, no se cambian.

## WhatsApp como patrón existente de entrada
apps/server/src/whatsapp-routes.ts (92637de0) verifica challenge, token de verificación, HMAC sha256 de payload y rate limiter 120/60s; resuelve binding de cuenta, valida y restaura scope de tenant antes de enqueue. No aceptar tenant indicado por payload externo como prueba de identidad.
engine/whatsapp-inbound.ts (9efe4417) distingue meta/evolution, valida bindings, evita owner ambiguo entre tenants en configuración observada, bindingFor por provider/accountId, validateBinding contrasta tenantService; durable inbox deriva SHA256 de tenant/owner/provider/account/message.id. enqueue valida identidad del inbox y de tarea. Es patrón para recepción durable, no implementación genérica de webhooks. La restricción de owner a un tenant merece revisión antes de generalizar multiempresa.
engine/whatsapp-outbound.ts (ca5c38ec) vincula draft a destinatario/texto, tenant/owner, connectionGeneration, expiración y opcional inbox/canal; revisionFor calcula digest. ApprovalInput exige revisión exacta. OperationStatus dispatching/accepted/rejected/failed/outcome_unknown. provisionWhatsAppConnection devuelve metadata sin secret. No confundir aceptación con entrega ni asumir que esta ruta específica ya pasa por CapabilityRunner universal: verificar convergencia antes de extenderla.
La respuesta al webhook debe reflejar persistencia/admisión, no éxito de todos los procesos derivados. Webhook repetido puede requerir reanudar trabajo pendiente; dedupe no equivale a descartar sin comprobar estado.

## Propagación futura de eventos externos
1. Autenticar firma sobre bytes originales según contrato de proveedor, validar tamaño, timestamp/nonce si aplica, rate limit y tipo de evento.
2. Resolver cuenta externa desde binding de custodia y política vigente, restaurar scope de tenant y principal de servicio autenticado.
3. Persistir inbox durable con identidad de evento, fuente, hash, receivedAt, revisión/sequence cuando disponible. No guardar datos completos indiscriminadamente; aplicar minimización y retención.
4. Reconciliar evento duplicado, tardío, fuera de orden o incompleto. Si falta evidencia, consultar proveedor mediante lectura autorizada; no retroceder un estado por orden de llegada.
5. Normalizar al dominio: entidad externa, mapping canónico, provenance, cambio confirmado. Emitir evento de negocio únicamente cuando semántica y evidencia lo permitan. Un webhook de pago iniciado no es payment.succeeded.
6. Consumidores durables avanzan cursor/checkpoint e idempotencia; proyecciones actualizan grafo, vistas, contexto. Reacciones que generen efectos externos vuelven al runtime con autorización y claim.
7. Si el proveedor no tiene webhook suficiente, polling incremental con cursor, ventanas solapadas/dedupe, backoff y reconciliación; indicar frescura real.
8. Revocación cancela sincronizaciones nuevas, preserva estado de operación pendiente para conciliación autorizada y aplica retención/revocación de fuentes.

## Matriz de entrada por familia (propuesta, no disponibilidad certificada)
| Familia | Evidencia a conservar | Riesgo de propagación |
|---|---|---|
| GitHub/GitLab/Vercel | repositorio, SHA, deployment/pipeline ID, estado | confundir push con despliegue o merge |
| Gmail/Outlook/Slack/Teams/Discord | cuenta, mensaje/hilo/canal, revisión, ACL | duplicar contacto/ticket, exponer contenido |
| Stripe/Square/QuickBooks/Brex | cuenta, pago/factura/movimiento, importe/moneda, estado | doble contabilización, reembolso pendiente |
| Drive/Dropbox/Notion/SharePoint | archivo/página, versión, ACL, tombstone | RAG obsoleto o revocado |
| CRM/tareas/soporte | objeto, etapa, responsable, revisión | crear lead por cada cambio |
| Marketing/analítica | cuenta, periodo, dimensiones, atribución | doble conteo y métricas incompatibles |
| IA/diseño | modelo, artefacto, digest, uso | contenido generado presentado como hecho |

## Límite económico y operativo
rate-limit.ts (a33acd30) RateLimiter ofrece takeForTenant(tenantId,userId,action), takeForUser y take; inspeccionar durabilidad/distribución antes de usarlo como cuota contractual. Límite de frecuencia local no es presupuesto financiero ni cuota global de proveedor.
code-metered-transport.ts (5c576252) restringe endpoint OpenRouter, modelo, fallback y clase free max_price cero. Es patrón específico; no implica que Composio, MCP ni SDKs externos sean gratis. CapabilityContract.cost admite timeMs, tokens, currencyEur; estimación declarada no equivale a gasto real.
Propuesta: registro de coste por tenant, conexión, proveedor, capability, operación/paso/intento, unidad (tool call, token, GB, minuto, request), precio/version, moneda, estimación previa y medición real/reconciliada. Separar consumo de plataforma y cliente, coste directo y suscripción, sin doble cobro por retries. Registrar también llamadas fallidas cuando el proveedor pueda facturarlas. Presupuesto por operación/SOP/tenant, cuota de proveedor y concurrencia; reserva antes de despacho para efectos con coste, liquidación después; coste desconocido visible como desconocido.
Aplicar timeouts, circuit breaker, backoff solo cuando retry seguro; no cambiar de cuenta o proveedor en operaciones con resultado desconocido. Una herramienta barata no es necesariamente semánticamente equivalente. No introducir fallback sin revisión del contrato y de residencia/privacidad de datos.

## Pruebas necesarias
Firma incorrecta, cuenta desconocida, replay, duplicado concurrente, evento tardío, fallo tras persistencia, reinicio de consumidor, cursor atrasado, revocación, 429, 5xx antes/después de despacho, timeout ambiguo, presupuesto agotado, proveedor cobra intento fallido, coste parcial, scopes reducidos, datos cruzados entre tenants. Verificar que ningún error se convierte en éxito y que replay no repite pago/envío/despliegue. Prueba E2E: webhook confirmado → entidad → evento → proyección autorizada → contexto → comunicación, sin usar UX demo como prueba.
Límites: no se ejecutaron tests ni webhooks reales, no se consultaron cuentas ni secretos, ni se verificaron precios o cobertura actual de los 48 proveedores. No se ha auditado el sistema distribuido de costes completo; los contratos propuestos deben reconciliarse con CODE/VIVA y código final.
