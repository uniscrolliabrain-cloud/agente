# DOGFOODING — Campaña Webmaster-first de integraciones y propagación cognitiva
Fecha: 2026-12-03. Estado: diseño/auditoría documental, NO instalación ni certificación.

## Fuentes canónicas ya existentes (no duplicar)
- V2/Conectar nuestra empresa/AGNTIA-INTEGRATIONS-CATALOGO-Y-GUIA.md: **48 integraciones únicas, 288 pasos**, más Custom MCP. El número «40» es aproximado.
- CONECTORES-01 a CONECTORES-11: propagación, matriz de 48, ontología, FRACTAL, contratos, OAuth, webhooks y costes.
- CONECTORES-02-MATRIZ-PROPAGACION-48.md: mapeo proveedor→entidades→capacidades→superficies, conceptual y no certificado.
- CONECTORES-10-CUSTODIA-OAUTH-Y-AUTORIDAD.md: auditoría detallada de google-auth, vault, db-tenant, PDP/PEP y capability-runner basada en integration/viva-codex @ a56c046; **revalidar frente a HEAD actual y main**.
- MANUAL-ADMINISTRACION-PROVEEDORES.md y Repositorios hijos.md.

## Objetivo del usuario
Primero conectar las cuentas propias para operar como webmaster real de AgntiaPro, con operaciones administrativas efectivas pero autorizadas, auditadas y revocables; después replicar conexiones por tenant y cliente sin mezcla de identidad, permisos, tokens o datos. El administrador de plataforma no obtiene acceso implícito a los datos del cliente. Distinguir plataforma, empresa, usuario, actor, cuenta externa, conexión y grant.

## Arquitectura de extremo a extremo (objetivo, no estado actual)
1. OAuth/API/MCP/Composio: autenticar cuenta y verificar scopes reales; registrar connectionRef, externalAccountId, tenant, autorizante, grantGeneration y credenciales cifradas.
2. Ingesta: API polling/webhook autenticado → adaptador de proveedor → normalización de entidades, IDs externos, revisiones, provenance, ACL y deduplicación.
3. Bus append-only: eventos de observación y recibos, con correlación, idempotencia y origen; proyecciones al grafo y memoria/RAG autorizada (no guardar secretos ni copiar todo indiscriminadamente).
4. Slow: recibe contexto filtrado, propone pasos/SOPs y capacidades con argumentos tipados, nunca ejecuta directamente.
5. Kernel/PDP: valida actor, tenant, recurso, política, capability, versión del contrato, connection grant, scopes efectivos, límites y aprobación humana cuando corresponda; deny-by-default.
6. Runtime: reclama efecto durable, revalida antes del despacho, ejecuta con timeouts, retries seguros, recibos, reconciliación, compensación y DLQ; la herramienta de Composio no elude este circuito.
7. Resultado verificado → evento/recibo → grafo y vistas materializadas → Fast/LAIA explica qué ocurrió, qué está pendiente y qué falló, sin inventar éxito.
8. Workspaces (apps/web): renderizan proyecciones, estado de conexión, recursos, acciones permitidas, aprobaciones, errores y costes. UI demo ≠ herramienta conectada.

## Oleadas / patchsets propuestos
P0 Inventario real: revisar 48 entradas, SDKs/puertos existentes en packages/integrations, packages/workspaces, apps/server, apps/web, ramas y 19 repos hijos; matriz evidencia por ruta+SHA, duplicados, estado real, endpoints y costes. Separar conectores existentes de los solo documentados.
P1 Fundaciones: contrato único ProviderAdapter/ConnectionRef/CapabilityDescriptor/ExternalEntityRef/EventEnvelope; no introducir contratos nuevos si existen equivalentes; vault, OAuth incremental, revocación, webhook verificado, observabilidad, secreto en servidor.
P2 Webmaster propio: seleccionar 5–8 proveedores prioritarios (GitHub, Google Workspace, Vercel, Fly, Doppler, GMB/Maps, WhatsApp y Composio según cobertura); listar permisos read/write/admin/deploy/delete, pasos manuales, prueba de lectura y una acción reversible aprobada por proveedor. Evitar credenciales superadmin globales.
P3 Composio gateway: proyecto y SDK en servidor, auth-configs, connected accounts por tenant, discovery allowlisted, mapping tool→capability, scopes, políticas, coste, ejecución solo vía runtime. Comprobar documentación/API actual antes de implementar.
P4 Ingesta y grafo: normalizadores por dominio, provenance, IDs y ACL, eventos durables, replay, dedupe, reconciliación de webhook y polling, proyecciones y pruebas de aislamiento.
P5 Cognición y ejecución: Slow propone SOP, kernel autoriza, runtime ejecuta y verifica, Fast comunica; probar lectura, escritura, aprobación, denegación, rotación, retries, fallos y replays.
P6 UX: estados de conexiones, recursos, trazas, aprobaciones y coste en Mi Empresa/Control Center/Chat; usar apps/web, no UI Lab legacy.
P7 Multitenancy: dos empresas, dos usuarios, dos cuentas del mismo proveedor, cambio/revocación de permisos, RLS/ACL, presupuesto y auditoría; onboarding delegado y desconexión.
P8 Certificación: matriz 48×(disponibilidad real, SDK/API/MCP/Composio, cuenta manual, scopes, entidad, capacidad, SOP, repo dueño, tests, GO/NO_GO), evidencias y backlog priorizado.

## Reglas y bloqueos
- No confundir «instalar conector», «conectar cuenta», «tener scopes», «verificar ejecución» y «habilitar capacidad».
- No modificar ni desplegar código hasta aprobar campaña técnica; este documento es el handoff de investigación.
- Evitar 48 integraciones de interfaz y 48 grafos separados: contratos y entidades compartidas, adaptadores verticales.
- Proveedores de infraestructura requieren control granular de acciones peligrosas; los derechos de administrador nunca se infieren del prompt.
- Composio es una vía de ejecución, no autoridad; si no soporta operación necesaria, documentar SDK/API directa.
- Las conexiones iniciales de Google/WhatsApp deben auditarse en vez de reimplementarse.
- Registrar costes, cuotas, renovación, límites, región y condiciones de datos por proveedor.
- ACME no es vertical productiva.

## Encargo Codex / auditor
En DOGFOODING: inspeccionar documentos citados y contrastar con HEAD real de main, DOGFOODING y ramas de integración relevantes. Producir una matriz exhaustiva de 48, inventario de código y contratos, diagramas de propagación, mapa de responsabilidades por repo, pasos manuales vs CLI/SDK, y patchsets por oleada con rutas y hunks exactos. **No programar, no crear tokens ni tocar main en esta fase.** Registrar diferencias y preguntas bloqueantes. Preparar una campaña posterior de implementación certificable.

## Evidencia para preparar los patchsets

- P0 puede consumir el [contraste de main, ramas e hijos](CONECTORES-12-BASELINE-DATOS-Y-SLICES.md) y la [matriz de evidencia por proveedor](CONECTORES-13-EVIDENCIA-API-MCP-COMPOSIO.md). Cada mutación candidata necesita una referencia de método y permiso, y cada claim de cobertura debe declarar si su evidencia es documental, estática o de ejecución.
- Los hunks de datos, autorización y proyección del informe 12 explicitan las dependencias entre contratos existentes, la persistencia inicial en PostgreSQL y el circuito completo hasta Fast y los workspaces. Cada patchset futuro debe fijar el commit base, contratos afectados, pruebas negativas de scope y replay, y qué recibo cerrará la aceptación. Los ejemplos no alteran las oleadas de esta campaña.
