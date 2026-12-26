# AG1 · Informe de reconciliación arqueológica y coordinación con AG2

Fecha: 2026-12-11. Estado: propuesta para revisión cruzada, no autorización de ejecución.
Rama de entrega: plano/ag1-autoridad.
Base de análisis: main d5cb375cac2804f620bc09340081599b6a0c8298.
Candidato AG1: plano/b01-resto 328bdf5e82f619a675a2c1df9307f0d2eaac469d.
Candidato AG2 A02: a819b89c50f3089b1c59626e917d11c7efab798d.
Candidato AG2 acumulado A03: 9523dbba4d2869d4d83eeb3b7a802871f969d5cf.

## 0. Propósito y límites

El founder ha detectado una pérdida de aprovechamiento del patrimonio desarrollado durante meses.
El plan de aspectos es una brújula, no un inventario suficiente del código.
Antes de continuar AG1/AG2, ambos deben cruzar sus informes, reconciliar capacidades, dependencias
y decisiones, y acordar macroturnos no redundantes. AG3–AG5 no deben recibir un plan impuesto
sin su propia arqueología. Esta entrega no cambia código funcional, contratos, runtime ni despliegue.
Tampoco fusiona el candidato B01, aunque los workflows de su SHA están verdes:
CI 48771610757 y PostgreSQL aislado 48771610661. La pausa es de coordinación solicitada por el founder.

Método: lectura de código actual y de ramas específicas, comparación de ascendencia y diff
desde ancestro común, inspección de contratos, wiring, tests y candidatos. 215 referencias remotas
observadas; 77 recuperadas para primer barrido dirigido; 62 son ancestros o no tienen commits
exclusivos y 15 tienen commits exclusivos. No se ha revisado semánticamente cada commit de las
215 ni ejecutado nuevas pruebas funcionales. El anexo A permite reproducir las cifras y continuar
la arqueología. El informe no proclama que todo código presente está montado o certificado.

Estados empleados:
- EXISTE: símbolo o archivo comprobado, sin inferir montaje.
- MONTADO: composición o llamada observada, no equivale a comportamiento certificado.
- CANDIDATO: patch publicado fuera de main.
- DORMIDO: implementación localizada sin consumidor productivo encontrado en búsqueda dirigida.
- DIFERIDO: trabajo condicionado a otra campaña o decisión.
- POR VERIFICAR: evidencia incompleta, no autoriza reescritura.
- CERTIFICADO: solo evidencia de ejecución exacta por SHA y entorno.

## 1. Qué he hecho realmente como AG1

### MT-00
La integración de oleada 1 incorporó A01, A19, A20 salvo PS3, A21 y B01 R01–R05
con guías. El plano indica PR64 y el historial de main contiene esos cambios. Las pruebas
de autoridad distinguen identidad ausente, revocada y no verificable; revisión aprobada
por digest, firmantes durables y settlement fenced. R05 readiness no equivale a admission fence.
No afirmar que el 100% de la autoridad está ya conectado.

### MT-01
Recuperación y mantenimiento de tareas por tenant físico, no membership primaria.
Commit integrado cf8ea544. Tests de recuperación/scope, incluida segunda empresa.
El informe MT-02 registra la certificación de MT-01. No volver a desarrollar un segundo
mecanismo de descubrimiento de tenants.

### MT-02 (Codex, no AG1)
RLS de records, PostgreSQL 17 aislado, rol restringido de fixture, transacción y GUC,
backfill conservador, recuperación y controles del worker. Integrado en 761686a8.
El informe registra 7 casos originales + 5 regresiones. No es activación productiva:
Supabase, rol efectivo, BYPASSRLS, políticas, privilegios y DSN restringido siguen condicionados
a F4/F9. No tocar credenciales ni migración. No confundir postgres de pruebas con producción.

### MT-03
afb9340d: dos rojos reales unitarios reproducidos:
R12: fallo de escritura runMeta deja slot activo (1 != 0).
S23: cancelación restaura pendingApprovalStepId eliminado ('s' != undefined).
Correcciones: CAS por lease e intento con liberación del slot si falla admisión; limpieza de
pending y marcador de incertidumbre en un CAS. Prueba de lease de reemplazo. 7/7 local
incluyendo 4 regresiones de MT-01.
328bdf5e: candidato sobre main coordinado, matriz B01 desglosada de CORE06–10 y ledger AG1.
CI general y PG fixture de 328bdf5e: success comprobado. No se ha integrado.
Advertencia: los tests nuevos son unitarios con Store simulado; revisar también comportamiento
con Store real, especialmente JSONB containment del CAS, carreras, falta de actionId,
pérdida de ACK de persistencia y recuperación. No afirmar que toda cancelación está resuelta.
La matriz de 209 líneas asigna residuales, no demuestra que estén cerrados. Su estado debe
ajustarse a los informes arqueológicos y a la realidad del código antes de ejecutar.

