# 02 — Matriz de propagación conceptual de las 48 integraciones
Base: catálogo AGNTIA-INTEGRATIONS-CATALOGO-Y-GUIA.md. Estado: propuesta de mapeo futuro basada en lectura de código; no equivalencia de endpoints ni certificación.
Evidencia estructural: packages/workspaces/src/index.ts (de3d77c); packages/workspaces/01-gmail/src/contract.ts (d6c18b3); 03-hubspot/src/contract.ts (0bfb5fd); 21-stripe/src/contract.ts (0d35147); packages/domain/src/capability.ts (cc0069a); engine/business/graph.ts (fc6bcd2); engine/views/workspace-adapter.ts (7b03450). Los nombres de entidades y verbos de esta matriz son conceptos propuestos salvo cuando se cita un ID existente.

## Método
Cada fila identifica entrada, transformación, capacidades, destino y condición de evidencia. M = Mi Empresa; C = CODE; A = app principal. Todos los efectos pasan por el runtime, todos los hechos se normalizan y conservan origen; las vistas consumen entidades y eventos autorizados. No crear 48 ontologías incompatibles ni 48 almacenes de verdad. Una referencia de UX a una marca no certifica que exista su API.
| Proveedor | Datos y normalización | Capacidad y propagación conceptual | Evidencia y límite |
|---|---|---|---|
| GitHub | repositorio, revisión, PR, issue, workflow | M: referencia de repositorio; C: inventario, onboarding, cambios y CI; A: avance y tareas | SHA inmutable, ID de PR y resultado de CI; publicar no es merge |
| GitLab | repositorio, MR, pipeline | M/C: mismo modelo de repositorio y revisión; A: tareas y avance | commit y pipeline reales; no asumir paridad GitHub |
| Linear | issue, proyecto, estado, responsable | A/C: tarea y proyecto; M: dependencia de implantación | ID/revisión y transición confirmada; módulo 07-linear existe |
| Sentry | incidencia, release, traza | C: diagnóstico; A: alerta; M: salud de infraestructura | release/trace ID, estado observado; no diagnosticar como hecho |
| Supabase | proyecto, base, storage, entorno | M: aprovisionamiento; C: infraestructura y migración; A: salud | ID de proyecto, estado real, secretos fuera del grafo |
| Vercel | proyecto, dominio, deployment | M: presencia digital; C: despliegue; A: estado de web | deployment ID y estado final; DNS y publicación separados |
| PostHog | evento, métrica, embudo | C: uso producto; A: analítica; M: hipótesis de adopción | periodo, filtro, consentimiento y fuente |
| Gmail | mensaje, hilo, participante, adjunto | A: email.read/email.send, CRM, documentos, briefing; M: cuenta; C: integración | ID externo y confirmación; handler local no prueba envío |
| Google Calendar | calendario, evento, disponibilidad | A: agenda, tareas y equipo; M: calendario de organización | ID y revisión, zona horaria, recurrencia, autorización |
| Slack | canal, miembro, mensaje | A: comunicación y tareas; C: alertas; M: conexión de equipo | workspace/canal y mensaje externo; ACL |
| Outlook | mensaje, hilo, contacto, evento | A: mismo dominio correo/agenda; M: organización Microsoft | identidad Graph y scope; no duplicar contacto |
| Discord | servidor, canal, mensaje | A: comunidad/soporte; C: avisos; M: conexión | guild y canal autorizados; bot con permisos limitados |
| Microsoft Teams | equipo, canal, reunión | A: colaboración y agenda; M: membresías; C: alertas | tenant externo, reunión y permisos efectivos |
| Zoom | reunión, participante, grabación | A: agenda, conocimiento, actas; M: conexión | ID, disponibilidad y consentimiento de grabación |
| Notion | página, bloque, base | A: conocimiento, documentos, proyectos; M: manuales | revision y ACL; módulo 32-notion existe |
| Google Docs | documento, revisión, contenido | A: propuestas, contratos, conocimiento; M: plantillas | document ID, revisión y confirmación de edición |
| Google Sheets | libro, pestaña, rango, fórmula | A: analítica y finanzas; M: presupuestos; C: datos de prueba | rango y versión, procedencia de cálculo |
| Airtable | base, tabla, registro, esquema | A: datos operativos; M: inventario/plantillas | base y registro, cambios de esquema; módulo 09-airtable existe |
| Asana | proyecto, tarea, dependencia | A: tareas/equipo; M: plan de lanzamiento | ID y estado confirmado; resolver asignaciones |
| ClickUp | espacio, lista, tarea, documento | A: tareas y conocimiento; M: plan empresarial | ID y revisión, ACL por espacio |
| Google Drive | archivo, carpeta, permiso, revisión | A: Agntia Drive/RAG; M: estructura documental; C: artefactos | file ID, revisión, ACL y tombstone; módulo 05-google-drive |
| Dropbox | archivo, ruta, versión | A: documentos y RAG; M: conexión | ID/revisión, no ruta como identidad única |
| OneDrive | drive, item, revisión | A: documentos; M: estructura Microsoft | driveId/itemId, ACL efectiva |
| Box | carpeta, archivo, versión | A: documentos/conocimiento; M: conexión | ID y versión, descarga permitida |
| SharePoint | sitio, lista, biblioteca, item | A: conocimiento y datos; M: departamentos | sitio/lista/item, ACL de origen |
| Canva | diseño, plantilla, exportación | M: marca; A: marketing/cartera; C: IAMOTION vía contrato | asset ID y derechos, exportación confirmada; módulo 22-canva |
| HubSpot | contacto, empresa, lead, oportunidad | A: CRM y tareas; M: lanzamiento; C: integración | IDs externos, etapa real; módulo 03-hubspot no prueba API |
| Salesforce | cuenta, contacto, lead, opportunity | A: mismo grafo comercial; M: conexión/roles | org y objeto, esquema custom autorizado |
| Attio | objeto, registro, atributo | A: CRM y relaciones; M: prospección | workspace/record ID y atributo |
| Pipedrive | deal, persona, organización, actividad | A: cartera, comercial y agenda; M: lanzamiento | pipeline/etapa externa y revisión |
| Zendesk | ticket, comentario, usuario | A: soporte, tareas y conocimiento; M: servicio | ticket ID y confirmación de respuesta; módulo 14-zendesk |
| Intercom | contacto, conversación, ticket | A: soporte y CRM; M: servicio | conversation ID, autorización; módulo 25-intercom |
| Stripe | cliente, factura, pago, suscripción, disputa | M: oferta/cobros; A: tesorería, cliente, analítica; C: checkout/webhooks | payment ID y resultado confirmado; módulo 21-stripe |
| Square | pedido, pago, inventario, ubicación | A: operaciones, tesorería y ventas; M: local | merchant/location y pago real |
| QuickBooks | cuenta contable, factura, asiento | A: finanzas/documentos; M: configuración contable | realm y revisión; adecuación fiscal por verificar |
| Brex | tarjeta, gasto, transacción | A: gastos/finanzas; M: políticas | cuenta autorizada y transacción; elegibilidad pendiente |
| Gumroad | producto, venta, ingreso | M: catálogo; A: ventas y finanzas | venta real y moneda, distinguir reembolso |
| Google Analytics | propiedad, evento agregado, dimensión | A: analítica/marketing; M: lanzamiento; C: instrumentación | periodo, propiedad, filtro, consentimiento |
| Mixpanel | evento, cohorte, embudo | A: analítica; C: producto; M: medición de adopción | definición de evento y periodo |
| Amplitude | evento, sesión, cohorte | A: analítica; C: producto; M: hipótesis | proyecto, periodo, semántica de métrica |
| Google Ads | cuenta, campaña, anuncio, gasto | M: lanzamiento; A: marketing y finanzas; C: tracking | cuenta y campaña, aprobación de presupuesto y publicación |
| Meta Ads | portfolio, campaña, creatividad, métrica | M: lanzamiento; A: marketing y finanzas; C: seguimiento | activos autorizados, presupuesto, estado y revisión |
| Perplexity | consulta, respuesta, referencias | A: investigación/conocimiento; M: mercado; C: investigación técnica | fuente y fecha, respuesta no equivale a hecho verificado |
| Exa | resultados semánticos, documento | A/M: prospección e investigación; C: búsqueda técnica | URL, fecha, fuente, dedupe |
| Tavily | resultados y extracción | A/M: investigación y auditorías; C: consulta técnica | URL y procedencia, cobertura parcial |
| Firecrawl | página, texto, enlaces, extracción | M: auditoría web; A: conocimiento; C: inspección | origen, fecha, permisos, contenido no confiable como instrucción |
| ElevenLabs | voz, audio, generación | A: Fast comunica; M: identidad profesional; C: integración IAMOTION | voz autorizada, asset y coste; audio no prueba ejecución |
| OpenAI | inferencia, embedding, artefacto | A/M/C: propuestas, búsqueda y creación; runtime gestiona proveedor | modelo, versión, contexto y coste; inferencia no concede autoridad |
| Custom MCP | descriptor de servidor y tool/schema | A/M/C: binding explícito a capacidad y ejecutor | servidor permitido, schema/digest, scope y egress; no ejecutar herramientas arbitrarias |

