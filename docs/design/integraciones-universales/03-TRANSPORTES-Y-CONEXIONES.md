# MT03 — Transportes, conexiones y selección de operaciones
Estado: diseño propuesto, authority:none. Base de código 4b6554ac1f70afbdc3b69dc72490065337731714. Complementa [arquitectura](README.md) y [fábrica](02-FABRICA-COGNITIVA-Y-COMPOSICION.md). Fecha de consulta externa: 14/12/2026. No implementación, credenciales, despliegue ni conexión real.

## 1. Composio: decisión de arquitectura
La API oficial de ejecución v3.1 expone una operación por slug, con argumentos estructurados, versión, user_id y connected_account_id. También permite texto natural y autenticación personalizada: no utilizar esas opciones en el runtime gobernado. La documentación de versiones no es uniforme entre referencias v3 y v3.1; no confiar en defaults. Fijar versión explícita y comprobar que el catálogo y el endpoint la respeten antes de certificar.

Fuentes: [ejecución v3.1](https://docs.composio.dev/reference/api-reference/tools/postToolsExecuteByToolSlug), [ejecución v3](https://docs.composio.dev/reference/v3/api-reference/tools/postToolsExecuteByToolSlug), [catálogo](https://next.docs.composio.dev/reference/api-reference/tools), [cuentas conectadas](https://docs.composio.dev/reference/v3/api-reference/connected-accounts), [toolkits](https://docs.composio.dev/docs/toolkits).

Decisión propuesta: utilizar Composio como transporte de acciones conocidas, no como orquestador empresarial. El catálogo alimenta la fábrica de diseño. El ejecutor C8 recibe un binding fijo y utiliza exclusivamente los argumentos validados. Prohibir instant_account, selección implícita de cuenta, text, custom_auth_params y custom_connection_data controlados por modelo o usuario operativo. No habilitar proxy_execute, router de herramientas dinámico ni ejecución mediante agente externo. Si se usa sesión Router para alguna superficie futura, [su configuración](https://docs.composio.dev/reference/api-reference/tool-router/postToolRouterSession) admite fijación de cuentas y filtros; exigir revisión separada y desactivar comportamientos automáticos no necesarios. No sustituir C5 por una aprobación de Composio.

## 2. MCP
Referencia oficial consultada: [especificación publicada 2026-07-28](https://blog.modelcontextprotocol.io/posts/2026-07-28/), [SDK TypeScript v1](https://ts.sdk.modelcontextprotocol.io/), [extensión Tasks](https://tasks.extensions.modelcontextprotocol.io/). La revisión de julio cambia aspectos de ciclo de vida, caching y autorización respecto a revisiones previas. Elegir revisión y SDK mediante ADR; no imponer la última versión a servidores anteriores. El probe local existente apps/server/src/code/mcp-probe.mjs usa initialize/ping con 2025-03-26 y no acredita tools/call.

Puerto de descubrimiento: servidor aprobado, versión de protocolo compatible, tools/list paginado, snapshots por contexto de autorización. Puerto de ejecución: tool exacta, schema fijado, argumentos tipados, transport y destino permitidos. Anotaciones readOnly/idempotent del servidor son declaraciones no verificadas; no derivar autorización de ellas. Validar resultados, distinguir error protocolario y error de tool; ningún resultado textual se transforma en instrucciones de ejecución. Si el servidor pide elicitation, sampling o acceso adicional, bloquear en primera versión y escalar a circuito humano existente; no permitir llamadas recursivas al modelo. Recursos y prompts son fuentes de datos, no grants. Para Tasks, no asumir que aceptación significa terminación ni que cancelación revierte efectos; guardar ref autorizada y reconciliar según extensión soportada. No compartir caché privada entre cuentas. Sin tokens pasados a destinos no autorizados. Para stdio local, binario y args provisionados, sandbox y entorno mínimo, nunca comando de usuario. Para HTTP remoto, origen fijo y controles SSRF, autorización conforme a versión negociada.

## 3. Matriz inicial de operaciones
Prioridades propuestas, no inventario comercial comprobado. No se verificó la disponibilidad de cada toolkit/action en el catálogo, sus scopes ni precios. Candidato Composio significa que se debe comprobar por acción antes de elegirlo. No atribuir soporte por nombre de aplicación.

| Dominio | Operaciones de interés | Transporte candidato preferente | Justificación / condición |
|---|---|---|---|
| Google Drive | buscar, leer, exportar | directo existente | GoogleClient y GoogleAuth; reconciliar AG7 |
| Gmail | buscar, leer hilo, borrador, enviar | directo existente | WorkspaceService y GoogleClient; revisar recibo y aprobaciones |
| Calendar/Meet | disponibilidad, listar, crear, modificar | directo Google | código Calendar y versiones existentes; Meet requiere inventario separado |
| Docs/Sheets/Slides | leer, crear, actualizar | directo Google o Composio verificado | no asumir operaciones disponibles en GoogleClient |
| People/Tasks/Business Profile | leer, gestionar contactos/tareas/perfil | directo o Composio verificado | comprobar scopes y alcance por recurso |
| WhatsApp | recibir, enviar texto, estado | Meta directo | MetaWhatsAppClient; no asumir envío productivo; webhook/receipt separados |
| CRM | contactos, deals, actividad | Composio candidato | HubSpot u otros; comenzar lectura |
| Correo transaccional | enviar y reconciliar | Resend directo | cliente inventariado; inspeccionar contrato antes de activar |
| Pagos | consultar pagos, facturas, crear sesión | Stripe directo preferente | efectos financieros, firma webhook, idempotencia; stub no implementación |
| Redes | listar contenido, publicar, métricas | Composio o API oficial | Meta, LinkedIn, Buffer y otros; permisos, rate limits, verificación por acción |
| Contabilidad/ERP | consultar facturas, inventario, pedidos | Composio o directo | Holded/Odoo; escritura crítica exige controles propios |
| Colaboración | Slack, Linear, Notion, Airtable | Composio candidato | acceso por cuenta y recurso; confirmar soporte y límites |
| Reuniones | Zoom/Meet | Composio o directo | scope y cuenta organizativa explícitos |
| Web/SEO | datos Search Console, analytics, métricas | directo o Composio | propiedad y permisos del sitio; no equiparar SEO con publicación |
| Agentes/Computer | ejecución navegador, código | capacidades nativas | no usar como fallback de API |
| Servidores MCP especializados | una tool concreta autorizada | MCP | versión, identidad, schema y confirmación verificables |

El inventario operativo final debe cruzar cada operación con workspace, SOP candidato, capabilityId, fuente exacta y versión, disponibilidad, scopes, semántica de efecto, idempotencia, reconciliación, coste observado y prueba real. Mantener estados design-only, source-verified, implemented, installed, tenant-published, authorized, real-tested. No sustituirlos por una casilla de integración activa.

## 4. Resolución multicuenta
Código contrastado: apps/server/src/google-auth.ts (conexión, generación, scope tenant, membership, CAS refresh); apps/server/src/workspace.ts (referencias de conexión en mail, Drive y recibos, pero connection() busca generación en tokens en snapshot; recuperar corrección AG7); packages/integrations/src/google.ts (clientes de Drive, Gmail, Calendar, receipt y versiones); packages/integrations/src/meta-whatsapp.ts (cliente de salida, incertidumbre tras despacho). No se propone duplicar OAuth ni vault.

Modelo conceptual de referencias:
- ProviderDefinition: id, transport profile, allowed hosts/SDK, credential type, source policy.
- Connection: tenantId, owner, authorizer, providerId, internalConnectionId, externalAccountRef, externalUserRef, credentialRef, generation, grantedScopes, status, policyRevision. Identificador externo no autoriza por sí solo.
- ConnectionAssignment: tenantId, capabilityId, roleId, principal/delegation rule, connectionId, resource constraint, revision. Un rol puede tener cero, una o varias conexiones elegibles; si varias, selección humana autorizada y ligada a la revisión.
- ExecutionBinding: trusted tenant/owner/actor/role, contractDigest, bindingDigest, connectionId/generation, assignment revision, resource constraint digest, task/decision/claim correlation. No incluir token.

Para Composio generar user_id opaco y estable desde ámbito interno tenant+titular autorizado (mediante mapeo persistido, sin email ni IDs privados en claro cuando evitable). No usar solo email o actorId global: una misma persona puede pertenecer a varias empresas. Asociar connected_account_id explícito a esa identidad y toolkit; comprobar titularidad y estado desde un puerto confiable. No leer ni enumerar todas las cuentas de un proyecto para resolver una operación. La clave de proyecto se conserva en infraestructura de secretos, nunca es permiso de empresa. Probar si el proveedor devuelve información suficiente para comprobar scopes, vínculo y vigencia; si no, restringir o denegar la acción hasta disponer de prueba.

La configuración de empresa selecciona capabilities; asignación de conexión selecciona cuenta; PDP resuelve autoridad de actor y recurso. Son ejes independientes. Revocación o cambio de generación invalida futuras ejecuciones y revalida resultados de lectura. Para efectos ya despachados, no destruir evidencia necesaria para conciliación ni repetir desde otra cuenta.

### Ciclo de conexión propuesto
requested → authorizing → verified → active; estados alternativos suspended, revoked, reconnect_required, verification_failed. Todos gestionados por servicio confiable y CAS, no por el LLM. Iniciar conexión requiere permiso administrativo o self-connect conforme a política; callback de un uso ligado a tenant, autorizante, proveedor, nonce y generación; verificar cuenta externa y scopes, nunca confiar en parámetros de retorno sin comprobación. Para revocación, primero fence local y después intentar revocar remoto; separar éxito local de remoto. La identidad de ejecución de C8 actual requiere revisar owner/role y correlación con AG7, no leerlos de inputs de negocio.

## 5. Contrato de adaptación común
Especificación conceptual, no nueva API implementada:
- discover(profile, cursor): snapshot normalizado, bounded, no ejecución.
- resolveConnection(trustedPrincipal, binding, resource): referencia vigente y puerto privado de acceso.
- prepare(validatedInput, binding): argumentos exactos y digest de solicitud, sin efectos.
- dispatch(prepared, resolvedConnection, trustedExecutionContext, signal): resultado de transporte con evidencia, no aprobación.
- reconcile(externalRef, originalBinding, originalClaim, trustedPrincipal): observación de estado, no repetición del efecto.
- normalize(rawResult, pinnedOutputSchema): valor validado y redacción, no interpretación LLM.

No permitir al consumidor elegir provider/tool/URL/credencial. El adapter de C8 sigue siendo el único puente al runner. El contrato de efecto y outcome.ts prevalecen; rejected_before_dispatch solo cuando existe evidencia positiva. Un 2xx, timeout, fallo de parsing o resultado de tool no prueban ausencia de efecto. Si un efecto pudo ocurrir y falta evidencia suficiente, accepted/unknown, reconciliar. Para lecturas, confirmar valor validado y aplicar ACL fresca; no fabricar claim de escritura. Respetar cancelación, límites por cuenta/proveedor/tenant y presupuesto. El cálculo de coste debe usar datos reales del proveedor cuando disponibles, no supuestos de plan gratuito.

## 6. Webhooks
Reutilizar rutas, Store, EventBus y triggers existentes; no convertir un callback externo en ejecución directa. Verificar firma y replay, resolver cuenta/tenant por registro confiable, normalizar y validar evento, deduplicar ID+scope y persistir antes de confirmar recepción si contrato lo permite. Las notificaciones entrantes son evidencia; solo un trigger registrado con política explícita puede producir OperationProposal system v2 y pasar C5. Para confirmación de efecto, ligar webhook al claim original, proveedor, cuenta, recurso y resultado esperado; si no hay vínculo inequívoco, conservar como evento no conciliado. Evitar doble despacho por entrega duplicada o fuera de orden.

## 7. Gates de diseño y próxima fase
Antes de programar cada transporte: verificar endpoint y SDK exactos, scopes, prueba de identidad, versionado, límites, privacidad, idempotencia, errores y mecanismo de consulta/reconciliación. Pruebas adversas: cuenta cruzada, slug distinto, versión omitida, schema drift, credencial revocada, scope excesivo, respuesta inyectada, timeout post-dispatch, webhook repetido y cambio concurrente de asignación. Dos tenants y dos cuentas por tenant, fixtures primero y sandbox autorizado después. No hay tests ejecutados en MT03. La matriz no es verificación de catálogo completo ni de precios. Siguiente documento propuesto: catálogo semántico de operaciones y lotes de integración por workspace, trazabilidad entre capability/SOP/pipeline y criterios de aceptación, sin código.
