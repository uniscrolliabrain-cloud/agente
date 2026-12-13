# Runtime determinista y procedimientos

El runtime administra tareas durables. Un procedimiento se expresa mediante pasos tipados, sus dependencias, entradas y condiciones. Los mecanismos de ejecución deben preservar la identidad de la operación durante reintentos, cancelaciones y reinicios.

## Ciclo operativo

1. Una propuesta se admite por la autoridad competente.
2. El runtime registra y reclama trabajo conforme a estado y lease.
3. Resuelve contratos, roles, entradas y condiciones; solicita revisión si corresponde.
4. El ejecutor procesa la capacidad por el adaptador registrado.
5. Se conserva resultado, checkpoint, evidencia y estado de la operación.
6. Las proyecciones y la cognición consumen los resultados autorizados.

La existencia de un checkpoint no sustituye al recibo de un efecto. Distinguir aceptado, confirmado, rechazado antes de despacho e incierto. Ante incertidumbre, reconciliar antes de repetir. La idempotencia requiere binding exacto a operación y entrada, no simplemente una etiqueta textual.

## Componentes

`engine/service.ts`, `worker.ts`, `authority/operations.ts`, `authority/procedure.ts`, `execution/capability-runner.ts`, `sop-executor.ts`, `sop-triggers.ts`, `engine/events/` y `db.ts`.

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
