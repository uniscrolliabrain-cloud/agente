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
