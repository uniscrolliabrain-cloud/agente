# 07 — Materialización de entidades, consultas, verdad y reacciones

Fecha: 2026-12-02. Baseline DOGFOODING @ 2adc9c0ae62fba48144530f752bbb6a9ac5d2234. Complementa el inventario 06 con lectura de contratos comunes, handlers concretos y servicios de negocio. No implementación ni certificación.

## Contratos reutilizables y fronteras
En packages/workspaces/src/contracts:
- workspace-module.ts (457576b): WorkspaceServices solo expone db y bus opcional, con puertos estructurales. WorkspaceModule no tiene método de ejecución externa ni callback de consumo. No pasar SDK ni tokens a componentes; no ampliar el store hasta convertirlo en un proveedor universal. Un puerto de operación gobernada puede enlazar servicios existentes.
- workspace-context.ts (e476d7f): workspaceId, tenantId, owner, actorId, actorKind user/agent/system, roleId/personaId opcionales, permissions, correlationId, causationId. El comentario explícitamente niega autoridad intrínseca. Los campos han de derivarse de sesión/principal verificado, no del payload del modelo.
- workspace-command.ts (3d2bd95): envelope id, workspaceId, command, version, entityId, idempotencyKey, payload; CommandResult ok/rejected/deferred. El ok local no distingue aceptación del proveedor ni confirmación. Conectar con el outcome y receipt del runtime; no reinterpretar automáticamente ok como external effect.
- workspace-query.ts (a35de86): parámetros, cursor, límite 1–500; QueryResult ok/empty/forbidden, items, nextCursor/total. No distingue desactualización, sync en curso o cobertura parcial; extender de manera compatible la procedencia mediante el contrato de vista o metadatos de consulta, evitando presentar empty como prueba de inexistencia.
- workspace-event.ts (4725eb6): declara tenantId, entityId, correlationId, causationId, occurredAt, versión y payload; es envoltorio de módulo, el bus real usa SystemEvent. Las interfaces PublishedEvent y ConsumedEvent describen eventos, no registran suscriptores.
- capability-declaration.ts (386aefb): query/action/composite, risk low/medium/high, boolean sideEffects, requiresApproval, inputs/outputs. El boolean no conserva external_write frente a write local. El puente debe respetar esquemas y efectos reales del contrato canónico.
- workspace-view.ts (5e947db): intent, kind, query, actions; el nombre de la query no garantiza su semántica. default-views.ts (d180120) usa primera query o empty y acciones vacías cuando no hay vistas. Esto evita inventar filas, pero no sustituye consultas reales.
- registry.ts (7c90566): Map por manifest.id, withDefaultViews; no representa instalación real de conexión.

