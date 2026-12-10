# 01 · Servidor: núcleo (kernel, autorización, acciones, runtime)

> 2026-12-09 · `main` `de7378c3` · 100 ficheros, 17.512 líneas.
> Profundidad: ficha estructural e importadores de los 100 ficheros; lectura
> detallada de `engine/service.ts` (despacho, objetivos, mantenimiento),
> `actions.ts` (propose), `capability-runner.ts` (autorización), PDP/PEP,
> políticas, `kernel/kernel.ts` (API). **No leído línea a línea**: el resto de
> `worker.ts`, `actions.ts` (decide/run/dispatch), `kernel/graph/*`,
> `kernel/observers/*`, `planner/*`, `verification/*`.

## 1. Lo que hay: tres cerebros y un runtime

El núcleo no tiene un único circuito. Conviven **tres sistemas que piensan y
deciden**, sobre un runtime común:

| Sistema | Piezas | Quién lo dispara | Estado |
| --- | --- | --- | --- |
| **Cognición V1 ("kernel")** | `kernel/` entero: turnos, pensamientos, autores Fast/Slow/User, promoción (`graph/promote.ts`), consolidación, Meta, presenter, su propio almacén de cards (`kernel/cognition/card-store.ts`) | Chat V1 (`engine/conversation.ts`), tareas LLM (`engine/model.ts`), bucles de mantenimiento (`runMetaLoop`, `runConsolidateLoop`) | **legado** + **duplicado** de Cognition V2 |
| **Cognition V2** | `engine/cognition/v2/` (bloque 03) | Chat V2 | vivo (ver bloque 03) |
| **Orquestador de objetivos** | `engine/orchestrator/orchestrator.ts` (`BusinessOSOrchestrator`): planificador LLM → ejecutor → verificador LLM → replanificador | `service.createGoal` lo lanza en segundo plano al crear un objetivo (p. ej. herramienta `create_goal` del chat V1) | **incompleto**, probablemente no ejecuta nada (B-01-02) |

**Runtime común** (`engine/service.ts` + `engine/worker.ts`): tareas durables
con lease, heartbeat, CAS, reintentos, dead-letter. `service.execute` despacha
por `task.kind`:

| kind | Destino | Estado |
| --- | --- | --- |
| `sop` | `sopExecutor.execute` (bloque 02); caso especial "investigación de leads" cableado en `worker.ts` (`LEAD_INVESTIGATION_SOP`) | vivo; el caso especial es **A** (lógica de negocio dentro del runtime) |
| `document` | `service.document` | legado |
| `monitor` | `service.observe` (vigilar una página web) | legado (asistente personal) |
| `finance` | análisis de un CSV de gastos | legado (asistente personal) |
| resto (`agent`, `plan`) | `executeModelTask` (`engine/model.ts`): un LLM con herramientas dentro de la tarea | **A**: el modelo decide y ejecuta |

**Mantenimiento cada 60 s** (`service.maintain`): ideas desde Gmail
(`refreshIdeas`, re-acepta ideas aceptadas), bucles Meta y de consolidación de
V1, disparadores de SOP por cron (`evaluateSopTriggers`), monitores, alertas
por tenant, `recoverInterruptedActions`, purgas.

## 2. Autoridad: dónde está de verdad

La clase `Kernel` (`kernel/kernel.ts`, 23 métodos: turnos, pensamientos,
grafo, reconciliación) **no autoriza efectos**. La autoridad está en:

