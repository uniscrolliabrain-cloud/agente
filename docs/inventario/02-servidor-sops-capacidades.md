# 02 · Servidor: SOPs, capacidades, eventos, workspaces y datos de negocio

> 2026-12-09 · `main` `de7378c3` · 70 ficheros, 10.402 líneas.
> Profundidad: ficha estructural e importadores de los 70; lectura detallada
> de `sop-executor.ts` (admisión, vallas, despacho de pasos), `sop-fence.ts`,
> `capabilities/registry.ts`, `child-bindings.ts`, `bootstrap.ts`,
> `build-applier.ts`, `reactions/*`. **No leído línea a línea**: pasos
> individuales del `switch` de `sop-executor.ts`, `events/bus.ts`,
> `events/schemas.ts` (solo inventario de tipos), `business/graph.ts`,
> `leads.ts`, `workspace.ts`, `tenant-records.ts`.

## 1. Tu cadena, eslabón por eslabón

| Eslabón | Lo que existe | Cómo entra/se usa | Estado |
| --- | --- | --- | --- |
| **Esquema de negocio de la empresa** (entidades, relaciones) | `business-schemas` (metamodelo `BusinessSchema`/`V2`), grafo de entidades con máquinas de estado, resolución de duplicados (email, CIF, nombre) y "verdad" por campo (`business/graph.ts`, `truth*.ts`) | Lo escribe `BuildApplier` o scripts; lo leen el grafo, el generador de formularios y el generador de vistas | incompleto; claves inconsistentes (B?-02-06) |
| **Eventos** | Bus tipado con 182 tipos (`events/schemas.ts`): sistema, SOP, acciones, tareas y de negocio (factura, pedido, stock, ticket, gasto…), sink durable, consumidores (auditoría, métricas, notificaciones, estados) | Emiten servicios y módulos de workspace | vivo |
| **Reglas evento → acción** | `reactions/engine.ts` + `executor.ts`: un evento que cumple el filtro lanza `run_sop`, `create_task`, `create_goal`, `notify` o `handoff` | Reglas por empresa en `reactions`/`reaction-rules` | vivo; **no hay forma de crearlas desde el producto**; `create_task` por defecto crea una tarea LLM (A-02-07) |
| **SOPs** | Esquema (`packages/domain/src/sop.ts`), ejecutor durable (`sop-executor.ts`) con vallas: definición fijada por hash, revisión, capacidades fijadas por digest, publicación de patrón, principal y rol por paso; disparadores cron y email (`sop-triggers.ts`) | Entran por scripts (`seed-sops-agency`, `provision-client`, `bootstrap-agency`), por `POST /api/sops` o por `BuildApplier` | vivo, pero **el modo gobernado solo admite 9 pasos** (B-02-01) |
| **Capacidades** | Contrato completo, registro con detección de colisiones, registro por empresa con caché y digest de publicación (`TenantScopedCapabilityRegistry`), modo `legacy`/`tenant`/`published` por variables de entorno | 22 capacidades fijas en `bootstrap.ts` + las que declaran los 34 workspaces (`workspaces/bridge.ts`) | vivo, **cerrado**: sin instalación externa |
| **Repos hijos** | Inventario de 16 repos con nombre (`packages/domain/src/child-inventory.ts`), selección por empresa (`child-selection.ts`) y reconciliador de bindings capacidad↔commit↔digest de contrato (`capabilities/child-bindings.ts`) | **Nadie lo llama**; declara `installable:false`, `implementationVerified:false` | diseño sin cablear |
| **Builds del "Arquitecto"** | `build-applier.ts`: aplica artefactos SOP, capacidad, vista, rol o esquema | Solo desde `admin-routes` (`applyBuild`); **nada crea builds** en el servidor | incompleto, con bug (B-02-03) |

## 2. El ejecutor de SOPs por dentro

Admisión: SOP activo, acceso del usuario (`setup.sopIds`), herramientas
registradas, `allowedTools` obligatorio, profundidad de SOPs anidados ≤ 4,
ciclos, digest de definición, índice de checkpoint, revisión.

Modo gobernado (`strict`, si `VIVA_DOMAIN_PUBLICATION_REQUIRED=true` o
`TENANT_CAPABILITY_BUNDLES=required`, o si el SOP tiene publicación de
patrón): además valla de capacidades (`sop-fence.ts`), publicación del patrón
activa y vigente, principal y rol revalidados antes de cada paso, permiso del
rol por herramienta.

Despacho de pasos en modo gobernado (`sop-fence.ts`):

| Camino | Pasos | Garantías |
| --- | --- | --- |
| Directo (solo lectura) | `ask_user`, `read_workspace`, `read_mail_thread`, `inspect_pdf`, `recall_memory`, `query_business`, `code_await` | sin efectos |
| Runner gobernado (claim + recibo) | `save_artifact`, `code_run` | efecto con claim y recibo |
| **Rechazado** (`SOP_GOVERNED_ADAPTER_REQUIRED`) | `llm_generate`, `prepare_email`, `prepare_event`, `transition_entity`, `read_web`, `computer_command`, `import_pdf`, `fill_pdf`, `run_sop`… | — |

En modo `legacy` todos los pasos corren por el `switch` de `runStep`, sin
claim ni recibo. El modo de producción depende de variables de entorno que
no están en el repo.

## 3. Inventario por área (resumen)

