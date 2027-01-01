# 01 — Hallazgos iniciales de capacidades y Runtime

Base: 5cfb4031225fe37275a2e1b1172310ee9a09b7f7  
Método: lectura estática de los archivos indicados. No son resultados de tests ejecutados.

## Resumen

| ID | Prioridad | Clase | Hallazgo |
|---|---|---|---|
| CAP-01 | P1 | Brecha de comprensión | El planner recibe nombres/descripciones, no esquemas de entrada/salida ni precondiciones |
| CAP-02 | P1 | Defecto de cableado | El puente de workspaces descarta inputs y outputs declarados en origen |
| CAP-03 | P1 | Capacidad no disponible | Los comandos de WorkspaceDispatcher están cerrados: mapa vacío y adaptador pendiente |
| CAP-04 | P1 | Brecha de administración | Los patrones aprendidos llegan a borrador, pero no se localizó activación productiva |
| CAP-05 | P2 | Brecha de descubrimiento | El planner filtra por executor, no por elegibilidad del rol |
| CAP-06 | P2 | Diagnóstico | Readiness depende de pins, host ports, bundles, allowlists y permisos sin vista integral demostrada |

## CAP-01 — El planner no recibe el contrato necesario para construir invocaciones
Clase: brecha de comprensión. Prioridad P1. Confianza alta sobre el camino inspeccionado.

Evidencia:
- apps/server/src/engine/planner/planner.ts: PlannerInput.capabilities solo contiene id, kind y description.
- apps/server/src/engine/planner/llm-planner.ts: el prompt muestra esos tres campos, pide JSON con capabilityId e inputs y configura tools vacías. No recibe schemas ni puede consultar el registro mediante tools en ese paso.
- apps/server/src/engine/service.ts: el orquestador devuelve id, kind y description, filtrando por existencia de executor en toolExecutors.
- apps/server/src/engine/capabilities/bootstrap.ts: las capacidades nativas se registran con inputs y outputs vacíos y, en la mayoría, description igual al ID.
- apps/server/src/engine/execution/tool-executors.ts: varios adaptadores sí tienen validaciones Zod reales que el planner no recibe.

Consecuencia:
El planner puede seleccionar una capacidad existente, pero no conocer campos obligatorios, tipos, límites, referencias, salidas ni condiciones de uso. Puede generar entradas incorrectas y descubrirlo al ejecutar. Afecta al camino BusinessOS Planner inspeccionado; no implica que todas las superficies conversacionales o SOPs tengan la misma limitación.

Fix propuesto, sin implementar:
- Construir proyección de descubrimiento tipada a partir del contrato vivo y del adaptador: inputs/outputs, precondiciones, efectos, riesgo, aprobación y modo de ejecución.
- No exponer secretos ni conceder autoridad por incluir esos campos.
- Si no hay schema real, marcar inputSchemaStatus=missing; no fingir que {} significa “no requiere datos”.
- Validar el plan antes de ejecutar y devolver errores estructurados.

Prueba:
El planner recibe una capacidad con input obligatorio y genera una invocación válida; con campo ausente/tipo incorrecto se rechaza antes del despacho. La proyección respeta tenant y no incluye secretos.

## CAP-02 — El puente de workspaces pierde esquemas de entrada y salida
Clase: defecto de cableado. Prioridad P1. Confianza alta.

Evidencia:
- packages/workspaces/src/contracts/capability-declaration.ts permite inputs y outputs en CapabilityDeclaration.
- apps/server/src/engine/workspaces/bridge.ts construye CapabilityContract con inputs={} y outputs={}, ignorando c.inputs y c.outputs.
- apps/server/src/app.ts compone algunas capacidades seleccionadas al AgentService si existen tanto contratoEnFichas(id) como ejecutor en ejecutoresDeFichas. El enriquecimiento parcial de descripción/efectos no restaura los schemas de origen.