| Pieza | Qué hace | Estado |
| --- | --- | --- |
| PEP `engine/authz/pep.ts` | Toda petición `/api/*`: auth, contexto, 503 si falta | vivo |
| PDP `engine/authz/pdp.ts` | Deny-overrides, fail-closed; agentes por rol (`requireExplicitAgentPermission`) | vivo |
| Políticas `engine/authz/policies.ts` | Una deny (task.outcome secret) + `OWNER_SELF_READ_V1` | vivo; **mínimo** |
| FieldFilter | Redacta campos por clasificación | vivo |
| Permisos de empresa `tenant-permissions.ts` | Roles y permisos por tenant (`tenantAccess`) | vivo |
| `PolicyEngine` `engine/policy/engine.ts` | Permisos de AgentRole (segunda vía para agentes) | vivo, **duplicado parcial** del PDP |
| `ActionService` `actions.ts` | Propuesta → revisión humana con hash de revisión → ejecución → recibo; expiración; reconciliación de envíos | vivo, **solo Google** (A-01-04) |
| `CapabilityRunner` `engine/execution/capability-runner.ts` | Por paso: principal gobernado (rol), PDP/gobernanza, binding de aprobación (contenido exacto, una vez), claim idempotente, recibo | vivo; es la mejor pieza para la "puerta única" |
| `with-read.ts` | Lectura con PDP | **muerto** (nadie lo importa) |
| `with-write.ts` | Escritura con PDP + CAS + historial | vivo solo en asignaciones |

## 3. Inventario por fichero (resumen)

| Área | Ficheros | Estado |
| --- | --- | --- |
| `kernel/audit/*` | Auditoría encadenada por hash (store + en memoria) | vivo |
| `kernel/authors/*` | Escritores de pensamientos Fast/Slow/User (V1) | legado |
| `kernel/cognition/*` | Cards V1, ciclo de cognición, captura de Slow V1 | legado/duplicado |
| `kernel/config/*` | Resolución de config de modelo por tenant (env y base de datos con `SupabasePort`) | vivo (env); el de base de datos por verificar |
| `kernel/graph/*` | Turnos, pensamientos, atención V1, promoción, reglas, consolidación | legado/duplicado |
| `kernel/observers/*` | Meta (pistas), presenter y SSE del V1 | legado |
| `kernel/subscribers/*` | Consumidores del bus: auditoría, métricas, notificaciones, turnos, pensamientos | vivo (`subscribers/index.ts` muerto) |
| `kernel/tenancy/*` | Resolutores de tenant (por defecto, servicio, base de datos) | vivo; `default` = tenant fijo, por revisar |
| `kernel/personas-bootstrap.ts` | Instala personas desde `clientes/` | vivo |
| `kernel/snapshot.ts`, `kernel-routes.ts` | Exportar/importar turnos; rutas `/api/kernel` | vivo |
| `engine/execution/*` | Runner, ejecutor, resultados de adaptador, catálogo y compilador de patrones, valla de SOP, ejecutores de herramientas, code-run | vivo; `pattern-drafts.ts` y `pattern-publication.ts` **muertos** (borrador → publicación de patrones sin cablear) |
| `engine/planner/*`, `verification/*`, `orchestrator/*` | Planificador/verificador/replanificador LLM | incompleto; `verification/disagreement.ts` **muerto** |
| `engine/policy/*` | Motor de permisos de rol, máquinas de estado | vivo; `expression.ts` **muerto** |
| `engine/guardrails/service.ts` | Cuotas por tenant (tareas, tokens, coste) | vivo |
| Utilidades (`retry`, `circuit-breaker`, `dead-letter`, `idempotency`, `transaction`, `edit-lock`, `task-plans`) | Infraestructura | vivo |
| `db.ts`, `db-tenant.ts`, `tenant-scope.ts`, `tenant-principal.ts` | Store (Postgres/PGlite), store por empresa, ámbito de tenant, principal | vivo; base de todo |

## 4. Fallos y desviaciones de este bloque