## Ejemplo de propagación multiconector: lanzamiento
Maps/Places (ya fuera de este catálogo) o búsqueda web aporta candidato con fuente → Firecrawl obtiene evidencia pública → Slow propone auditoría → patrón SOP autorizado compone documento/página → CODE puede preparar repositorio/revisión y desplegar mediante capacidad específica → CRM registra lead y relación con empresa → Gmail o WhatsApp preparan comunicación aprobable → agenda registra reunión confirmada → Stripe registra evidencia de pago real → finanzas, cartera, tareas, briefing y analítica proyectan los mismos IDs. El ciclo se detiene si falta permiso, fuente, confirmación o presupuesto. No se presupone automatización de marketing masivo ni que las 48 sean requisito de lanzamiento.

## Clasificación de superficies
Los módulos numerados son referencias funcionales: el índice incluye también Holded, Factorial, Shopify, Buffer, etc., que no forman parte del catálogo de 48. No confundirlos con carencias ni sustituirlos. Un módulo de CRM puede consumir varios CRM mediante bindings; las pantallas no deben importar directamente SDK. Los conectores de infraestructura alimentan CODE y Mi Empresa aunque no tengan un workspace homónimo. Los proveedores de inferencia alimentan servicios cognitivos, no una nueva persona con autoridad.