## Hallazgos en implementaciones seleccionadas
Rutas bajo packages/workspaces/<módulo>/src/application/.
| Módulo y blob | Comportamiento observado | Convergencia para conectores |
|---|---|---|
| 05-google-drive commands.ts 1838645 | upload/move/classify/link/archive insertan registros separados por operación y todos emiten document.uploaded | Mantener ID de archivo y revisión; distinguir creación, movimiento, clasificación, vinculación y archivo. Emitir evento de efecto real. |
| 05-google-drive queries.ts a720eb5 | search y read listan ws-google-drive-all con parámetros passthrough; no se observa búsqueda ni resolución por ID en esas funciones | Proyección de archivos con filtro y lookup real, ACL y revisión. Verificar productor de ws-google-drive-all antes de declarar query funcional. |
| 06-google-calendar commands.ts 9d1fd01 | create, reschedule, cancel, add_participant, check_availability y block_time insertan operaciones y emiten calendar.event.created | Consulta de disponibilidad sin escritura; modificación/cancelación sobre identidad de evento; confirmación por proveedor. Evitar reuniones falsas. |
| 07-linear commands.ts 00942bd | crea entidad tipada, asigna y cambia status en ws-linear-workitems, close emite workitem.completed; changeStatus no emite evento en el handler | Aprovechar entidad existente, unificar máquina de estados y eventos en todas las rutas; sincronización de tareas externas por revisión. |
| 07-linear queries.ts 6f6c613 | list filtra después de leer un conjunto limitado, read recupera por ID, project.list lee colección local | Conservar query tipada; paginar y filtrar de forma coherente antes del límite para evitar falsos vacíos/totales. |
| 14-zendesk commands.ts ef4e2bb | create/assign/escalate/resolve/reopen emiten ticket.created y escriben registros por operación | Un ticket con transiciones y responsable; consumir evento correcto; confirmar respuesta externa por separado. |
| 22-canva commands.ts 13703c3 | brief.create/design.generate/asset.export/asset.publish/brand.upload emiten brief.created | Separar brief, diseño, artefacto exportado y publicación; evidencia de asset y permiso. Integrar IAMOTION por capacidad, no por bypass. |
| 32-notion commands.ts 06dc5d7 | page.create/update/relate/archive/search.knowledge emiten page.created y escriben registros locales | Separar consulta de mutación; revisión de página y relaciones; preservar ACL y revocación del índice. |
Los hallazgos de Gmail, HubSpot y Stripe permanecen en informe 03. No extrapolar que todos los módulos tengan el mismo comportamiento. Los handlers de estos seis módulos se han leído por extractos dirigidos; no se ejecutaron.

## Grafo y verdad: piezas existentes
packages/domain/src/business.ts (0b3fe3a): BusinessEntity con id, type, name, status, properties, schemaVersion, version positiva, provenance source/actor/updatedAt/confidence, stateMachineId opcional. BusinessRelation con from/to, tipo y procedencia, no autorrelación. El comentario marca parte del metamodelo V1 como candidato de retirada cuando V2 se cablee: respetar migración y no diseñar un tercer metamodelo.
apps/server/src/engine/business/graph.ts (fc6bcd2): createEntity version 1; updateEntity comprueba versión esperada si presente, incrementa versión, valida status con StateMachineRegistry si aplica, emite entity.created/updated; creación de relaciones usa transacción y comprueba cardinalidad. No afirmar CAS atómico de cada update: comprobar implementación y pruebas sobre candidato integrado.
business/resolver.ts (4ad7a9a): EntityResolver.findCandidates recibe tenantId/owner/type, lista business-entities por owner, compara email/CIF/nombre normalizado, asigna 0.4 por coincidencia hasta 1, auto_merge si >=0.8, propose_merge si inferior, máximo cinco. tenantId no se usa directamente en esa función (void tenantId). No equivale a garantía de identidad multi-proveedor ni de aislamiento: verificar store scoped y no auto-fusionar por coincidencia débil o sin revisión. Usar identidad externa estable como primer criterio y candidatos solo para conciliación.
business/truth-resolver.ts (4bcc283): TruthResolver valida candidatos por campo, calcula reliability × confidence × freshness, frescura decrece en 30 días con suelo 0.1, devuelve ganador y hasta diez conflictos, conserva kind/source/confidence. No es prueba contable ni autoridad de fuente; aplicar prioridad de fuente por campo antes de ponderar, conservar candidato y discrepancia. Ejemplo: Stripe confirma pago, Holded acredita registro contable, un email del cliente solo reporta que pagó. Los tres no son intercambiables.
business/truth.ts (124456f): BusinessTruth.project atribuye a todas las propiedades la procedencia de la entidad. Por tanto, si se fusionan campos de fuentes diferentes, falta granularidad en esta proyección. Conservar evidencia de cada campo/candidato y no presentar el último actor como fuente de todo el registro.