### Reparto
d5cb375c integrado por fast-forward: cinco carriles, bitácora común, CI de candidato sin PR,
propiedad de worker/service en AG1, merge directo certificado, no force ni despliegue.
No rediseñar metodología en cada macroturno. Ahora se añade revisión arqueológica antes
de reanudar implementación; la presente propuesta no altera las instrucciones vigentes.

## 2. Hallazgos de arqueología Git

Ver anexo A. CORE01–10, convergencias CORE01–08/10, AGNTES, VIVA, FRACTAL y
trans00-core tienen cero commits exclusivos respecto a main en las puntas examinadas.
Esto descarta la hipótesis simplista de que basta volver a fusionar esas ramas.
Puede existir código no montado, reversión posterior, integración que perdió comportamiento,
cambio de contratos o una implementación que solo vive en tests.

CORE11: 11 commits exclusivos; CORE12: 15; CORE13: 20. Son acumulativas:
CORE12 incorpora CORE11 y CORE13 incorpora CORE12. No hacer tres merges completos.
AG2 selecciona los patchsets de CORE11; AG4 los exclusivos adicionales de CORE12/13.
CORE13 c67fb91b fail-closed de assignment hasta lifecycle nativo: conservar denegación
hasta demostrar dispatch autorizado, no revertirla para aparentar funcionalidad.
CORE12 2a9adee3 preserva registry metadata, pipeline vivo y publicación gobernada de persona.
0fcc43fc owner exacto por email. AG4 debe estudiar estas piezas antes de tocar bootstrap.
CORE11 0e27eb7f atención longitudinal; b363bc6b prompt/segmento y autoridad;
334b1182 chunk/vector scope y límites; d9e99635 búsqueda y reingesta.

feat/continuacion-c05-voz-cognition-v2: 84 commits exclusivos, base muy antigua
(3082 commits del lado main), 46 paths desde ancestro común. Contiene observador durable
C06.P03b con cursor, cuota diaria, candidato desde receipt empresarial, revocación y
rollback atómico. Commits de referencia: 53b88115, 5f06827b, 1229e2bf, 4adf1ff3,
4f9fc99a, e8bc0dc0, 449b7efb, 54f7fbfe. Es particularmente relevante para AG2.
No cherry-pick automático: AG2 ya tiene otro recorrido de recibo de chat en su rama.
Diferenciar observación de turno humano de observación de evento empresarial; pueden
compartir cola, puente, identidad, presupuesto y reglas sin ser el mismo origen.
También contiene CopilotKit y aislamiento per-request; trasladar evidencia a AG5 si aplica.
campaign/c04-conversacion-universal: 11 commits exclusivos, base antigua; AG2/AG5
contrastan runtime, voice contracts, conversation y servicio sin recuperar rutas paralelas.
campaign/founder-identities: 5 commits exclusivos, 22 paths, perfiles y trazabilidad
de memoria Slow/Observer. AG4/AG2/AG5 deben repartir estos cambios por propietario.
campaign/business-automation-contracts: 14 commits exclusivos documentales, 13 paths.
CATALOGO-100, MT02-MATRIZ-REUTILIZACION, MT03-CONTRATOS-ATOMICOS, MT04-COMPOSICION-SOPS,
MT05-CHAT-PRINCIPAL-TRANSVERSAL, MT06-AGNTIA-CODE-HANDOFF, MT07–MT10.
El catálogo no es instalación ni certificación; sí es fuente obligatoria de mapeo para AG1/3/4.
dogfooding/empresa-minima-venta: 1 commit exclusivo, 7 paths, cambios de agency,
personas, SOP y bootstrap; AG4 verifica preservación antes de usar.
dogfooding/carla-community-manager: 8 commits exclusivos, 99 paths mayoritariamente
de contenido de departamento; separar conocimiento/corpus de SOPs ejecutables.
DOGFOODING: 1 commit exclusivo, no código de runtime en el filtro.
No importar contenido privado ni secretos; no inspeccioné valores de credenciales.

## 3. Inventario funcional de AG1: recuperar antes de diseñar