Consecuencia:
El contrato puede conocer la forma de una operación y perderla al entrar en el registro del engine. Los ejecutores pueden seguir validando internamente, así que el fallo se manifiesta como invocaciones inválidas en lugar de una ausencia evidente.

Fix propuesto:
- Preservar y validar c.inputs y c.outputs.
- Definir si los schemas son JSON Schema, Zod serializado u otro formato estable; hoy son records de unknown y requieren semántica más estricta.
- Añadir prueba round-trip: declaración → bridge → registry → catalog snapshot conserva schema y digest.

## CAP-03 — Los comandos de workspace están deliberadamente cerrados y no ejecutan
Clase: capacidad no disponible. Prioridad P1 operativa. Confianza alta.

Evidencia:
- apps/server/src/engine/workspaces/governed-command-map.ts: BINDINGS está vacío.
- apps/server/src/engine/workspaces/governed-command-port.ts: sin binding exacto de workspace/comando/versión devuelve WORKSPACE_COMMAND_NOT_GOVERNED.
- apps/server/src/app.ts: execute devuelve WORKSPACE_COMMAND_RUNTIME_ADAPTER_PENDING en vez de ejecutar una operación gobernada.
- apps/server/src/engine/workspaces/dispatcher.ts: no llama a module.handle; exige el puerto gobernado.
- apps/server/src/routes/workspaces.ts: convierte esos rechazos en respuestas de error.

Consecuencia:
Los módulos pueden declarar comandos y mostrar catálogo, pero no hay ruta efectiva de comandos gobernados en esta composición. Las lecturas de workspace son un circuito separado. No afirmar que los workspaces enteros están inutilizados: algunas consultas y capacidades enlazadas mediante otros adaptadores pueden funcionar. El cierre es intencional y evita un bypass.

Fix propuesto:
No rellenar el mapa con todos los comandos del manifest. Por cada comando habilitado, definir binding exacto a capacidad real, versión y riesgo; ejecutar mediante Runtime existente; vincular actor, tenant, input digest, aprobación/claim y receipt; añadir prueba E2E. Exponer readiness como declarado pero no gobernado.

## CAP-04 — El ciclo de publicación de patrones aprendidos está incompleto
Clase: brecha de administración. Prioridad P1. Confianza media-alta (búsqueda estática de consumidores).

Evidencia:
- apps/server/src/skills/learning-review-routes.ts permite al owner aprobar una propuesta y PatternDraftStore.prepareFromCandidate guarda un borrador inactivo.
- apps/server/src/engine/execution/pattern-publication.ts define stageApprovedPattern, activateApprovedPattern y reconcilePatternActivation.
- docs/mapa/codigo/capacidades.md indica que pattern-publication.ts solo tiene consumidores de pruebas; la búsqueda de símbolos no localizó montaje productivo de rutas/servicio para esas funciones.

Consecuencia:
Se puede llegar a borrador aprobado, pero no se ha demostrado el camino productivo de staging, segunda aprobación, activación y reconciliación. El agente puede proponer una receta y el owner revisarla, pero el circuito puede detenerse antes de publicarla.

Fix propuesto:
Diseñar adaptador owner-only con scope explícito y transacción; no invocar desde cliente ni usar Store crudo sin revisar claves tenant/owner. Mantener aprobaciones separadas de stage y activate, digest, versión, dependencias y evento durable. Exponer draft/staged/active/stale y motivo de bloqueo.

Prueba:
Candidate → approve → draft → stage approval → activation approval → active publication → read by governed SOP. Incluir replay de ACK perdido, revocación y dos tenants con mismo SOP ID. Confirmar consumidores indirectos antes de elevar a defecto definitivo.

## CAP-05 — El descubrimiento del planner no está ligado al rol ejecutor
Clase: brecha de descubrimiento. Prioridad P2. Confianza alta sobre el flujo inspeccionado.

