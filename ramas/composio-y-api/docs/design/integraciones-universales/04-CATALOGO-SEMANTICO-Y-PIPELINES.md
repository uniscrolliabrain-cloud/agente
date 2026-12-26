# MT04 — Catálogo semántico, SOPs, pipelines y chat
Estado: diseño, authority:none. Base de código 4b6554ac1f70afbdc3b69dc72490065337731714. Complementa [arquitectura](README.md), [fábrica](02-FABRICA-COGNITIVA-Y-COMPOSICION.md) y [transportes](03-TRANSPORTES-Y-CONEXIONES.md).

## 1. Recuperación del patrimonio existente
Fuentes inspeccionadas: docs/resources/actors/capabilities/workspace-capabilities.json, sop-candidates.json y ontology-crosswalk.json; packages/domain/src/semantic-lexicon.ts; apps/server/src/engine/execution/capability-inventory.ts; apps/server/src/chat-sop-catalog-routes.ts; packages/workspaces/src/contracts/capability-declaration.ts; sops-examples/pipeline-alta.json. El inventario editorial declara sourceCommit be4db95e55b6a9b7e4a381b924b797256013fdcd. No es el SHA de toda la rama actual.
Recuento reproducido sobre los JSON: 34 workspaces numerados, 217 pares (workspace,nativeId), 216 IDs distintos, 36 candidatos de SOP, 121 pares cubiertos por candidatos y 96 residuales. Cada par figura en candidatos o residuales. Esto no demuestra reconciliación con los 34 módulos vivos ni disponibilidad productiva. El ID refund.issue aparece en Stripe y Shopify; no es una equivalencia probada. El crosswalk tiene candidatos taxonómicos, no registros semánticos aprobados.
El reconciliador existente compara inventario y declaraciones vivas, exige cobertura exacta, resuelve lexicon y registra madurez. No crea capacidades, ni compila candidatos desordenados: compileReady:false. Reutilizarlo y ampliar sus proyecciones solo con aprobación, sin reemplazar sus fuentes.

## 2. Cinco niveles de composición
| Nivel | Identidad y contrato | Función |
|---|---|---|
| Acción externa | provider, actionRef/version, sourceDigest | Operación concreta del proveedor, sin autoridad propia |
| Capacidad | SemanticIdentity family capability, nativeId C8, version y digest | Operación interna estable, inputs/outputs, riesgo y efecto |
| SOP | id/version, pasos, dependencias, publication digest | Procedimiento reutilizable con validación y autorización |
| Pipeline | referencia semántica pipeline, SOPs versionados, condiciones y resultados | Agrupación conceptual; contrato ejecutable por decidir, no segundo scheduler |
| Boilerplate | intent + referencia al procedimiento publicado + parámetros tipados | Superficie de chat, no permiso ni ejecución directa |

SemanticLexicon ya declara familias capability, skill, pattern, sop, pipeline, intent, workspace y otras. La identidad usa slug canónico; nativeId es opaco y exacto. No inferir alias ni equivalencia por similitud. El catálogo empresarial se resuelve desde bundle vigente; los bindings de proveedor permanecen privados. domain-publication exige consistencia del lexicon con registro y revisión; verificar consumidores antes de introducir nuevas formas de binding. No adoptar dos IDs C8 con mismo significado como sustitución silenciosa: revisar contrato, mapping, efectos, scope, semántica de confirmación y versión; ante diferencias, identidades separadas. Cambio de binding que afecte ejecución requiere revisión y fence; no fallback tras incertidumbre.
Ejemplo: document.search (workspace 05) y search_drive_files (paquete Google) son referencias candidatas a reconciliar; no publicar un alias solo porque ambos nombres sugieren búsqueda. refund.issue en Stripe y Shopify exige comprobar si misma devolución, recurso, autoridad y confirmación; conservar par de fuente para evitar confusión.

## 3. Mapa de lotes de integración
Cada fila reutiliza los IDs existentes del inventario y candidatos; el transporte es una hipótesis de diseño. Prioridad P0 (dogfooding de captación, citas y documentos), P1 (operación empresarial y presencia digital), P2 (especialización). Las prioridades no son una aprobación de trabajo ni disponibilidad del proveedor. Se han agrupado los 34 workspaces, sin generar otro catálogo paralelo.