| Familia | Evidencia actual | Estado | Acción de reconciliación |
|---|---|---|---|
| C4 | packages/domain/src/operation-proposal.ts | EXISTE | conservar esquema estricto, target SOP/version o capability/digest, proposer slow/human, evidencia, idempotencyKey, authority none |
| C5 | engine/authority/contract.ts | EXISTE, interfaz | una fachada sobre mecanismos existentes; no otro PDP ni runner |
| PDP | engine/authz/pdp.ts, pep.ts, policies.ts, field-filter.ts | MONTADO en app.ts | AG2 mantiene policies; AG1 consume decisión; AG4 define roles; verificar permisos humanos y campos |
| Kernel lifecycle | kernel/lifecycle.ts, kernel/kernel.ts | EXISTE | revisar readiness/fence, lock y transacción; no inventar reemplazo |
| AgentGovernance | app.ts, service.ts | MONTADO | comparar canExecuteAction/Tool con AuthorityPort, una decisión semántica, revalidación a frontera del efecto |
| CapabilityRunner | engine/execution/capability-runner.ts | MONTADO | reserva claim, CAS/fence, perfil gobernado, revisión, conexión vigente y recibo |
| runWithResult | capability-runner.ts | EXISTE | salida tipada existente; no crear un segundo ejecutor de lecturas |
| BusinessRead | cognition/v2/business-read.ts | EXISTE | usa CapabilityRunner pinned; AG2 y AG1 revisar composición, no suponer bypass sin caracterizar |
| Approval binding | actions.ts y runner | MONTADO | preservar digest, principal, task, tenant, capability, payload, kind, generación de conexión |
| ActionService | actions.ts propose/decide/retry/reconcile | MONTADO | ampliar sin segunda cola de aprobaciones |
| Durable worker | engine/worker.ts | MONTADO | lease, heartbeat, fencing, recuperación, fairness; R12 candidato |
| Task admission | service.ts createTask | MONTADO | fence SOP/role/principal, idempotencia; reutilizar |
| Task control | service.ts control | MONTADO | S23 candidato; no confundir cancelación con certeza de no efecto |
| SOP executor | engine/sop-executor.ts | MONTADO | gate, checkpoint, runner/direct, emisión de step; investigar R17/R19/S21/S22 |
| SOP fence | engine/execution/sop-fence.ts | EXISTE y llamado | preservar revisión de procedimiento, bundle y dependencia |
| SOP triggers | engine/sop-triggers.ts | EXISTE | evento/cron/email; F2 principal y delegación, no abrir autorización por conveniencia |
| EventBus | engine/events/bus.ts + schemas.ts | MONTADO | AG1/2 añaden tipos coordinados, no otro bus |
| Service principals | engine/events/service-principal.ts | EXISTE | scope ALS, registro kernel/worker/monitor y fuentes limitadas; no equivale a permiso de empresa |
| Operational facts | engine/events/operational-facts.ts | EXISTE | fuente para verificación, representación y aprendizaje |
| BusinessReceiptReader | cognition/v2/business-receipts.ts | EXISTE | distingue adapter_confirmed/accepted_unconfirmed/pending; AG2 consume hechos |
| KernelReceiptProjector | cognition/v2/kernel-receipts.ts | EXISTE | AG2 conserva consumidor y cursor |
| RuntimeOutcomeProjector | cognition/v2/runtime-outcome.ts | EXISTE | valida terminal Slow persistido; no confundir con éxito de negocio |
| PatternCatalog/Compiler | service.ts constructor | MONTADO | no crear otra fábrica de SOPs |
| PatternDraftStore | engine/execution/pattern-drafts.ts | DORMIDO, sin new encontrado | preparar draft inactive, authorize, digest estable, tx e idempotencia |
| stageApprovedPattern | engine/execution/pattern-publication.ts | DORMIDO, sin llamada externa localizada | stage con aprobación, lock, versión y digest, revisar scope |
| activateApprovedPattern | mismo | DORMIDO | segunda aprobación distinta, evento staged, dependencia y activación; no concede ejecución |
| LearningObserver | engine/learning/observer.ts | MONTADO desde orquestador | rescatar patrón, éxito verificado, lessons, umbral; no reforzar LLM ejecutor |
| closeSopTurn | sop-executor.ts método privado | DORMIDO según búsqueda dirigida | AG1 define cierre factual, AG2 integra memoria/turno; no invocar ciegamente |
| GovernedCommandPort | app.ts y engine/workspaces | MONTADO con rechazo | binding map vacío, execute devuelve WORKSPACE_COMMAND_RUNTIME_ADAPTER_PENDING |
| AssignmentService | engine/assignments/service.ts | EXISTE | AG4 dueño organizacional; AG1 provee admission real; CORE13 no permitir mutación genérica falsa |
| Goals/orchestrator | engine/orchestrator y service.createGoal | EXISTE | B05 rescata objetivos, restricciones, evidencias y coordinación sin mantener un segundo ejecutor LLM |
| DLQ/retry | engine/dead-letter.ts, retry.ts | EXISTE | distinguir retry_safe, unknown y reset; no volver a enviar si efecto incierto |
| Professional SOPs | engine/capabilities/professional-sops.ts | EXISTE | AG3 inventario, AG4 roles, AG1 circuito; no duplicar catálogo |
| Child bindings | engine/capabilities/child-bindings.ts | EXISTE | AG3 cargador; AG1 runner solo consume contrato instalado |