Evidencia:
- apps/server/src/engine/service.ts resuelve bundle de tenant y filtra por toolExecutors.has(c.id).
- Esa función no recibe roleId ni calcula intersección con permisos/allowlist del rol.
- apps/server/src/engine/orchestrator/orchestrator.ts entrega la lista al planner y solo comprueba pertenencia del ID.
- La autorización efectiva se realiza más tarde en ejecución/runner y otros caminos gobernados.

Consecuencia:
Un agente puede recibir una capacidad instalada y habilitada en tenant, pero no autorizada para su rol. El sistema puede denegar correctamente al ejecutar, pero el planner ya habrá construido un plan inviable.

Fix propuesto:
Separar tenantAvailable, roleEligible y currentlyAuthorized. Dar al planner proyección de elegibilidad del rol sin convertirla en grant. Mantener reautorización fresca en ejecución.

Prueba:
Dos roles con bundles idénticos y grants distintos reciben catálogos de elegibilidad distintos; una revocación entre planificación y despacho sigue denegando.

## CAP-06 — No se ha demostrado readiness unificado por capacidad
Clase: brecha de diagnóstico. Prioridad P2. Confianza media.

Evidencia:
- Pins de paquetes se resuelven desde CAPABILITY_PACKAGE_PINS al componer la app.
- Algunos instaladores requieren host ports concretos y pueden fallar si faltan.
- El bundle del tenant decide selección; el rol mantiene allowedTools; el runner comprueba autoridad, claim y adaptador.
- capabilityCensus() ya ofrece censo de contratos, ejecutores y evidencia de instalación, pero no cubre por sí solo todos los motivos: host-port readiness, conexión/proveedor, bundle, role eligibility, SOP path, approval route y salud del worker.

Consecuencia:
Un agente o administrador puede ver que existe una capacidad y no saber por qué no puede usarla: no instalada, no habilitada, sin puerto, sin conexión, sin rol, sin ruta gobernada o sin executor. El censo es un punto de partida; no duplicarlo.

Fix propuesto:
Extender la proyección existente con estados separados y motivo tipado por capacidad y tenant. Mostrar readiness sin credenciales ni datos sensibles. Mantenerlo descriptivo, no como permiso.

## No son hallazgos
- legacy_v1 no es por sí solo un bug: hay compatibilidad explícita.
- Una capacidad especial fuera del mapa genérico no está ausente si POR_OTRA_VIA señala un camino especial real.
- El mapa vacío de comandos de workspace es un cierre de seguridad deliberado; se clasifica como no disponible, no bypass.
- Paquetes hijos no instalados por defecto no son defectos automáticamente.
- Catálogo no concede autoridad y una proyección no sustituye autorización fresca.

## Estado de verificación
Todo lo anterior es estático. No se han ejecutado tests ni conectado proveedores. CAP-01/02 tienen evidencia directa en tipos/adaptadores; CAP-03 está cableado a rechazo; CAP-04 requiere confirmar consumidores indirectos; CAP-05 describe diferencia entre catálogo tenant y autorización por rol; CAP-06 es una brecha de visibilidad propuesta.


## CAP-07 — La admisión de SOP no comprueba que cada paso tenga ruta gobernada

Clase: defecto de cableado entre admisión y ejecución. Prioridad P1. Confianza alta sobre los contratos inspeccionados.

Evidencia:
- apps/server/src/engine/service.ts, en createTask para modos tenant/published, valida el SOP y calcula admissionFence con sopCapabilityFence(sop, patternCatalog.snapshot()).
- apps/server/src/engine/execution/sop-fence.ts: sopCapabilityFence comprueba que cada ID exista, sea sopCompatible y esté en allowedTools, pero no exige sopGovernedPath.
- El mismo sop-fence.ts define governedSopPath y solo considera ejecutables por ruta gobernada los adaptadores explícitos save_artifact/code_run y un conjunto limitado de lecturas/interacciones.
- apps/server/src/engine/sop-executor.ts, en assertCurrent(step), sí comprueba la ruta: usa el runner si isGovernedSopAdapter; en caso contrario llama assertDirectSopStepSupported, que deniega herramientas fuera del conjunto de lectura/interacción.
- PatternCompiler sí rechaza previamente PATTERN_CAPABILITY_NOT_EXECUTABLE cuando sopGovernedPath es null.

