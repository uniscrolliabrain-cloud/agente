# 03 — Trazado de rutas, publicación y pruebas

## Alcance de esta ampliación

Lectura estática adicional de la rama auditada. Se siguieron los consumidores de observabilidad, el montaje HTTP, la factoría de patrones y las pruebas relacionadas. No se ejecutó código, no se instalaron dependencias y no se cambió ningún archivo productivo.

## 1. Publicación de patrones aprendidos: frontera exacta

### Camino que sí aparece conectado

1. `apps/server/src/app.ts` monta `/api/sops/learning` únicamente si `AGNTIA_LEARNING_REVIEW === "true"`.
2. `apps/server/src/skills/learning-review-routes.ts` restringe la revisión al owner del tenant.
3. En decisión `approve`, la ruta llama a `PatternDraftStore.prepareFromCandidate(tenantId, owner, id, specification)`.
4. `apps/server/src/engine/execution/pattern-drafts.ts` comprueba el candidato design-only, exige especificación explícita, compila, guarda draft inactivo y vincula digest del candidato y draft.
5. La ruta registra la decisión approved y devuelve draftId/sopId. La lectura del draft permite revisarlo.

### Camino que no se ha demostrado conectado

- `stageApprovedPattern`, `activateApprovedPattern` y `reconcilePatternActivation` están definidos en `engine/execution/pattern-publication.ts`.
- El código de montaje de `app.ts` inspeccionado no importa ni invoca esas funciones.
- La búsqueda dirigida de consumidores localiza sus usos en la definición y en `tests/viva-pattern-integrity.test.ts`; no se ha localizado servicio HTTP, comando de owner ni consumidor productivo que lleve el draft aprobado a staged/active.
- La prueba de integridad ejercita el ciclo directamente con fixtures. Demuestra que las funciones pueden funcionar en ese test; no demuestra que la aplicación las ofrezca a un owner.

### Conclusión calibrada

CAP-04 se mantiene como brecha de administración P1, confianza alta sobre la falta de wiring encontrado en esta composición. No es correcto decir que el compilador o la lógica de activación no existen: existen y tienen pruebas unitarias. El corte está entre la revisión humana que produce un draft y una interfaz/servicio productivo que orquesta las aprobaciones separadas, staging, activación y reconciliación.

### Implicación operativa adicional

La ruta de revisión es opcional por flag. Con flag apagado no se monta esa superficie. Con flag encendido, la aprobación sigue terminando en draft. El panel/agente debe mostrar estados distintos: propuesta, draft revisable, staged, active, uncertain. No debe mostrar «aprobado» como sinónimo de «SOP publicado y ejecutable».

## 2. Censo de capacidades: consumidor y semántica

- `observation/routes.ts` usa `capabilityCensus()` al crear snapshots para guardar únicamente el total de capacidades. El endpoint de overview/census se construye a través de `cognitiveCensus`; el censo de capacidades no se presenta como autorización en la ruta inspeccionada.
- La función devuelve campos con semántica ambigua: `executors` es el tamaño del mapa genérico, mientras `list[].executor` también considera `POR_OTRA_VIA`. Esos dos valores no miden lo mismo.
- Cuando no hay ejecutores, `withoutExecutor` se vuelve vacío por el guard `executors.size && ...`; vacío significa «no calculado», no «no hay huérfanos».
- Cuando un ID está en `POR_OTRA_VIA`, `list[].executor` es true por pertenencia a la lista, sin demostrar la ruta para el perfil, tenant o superficie concreta.
- La prueba `capacidades-vivas.test.ts` repite la misma regla de excepción y usa regex para detectar presencia textual en SOPExecutor. No elimina la ambigüedad.

Conclusión: CAP-09 es un defecto semántico de observabilidad. No se ha encontrado que el endpoint use ese booleano para autorizar, así que no se clasifica como bypass.

## 3. Bridge de workspaces y contrato de capacidades

La declaración de workspace acepta `inputs` y `outputs`, pero el bridge registra ambos como objetos vacíos. Además:
- Los efectos se proyectan a un único `write` cuando `c.sideEffects` existe; no se conserva su detalle.
- La idempotencia se reduce a `at-most-once` para ese caso y `idempotent` si no hay sideEffects.
- El binding de comando gobernado es un mapa cerrado y el puerto exige binding exacto antes de delegar al Runtime.

No se debe “arreglar” rellenando automáticamente el mapa ni infiriendo un schema de inputs. El problema CAP-02 es pérdida de contrato; CAP-03 es disponibilidad cerrada por diseño. Son dos fronteras diferentes y requieren cambios/test independientes.

## 4. SOP: admisión frente a ejecución