No son todos los mecanismos posibles. Son puntos concretos de partida.
Pruebas históricas localizadas en main (no reejecutadas ahora): tests/trans01-{approval-binding,
approval-hash-race,claim-cas,claim-scope,effect-receipt,governed-runner,outcome-semantics,sop-authz}.test.ts;
tests/agntes-{claim-fence,outcome-contradiction,professional-sops,sop-resume-binding}.test.ts;
tests/viva-{pattern-integrity,sop-fence}.test.ts, tests/viva09-pattern-route.test.ts;
tests/core-03/worker-runtime.test.ts, tests/core-04/sop-governed-path.test.ts,
tests/core-05/sop-{crud-lifecycle,llm-generate,outcome-honest,run-envelope,trigger-scheduler,trigger-validation}.test.ts;
tests/cognition-v2-{event-receipts,kernel-receipts,runtime-outcome,workers}.test.ts;
tests/workspaces/governed-command.test.ts. Recuperar la intención de cada prueba antes de cambiarla.

## 4. Contraste real con AG2 (snapshot, no sustituye su propio informe)

A02 a819b89: cuatro commits exclusivos, observa recibo durable de chat;
monta SlowObservationBridge, marca observation_pending al completar chat, consume desde
worker Slow con lock por tenant, uso horario e identidad fresca; selector longitudinal
con id/version/digest congelados. No invocar Slow en primer token.
A03 9523dbba: acumulativo, ocho commits respecto a main, 18 ficheros, 472+/27-;
ReceiptMemoryProjector usa DurableProjector, cursor, validación de schemas, identidad,
revocación, episodios y procedimiento. Añade consolidación selectiva, ranking/feedback
y candidato longitudinal add-only. El ledger AG2 declara CI A02 verde y último A03 pendiente.
No he ejecutado sus tests ni confirmado todos los gates. El informe propio de AG2 prevalece
en estado posterior y semántica de su carril.

### Riesgos concretos a revisar juntos, no veredictos de bug

1. Observación por chat y observación empresarial: el histórico C06.P03b selecciona
   cards con receipt empresarial, cursor DurableProjector, cuota diaria y deferral.
   A02 actual usa bit observation_pending y cuota horaria; no duplicar admisión ni
   cobrar dos veces por misma evidencia. Acordar orígenes, dedupe, fairness y presupuesto.
   A02 limit=0 parece limpiar el bit sin enqueue: determinar si es descarte deliberado
   o pausa que debe conservar trabajo. Verificar con test, no asumir defecto.
2. ReceiptMemoryProjector usa event.owner y busca identidad humana; contrastar actor
   ejecutor vs solicitante vs owner físico, especialmente eventos de SOP, service principal
   y dos empresas con el mismo usuario. AG1 define procedencia desde ejecución; AG2
   decide visibilidad cognitiva sin cambiar la verdad operacional.
3. receiptMemoryKinds llama SOP step_completed un informe, no hecho verificado.
   Correcta distinción declarada. A13 no debe usar este evento solo como éxito confirmado.
4. consolidateOperation agrupa por source.id; verificar correlación entre task, sop,
   action y claim, evitar agregar operaciones distintas. Revisar límite y replay.
5. C4 no admite un tercer proposer: candidatos longitudinales, cards, hipótesis,
   selecciones de skill, JEV y deltas no son operationProposal. AG2 valida evidencia
   y produce propuesta sin authority; AG1 decide/admite.
6. RuntimeOutcomeProjector trata receipt terminal de Slow, no una confirmación de
   negocio. No reutilizar el término "completed" como prueba de efecto.
7. AuthorityPort ya existe como interfaz; AG2 no implementará authorize y AG1
   no editará runtime.ts/slow.ts ni introducirá otro consumidor de memoria.
8. policyRevision, revocación y evidencia: AG2 aporta contrato de resolución/verificación,
   AG1 verifica nuevamente al admitir y antes del efecto, sin introducir una política
   permisiva ni duplicar el motor.