Consecuencia:
Hay dos puertas con criterios diferentes. Un patrón nuevo compilado puede ser rechazado correctamente, pero un SOP existente o creado por la ruta normal puede superar la admisión porque el contrato existe y está en allowlist, entrar en cola y fallar después al ejecutarse con SOP_GOVERNED_ADAPTER_REQUIRED. Es un fallo tardío y difícil de explicar para el agente y el usuario.

Fix propuesto:
Compartir una validación de elegibilidad de ruta entre compilador, createTask/admission fence y SOPExecutor. No ampliar la allowlist de ejecución como arreglo. La admisión debe rechazar antes de crear tarea si el paso no tiene adapter compatible con el perfil activo, o marcarlo explícitamente como no disponible y no encolarlo.

Prueba:
En tenant/published, intentar crear SOP con capability existente, incluida en bundle y allowedTools, pero con sopGovernedPath=null. Debe rechazarse antes de persistir/enqueue. Probar también un SOP válido con runner adapter y otro con direct-read path. Confirmar que legacy mantiene su contrato histórico sin confundirlo con governed.

## CAP-08 — El censo puede presentar como ejecutable una ruta que no es válida en el perfil activo

Clase: brecha de observabilidad. Prioridad P2. Confianza alta sobre la proyección estática.

Evidencia:
- apps/server/src/engine/observation/capabilities.ts define POR_OTRA_VIA como un conjunto fijo de IDs y capabilityCensus marca executor=true para esos IDs aunque no estén en toolExecutors.
- El censo no recibe capabilityMode ni rol y no proyecta sopGovernedPath por tenant/perfil.
- apps/server/src/engine/execution/sop-fence.ts demuestra que la ruta SOP gobernada es dependiente del tipo de capacidad: direct-read limitado o adaptadores runner explícitos.
- En consecuencia, el booleano executor del censo significa “hay un camino especial nominal”, no necesariamente “este actor/tenant/perfil puede ejecutarla ahora”.

Consecuencia:
Un administrador o agente puede interpretar el censo como readiness efectiva cuando solo acredita que existe un camino especial en algún subsistema. Por ejemplo, una capacidad marcada POR_OTRA_VIA puede seguir sin ruta SOP gobernada en el perfil tenant/published. No se afirma que la capacidad esté globalmente inutilizada: la limitación depende de la superficie y el perfil.

Fix propuesto:
No eliminar POR_OTRA_VIA. Sustituir la interpretación booleana por campos separados: executorKind, routePresent, routeSupportedInProfile, tenantEnabled, roleEligible y blockedReason. Consumir los resultados de PatternCatalog y del modo activo, sin convertir el censo en autorización.

Prueba:
Para cada ID POR_OTRA_VIA, comparar el censo con el camino real en legacy, tenant y published, incluyendo un rol autorizado y otro denegado. No mostrar “ejecutable” cuando solo existe una ruta histórica o especial no habilitada en ese perfil.


## CAP-09 — El censo confunde «ruta especial nominal» con ejecutor y oculta el estado desconocido

Clase: defecto de observabilidad/semántica del censo. Prioridad P2. Confianza alta sobre la implementación estática.