## Máquinas de estado
engine/state-machines.ts (e9d5216) persiste definiciones por owner y delega apply al engine. engine/policy/state-machine.ts (e0dd639) valida estados declarados, transiciones, estado/tipo real si existe provider, rol obligatorio cuando declarado. Emite denegaciones. No usar la actualización de estado local como confirmación de efecto externo; el estado del proveedor y estado interno tienen relación explícita.
Ejemplo propuesto: factura emitida → pago pendiente → pago confirmado → conciliación. Separar invoice.status, payment.status y treasury.reconciliation.status, no meterlos en una máquina única si son entidades distintas. Una corrección autorizada o webhook tardío debe reconciliar revisión, no saltarse transiciones o retroceder un estado por orden de llegada. Verificar vinculación patch.actor/roleId en graph.updateEntity, que pasa patch.actor a StateMachineRegistry.apply: identidad causal y rol pueden no ser equivalentes.

## Reacciones y durabilidad
engine/events/subscriber.ts (43a1dd9): suscriptores owner/tenant/all, filtra tipo, deduplica entrega al mismo suscriptor por ID y captura excepciones. No es checkpoint durable. El bus persiste eventos, pero callbacks live no garantizan entrega tras reinicio.
engine/reactions/engine.ts (c7a0e1a): carga reglas por tenant, matchesTrigger compara tipo y filtro, evalúa condición, crea contexto role system/actorId system, delega executor y entrega a targets. Captura error de ejecución y continúa. Verificar evidencia y autorización del principal de servicio, no atribuir resultado al sistema por defecto.
engine/reactions/executor.ts (32e5c89): create_task, create_goal, notify, handoff, run_sop (crea tarea SOP); call_capability es placeholder. Los errores se capturan best-effort. No activar un conector suponiendo que call_capability está cableado. Para reacciones críticas, registrar dispatch/receipt, checkpoint durable y retry seguro; no emitir éxito por una excepción suprimida.
engine/events/schemas.ts (412536c) ya contiene schemas para email.received, lead.created, invoice.issued, document.uploaded, calendar.event.*, workitem.completed, ticket.created, payment.succeeded, asset.published, sop.completed. Verificar payload exacto y versión de cada arista antes de instalar consumidores; los nombres coincidentes no bastan.

## Recorrido propuesto de normalización y propagación
A. Verificar conexión, identidad externa y autorización de ingestión.
B. Registrar evento observado con ID externo, revisión y evidencia; dedupe por cuenta y fuente.
C. Resolver entidad por identidad externa existente; si no existe, candidatos de EntityResolver bajo tenant; conflicto → propuesta de merge.
D. Resolver campos con autoridad de fuente, TruthResolver como ayuda cuando semántica comparable, preservar conflictos.
E. Aplicar cambio al BusinessGraph con versión y máquina de estados; persistir hechos y publicación durable coordinados.
F. Consumidores actualizan proyecciones, referencias y vistas. Una reacción que requiera nueva acción externa propone/admite tarea o SOP; vuelve a CapabilityRunner.
G. Exponer QueryResult/ViewEnvelope con cobertura y frescura. No consultar proveedor en cada render por defecto.
H. Revocar acceso, reconciliar tombstones, retirar referencias no autorizadas, revalidar snapshots. Retención histórica separada.

## Gates para aceptación
- Query de disponibilidad o búsqueda no inserta ni emite creación.
- Cambio de estado modifica entidad identificada, no crea una entidad nueva por comando.
- Evento de éxito requiere resultado confirmado; accepted/unknown permanecen visibles.
- Dedupe de evento y de efecto externo son mecanismos distintos; replay no llama al proveedor.
- Filtro/cursor/total representan cobertura real; no falsear empty.
- Dos cuentas externas con mismo ID no colisionan; dos tenants con mismo email no se fusionan.
- Reacción repetida no duplica tarea, notificación ni SOP; fallo queda registrado.
- Discrepancias financieras y de identidad requieren conciliación, no sobrescritura silenciosa.
- Revocación o cambio de ACL impide servir datos fuera de alcance.
- Las pruebas deben ejecutarse sobre el candidato convergente; este informe es estático y no certifica el estado actual de las otras ramas.