9. C3 y eventos: AG2 puede consumir schemas existentes; cualquier tipo nuevo se
   acuerda con AG1 y se versiona, no se reinterpreta uno existente.
10. Latencia: las rutas de memoria/observación deben ser poscommit y fuera del
    streaming; cualquier modificación en chat exige cifras C11 antes/después.

## 5. Frontera contractual que propongo acordar con AG2

### C2 · Observación
Propietario AG2. Input: receipt de turno humano o evidencia empresarial autorizada,
identidad derivada del contexto vigente, origen causal, presupuesto. Output:
job Slow existente, durable, con dedupe; no efecto empresarial. AG1 aporta eventos/recibos
factuales, no manipula journal ni cursor. No añadir una segunda cola.

### C3 · Memoria desde recibos
Propietario AG2. AG1 aporta hechos emitidos por runtime con fuente, scope y estado;
AG2 decide memoria privada/rol/empresa conforme a PDP. Distinguir reportado,
aceptado, confirmado, verificado, fallido, unknown. No aprender una acción
irreversible como patrón exitoso por un mero mensaje de completitud.

### C4 · Propuesta
Propietario de esquema AG1; productor de propuesta Slow AG2. Reutilizar
operationProposalSchema: SOP/version o capability/contractDigest, proponente,
input, rationale, evidence, idempotencyKey, tenant y authority none.
Tenant/actor/job no son confiables por estar en JSON del modelo. El montaje compone
contexto autenticado; AG2 valida el origen de job y evidencia; AG1 re-resuelve destino
instalado, revisión, principal, riesgo y permisos. No añadir tercer proponente.
Un candidato cognitivo que no tenga evidencia/destino compatible permanece informativo.

### C5 · Autoridad
AG1. AuthorityPort.authorize y decide delegan en PDP, governance, runner,
ActionService y TaskWorker/AgentService. No usar LLM para autorizar.
Aclarar semántica de accepted: admitido/encolado no significa efecto consumado;
receiptId debe corresponder al estado real. Resultado pending_approval con hash
exacto; denied auditado. Idempotencia no concede autoridad tras revocación:
definir respuesta de replay segura, sin repetir efecto.

### C6 · Revisión
AG1. Una ActionService, approval ligada a capability/inputs/principal/tenant,
versión y conexión cuando aplique. Revisar alias action:kind/composites y
consumo único por claim. No incorporar un tercer store de revisión.

### C7 · SOP
AG1. Pasos ejecutables por mecanismos gobernados existentes, referencias tipadas,
checkpoint durable, resultado verificable, fence de revisión y publicación.
AG3 provee instalación/ejecutores; AG4 define empresa/roles/agenda; AG5 superficies.
No implementar dos caminos ejecutables equivalentes y no borrar el antiguo sin
pruebas de sustitución (incluye Code y todos los consumidores).

### C9/C10/C11
C9 AG4: empresa aprobada, publicación, roles y estructura.
C10 AG2: acceso a conocimiento a través de PDP, no permiso por personalidad.
C11 AG2/AG5: presupuesto y medición Fast/voz. AG1 no mete operaciones largas en
la petición de chat. A17 representa datos y estado; A18 envía propuesta gobernada,
no llama el adapter directamente.

## 6. Propuesta de macroturnos AG1 (sujeta a informe AG2)

No son órdenes de ejecución todavía. Cada uno debe tener mapa de fuentes, dueño,
prueba actual, criterio de aceptación y evidencia antes de integrar.
Numeración AG1-Rxx de reconciliación; no reemplazar ledger ni IDs A/B hasta acuerdo.