| ID | Nivel | Dónde | Qué pasa | Arreglo propuesto |
| --- | --- | --- | --- | --- |
| A-01-01 | A | `engine/conversation.ts`, `kernel/` | Dos sistemas cognitivos (V1 y V2) con cards, atención y "Slow" propios | Borrar V1 (decisión del founder) y con él `kernel/authors`, `kernel/cognition`, `kernel/graph/promote/rules/consolidate`, `kernel/observers`, tras migrar consumidores |
| B-01-02 | B? | `service.createGoal` → `orchestrator.runGoal` → `CapabilityRunner.authorize` | El contexto de ejecución del objetivo no lleva `roleId`; el runner exige principal gobernado (`GOVERNED_PRINCIPAL_REQUIRED`). Con gobernanza activa, ningún paso del plan se ejecuta; el fallo queda en `backgroundFailure` | Test que lo reproduzca; decidir si el orquestador sobrevive (ver A-01-03) |
| A-01-03 | A | `orchestrator/`, `planner/`, `verification/llm-verifier.ts` | Tercer cerebro: un LLM planifica y ejecuta capacidades sin pasar por Slow ni por SOPs publicados | Convertirlo en la parte "propuesta" de Slow o retirarlo; lo que ejecute debe ser un SOP o capacidad del bundle |
| A-01-04 | A | `actions.ts`, `packages/domain/src/index.ts` `proposalSchema` | El circuito de aprobación solo admite efectos de Google (`email.send`, `calendar.*`, `drive.*`), proveedor fijo `"google"` y exige conexión Google | Generalizar la propuesta a "capacidad + entrada" del registro; Google pasa a ser una capacidad más |
| B-01-05 | B | `actions.ts` (títulos), ~30 ficheros | Texto doblemente codificado (`Ã¢â‚¬Å“`) en títulos de acciones que ve el usuario y en comentarios | Corregir codificación de los literales de usuario; normalizar el resto |
| A-01-06 | A | `engine/model.ts` (`executeModelTask`) | Las tareas genéricas ejecutan un LLM con herramientas dentro del runtime | Las tareas ejecutan SOPs o capacidades; el LLM solo como paso declarado (`llm_generate`) |
| A-01-07 | A | `engine/worker.ts` (`LEAD_INVESTIGATION_*`) | Un SOP de negocio concreto vive dentro del worker genérico | Moverlo a un SOP/capacidad de empresa |
| D-01-08 | D | `service.ts` (3.329 líneas) | Clase dios: tareas, objetivos, monitores, ideas, artefactos, uso, búsqueda, mantenimiento, cognición V1 | Partir por responsabilidad al retirar legado |
| D-01-09 | D | `refreshIdeas`, `finance`, `monitor`, `document` | Funciones de un asistente personal anterior (ideas desde Gmail, CSV de gastos, vigilar webs) | Decidir si alguna es capacidad de empresa; el resto, borrar |
| D-01-10 | D | `with-read.ts`, `pattern-drafts.ts`, `pattern-publication.ts`, `verification/disagreement.ts`, `policy/expression.ts`, `kernel/subscribers/index.ts` | Código sin uso en producción | Borrar, salvo `pattern-*` si se cablea la publicación de patrones (bloque 02) |
| D-01-11 | D | `engine/policy/engine.ts` vs PDP | Dos motores de permisos para agentes | Unificar en el PDP |

## 5. Qué falta para tu concepto (desde este bloque)

1. **Puerta única de autoridad**: una fachada que reciba propuestas (de Slow)
   y delegue en PDP + `CapabilityRunner` (ya hace principal, PDP, aprobación
   ligada a contenido, idempotencia y recibo). `ActionService` debe dejar de
   ser exclusivo de Google y quedar como "revisión humana" de cualquier
   capacidad con `requiresApproval`.
2. **El runtime solo ejecuta SOPs y capacidades**: retirar
   `executeModelTask`, el orquestador LLM y los tipos de tarea del asistente
   personal; las tareas pasan a ser instancias de SOP.
3. **Un solo sistema cognitivo** (V2): retirar `kernel/` cognitivo y los
   bucles de mantenimiento V1.

## 6. Corrección al mapa de wiring

En `MAPA-WIRING.md` se dio por conectada la flecha "conversación → Slow".
**No lo está**: `SlowObservationBridge` (`engine/cognition/v2/slow-observation.ts`)
no lo instancia nadie, y Slow solo se encola desde `POST /api/cognition-v2/slow`,
que ningún cliente llama. Se detalla en el bloque 03.
