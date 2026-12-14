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

Véase [Kernel](07-KERNEL.md), [Capacidades](11-CAPACIDADES.md) y [Operaciones](14-OPERACIONES.md).