Evidencia:
- `apps/server/src/engine/observation/capabilities.ts` define `POR_OTRA_VIA` como conjunto fijo de IDs.
- En `list`, el campo `executor` es `null` cuando el mapa genérico está vacío. Cuando hay al menos un executor, se calcula como `executors.has(id) || POR_OTRA_VIA.has(id)`; en ese caso las excepciones reciben `true` sin resolver una ruta concreta ni comprobar el perfil activo.
- `withoutExecutor` solo se calcula cuando `executors.size` es truthy. Si no se entrega ningún executor, devuelve una lista vacía en lugar de marcar el estado como desconocido o sin executor.
- `tests/capacidades-vivas.test.ts` comprueba que no haya IDs fuera del mapa y de `POR_OTRA_VIA`; para los especiales, busca el ID mediante regex en el texto de `sop-executor.ts`. No prueba que la ruta sea elegible en el perfil activo ni que su dependencia esté montada.

Consecuencia:
El censo puede afirmar `executor: true` por pertenencia a una allowlist nominal cuando existe al menos un executor genérico, y puede devolver `withoutExecutor: []` cuando no dispone de información de ejecutores. En este último caso `list[].executor` es `null`, no `true`. Es una señal de observabilidad engañosa, no prueba de ejecución fallida ni de bypass. La prueba actual es un detector de huérfanos aproximado, no una prueba end-to-end de ejecutabilidad.

Fix mínimo propuesto:
- Modelar el estado como `present | absent | unknown`, nunca convertir ausencia de fuente en lista vacía.
- Separar `genericExecutorPresent`, `specialRouteDeclared`, `specialRouteResolved` y `supportedInProfile`.
- Resolver las rutas especiales desde composición/registro explícito, evitando duplicar una segunda lista de IDs que pueda divergir.
- Mantener la observabilidad descriptiva: no usar el censo como permiso ni como autorización.

Pruebas:
1. Fuente sin `executors()`: cada capacidad queda `unknown`, no “sin huérfanos”.
2. Executor map vacío: el resultado distingue cero executors de información no disponible.
3. ID en `POR_OTRA_VIA` sin ruta compatible: no se representa como ejecutable.
4. ID con executor real: la ruta y el perfil coinciden con el dispatcher comprobado.
5. El test no se limita a buscar texto; invoca el resolver/ruta o un test de composición equivalente.

## CAP-10 — La prueba de «capacidades vivas» no certifica que las rutas especiales funcionen

Clase: brecha de cobertura de pruebas. Prioridad P2. Confianza alta sobre el alcance de la prueba inspeccionada.

Evidencia:
- `tests/capacidades-vivas.test.ts` afirma que cada contrato registrado tiene “quien lo ejecute”. Para capacidades ordinarias comprueba presencia en `toolExecutors`; para IDs `POR_OTRA_VIA` solo comprueba que el nombre aparezca en el fuente de `sop-executor.ts`.
- La misma prueba verifica algunos ejecutores de fichas de forma directa, pero no recorre cada capacidad especial por los perfiles `legacy_v1` y `governed_v2`, ni prueba la ruta efectiva de admisión, runner o servicio especializado.
- `sop-fence.ts` aplica criterios de ruta direct/runner distintos y dependientes de efectos, aprobación e idempotencia. Una coincidencia textual no prueba esas condiciones.

Consecuencia:
El nombre de una capacidad puede estar presente en el switch y, aun así, no ser utilizable desde una superficie/perfil concreta. La prueba puede pasar mientras el catálogo y el camino real discrepan. No se concluye que todos esos IDs estén rotos: falta evidencia de ruta por capacidad y perfil.

Fix mínimo propuesto:
Crear una matriz ejecutable ID × superficie × perfil × estado esperado. Cada fila debe probar una invocación o rechazo tipado en el límite real, incluyendo dependencias ausentes, tenant/rol no elegible y receipt cuando exista efecto. Conservar pruebas de inventario, pero renombrarlas para que no se interpreten como certificación end-to-end.

Pruebas:
- Cada ruta especial de SOP se ejecuta o rechaza con el código esperado en legacy/tenant/published.
- Cada adaptador de efecto pasa por claim, revalidación y settlement; los servicios especializados se verifican por su propio contrato.
- Una prueba de fuente o regex no puede ser el único test que acredite una ruta ejecutable.

