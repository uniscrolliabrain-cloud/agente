# MT04 — Autoridad, ejecución y recibos
Fecha: 2026-12-13. Snapshot main: 337e3da3cd7f37ae17d9c2eaa1d5521eca701886. Continuación de [MT03](05-TRAZADO-NUCLEO-MT03.md). Análisis estático de conexiones reales, no certificación, sin pruebas nuevas ni cambios funcionales.

## Recorridos observados
| Productor | Consumidor | Contrato |
|---|---|---|
| authorityRoutes | AuthorityGate.authorize | El cuerpo no elige tenant, actor ni autoridad. |
| AuthorityGate | GatePorts.resolveTarget/member/executorRole/rules | Resolución fresca de bundle, digest, miembro, rol y política. |
| AuthorityGate | enqueueOperation/createTask | Admisión directa con decisión y tarea en transacción común. |
| AuthorityGate.decide | review CAS → tarea retenida → decisión → release → releasedAt | Revisión exacta, recuperación idempotente y revalidación. |
| AgentService | TaskWorker → OperationExecutor | No existe otra cola para las operaciones C5. |
| OperationExecutor | runProcedure → readWithResult/runWithResult | Contrato fijado, autoridad, decisión y procedencia Slow antes de cada despacho. |
| runProcedure | resolveTemplate → runStep → checkpoint | Intérprete puro, dependencias por referencias a resultados, condición y opcionalidad. |
| CapabilityRunner | claim → dispatching → ToolExecutor → settlement CAS | Fencing, autorización fresca, clasificación explícita del resultado. |
| packageExecutorTool | CapabilityExecutor | Adapta data, tenant, actor, idempotencyKey y signal; resultado tipado. |
| ActionService | action-dispatch → workspace.executeEffect → effectReceipt | Circuito directo distinto, aprobación y lease propios, comprobación del proveedor. |
| TaskWorker.settled | AgentService.publishOutcome → EventBus, notify y objetivos | Publicación derivada del estado durable; seguir recuperación y semántica. |

## Descubrimientos
- **D035 — capacidad como procedimiento.** singleStep() construye Procedure V2 de un paso, con input completo y digest del contrato fijado por GatePorts. No requiere inventar un SOP complejo para probar cada vertical.
- **D036 — intérprete de datos.** Procedure V2 admite 1–50 pasos con IDs únicos. resolveTemplate conserva tipo de referencia completa, consulta propiedades propias, interpola datos y no ejecuta código. No confundir lista secuencial con DAG universal o recursión nativa; composición superior por estudiar.
- **D037 — admisión atómica.** Gate guarda propuesta antes de decisión; la rama directa agrupa enqueue y decisión accepted en Store.transaction; la rama review agrupa action, puntero y decisión pending_approval. IDs derivados del tenant/clave y requestDigest excluyendo createdAt. La propuesta previa no es admisión.
- **D038 — recuperación de revisión.** decide revalida miembro, aprobador, target, revisión, rol, política y origen Slow; tarea retenida idempotente, CAS review, CAS decisión, release y marca releasedAt. Recuperación por nueva decisión sobre la revisión executing ligada a tarea; no demuestra scheduler automático de reparación. Rechazo usa CAS separados para action y decisión: seguir ventana de interrupción sin asumir fallo real.
- **D039 — runner común.** AgentService 366–401 monta una instancia compartida entre Executor, SOPExecutor y OperationExecutor, con registro y proveedor de bundle, governance, store de claims y verificador de conexión. Estudiar ejecución interna de SOPExecutor y rutas no gobernadas en próximos turnos.
- **D040 — idempotencia y binding separados.** Claim v2 identifica tenant, owner, operación, paso y capacidad; digest adicional liga versión e inputs, y en receipt-v1 actor, rol y contrato. Claims históricos bloquean repetición no demostrablemente segura. No confundir hash con prueba de ejecución.
- **D041 — máquina de estados de efecto.** Claim reservado pasa por CAS a dispatching; nueva revalidación antes de llamar al adaptador. Confirmed→done; accepted no es éxito; unknown requiere conciliación. Solo ausencia de efecto demostrada y persistida permite retry seguro. No promete atomicidad con proveedor remoto.
- **D042 — replay de recibo.** Claim done con resultado estructurado y digest válido se relee bajo autoridad actual sin repetir adaptador. Recibo acotado a 64 KiB de JSON serializable; efecto confirmado sin recibo consumible exige conciliación, no reenvío. Lecturas puras tienen otro camino y no son recibos de efecto.
- **D043 — opcionalidad segura frente a incertidumbre.** runProcedure rechaza errores de resultado incierto/aceptado aun en pasos opcionales; runWithResult transforma errores no clasificados en RuntimeStepFailure de conciliación. Checkpoint posterior al paso conserva resultados. Revisar cancelación/errores de guard y semántica de resultados omitidos en summary.
- **D044 — paquetes C8.** packageExecutorTool delega en executor con data clonado, tenant, actor, clave y signal; exige claim en efectos, salida explícita, y trata outcome ausente como unknown para efectos (confirmed para lectura). installCapabilityPackages valida lote antes de mutar registro y mapa. Validación semántica de entrada/salida de cada paquete aún por seguir.
- **D045 — incompatibilidad concreta de wiring para escritura externa aprobada.** ReviewRecord y constructor de Gate (gate.ts 62–66, 192–207 aprox.; buscar ReviewRecord) no incluyen connectionId/connectionGeneration. CapabilityRunner.assertApprovalBinding (620–735) los exige si isExternalWrite y requiresApproval. GatePorts no los añade al enqueue/release. Por tanto capacidad de escritura externa con requiresApproval por este circuito no llega al proveedor salvo mecanismo adicional no localizado. Además verificador de generación en service.ts 384–395 consulta WorkspaceService.connection; comprobar cómo generalizar a cuentas de otras verticales sin debilitar binding. Prioridad P0 antes de habilitar ese recorrido, no bloqueo de lecturas/efectos internos.
- **D046 — publicación de resultados.** publishOutcome (service.ts 3022+) emite eventos sin dedupeKey ni inspección de EmitResult; notificaciones y metas tienen mecanismos propios. ActionService también emite tras settlement sin inspeccionar resultado. Puede quedar estado durable sin evento confirmado; reemisión puede duplicar eventos. Seguir worker y maintenance, observación y recibos antes de diseñar corrección.