La inspección de `sop-fence.ts` confirma dos criterios:
- La admisión comprueba existencia de contrato, `sopCompatible` y `allowedTools`.
- El resolver `governedSopPath` distingue runner/direct/null; el executor aplica esa decisión de forma efectiva mediante adaptador gobernado o switch directo limitado.

La discrepancia descrita en CAP-07 es una oportunidad de rechazo tardío: un paso puede pasar el fence inicial y no tener ruta efectiva al ejecutarse. La prueba correcta debe demostrar rechazo antes de persistir/encolar, no solo que el worker termina en error.

## 5. Qué evidencia existe sobre claims y receipts

El `CapabilityRunner` es una frontera real de autoridad y no debe ser sustituida por un dispatcher paralelo. La implementación declara perfiles `legacy_v1` y `governed_v2`, claims durables, fences, attempt IDs, fases reserved/dispatching y resultados estructurados. Los adaptadores de `tool-executors.ts` incluyen validación Zod en algunos inputs, deduplicación y clasificación de resultado.

Esta evidencia impide describir el Runtime como «sin gobernanza» o «sin receipts». La auditoría pendiente es granular: por cada capacidad con efecto, comprobar si el camino real pasa por ese runner, si el adaptador devuelve outcome confirmado/accepted/unknown, si existe reconciliación y si la superficie que lo llama respeta el contrato. No se concluye una garantía exactly-once.

## 6. Matriz de lo que falta verificar dinámicamente

| Área | Evidencia estática actual | Verificación pendiente |
|---|---|---|
| Planner | Proyección limitada de contratos en el camino BusinessOS inspeccionado | Inputs reales, schemas, rechazo previo al despacho |
| Workspace bridge | Inputs/outputs se pierden; side effects se simplifican | Round-trip y comportamiento de adaptadores por comando |
| Workspace commands | Mapa vacío y puerto gobernado cerrado | Estado visible y rechazo tipado; no habilitar bindings en esta auditoría |
| Pattern Factory | Owner review crea draft; no se encontró wiring de stage/activate | Test de composición real con doble aprobación y reconciliación |
| SOP admission | Fence no llama a governedSopPath | Rechazo antes de persist/enqueue en cada modo |
| Capability census | Excepciones nominales y unknown representado como vacío | Test de estados present/absent/unknown y perfil |
| CapabilityRunner | Claim/fence/settlement implementados | Auditoría adaptador por adaptador y fallos en ventanas crash |
| Package installation | Evidencia de instalación es opcional en fuente | Cruce de pin, host-port, estado, bundle y ruta ejecutora |

## 7. No hacer durante la auditoría

- No cambiar `POR_OTRA_VIA` para ocultar el síntoma.
- No ampliar `directReadOnly`, `governedAdapters` ni allowlists para conseguir que pasen pruebas.
- No llamar a un draft «activo» ni añadir una ruta de activación sin doble aprobación y reconciliación.
- No convertir schemas ausentes en schemas vacíos válidos.
- No introducir una segunda autoridad paralela al Kernel/CapabilityRunner.
- No ejecutar pruebas contra proveedores reales ni cambiar flags del despliegue.



## 8. Capacidad compuesta investigar-leads: ruta especial y límite de perfil

El registro bootstrap incluye `investigar-leads` como composite. El worker existe y produce un artefacto tipado a partir de fichas ya aceptadas del pipeline; la procedencia de los campos se conserva y el flujo no inventa contacto ausente. Sin embargo, `AgentService` lo despacha desde la rama de tareas SOP mediante `isLeadInvestigation(task)`, antes del SOPExecutor genérico.

La misma rama aplica un guard explícito: cuando `capabilityMode !== "legacy"`, lanza `LEAD_GOVERNED_ADAPTER_REQUIRED`. En consecuencia, el worker no se ejecuta en modos tenant/published. Es un cierre preventivo correcto mientras no exista adaptador equivalente; no debe eliminarse para hacer pasar el test. Se registra como CAP-11.

El worker además no realiza búsqueda de Places: consume fichas ya aceptadas. El stub `UNAVAILABLE_MAPS` falla si se intenta invocar búsqueda. La descripción de capacidad y el catálogo no deben prometer descubrimiento de leads nuevo en este camino.

## 9. OperationExecutor: evidencia positiva de gobernanza para operaciones

`engine/authority/operations.ts` ofrece un camino diferente para tareas `operation`:
- requiere roleId, actorId y tenantId;
- vuelve a leer la decisión aceptada y comprueba su vínculo con tarea, tenant, owner, rol y revisión;
- antes de cada dispatch revalida guard y decisión;
- las lecturas usan `readWithResult`; los efectos usan `runWithResult` del CapabilityRunner;
- valida digest de contrato y claimId en resultados de efectos antes de cerrar la revisión.