| ID | Aspecto | Entrega concreta | Dependencias y prueba de salida |
|---|---|---|---|
| R00 | intercambio | informes AG1/AG2, inventario común por símbolo, lista de pérdidas | revisión cruzada; ningún cambio de código |
| R01 | B01 | revisar candidato, caracterizar CAS real, confirmar R12/S23 y corregir clasificación | CI exacto; sin introducir nuevos problemas de lease o control; decisión conjunta de merge |
| R02 | arqueología autoridad | mapa Trans01/VIVA/AGNTES/CORE01–05: PDP/PEP, runner, actions, service principal, claims, routes | diferenciar existente, montado, candidato, dormido y obsoleto |
| R03 | arqueología runtime | mapa TaskWorker, recovery, idempotencia, fence SOP, outbox, DLQ, efectos | pruebas de continuidad; acuerdos AG5 B10 y AG3 B08 |
| R04 | A04 C4 | caracterización de schema, evidencia y target versionado; API/puerto de entrada sin efecto | AG2 acuerda origen de job; pruebas tenant/evidence/digest/idempotencia |
| R05 | A05 principal y fence | composition gobernada exige identidad, scope, readiness y puerto; delega PDP existente | AG2 policies, AG4 roles; deny-by-default; pruebas dos empresas |
| R06 | A05 decisión durable | admission de SOP/capability, claim/receipt, replay no duplica | C4/C5; pruebas carrera, revocación y crash |
| R07 | A05 wiring | un montaje app/service y auditoría; business-read, workspace y Code inventariados | consumidores AG2/3/5; no segundo runner ni bypass |
| R08 | A06 review | genérica sobre ActionService existente, hash y firmantes | C5; approval exacta; falso/ausente/expirado/revocado deniega |
| R09 | A06 dispatch | alias, conexión, claim único, unknown y reconciliación | AG3 B08/Codex evidencia; no doble envío |
| R10 | A07 resultados | runWithResult, output budget y referencias missing/null/empty | C7; AG3 contratos de entrada/salida; sin String indiscriminado |
| R11 | A07 adaptadores piloto | llm_generate y prepare_email en circuito gobernado | no LLM ejecutor, no correo real; dos empresas |
| R12 | A07 checkpoint | vincular step/action/digest, huérfanos y fences; evento después de commit | AG2 C3 y bus; tests kill/replay y aprobación |
| R13 | A07 adaptadores restantes | inventario real de 15 candidatos y cobertura efectiva; grupos por adaptador | AG3 registro/paquete; no asumir que faltan los 15; conservar los ya funcionales |
| R14 | A07 SOP empresariales | 35 SOPs, uno a uno, verificar modos y equivalencia; no duplicar los 100 candidatos | AG3 A01-bis y AG4 definiciones; tests por empresa |
| R15 | A07 triggers | evento/cron/email, ocurrencia, TZ, dedupe y delegación revocable | F2 y AG4 A16; sin principal autorizado queda cerrado |
| R16 | A13 aprendizaje | AG2 entrega evidencia de resultado verificado; rescatar LearningObserver sin LLM ejecutor | C3 y recibos; dedupe, causalidad, fallo no aprende éxito |
| R17 | A13 Pattern Factory | catalog/compiler/drafts existentes, scope correcto, inputs y dependencias versionadas | AG3 registry, AG4 definición; draft inactive authority none |
| R18 | A13 stage | primera revisión humana exacta, publicación inactive, replay | ActionService C6; pruebas scope y ACK perdido |
| R19 | A13 activate | segunda aprobación distinta, CAS/evento y rollback; SOP activo no concede efecto | C7 y C6; drift de dependencia deniega |
| R20 | B05 objetivos | arqueología audit14/Goal/AssignmentService, contrato de objetivo y progreso | AG4 modelo organizacional; no nuevo orquestador |
| R21 | B05 programación | coordinar agenda y SOP recurrente, cancelación, dependencias y políticas | AG4 A16, AG5 B10, F2 |
| R22 | B05 evolución | feedback/learning de ejecución y verificación; no duplicar ranking cognitivo | AG2 A03/A14; AG4 roles y objetivos |
| R23 | integración cruzada | Slow C4 → C5 → C6 si aplica → C7 → receipt → memoria C3 → representación | AG2 C2/C3/C4 emisión, AG3 registro, AG4 scope, AG5 superficie |
| R24 | B11 | cierre global tras cinco carriles y A22; replay, dos tenants, PG, browser, Code, voz | evidencias por SHA; tres empresas; founder conserva decisiones productivas |

No confundir R02/R03 de esta tabla con residuales CORE01 R02/R03.
Si la arqueología demuestra que un bloque ya está implementado, su macroturno se
reduce a caracterización, wiring y certificación, no a reescritura.
Orden final, agrupación y número de macroturnos se acuerdan tras leer AG2.
R04–R07 pueden prepararse sin conectar Slow productivo; no afirmar circuito E2E hasta R23.

## 7. Peticiones concretas a AG2

1. Devolver informe largo con snapshot SHA de main y de su candidato, mecanismos
   actuales, históricos, qué montó, qué no, tests exactos, deuda y caminos duplicados.
2. Comparar feat/continuacion-c05-voz-cognition-v2 (C06.P03b) con A02: cursor,
   candidato empresarial, presupuesto, defer al día siguiente, revocación, identidad
   y transacción; identificar patchsets recuperables y justificar descartes.