| Lote | Workspaces | Operaciones de ejemplo (IDs declarados) | Candidatos existentes | Transporte candidato |
|---|---|---|---|---|
| P0 Comunicación | 01-gmail, 02-whatsapp | email.search, email.read, email.compose, email.send; messaging.read, messaging.send, messaging.link_identity | 002,003 | Google directo, Meta directo |
| P0 Comercial | 03-hubspot | crm.upsert_lead, crm.qualify, crm.create_opportunity, crm.log_activity | 001,002,005 | Composio verificado o API |
| P0 Citas y conocimiento | 05-google-drive, 06-google-calendar, 32-notion | document.search/read/upload; calendar.check_availability/create; search.knowledge, knowledge.read | 004,006,030 | Google directo; Notion candidato |
| P1 Gestión trabajo | 07-linear, 10-perdoo, 13-productive, 34-trello | work.list/create/assign; objective.progress; project.read, time.log; card.create/move | 005,011,032,033 | Composio o API por acción |
| P1 Finanzas | 04-holded, 11-holded-tesoreria, 20-ramp, 21-stripe | invoice.create_draft/issue; treasury.cash_position; expense.submit/approve; payment.list, refund.issue | 007,008,009,018,019,035 | Stripe directo preferente, demás verificación |
| P1 Servicio | 14-zendesk, 25-intercom, 31-suitedash | ticket.create/resolve; customer.timeline, conversation.route; portal.invite, case.timeline, document.share | 005,012,023,029 | Composio/API |
| P1 Marca y tienda | 22-canva, 23-buffer, 24-shopify | brief.create, asset.export; post.compose/schedule/publish/metrics.collect; order.read/fulfill | 020,021,022,035 | Composio/API oficial |
| P1 Datos y automatización | 09-airtable, 16-n8n, 17-process-street | dataset.list_records/filter_records; workflow.read/list_executions; sop.read/pending_steps | 014,015,034 | Composio/API; no runtime externo como sustituto |
| P2 Personas e identidad | 18-factorial, 19-personio, 30-microsoft-entra | employee.read/create; onboarding.start; principal.list, role.assign, access.revoke | 016,017,028 | API/Composio; privilegios explícitos |
| P2 Operaciones físicas | 12-odoo-purchase, 26-odoo-inventory, 27-maintainx, 28-odoo-manufacturing | purchase.list/request; stock.list/reserve/transfer; asset.registry; production.read/plan | 010,022,024,025,026 | API/Composio |
| P2 Gobierno y trazas | 29-isms-online, 33-langsmith | risk.register, compliance.overview; trace.read, cost.by_agent | 027,031 | API/Composio/MCP especializado |
| P2 Firma | 15-docusign | envelope.prepare/send/read | 013 | Composio/API |
| P2 Asistente | 08-chatgpt | assistant.list_conversations, assistant.send_message | 036 | contrato específico, no acceso genérico a otro agente |

Números remiten a candidate-XXX. Los ejemplos no son lista exhaustiva ni secuencia ejecutable. El fichero source sigue siendo inventario canónico editorial; los 96 residuales no se eliminan ni se fuerzan a SOP. No se verificaron tool slugs, scopes, proveedores ni precios individualmente en MT04. Separar declaración, reconciliación semántica, instalación, publicación, autorización, ruta SOP y evidencia real.