Esto demuestra que existe un camino gobernado para operaciones/procedimientos de un paso. No demuestra automáticamente que cada uno de los composites bootstrap `send_email`, `send_whatsapp` o `create_calendar_event` se encuentre conectado a ese camino. El vínculo entre esos IDs y las operaciones debe probarse explícitamente antes de contar sus rutas como disponibles.


## 10. Correo, calendario y WhatsApp: tres rutas de servicio, no tres adapters del OperationExecutor

### 10.1 Frontera común de OperationExecutor

- `AgentService` construye `OperationExecutor` con el `CapabilityRunner`.
- `createGatePorts.slowTargets()` devuelve todos los contratos del bundle como targets `capability`; el filtro de catálogo es por `role.allowedTools` y política, no por executor instalado.
- `enqueue()` convierte un target `capability` en `singleStep(target.id)`. No hay preflight que compruebe `toolExecutors.has(target.id)` antes de autorizar/encolar.
- Las tareas `kind: "operation"` se despachan a `this.operations.execute()`.
- Cada paso de efecto usa `runner.runWithResult()`; el ejecutor exige digest de contrato y `claimId` en la proyección final.
- El mapa construido por `buildToolExecutors()` no contiene ninguno de los cinco composites. `run_sop` e `investigar-leads` se clasifican como lecturas por `sideEffects: []` y `requiresApproval: false`; los otros tres son efectos aprobados. Ninguno de esos caminos resuelve un adapter específico.

### 10.2 Correo: ruta real de ActionService

1. `prepare_email` valida `emailDraftSchema`, comprueba el scope de tarea y crea una propuesta `email.send` mediante `service.actions.propose()`. No envía.
2. La propuesta queda ligada a owner, tenant, proveedor, revisión/hash y conexión/generación.
3. `POST /api/actions/:id/decide` exige `actions.approve` para aprobar. `ActionService` reclama la decisión y escribe la intención durable de dispatch.
4. Antes del proveedor, revalida conexión/generación y autoridad fresca del aprobador.
5. Google usa `WorkspaceService.executeEffect()` y `google.sendEmail()`; Resend usa el adaptador `createResendWorkspace()`. En ambos casos la composición exige efecto tipado en el modo configurado.
6. Los resultados inciertos quedan como `outcome_unknown`; no se permite retry ciego. Los recibos de proveedor distinguen aceptación y evidencia de entrega posterior.

Conclusión: el servicio de correo está cableado a ActionService, pero no se ha localizado el adapter de ID `send_email` para OperationExecutor. No confundir `prepare_email` con el efecto externo.

### 10.3 Calendario: ruta real de ActionService

1. `prepare_event` valida `eventDraftSchema`, comprueba la conexión de Google y crea propuesta `calendar.create` mediante ActionService.
2. `WorkspaceService.prepare()` comprueba calendario escribible, zona horaria y hueco libre.
3. Tras la aprobación exacta, `ActionService` despacha a `WorkspaceService.executeEffect()`.
4. En live, el servicio vuelve a resolver el calendario y comprueba el hueco dentro de una sección serializada antes de llamar a `google.createEvent()`.
5. Devuelve un efecto tipado `mode: live, state: accepted` con `calendarId`, `eventId` y operación. El evento se cachea; `eventReceipt()` permite releer evidencia del evento real.

Conclusión: la creación de eventos tiene ruta real y aprobada, pero por ActionService, no por adapter `create_calendar_event` dentro del mapa del OperationExecutor.

### 10.4 WhatsApp: ruta especializada independiente

1. `whatsappRoutes` monta endpoints autenticados para inbox, drafts, send/reject y reconcile.
2. `WhatsAppOutbound.createDraft()` valida teléfono/texto, conexión scoped, generación, enabled y allowlist de destinatarios; guarda borrador con expiración y revisión SHA-256.
3. `approve()` exige revisión exacta, salida habilitada en modo live, conexión vigente y canal consistente. Descifra credencial ligada a tenant/owner/generation.
4. Inserta una operación durable `dispatching` con `attemptId` antes de llamar al proveedor. Meta y Evolution implementan `sendText()`; una respuesta aceptada debe incluir ID de proveedor.
5. El estado `accepted` significa aceptación del proveedor, no entrega al destinatario. Errores ambiguos quedan `outcome_unknown`; replays no vuelven a despachar.
6. `reconcile()` registra comprobación humana/proveedor y referencia de evidencia; no vuelve a enviar.

Condiciones de disponibilidad: `config.mode === "live"`, `WHATSAPP_OUTBOUND_ENABLED === "true"`, conexión de empresa provisionada y habilitada, secreto descifrable y destinatario en allowlist.

Conclusión: WhatsApp sí tiene un servicio de salida funcional por su ruta especializada, pero no está enlazado al composite `send_whatsapp` ni a OperationExecutor en el código inspeccionado.