3. Presentar contrato de salida de Slow y punto donde se forma C4, sin añadir
   permiso ni nueva herramienta ejecutable. Distinguir card, delta, hipótesis, propuesta.
4. Precisar origen de evidencia, policyRevision, jobId y revocación; cómo AG1
   puede revalidar sin editar el runtime de cognición.
5. Precisar C3: catálogo de eventos fuente, actor/owner/tenant, correlación,
   evidencias, estado epistemológico, dedupe, replay y consentimiento/visibilidad.
6. Acordar qué alimenta LearningObserver/Pattern Factory y qué queda exclusivamente
   en FiveMemories, memoria longitudinal y feedback. No promover heurísticas a hechos.
7. Identificar solapamientos CORE11 / atención / prompts con C4, C5 y A13.
8. Explicar cómo resuelve A17 y el enganche con AG5 sin convertir lectura en ejecución.
9. Proponer macroturnos revisados AG2 con entregas intermedias que AG1 pueda certificar.
10. Marcar los ficheros que necesita que AG1 modifique, por símbolo y contrato;
    no editar acciones/worker/service/runner/sop-executor directamente.
11. Contrastar el informe AG1 y señalar desacuerdos con evidencia, no solo aceptar.
12. No integrar nuevos cambios hasta que el founder apruebe la reconciliación.

## 8. Protección de AG3, AG4 y AG5

AG3: propietario de capabilities, packages/integrations, C1/C8, inventario,
hijos, cargador, skills de VM y adaptadores externos. AG1 no desarrolla
otro registry ni copia SDKs. Antes de R13–R14, AG3 debe estudiar child-bindings,
professional inventory, domain publication, VIVA verticals y catálogo 100.
Candidato AG3 ha de mapear adaptador→contrato→registro→bundle→tenant→runner→test.
Codex externo conserva sus credenciales y evidencia. Evitar doble certificación.
No confundir 21 capacidades ya probadas, 35 SOPs existentes y 100 candidatos.

AG4: propietario C9, bootstrap, company definition, personas, roles y agenda.
CORE12/13 y founder-identities son fuentes prioritarias. Revisar AssignmentService,
professional projections, tenant scope y publicaciones; AG1 entrega el circuito
nativo de tarea/aprobación y consume roles aprobados. No crear otro modelo empresa
dentro de SOPs. F8 diseño aprobado antes de publicación. F2 para disparadores.

AG5: propietario de superficies, Code, voice/avatar, Observer y B10 en su zona.
Arqueología de CODE, C04/C05, served views y Observer; coordinar business receipts,
read/write separation y latencia. AG1 conserva claims y fence, AG5 presenta
estados reales; no habilitar llamadas directas a adapters. No retirar V1 mientras
Code/voz dependan de mecanismos no sustituidos. ElevenLabs autorizado como proveedor,
interoperabilidad con Anam/UE pendiente de certificado; consumir informe Codex.
B10 no autoriza modificar worker/service sin handoff a AG1.

## 9. Método arqueológico común propuesto para los cinco

A. Fijar SHA base y puntas remotas. Guardar inventario de ramas; excluir assets y
   otras ramas sin relevancia solo con motivo explícito.
B. Ascendencia: ancestor, divergencia, commits exclusivos y patch-id/cherry cuando
   se hayan aplicado equivalentes. No contar commits como features.
C. Buscar implementación por símbolo y export; seguir consumidores, app composition,
   ruta, evento, worker, tests, tenant y flags. No decidir por comentario ni README.
D. Comparar commit histórico, actual y candidato; ver git log -S/-G, blame y diff
   por símbolo. Detectar cambios de nombre, reversión y comportamiento perdido.
E. Registrar una fila por funcionalidad semántica con ID único, archivo, SHA histórico,
   SHA actual, contrato, consumidor, tests, estado, owner, dependencias y acción.
F. Clasificar: vivo verificado, existente no certificado, dormido, perdido, duplicado,
   incompatible, candidato no mergeado, decisión founder. Nunca borrar por antigüedad.
G. Para recuperar: test que reproduce hueco actual; port mínimo compatible con contratos,
   sin copiar implementaciones paralelas. Caracterizar si ya funciona. Documentar decisión
   cuando dos versiones compiten. Nunca mergear un histórico masivo solo por rescatar una pieza.
H. Certificar por SHA: typecheck, suite, capacidades, arquitectura, siete audits, smoke,
   gates específicos, PG real cuando aplica; latencia, Code y QA web.
I. Una referencia común: bitácora viva plano/reparto-5-agentes. Informe de cada
   carril en su rama, compartir links y SHA; después documento de reconciliación único
   aprobado por founder. No introducir prompts contradictorias ni reescribir ledger histórico.