| Área | Estado |
| --- | --- |
| `sop-executor.ts` (1.308 l) | vivo; mezcla turnos del kernel V1 (`openSopTurn`, `writeSopThought`) — dependencia a retirar con V1 |
| `sop-triggers.ts` | vivo (cron, email asunto/cuerpo, seguimientos) |
| `capabilities/registry.ts`, `bootstrap.ts`, `domain-publication.ts` | vivo |
| `capabilities/child-bindings.ts`, `professional-sops.ts`, `professional-templates.ts`, `video-render-result.ts` | **muertos** |
| `capabilities/professional-inventory.ts`, `professional-assignments.ts` | vivos (1 consumidor) |
| `execution/pattern-catalog.ts`, `pattern-compiler.ts` | vivos; borrador/publicación de patrones **sin cablear** (bloque 01) |
| `events/*` | vivo; `replay.ts`, `snapshot.ts`, `operational-facts.ts`, `exporters/kafka.ts`, `consumers/index.ts` **muertos** |
| `reactions/*` | vivo |
| `workspaces/*` (registry, dispatcher, bridge, puerto gobernado, proyección compartida) | vivo |
| `views/*`, `routes/views.ts` | vivo (resolver de vistas) |
| `workspace/registry.ts`, `workspace/generator.ts` | vivos; generan la vista por rol y una `WorkspaceSpec` desde el esquema de negocio |
| `business/*`, `business.ts`, `business-routes.ts` | vivo (grafo de negocio, verdad por campo) |
| `tenant-records.ts` | vivo (clasifica cada tipo de registro: plataforma/empresa/usuario) |
| `leads.ts` (714 l) | vivo; pipeline de leads con Google Places (capacidad de negocio dentro del motor, A-02-08) |
| `workspace.ts` (994 l) | vivo; instantánea de Gmail/Calendar/Drive del usuario (legado de asistente personal, base de "ideas") |
| `finance.ts`, `form-builder.ts` | legado |
| `build-applier.ts` | incompleto con bug |
| `assignments/*`, `handoff/*`, `skills/marketplace.ts` | vivos (marketplace es scaffold por owner) |

## 4. Fallos y desviaciones

| ID | Nivel | Dónde | Qué pasa | Arreglo propuesto |
| --- | --- | --- | --- | --- |
| B-02-01 | B | `execution/sop-fence.ts`, `sop-executor.ts` | En modo gobernado, un SOP con `llm_generate`, `prepare_email`, `transition_entity`, `read_web`, `fill_pdf`, `run_sop`… se rechaza. Los SOPs de `clientes/agntia/sops.ts` usan `llm_generate` y `prepare_email`: o no pueden ejecutarse (gobernado) o se ejecutan sin claim ni recibo (legacy) | Pasar cada herramienta a adaptador gobernado del runner (como `save_artifact`); `llm_generate` como paso sin efecto con presupuesto y registro |
| A-02-02 | A | `sop.ts` (`sopStepSchema.tool`), `runStep` | Los pasos son una lista cerrada de 17 herramientas en un `switch`; una capacidad nueva no puede ser paso | Paso = `capabilityId` del bundle de la empresa, ejecutado por el runner |
| B-02-03 | B | `build-applier.ts:35` | `apply` acepta builds en `ready_for_review` (sin aprobar) y escribe el payload sin validar contra el esquema del tipo | Exigir `approved` + id de aprobación; validar con `sopSchema`, `capabilityContractSchema`, etc. |
| D-02-04 | D | `build-applier.ts` | Escribe `capability-declarations` y `view-declarations` que nadie lee | Decidir destino (registro/bundle, resolver de vistas) o quitar |
| A-02-05 | A | `child-bindings.ts`, `child-inventory.ts`, `child-selection.ts` | La llegada de capacidades desde repos hijos está diseñada como reconciliación de solo lectura y no se usa; no existe carga de paquete, registro de ejecutor ni activación | Diseñar la instalación (bloque síntesis) partiendo de este contrato |
| B?-02-06 | B? | `business/graph.ts:243`, `form-builder.ts:36` vs `workspace/generator.ts:23`, `build-applier.ts:70` | `business-schemas` se lee por owner en unos sitios y por tenant en otros | Unificar a empresa (store por tenant) y test |
| A-02-07 | A | `reactions/executor.ts` | `create_task` sin `kind` crea una tarea `agent` (LLM con herramientas); `create_goal` lanza el orquestador | Reacciones solo `run_sop`, `notify`, `handoff` |
| A-02-08 | A | `engine/leads.ts`, `engine/finance.ts`, `worker.ts` (lead investigation) | Capacidades de negocio concretas dentro del motor | Moverlas a capacidades (repos hijos o paquete de la empresa) |
| D-02-09 | D | `capabilities/*`, `events/*` | 9 ficheros muertos | Borrar salvo los que entren en el diseño de instalación |
| D-02-10 | D | `reactions` | No hay API ni UI para definir reglas evento → SOP | Parte de la "definición de empresa" |
| A-02-11 | A | `sop-executor.ts` | El ejecutor escribe turnos/pensamientos en el kernel V1 | Sustituir por eventos del bus al retirar V1 |

## 5. Qué falta para tu concepto (desde este bloque)

1. **Paso de SOP = capacidad del bundle**, ejecutado siempre por el runner
   gobernado; el `switch` de 17 herramientas desaparece y esas 17 quedan como
   capacidades con su adaptador.
2. **Instalación de capacidades de repos hijos**: el inventario, la selección
   por empresa y el reconciliador ya fijan qué capacidad, de qué repo, en qué
   commit y con qué digest de contrato. Falta: cargar el paquete, registrar
   contrato + ejecutor, añadirlo al bundle de la empresa y publicarlo.
3. **Compilación de la definición de empresa**: hoy no hay productor de
   esquemas, SOPs, reglas de reacción ni roles salvo scripts y el
   `BuildApplier` sin origen. Ese compilador es el eslabón que falta entre
   "qué hace la empresa" y "SOPs deterministas".
4. **Reglas evento → SOP** gestionables por empresa.