## Actualización del alcance

CAP-09 y CAP-10 son hallazgos de observabilidad y cobertura, no dos nuevas capacidades de negocio defectuosas. CAP-09 es un defecto semántico del resultado del censo; CAP-10 explica por qué la suite actual no detecta esa discrepancia. No se ha ejecutado la suite: los resultados descritos son lectura estática de las pruebas.


## CAP-11 — investigar-leads se bloquea en modos tenant/published sin adaptador gobernado

Clase: capacidad especializada no disponible en perfiles gobernados. Prioridad P1 para ese flujo. Confianza alta sobre la rama de ejecución estática.

Evidencia:
- `apps/server/src/engine/capabilities/bootstrap.ts` registra `investigar-leads` como capability compuesta.
- `apps/server/src/engine/service.ts` detecta tareas SOP cuyo `input.sopId` es `LEAD_INVESTIGATION_SOP` y deriva a `executeLeadInvestigation`, no al SOPExecutor genérico.
- En ese mismo punto, si `capabilityMode !== "legacy"`, rechaza con `LEAD_GOVERNED_ADAPTER_REQUIRED` antes de llamar al worker especializado.
- `apps/server/src/engine/worker.ts` implementa el worker: lee fichas ya aceptadas del pipeline del tenant, calcula una ficha revisable con fuente/procedencia y genera un artefacto. El stub de mapas impide buscar nuevos leads desde este flujo; no debe confundirse con prospección Places.
- No se ha encontrado en el trazado un adaptador equivalente que ejecute ese worker bajo claims/receipts del Runtime gobernado.
- Este SOP especializado no enlaza el composite bootstrap `investigar-leads`: el composite sigue otro camino (target de tipo capability desde Slow → operación de un paso) y no tiene executor en `tool-executors.ts`. CAP-11 y CAP-12 describen dos fronteras distintas.

Consecuencia:
La capacidad y su worker existen, pero no son utilizables cuando la aplicación opera en modos tenant o published. El bloqueo es explícito y seguro: evita que un camino especializado sin el mismo fence de efectos se cuele en el perfil gobernado. Desde administración debe mostrarse como `blocked: governed adapter missing`, no como instalada y operativa ni como error transitorio.

Fix mínimo propuesto:
No retirar el guard ni relajar el perfil. Diseñar un adaptador gobernado específico para la lectura del pipeline y la creación del artefacto, con scope tenant, actor/role, autorización fresca, contrato de entrada/salida, idempotencia y receipt/procedencia; o declarar explícitamente que esta capacidad solo se ofrece en legacy. La segunda opción requiere que el catálogo y el planner no la anuncien en tenant/published.

Pruebas:
1. Legacy: worker ejecuta sobre fichas aceptadas del tenant y genera artefacto trazable.
2. Tenant/published sin adaptador: rechazo tipado antes de cualquier efecto, con motivo visible.
3. Tenant/published con adaptador futuro: claims/fence, digest del contrato, actor/rol y receipt; replay no duplica el artefacto.
4. Planner/censo: la capability no aparece como ejecutable en perfiles que la bloquean.


## CAP-12 — Los cinco composites bootstrap se exponen como targets del Kernel sin adapter en OperationExecutor

Clase: discrepancia entre capacidad declarada y ruta de ejecución. Prioridad P1. Confianza alta sobre la composición estática inspeccionada.