## Nota transversal: ActionService no equivale a AuthorityGate
ActionService comparte records/actions pero utiliza proposalSchema, approval-requests, action-dispatch, lease y receipt de Workspace. Admisión de aprobación e intención en transacción; run revalida conexión, signers y revisión, conserva resultado tardío como evidencia sin sustituir sucesor; settlement CAS y proyección de ejecución de aprobación juntos. Distinguir ambos protocolos, comprobar routers y separación de namespaces antes de afirmar equivalencia o consolidar. En particular no asumir que registro de review C5 se puede ejecutar por ActionService. La ruta deferred tiene dispatchScheduled pero el callback de index sigue explícitamente desconectado (D002).

## Próximo trazado
Fast → diario humano → ContextServing → proveedor → recibo → observación Slow → cola → JEV → proyección y propuesta. Mantener el estudio de SOPExecutor, Pattern Factory y configuración empresarial como recorridos posteriores. Prioridades preliminares D045 y D046 antes de confiar en efectos externos y observación completa; demás propiedades son evidencias estáticas, no pruebas de producción.

## Fuentes exactas
- [gate.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/337e3da3cd7f37ae17d9c2eaa1d5521eca701886/apps/server/src/engine/authority/gate.ts)
- [routes.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/337e3da3cd7f37ae17d9c2eaa1d5521eca701886/apps/server/src/engine/authority/routes.ts)
- [policy.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/337e3da3cd7f37ae17d9c2eaa1d5521eca701886/apps/server/src/engine/authority/policy.ts)
- [defaults.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/337e3da3cd7f37ae17d9c2eaa1d5521eca701886/apps/server/src/engine/authority/defaults.ts)
- [adapters.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/337e3da3cd7f37ae17d9c2eaa1d5521eca701886/apps/server/src/engine/authority/adapters.ts)
- [operations.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/337e3da3cd7f37ae17d9c2eaa1d5521eca701886/apps/server/src/engine/authority/operations.ts)
- [procedure.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/337e3da3cd7f37ae17d9c2eaa1d5521eca701886/apps/server/src/engine/authority/procedure.ts)
- [capability-runner.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/337e3da3cd7f37ae17d9c2eaa1d5521eca701886/apps/server/src/engine/execution/capability-runner.ts)
- [outcome.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/337e3da3cd7f37ae17d9c2eaa1d5521eca701886/apps/server/src/engine/execution/outcome.ts)
- [package-tools.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/337e3da3cd7f37ae17d9c2eaa1d5521eca701886/apps/server/src/engine/capabilities/package-tools.ts)
- [service.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/337e3da3cd7f37ae17d9c2eaa1d5521eca701886/apps/server/src/engine/service.ts)
- [actions.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/337e3da3cd7f37ae17d9c2eaa1d5521eca701886/apps/server/src/actions.ts)
- [kernel-contracts.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/337e3da3cd7f37ae17d9c2eaa1d5521eca701886/packages/domain/src/kernel-contracts.ts)
