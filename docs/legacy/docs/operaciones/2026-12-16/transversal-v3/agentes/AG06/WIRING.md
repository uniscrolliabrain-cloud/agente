# AG06 — Cableado

En la fase 4 de CABLEADO.md, `apps/server/src/engine/transversal/index.ts` (archivo nuevo de convergencia, no existe en 410be41a) debe importar `DeterministicInterlocutorPresenter` desde `./presenter/index.ts` y asignar `presenter: new DeterministicInterlocutorPresenter()` en createTransversalPorts. No requiere dependencias ni estado.

En fase 5, AG11 integra `apps/server/src/engine/cognition/v2/runtime.ts`: resolución antes de la selección de persona (272–282); emisión después de RUN_STARTED (315), antes de texto Fast (437–447), y nunca después de RUN_FINISHED (498). Usar el mismo puerto para `toAgUi(p)` y subscriber.next; conservar correlación thread/run y bandera TRANSVERSAL_V3=1 + tenant permitido. El lector SSE existente (chat-stream.ts:16) admite CUSTOM sin modificación.

El patch de AG06 es vacío intencionadamente: no hay archivo existente propio que modificar. AG11 posee runtime y la factoría compartida se crea en convergencia. No aplicar un segundo patch a runtime. Ver CONTRACT-REQUEST.md: emisión directa de AG11 y estados previos requieren reconciliación; no enviar un duplicate como connected.

Pruebas: tests/transversal/ag06/presenter.test.ts, contrato congelado, typecheck; integrado E02/E04 de AG12, bandera apagada y tenant no permitido, SSE ordenado y latencia hasta connecting. Confirmar que la emisión no se acumula hasta después del recibo: el puerto actual retorna un lote y no garantiza visibilidad temprana. No fingir espera con temporizadores.