Evidencia:
- `apps/server/src/engine/capabilities/bootstrap.ts` registra cinco composites: `run_sop`, `investigar-leads`, `send_email`, `send_whatsapp` y `create_calendar_event`. Los dos primeros declaran `requiresApproval: false` y `sideEffects: []`; los tres últimos declaran aprobación y efecto externo.
- `createGatePorts.slowTargets()` devuelve todos los contratos del bundle del tenant como targets de tipo `capability`. `AuthorityGate.slowCatalog()` los puede mostrar cuando el rol incluye el ID en `allowedTools`. No filtra por presencia de executor.
- `createGatePorts.enqueue()` convierte cualquier target `capability` en una operación de un paso mediante `singleStep(target.id)`. `OperationExecutor` clasifica `run_sop` e `investigar-leads` como lecturas (sin efectos y sin aprobación) y los pasa a `readWithResult`; los tres composites externos pasan por `runWithResult`.
- `apps/server/src/engine/execution/tool-executors.ts` construye el mapa genérico y no incluye ninguno de los cinco IDs compuestos.
- `CapabilityRunner.executeStep()` busca el executor por `capability.id` y, si falta, rechaza antes del adapter con `No executor for capability <id>`. La protección es fail-closed, pero la propuesta puede haber pasado catálogo, autorización y encolado antes de fallar.
- Los caminos reales que se parecen a esos composites son distintos: la reacción `run_sop` crea una tarea SOP (`kind: "sop"`); `investigar-leads` se despacha desde una tarea cuyo `input.sopId` es `LEAD_INVESTIGATION_SOP`; correo/calendario usan ActionService; WhatsApp usa WhatsAppOutbound. Ninguno de esos recorridos constituye por sí solo el binding del ID composite al OperationExecutor.
- Correo y calendario sí tienen otro circuito: `prepare_email` / `prepare_event` llaman a `ActionService.propose()`; `/api/actions/:id/decide` aplica `requireCompanyAccess(ctx, "actions.approve")`; `ActionService` despacha mediante `WorkspaceService.executeEffect()`. En live, email usa Google o Resend y calendario usa Google Calendar. El servicio devuelve efectos tipados y conserva recibos/proyección de resultado.
- WhatsApp sí tiene otro circuito especializado: `whatsappRoutes` y `WhatsAppOutbound` preparan, aprueban y despachan con Meta o Evolution. La salida requiere modo live y `WHATSAPP_OUTBOUND_ENABLED=true`, además de conexión tenant/owner habilitada y destinatario permitido. La operación durable conserva revisión, attemptId, providerId y estado; una respuesta ambigua exige conciliación y no reenvío.
- No se ha localizado binding productivo que traduzca ninguno de los cinco composites a sus rutas propietarias ni prueba que recorra cada ID desde AuthorityGate/OperationExecutor hasta su handler.
- Hay pruebas separadas de los servicios propietarios: `tests/trans01-dispatch-outbox.test.ts`, `tests/actions/resend-workspace.test.ts`, `tests/vertical-slice-calendar.test.ts` y `tests/trans01-effect-receipt.test.ts`. Cubren claims/dispatch/unknown/recovery, Resend acceptance/delivery y Calendar create/reconcile. No prueban el binding de los composites al OperationExecutor. Fueron leídas, no ejecutadas.

Consecuencia:
Los servicios subyacentes no están globalmente ausentes: SOP, investigación de leads, email/calendario y WhatsApp tienen caminos separados. La brecha es de enlace y semántica: una propuesta a cualquiera de los cinco IDs puede aparecer en el catálogo, superar la resolución/autorización y encolarse, pero el runner falla al buscar el executor. La denegación del runner evita el efecto; el fallo ocurre tarde, tras la aceptación y creación de tarea. No debe contarse `POR_OTRA_VIA` como evidencia suficiente.

