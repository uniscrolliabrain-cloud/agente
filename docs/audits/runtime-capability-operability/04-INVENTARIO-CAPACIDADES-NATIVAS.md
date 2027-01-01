# 04 — Inventario de capacidades nativas y rutas observadas

## Alcance y reglas de conteo

Esta matriz describe el bootstrap nativo del SHA base de la auditoría y los caminos de ejecución visibles en el código. No es un recuento de todas las capacidades de AgntiaPro: la composición añade capacidades de patrimonio/render, paquetes verticales, workspaces y otros dominios. Tampoco es un recuento de capacidades autorizadas para cada rol o tenant.

### Conteo nativo estático

- 19 contratos de tipo `tool` en `engine/capabilities/bootstrap.ts`.
- 5 contratos compuestos adicionales: `run_sop`, `investigar-leads`, `send_email`, `send_whatsapp`, `create_calendar_event`.
- 13 IDs en el mapa genérico de `buildToolExecutors()` en `engine/execution/tool-executors.ts`.
- 6 tools nativas restantes están declaradas en `POR_OTRA_VIA` y tienen tratamiento especializado en el código SOP/Runtime.
- Los 5 compuestos también figuran en `POR_OTRA_VIA`, pero esa pertenencia no demuestra por sí sola una invocación por SOPExecutor. No deben sumarse como otros cinco ejecutores genéricos.

Los números anteriores son conteos de declaraciones/código, no disponibilidad real de runtime.

## Matriz de los 19 tools nativos

| ID | Registro | Camino observado | Estado de contrato |
|---|---|---|---|
| read_mail_thread | Bootstrap | Mapa genérico; workspace.thread | Inputs/outputs vacíos en contrato bootstrap |
| read_workspace | Bootstrap | Mapa genérico; workspace.snapshot | Inputs/outputs vacíos |
| import_pdf | Bootstrap | SOPExecutor.runStep; workspace.importAttachment | Inputs/outputs vacíos |
| inspect_pdf | Bootstrap | SOPExecutor.runStep; files.get | Inputs/outputs vacíos |
| fill_pdf | Bootstrap | SOPExecutor.runStep; files.fill | Inputs/outputs vacíos |
| prepare_email | Bootstrap | Mapa genérico; ActionService proposal | Inputs/outputs vacíos; adapter valida emailDraftSchema |
| prepare_event | Bootstrap | Mapa genérico; ActionService proposal | Inputs/outputs vacíos; adapter valida eventDraftSchema |
| read_web | Bootstrap | Mapa genérico; browser.observe | Inputs/outputs vacíos |
| save_artifact | Bootstrap | Mapa genérico; artifact + idempotency key | Inputs/outputs vacíos; adapter valida taskArtifactInput |
| ask_user | Bootstrap | Mapa genérico y SOPExecutor interacción | Inputs/outputs vacíos |
| computer_command | Bootstrap | Mapa genérico; ComputerService | Inputs/outputs vacíos; adapter valida commandInput |
| query_business | Bootstrap | Mapa genérico; BusinessDataService | Inputs/outputs vacíos; adapter valida schema Zod local |
| recall_memory | Bootstrap | Mapa genérico; MemoryService | Inputs/outputs vacíos |
| llm_generate | Bootstrap | Mapa genérico; generateText | Inputs/outputs vacíos |
| transition_entity | Bootstrap | Mapa genérico; BusinessGraph update | Inputs/outputs vacíos |
| code_run | Bootstrap | Mapa genérico y runner; requiere codeBridge montado | Inputs/outputs vacíos; adapter especializado |
| code_await | Bootstrap | Rama gobernada SOPExecutor + journal durable | Inputs/outputs vacíos |
| calculate | Bootstrap | SOPExecutor.runCalculate; cálculo puro | Inputs/outputs vacíos |
| capability | Bootstrap | SOPExecutor.runCapabilityStep → CapabilityRunner | Inputs/outputs vacíos; capabilityId fijo en receta |

### Lectura correcta

- Los 13 IDs del mapa genérico son el conjunto que el censo puede observar mediante `agent.toolExecutors.keys()`.
- `import_pdf`, `inspect_pdf`, `fill_pdf`, `code_await`, `calculate` y `capability` no son ausencia de implementación por el mero hecho de no estar en ese mapa: tienen caminos específicos.
- `code_run` sí está en el mapa genérico, pero el adaptador depende de `service.codeBridge`; su propia implementación rechaza antes del despacho si el bridge no está montado. Por tanto, map membership no equivale a readiness.
- `capability` es un envoltorio para invocar otra capacidad mediante el runner, no una operación de negocio independiente.
- `calculate` es transformación pura local, no una llamada a proveedor.
- `code_await` lee el estado durable del run y tiene tratamiento de reprogramación; no debe clasificarse como un executor de herramienta convencional.

## Los cinco contratos compuestos

