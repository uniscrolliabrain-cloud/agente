# Runtime determinista y procedimientos

El runtime administra tareas durables. Un procedimiento v2 se expresa como una lista ordenada de pasos tipados, entradas y condiciones; no presupone un DAG arbitrario. Los mecanismos de ejecución deben preservar la identidad de la operación durante reintentos, cancelaciones y reinicios.

## Ciclo operativo

1. Una propuesta se admite por la autoridad competente.
2. El runtime registra y reclama trabajo conforme a estado y lease.
3. Resuelve contratos, roles, entradas y condiciones; solicita revisión si corresponde.
4. El ejecutor procesa la capacidad por el adaptador registrado.
5. Se conserva resultado, checkpoint, evidencia y estado de la operación.
6. Las proyecciones y la cognición consumen los resultados autorizados.

La existencia de un checkpoint no sustituye al recibo de un efecto. Distinguir aceptado, confirmado, rechazado antes de despacho e incierto. Ante incertidumbre, reconciliar antes de repetir. La idempotencia requiere binding exacto a operación y entrada, no simplemente una etiqueta textual.

## Componentes

Rutas relativas a `apps/server/src/`, contrastadas con el código:

| Componente | Responsabilidad |
|---|---|
| [`engine/authority/gate.ts`](../../apps/server/src/engine/authority/gate.ts) | Admisión; encola trabajo, no ejecuta efectos. |
| [`engine/authority/operations.ts`](../../apps/server/src/engine/authority/operations.ts) | OperationExecutor; tarea durable de tipo operation, con digests y estado de pasos. |
| [`engine/authority/procedure.ts`](../../apps/server/src/engine/authority/procedure.ts) | Intérprete puro; delega ejecución y checkpoint. |
| [`engine/execution/capability-runner.ts`](../../apps/server/src/engine/execution/capability-runner.ts) | Runner gobernado, claims y autoridad. |
| [`engine/worker.ts`](../../apps/server/src/engine/worker.ts) | Worker de tareas, recuperación y reintentos. |
| [`engine/capabilities/package-tools.ts`](../../apps/server/src/engine/capabilities/package-tools.ts) | Adaptación de ejecutores de paquetes al runner común. |
| [`engine/service.ts`](../../apps/server/src/engine/service.ts) | Servicio de agentes y tareas. |
| [`engine/sop-executor.ts`](../../apps/server/src/engine/sop-executor.ts), [`engine/sop-triggers.ts`](../../apps/server/src/engine/sop-triggers.ts) | SOPs y disparadores existentes. |

## Procedimientos v2 y perfiles de ejecución

El [contrato de dominio](../../packages/domain/src/kernel-contracts.ts) define de uno a cincuenta pasos con identificadores únicos, `capabilityId`, entrada, condición opcional y carácter obligatorio. Las plantillas referencian datos de `input` o `steps`, nunca código ejecutable. Una capacidad individual puede representarse como un procedimiento de un solo paso. El intérprete no crea una cola adicional: OperationExecutor utiliza el TaskWorker existente.

El runner distingue explícitamente `legacy_v1` y `governed_v2`. Los efectos externos y operaciones que requieren aprobación exigen principal, rol vigente, PDP y claims en ambos perfiles; el perfil gobernado extiende la exigencia a las lecturas. El adaptador de paquetes exige un claim para efectos y no convierte un resultado sin confirmación explícita en éxito confirmado. Estos son contratos y caminos de código inspeccionados, no una certificación de despliegue.

Conviven rutas y procedimientos históricos; no afirmar equivalencia ni retirar un camino sin pruebas de consumidores. Los disparadores y automatizaciones deben utilizar autoridad, registro y persistencia nativos. La durabilidad, el aislamiento físico y la recuperación concurrente se validan en el entorno real, no únicamente en un fixture.

## Estados y recuperación

| Concepto | Interpretación |
|---|---|
| Pendiente | Trabajo aún no consumido |
| Retenido | Trabajo que no puede despacharse hasta satisfacer una condición |
| Claim | Reserva de ejecución asociada a una operación |
| Checkpoint | Progreso persistido para continuar o reconciliar |
| Confirmado | Resultado con evidencia suficiente según el contrato |
| Incierto | No existe evidencia suficiente para repetir ni declarar éxito |

Esta tabla es conceptual; los enumerados y transiciones concretas se consultan en los esquemas del código. El lease limita la propiedad temporal del trabajo. Un fence o revisión impide que una ejecución antigua sobrescriba el estado de otra. El CAS protege cambios condicionados al estado esperado. Ninguno garantiza por sí solo la idempotencia de un proveedor externo.

Ejemplo: si una petición de escritura se interrumpe después de despacharse, conservar la identidad de operación, investigar su resultado y evitar un nuevo envío automático hasta resolver la incertidumbre.

## Procedimientos v1: pasos `calculate` y `capability`

Al conjunto cerrado de herramientas de los procedimientos v1 se añaden dos pasos, registrados como herramientas y sujetos a la misma allowlist (`allowedTools`), al mismo fence y a las mismas vistas:

- `calculate`: aritmética determinista declarada en JSON, nunca código. Operaciones: `sum`, `count`, `subtract`, `percent` (`{part,total}` o `{of,rate}`), `group`, `sort` y `aggregate`, con filtro opcional `where` y filas en `rows` o `values`. El dinero va en céntimos enteros con moneda explícita (`money: true` y `currency` o campo `currency` de la fila); una moneda ausente o mezclada, un importe no entero o un total cero fallan en claro. Los importes ausentes no se convierten en cero: se cuentan en `missing` y `complete` queda en `false`. `apps/server/src/engine/execution/sop-calculate.ts`.
- `capability`: invoca una capacidad registrada por el `CapabilityRunner` existente (`capabilityId` e `input`). El runner pone permisos, aprobación y recibo. El ejecutor comprueba antes de despachar que exista runner, rol y capacidad instalada, y marca esos rechazos como `retry_safe`; una capacidad que exige aprobación y se usa desde una receta deja la tarea en `waiting_approval` con una propuesta en `actions`, y al aprobarla la tarea continúa por ese mismo paso una vez con el vínculo completo revalidado por el runner; sin propuesta disponible se deniega antes de despachar. Los pasos `required: false` con `when` permiten que la receta siga funcionando cuando la capacidad hija no está instalada.

La definición de un SOP puede declarar `inputs` (nombre, descripción y si es obligatorio). Si falta uno obligatorio, el ejecutor falla antes del primer paso con `FALTA_DATO` y no gasta pasos de modelo. Las referencias `{{input.x}}`, `{{paso.campo}}` y `{{state.x}}` se interpolan en parámetros y condiciones; en `when`, un resultado vacío se considera falso.

Un paso de modelo redacta, clasifica y propone: no calcula, no autoriza y no afirma que algo se envió, publicó o cobró. Todo lo que sale fuera queda como propuesta (`prepare_email`, `prepare_event` o una capacidad con aprobación).

El catálogo de la empresa `agntia` vive en `clientes/agntia/sops/<area>.ts` (captar, vender, legal, entregar, dinero y dirigir) y se reexporta desde `clientes/agntia/sops.ts`; las recetas se asignan a profesionales en `team.json` y `personas/*/actor/professional.json`. La carga en una empresa existente (`scripts/seed-sops-agency.ts --ensayo`) solo crea las recetas que faltan y no pisa las editadas en el panel.

Véase [Kernel](07-KERNEL.md), [Capacidades](11-CAPACIDADES.md) y [Operaciones](14-OPERACIONES.md).

## Sprints en el runtime

Un sprint del plan guardado (`professional-sprints`) es una tarea durable `kind: "sop"` con el procedimiento nativo `hacer-sprint`: `reunir` (determinista), `preparar` (modelo), `comprobar` (determinista), `revisar` (modelo, opcional) y `guardar` (determinista). El runtime hace el trabajo y escribe el informe y el recuerdo (`professional-memories`); el profesional no se despierta ni avisa: lo cuenta en primera persona cuando el fundador le pregunta.

- **A su hora.** `evaluateSprints` corre en el mantenimiento que ya evalúa los disparadores. Mira los planes guardados, la jornada de hoy (`storyDayOn`), la hora local del proceso (debe ser Canarias, como la agenda) y `SPRINTS_RUNTIME` (vacío no hace nada; `marcos` activa a uno; `todos` a los siete). Crea la tarea con clave `sprint:<empresa>:<sprint>:<fecha>`, marca `state.sprint` y pide el trabajo como propietario. Primero encola los sprints de los que dependen otros. Lo de días pasados no se recupera. Es la única excepción a `AGENT_PAUSE_AFTER_MINUTES`: un sprint se hace aunque no haya nadie; una empresa suspendida sigue parándolo.
- **Modelos.** `preparar` y `revisar` usan `SPRINT_MODELOS` en `modelos.ts` con la clave OpenRouter de los carriles: primero `z-ai/glm-5.3:free` con 45 s, luego `deepseek/deepseek-v4.1-flash-1214`. Si el gratis falla o su JSON no válida entra DeepSeek; si el gratis agota su tope diario, las llamadas siguientes van directas a DeepSeek. Si fallan los dos, la tarea falla y no se guarda nada. Si `revisar` falla, queda lo preparado marcado como sin revisar.
- **Informe y recuerdo.** Esquema estricto con topes (`resumen` ≤ 400, hallazgos, entregables, propuestas, falta) y `comprobar`/`guardar` rechazan que el informe dé por hecha una acción externa (el texto de un entregable es un borrador y no cuenta); lo que se pasa de largo se recorta. Lo que requiera actuar fuera sale como propuesta. Guardar es idempotente por profesional, sprint y día; un sprint fallido no deja recuerdo.
- **Cambiar de fecha.** `pnpm sprints:mover --dia-1 AAAA-MM-DD --email <propietario>` enseña el cambio; con `--confirmo` mueve a la vez los planes, sus citas de la agenda y la historia por jornadas, aunque el plan se haya editado desde el chat. No toca Google Calendar.
- **Manual.** `pnpm sprints:hacer --sprint M-01-1 --email <propietario>` enseña pasos y prompt sin llamar a ningún modelo; con `--confirmo` crea la tarea.

Véase [Cognición](09-COGNICION.md) para la ficha y los recuerdos.