### 10.5.1 Los dos composites de orquestación tampoco están enlazados

- `run_sop` y `investigar-leads` tienen `sideEffects: []` y `requiresApproval: false`. `isRead()` considera verdaderas las capacidades sin efectos porque `every()` sobre la lista vacía devuelve true; por eso `OperationExecutor` las envía a `readWithResult()`.
- El runner sigue buscando `toolExecutors.get(capability.id)` y devuelve `No executor for capability <id>` si no existe. Ambos IDs están ausentes del mapa genérico.
- Existe una ruta distinta para `run_sop`: `engine/reactions/executor.ts` transforma la reacción en propuesta SOP y `AgentService.createTask(kind: "sop")`. No es el handler del target `capability: run_sop` que la puerta crea como `kind: "operation"`.
- Existe una ruta distinta para investigación: `AgentService.execute()` reconoce `LEAD_INVESTIGATION_SOP` y deriva a `executeLeadInvestigation` solo para tareas SOP; en modos tenant/published aplica `LEAD_GOVERNED_ADAPTER_REQUIRED`. No es un adapter para el composite `investigar-leads` enviado como operación de un paso.

Esto explica por qué CAP-11 (ruta SOP especializada bloqueada en perfiles gobernados) no sustituye CAP-12 (composite del catálogo sin adapter).

### 10.5 Hallazgo de autorización específico de WhatsApp

La ruta `POST /drafts/:id/send` llama a `WhatsAppOutbound.approve()` sin comprobar localmente `actions.approve` ni rol owner. El PEP global valida el principal actual, pero `authzMiddleware` solo llama a `pdp.currentContext()`; no evalúa un permiso de acción por endpoint. La ruta común de acciones sí llama a `requireCompanyAccess(ctx, "actions.approve")`. Se registra CAP-13 como brecha de autorización que requiere prueba con un miembro sin permiso: no se afirma que pueda aprobar borradores de otros owners, porque el ledger y los drafts están owner-scoped.

### 10.6 Qué no se debe inferir

- `POR_OTRA_VIA` no identifica por sí mismo el servicio propietario ni prueba que el composite pueda invocarlo.
- La existencia de ActionService o WhatsAppOutbound no demuestra el binding desde Kernel/OperationExecutor.
- `accepted` no significa delivered.
- No hay evidencia aquí de envío exactly-once distribuido; sí hay mecanismos de claim/ledger y de no reenvío ante incertidumbre.
- No se ejecutaron pruebas ni se realizaron llamadas reales a proveedores.


### 10.7 Pruebas existentes leídas: qué acreditan y qué no

| Prueba | Cobertura que se ve en el fuente | Límite |
|---|---|---|
| `tests/trans01-dispatch-outbox.test.ts` | Acción + intención durable en una transacción; rollback sin efecto; recuperación de intención pendiente a `outcome_unknown`; no retry ciego; receipt tardío puede cerrar el mismo intento | Prueba ActionService, no el composite `send_email` ni OperationExecutor |
| `tests/actions/approval-integrity.test.ts` | Revisión exacta, edición versionada, revocación del aprobador antes del efecto y revalidación en dispatch diferido | No prueba WhatsAppOutbound |
| `tests/actions/resend-workspace.test.ts` | Resend ejecuta una vez tras aprobación; typed effectReceipt accepted; separación de entrega por webhook; grant y aprobador revocados bloquean; unknown no se reintenta | No prueba Gmail ni adapter composite `send_email` |
| `tests/vertical-slice-calendar.test.ts` | Calendar create aprobado; tenant isolation; evento/link receipt; dos aprobaciones simultáneas no duplican; timeout deja unknown y el evento se concilia leyéndolo, sin reenvío | Prueba ActionService/WorkspaceService, no `create_calendar_event` por OperationExecutor |
| `tests/trans01-effect-receipt.test.ts` | Recibo tipado conserva aceptación; recibo no tipado o familia incorrecta produce unknown y no retry | Fixture de ActionService, no binding composite |
| `tests/whatsapp-outbound.test.ts` | Doble aprobación solo una llamada; scope/tenant; rotación y allowlist; incertidumbre sin reenvío; reconcile manual; acceptance no se equipara a delivery | No contiene caso de miembro sin `actions.approve`; no enlaza el servicio con `send_whatsapp` composite |

**Conclusión de cobertura:** los servicios de salida tienen una base de pruebas real y específica. La brecha CAP-12 es integración entre el catálogo/Kernel/OperationExecutor y los cinco servicios/rutas propietarios, no ausencia total de implementación. CAP-13 sigue pendiente de una prueba HTTP con actor autenticado de rol sin permiso. Todas las pruebas de esta tabla se leyeron estáticamente; ninguna se ejecutó en esta auditoría.