| ID | Declaración bootstrap | Interpretación prudente |
|---|---|---|
| run_sop | composite | Orquestación de procedimientos; no aparece como caso de herramienta en el switch de pasos SOP |
| investigar-leads | composite | Flujo especializado de investigación de leads; requiere trazar su TaskWorker y admisión, no inferirlo desde el mapa genérico |
| send_email | composite | Declarado, pero sin adapter en buildToolExecutors; el envío real usa ActionService desde prepare_email + /api/actions/:id/decide (Google/Resend) |
| send_whatsapp | composite | Declarado, pero sin adapter en buildToolExecutors; el envío real usa WhatsAppOutbound y /api/whatsapp/drafts/:id/send (Meta/Evolution) |
| create_calendar_event | composite | Declarado, pero sin adapter en buildToolExecutors; la creación real usa ActionService desde prepare_event + /api/actions/:id/decide (Google Calendar) |

La lista `POR_OTRA_VIA` incluye estos cinco IDs, pero no especifica el servicio propietario, la superficie de invocación ni readiness. El trazado CAP-12 confirma que ninguno de los cinco tiene adapter en `buildToolExecutors`; los cinco son devueltos por `slowTargets` como targets de capacidad y se convierten en operaciones de un paso. Los servicios especializados/rutas de SOP no constituyen automáticamente esos adapters. La clasificación es demasiado plana para ser un censo operativo.

## Paquetes verticales: evidencia de composición positiva

La inspección de `apps/server/src/capability-installations.ts` y sus pruebas muestra controles reales que deben conservarse:

1. Pins de despliegue pasan por un schema estricto; no se aceptan nombres dinámicos desde una petición HTTP o un modelo.
2. Los instaladores se resuelven desde una tabla estática de nombres admitidos.
3. Los paquetes no nativos requieren artifact digest; algunos requieren puertos confiables explícitos y fallan con error concreto si faltan.
4. Cada instalador debe declarar IDs nuevos, registrar exactamente esos contratos y añadir un executor por ID. La composición rechaza discrepancias.
5. Se detectan colisiones de paquetes, IDs duplicados, sobrescritura de ejecutores y combinaciones incompatibles de distribución legacy/renombrada.
6. `installCapabilityBatch` prepara el conjunto antes de exponerlo; las pruebas cubren que un fallo posterior no deje registro/executor parcial publicado.
7. `InstalledCapabilityEvidence` enlaza packageName, nativeId, contractDigest, versión, pin y estado instalado. No es un grant de rol ni prueba de bundle activo.

Esto es evidencia estática y de tests leídos; no se ejecutó la suite en esta auditoría.

## Riesgos de interpretación que quedan abiertos

- La evidencia de instalación de un paquete y la pertenencia al bundle tenant son estados distintos.
- La presencia de executor no prueba que exista un host bridge operativo, conexión vigente, rol elegible o permiso PDP.
- Los servicios especializados pueden ejecutar fuera de `toolExecutors`; deben tener un descriptor de ruta explícito para que el censo no dependa de `POR_OTRA_VIA`.
- Las descripciones de bootstrap iguales al ID y schemas vacíos perjudican el descubrimiento y la planificación aunque el adaptador tenga validación Zod interna.
- Un contrato `code_run` puede estar registrado aunque `codeBridge` no esté configurado. La prueba de readiness debe incluir esta dependencia.
- Las capacidades compuestas no deben presentarse como cinco tools SOP genéricas adicionales.

## Siguiente trazado necesario

1. Seguir `run_sop` y `investigar-leads` desde admisión HTTP/planificador hasta worker y salida.
2. Seguir `send_email`, `send_whatsapp` y `create_calendar_event` desde propuesta aprobada hasta proveedor, receipt y conciliación.
3. Cruzar cada paquete instalado con `tenantCapabilityBundle`, allowlist del rol y `CapabilityRunner`.
4. Auditar schemas del adaptador contra los contratos y planner por superficie, empezando por los 13 ejecutores genéricos.
5. Añadir a la observabilidad campos routeKind/routeOwner/routeReady y reason; nunca usar estos campos como autorización.



## Ruta externa verificada estáticamente (CAP-12/13)

- `run_sop`: no adapter por ese ID. La reacción `run_sop` crea una tarea `kind: sop`; el target capability del Kernel se encola como operación de un paso y falla al resolver executor.
- `investigar-leads`: no adapter por ese ID. La ruta `LEAD_INVESTIGATION_SOP` es distinta; solo se ejecuta en legacy y no conecta con el composite del catálogo.
- `send_email`: no adapter por ese ID; `prepare_email` → `ActionService.propose(email.send)` → aprobación `/api/actions/:id/decide` → Google/Resend → efecto tipado. Requiere conexión y autoridad `actions.approve`.
- `create_calendar_event`: no adapter por ese ID; `prepare_event` → `ActionService.propose(calendar.create)` → aprobación → Google Calendar. Valida calendario y hueco antes de preparar y vuelve a comprobar el hueco justo antes de crear.
- `send_whatsapp`: no adapter por ese ID; ruta separada `WhatsAppOutbound` → revisión → ledger durable → Meta/Evolution → `accepted`/`outcome_unknown` y conciliación. Requiere live + `WHATSAPP_OUTBOUND_ENABLED=true` + conexión/allowlist. La ruta no muestra comprobación explícita de `actions.approve`; ver CAP-13.

No sumar estos servicios como adapters del mapa genérico ni contar sus recibos como `OperationExecutor` receipts. Inspección estática solamente; pruebas sin ejecutar.