Fix propuesto, sin implementar:
- Para cada composite, declarar explícitamente el propietario de la ruta, superficie, contrato de entrada, modo/perfil, precondiciones y resultado. Para `run_sop` e `investigar-leads`, decidir si son alias de orquestación o capacidades invocables; si son alias, retirarlos del catálogo de targets del Kernel o resolverlos a tareas SOP tipadas antes de encolar.
- Reutilizar el circuito de aprobación/dispatch/ledger que ya posee cada servicio. No crear un segundo envío ni duplicar claims, aprobaciones o reconciliación.
- Si se integra en `OperationExecutor`, diseñar el binding exacto entre decisión Kernel, revisión del servicio, claim, digest y receipt; mantener una sola autoridad de dispatch por operación.
- Hasta que exista el binding, mostrar estos composites como no disponibles desde `operation`/perfil gobernado, aunque el servicio especializado correspondiente funcione por su propia ruta.

Prueba:
Una matriz por los cinco IDs y superficie debe probar: target propuesto → ruta/adapter resuelto → aprobación exacta cuando proceda → invocación simulada → recibo/resultado → replay sin segundo efecto; y rechazo antes de encolar si el target no tiene ruta en ese perfil. Para los dos composites de orquestación, verificar que no se intenten ejecutar como lecturas de proveedor. No usar credenciales reales ni proveedores reales.

## CAP-13 — La aprobación de WhatsApp no aplica explícitamente el permiso empresarial de aprobación

Clase: brecha de autorización en superficie especializada. Prioridad P1. Confianza alta sobre la ausencia de comprobación local; impacto exacto pendiente de prueba de integración.

Evidencia:
- `apps/server/src/whatsapp-routes.ts` construye `OutboundIdentity` con el usuario autenticado como `owner` y `actorId`, y el endpoint `POST /drafts/:id/send` llama directamente a `WhatsAppOutbound.approve()`.
- El middleware global `authzMiddleware` comprueba que exista un principal válido mediante `pdp.currentContext()`; no evalúa por sí solo el permiso concreto `actions.approve`.
- Las políticas por defecto inspeccionadas solo incluyen denegación de lectura de datos secretos y lectura propia; no conceden ni aplican `actions.approve` a esta ruta.
- A diferencia de WhatsApp, `POST /api/actions/:id/decide` llama explícitamente a `requireCompanyAccess(ctx, "actions.approve")`; además, `ActionService.authorizeEffect` vuelve a comprobar membresía, estado del tenant, usuario activo y permiso del aprobador antes del efecto.
- `WhatsAppOutbound` sí valida scope tenant/actor, propiedad de la conexión, generación, habilitación, destinatario permitido, revisión exacta y ledger anti-replay. Esos controles no equivalen a comprobar que el actor tenga permiso empresarial para aprobar.
- La prueba HTTP de `tests/whatsapp-outbound.test.ts` cubre revisión, identidad/tenant y conexión, pero el caso leído no prueba un miembro sin `actions.approve` intentando aprobar su propio borrador. No se ejecutó.

Consecuencia:
La ruta parece permitir que un usuario autenticado con contexto de tenant apruebe su propio borrador sin una comprobación explícita de que su rol tenga `actions.approve`. La evidencia no demuestra aprobación cruzada de borradores ajenos: los registros se particionan por owner y la identidad se liga al actor. El riesgo concreto a verificar es la autoaprobación por un miembro que puede preparar pero no aprobar.

Fix propuesto, sin implementar:
- Aplicar en la ruta la misma decisión fresca de `tenantAccess(... permission: "actions.approve")` o un PDP equivalente, antes de llamar a `WhatsAppOutbound.approve()`.
- Mantener la autorización de identidad/scope y los controles especializados de conexión/revisión; no sustituirlos por el permiso genérico.
- Definir si la aprobación exige owner o cualquier rol con `actions.approve`; codificar esa regla explícitamente y de forma coherente con `/api/actions/:id/decide`.

Prueba:
Con dos usuarios del mismo tenant, uno con permiso de preparación pero sin `actions.approve` y otro con permiso de aprobación: el primero puede preparar pero recibe 403 al aprobar; el segundo solo puede aprobar la revisión exacta dentro del scope. Probar revocación entre preparación y aprobación. Verificar que la denegación produce cero llamadas al proveedor.