J. Integración directa solo con gates, base actual, dependencias integradas, sin force.
   No activar RLS/Observer/tenants, despliegues ni secretos sin autorización.
   Vercel puede promover cambios en main: bloquear promoción no autorizada, no cambiar
   configuración de producción unilateralmente.
K. Criterio final: capacidad preservada y verificable, no cantidad de código o documentos.

## 10. Criterios de aceptación cruzados

- Un turno humano finalizado genera observación autorizada y durable fuera del Fast.
- Replay de turno/receipt no duplica inferencia ni propuesta; revocación bloquea.
- Slow produce C4 solo con evidencia y destino instalado; no ejecución por modelo.
- Tenant del payload no determina identidad; segunda empresa y usuario compartido
  se prueban explícitamente.
- C5 acepta/deniega/pide revisión con recibo y auditoría honestos.
- Revisión aprobada liga contenido y versión exactos; un solo efecto por claim.
- Runtime reporta accepted/confirmed/unknown/failure sin confundirlos.
- Cancelación y lease perdido no permiten overwrite de otro intento.
- C3 conserva procedencia y visibilidad, y no eleva reportado a verificado.
- Patrón exitoso solo con evidencia real; draft inactive; dos aprobaciones diferentes;
  activación no confiere permiso para ejecutar.
- Las tres empresas completan recorrido de prueba sin proveedores reales salvo
  sandbox autorizado. RLS de producción y F2/F4/F5/F6/F8/F9 se conservan explícitos.
- C1 capacidades y arquitectura verdes; latencia Fast protegida; Code, voz y Observer
  no pierden caminos funcionales; ninguna capacidad se elimina sin sustituto certificado.

## 11. Decisión solicitada al founder

Mantener pausa de implementación AG1/AG2 hasta leer ambos informes.
Aprobar o ajustar la frontera C2/C3/C4/C5/C6/C7 y la secuencia final de macroturnos.
No exigir resolver AG3/4/5 ahora: ordenar sus propias auditorías arqueológicas bajo
la misma metodología y después cruzar los cinco inventarios.
El informe AG1 no pretende sustituir el futuro plan conjunto; propone criterios
y bloques de trabajo suficientemente concretos para que AG2 pueda revisarlos.
El candidato MT-03 sigue disponible y con CI verde; no se fusiona durante esta pausa.

## Fuentes exactas

- [main base](https://github.com/uniscrolliabrain-cloud/agente/tree/d5cb375cac2804f620bc09340081599b6a0c8298)
- [Contratos compartidos](../../04-CONTRATOS-COMPARTIDOS.md)
- [Reparto](../../07-REPARTO-5-AGENTES.md)
- [AG1](../../agentes/AG1.md) y [AG2](../../agentes/AG2.md)
- [Residuales originales](../../audits/RESIDUALES-CORE-01-10.md)
- [Anexo A: ramas y commits](AG1-ANEXO-A-RAMAS.md)
- [MT03 candidato](https://github.com/uniscrolliabrain-cloud/agente/tree/328bdf5e82f619a675a2c1df9307f0d2eaac469d)
- [CI candidato](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48771610757)
- [PG candidato](https://github.com/uniscrolliabrain-cloud/agente/actions/runs/48771610661)
- [AG2 A02](https://github.com/uniscrolliabrain-cloud/agente/tree/a819b89c50f3089b1c59626e917d11c7efab798d)
- [AG2 A03 snapshot](https://github.com/uniscrolliabrain-cloud/agente/tree/9523dbba4d2869d4d83eeb3b7a802871f969d5cf)
- [Observador histórico C06.P03b](https://github.com/uniscrolliabrain-cloud/agente/blob/54f7fbfe99c20559049c0af585d70c475e306e32/apps/server/src/engine/cognition/v2/slow-observation-worker.ts)
- [CORE11](https://github.com/uniscrolliabrain-cloud/agente/tree/eb89f0c5e8915660f7479d2b509ed98c4fb9923c)
- [CORE12](https://github.com/uniscrolliabrain-cloud/agente/tree/0fcc43fc7a425fb0370077f6ce45d20f19c8e093)
- [CORE13](https://github.com/uniscrolliabrain-cloud/agente/tree/c67fb91bcdefc48b1ca63fe75e602f0414d228b9)
- [100 SOPs](https://github.com/uniscrolliabrain-cloud/agente/tree/07f1d4ddad731eb91647a5c354d6907cade6d50a/docs/campaigns/business-automation-contracts)