## 4. Fichas operativas de diseño (ejemplos)
A. Captación y cualificación (001 + 002): input leadRef y finalidad autorizada, resolver CRM, buscar historial de correo si se permite, propuesta de cualificación (LLM opcional como trabajo separado, salida sin autoridad), upsert lead/contact según contrato, preparar borrador de seguimiento, revisión de envío, email.send con recibo, crm.log_activity solo tras evidencia. Output leadRef, estado verificado, referencias de actividad. No enviar por defecto, no inferir permiso por existencia de contacto. Reconciliar efecto incierto y no duplicar contacto.
B. Atención WhatsApp y cita (003 + 004): webhook firmado como evidencia, resolver identidad de cliente; consultar disponibilidad autorizada; proponer horarios; confirmación de usuario si necesaria; crear cita y conservar evidencia; notificación solo tras resultado confirmado y política. Si creación incierta no ofrecer otra cita hasta reconciliar. Link de identidad requiere validación; mensaje recibido no da permiso universal.
C. Gestión documental (006): document.search/read, clasificar mediante inferencia opcional, propuesta de vínculo; revisión si comparte o mueve; document.link/upload según contrato. Separar clasificación (inferencia) de movimiento (efecto). ACL fresca para lectura y salida.
D. Publicación editorial (020 + 021): brief y diseño, exportar artefacto, redactar post, revisión de identidad/contenido/cuenta/fecha, programar o publicar; verificar referencia y estado de plataforma; recoger métricas como lectura. No confundir programado con publicado; no reintentar publicación incierta.
E. Devolución comercial (035): comprobar pedido, pago, autorización y límite, revisión exacta de importe/moneda/recurso/cuenta, operación de devolución con claim, reconciliación y recibo. Shopify y Stripe no son dos pasos obligatorios: decidir sistema de verdad y evitar doble reembolso. No ejecutar desde una capacidad genérica refund sin mapping exacto.

Cada ficha futura debe incluir trigger, schemas, evidencia, pasos ordenados, condiciones, autoridad, idempotencia, reconciliación, compensación si soportada, pruebas, coste observado y política de datos. Estos campos proceden de requiredDesign de los candidatos; ampliar solo con revisión.

## 5. Recorrido de publicación y chat
C4/C5 admite capacidad individual instalada/publicada; PatternCatalog exige sopCompatible y sopGovernedPath. En la base sopStepSchema.tool enum y sop-fence restringen la composición; no cambiar a string libre. El ejemplo sops-examples/pipeline-alta.json es en realidad un SOP con pasos computer_command/query_business/prepare_email, no prueba de un motor de pipelines; no reutilizar interpolación shell/SQL sin validar. La búsqueda de rutas vivas no encontró un contrato de pipeline empresarial independiente (sí una vista PipelineFunnel); conclusión limitada a archivos inspeccionados.
Propuesta: pipeline editorial se compila, cuando sea posible, a procedimiento nativo con pasos C8 y dependencias versionadas, o se conserva design-only si exige composición no soportada. No activar sub-SOPs desde un loop LLM ni orquestador externo. Para decisiones, esperar aprobación/reconciliación conforme a runtime, sin perder identidad de trabajo. Revisar contratos nativos procedure y SOP antes de definir formato definitivo.
chat-sop-catalog-routes.ts expone un catálogo de SOPs por propietario humano, tenant, PDP y field filter, 50 elementos con truncado; devuelve id/name/active/version y revalida lectura. Es vista, no despacho ni prueba de filtro de solo activos. Propuesta de boilerplate: intentId, titulo, preguntas ordenadas, schema de parámetros, targetRef (SOP/version o capability/digest), previsualización, presentación de efectos/solicitud de revisión. Fast puede guiar captura; servidor valida y resuelve target de bundle vigente, C4/C5 decide. Nunca inferir target por nombre, utilizar un SOP inactivo, aceptar role/tenant de prompt ni ejecutar por el simple clic de plantilla. Un pipeline no publicado no es target C4 válido. La aprobación muestra el contenido final exacto, no una plantilla editable.

## 6. Gates y continuación
- Reconciliar 217 pares con live workspaces y lexicon, conservar 96 residuales, sin registrar nada automáticamente.
- Definir lote P0 con fuente y versión reales por acción, mapping y autoridad; probar dos tenants/dos cuentas.
- Demostrar C4/C5 y C8 de operación individual antes de ampliar SOP; comprobar consumers, fence, claims y revisión; no modificar enum en diseño.
- Confirmar pipeline/boilerplate mediante investigación adicional del código, incluidos frontend, rutas y plantillas; no afirmar implementación por nombres de archivos.
- Pruebas y ejecución: NOT_RUN. No credenciales, despliegue, ni código modificado.

Siguiente documento propuesto MT05: especificación de compilador de bindings, schemas y mapeos deterministas, ejemplo completo de una acción de lectura y una de efecto, matriz de pruebas y aprobación de artefacto. Todo sujeto a revisión del fundador.
