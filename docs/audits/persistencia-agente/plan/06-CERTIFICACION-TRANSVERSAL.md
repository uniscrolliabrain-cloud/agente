# MT06 — Auditoría del diseño y certificación transversal
Complemento obligatorio del README del plan. No añade minicampañas. Base de inspección dcc97e7a. NOT_RUN.
## Defectos del diseño anterior
D01 Instrumentación en MC006 llega tarde: MC001 debe portar y ejecutar baseline mínima antes de cambios; MC006 amplía y optimiza.
D02 Contrato y consumidores repartidos por dominios: cualquier cambio de API/owner/schema/evento obliga a adaptar todos los callers en el mismo commit o turno; compatibilidad temporal explícita con fecha de retirada y prueba.
D03 Pruebas de referencia no acreditan montaje real: tests/transversal/ag12/acceptance.test.ts usa referencePorts/referenceOrchestrator. Exigir tests/transversal/conversacion-real-postgres.test.ts y ruta real HTTP/Store/worker además de contratos; inspeccionar fixture y skips.
D04 tests/load/fifty-tenants.test.ts usa createStore() sin URL explícita; no acredita PG real ni RLS. Reusar patrón en fixture PG17/18 restringido; distinguir carga de aislamiento.
D05 Cierre de IDs en MC019 demasiado tarde: disposición de cada ID al cerrar dominio; MC019 comprueba cobertura y no repara deuda. CENSO-LEGACY preserva 166 entradas, no certifica resolución.
D06 Gate de backup no puede esperar MC018: conservar guard y restore focal desde MC001, ampliar escenarios MC018.
D07 Coste computacional no equivale a SQL: medir trabajo lógico y físico, incluyendo inferencias, eventos, proyecciones, polling, filesystem, heap y red; no introducir telemetría costosa por defecto.
D08 Presupuesto sin semántica puede ocultar truncamiento: medir resultado autorizado, completitud, cursores y estados junto con coste.
## Invariantes de ejecución
Manual 07-KERNEL y 08-RUNTIME: propuesta authority=none; admisión con decisión/tarea atómicas; revalidar principal y revisión antes de efecto; recibo no equivale a autorización; checkpoint no equivale a confirmación; incertidumbre requiere reconciliación. Slow propone, Kernel valida, Runtime ejecuta, Fast comunica. No trasladar autoridad a UI/modelo. No crear colas, journals, stores, proyecciones o lógica empresarial paralelos.
## Matriz de coste por recorrido
Registrar fixture, motor, rol, flags, versión, concurrencia, SHA, warm/cold, duración. Separar queries de control y datos, filas devueltas y examinadas cuando EXPLAIN lo permita, bytes SQL/HTTP, escrituras/commit, eventos emitidos/consumidos, lag/cursor, retries, inferencias y tokens por carril, CPU/heap/RSS/IO, ticks y llamadas externas. Medir baseline antes de fijar umbrales; gates deterministas para cardinalidad y amplificación, benchmarks repetidos para tiempos. No elevar límites sin evidencia y aprobación.
Perfiles: A propio fijo y B ajeno creciente; A creciente y B fijo; cola vacía/activa; frío/caliente; replay/duplicado; revocación y fallo. En petición tenant-scoped el volumen ajeno no debe aumentar trabajo lógico ni datos devueltos; mantenimiento global puede crecer con N tenants, pero con cursor, presupuesto por tick y fairness. No exigir latencia idéntica bajo contención física.
## Inteligencia computacional
Por cada flujo identificar fuente autoritativa, derivaciones, cache y clave (tenant, actor/permiso, versión/digest), invalidación, TTL si procede, cursor y reconstrucción. No cachear decisiones de autoridad obsoletas. Reutilizar snapshot/contexto válido; invalidar ante revocación/cambio de revisión; no reconsultar ni reinferir para replay. Proyección incremental con checkpoint atómico y reconciliación con fuente. Medir Fast normal separado de Slow, sin forzar número de inferencias sin contrato. Proveedor simulado para CI, coste real separado.
## Recorridos acumulativos
R01 identidad → membership → scope → Store → respuesta; revocación, A/B/A.
R02 chat → intención → transferencia → autoridad → thread/bridge → presentación → siguiente turno; tests/transversal/contract.test.ts, conversacion-real-postgres.test.ts, chat-surface-regression.test.ts, ag12/acceptance.test.ts (referencia solamente).
R03 objetivo/SOP → AuthorityGate → tarea → claim → ejecución → recibo → proyección/UX; tests/gate/idempotency-execution.test.ts, actions/proposal-idempotency.test.ts.
R04 documento → intent → bytes/metadata → RAG → contexto autorizado → revocación → restore.
R05 evento → secuencia → journal → cursor → proyección → replay; tests/trans01-replay-durable.test.ts y trans01-replay-concurrency.test.ts; validar commit order, timestamp tardío, paginación.
R06 backup → restore aislado → identidad/documento/journal → inspección sin egress → recuperación autorizada.
R07 empresa → grafo/SOP → resumen/detalle/workspace → recuento consistente, sin polling cerrado.
R08 arranque → readiness → worker idle → carga → shutdown → restart; guard Termux preservado.
Rutas de tests enumeradas en árbol; no afirmar cobertura completa sin leer y ejecutar cada fixture.
## Cortes
004 R01,R05 focal,R06 smoke; 008 añade R08 y budgets; 012 añade R02,R04,R05 completos; 016 añade R03,R07 y egress negativo; 020 todos + upgrade/restore y suite. En cada MC ejecutar recorridos afectados y regresión previa; cortes no sustituyen pruebas focales. Cada recibo lista rutas realmente montadas, tablas/kinds, autoridad, invariantes, comandos, resultados, métricas antes/después, IDs y residual. FAIL/NOT_RUN obligatorio bloquea certificación; SKIP solo si cobertura equivalente demostrada. No declarar OPPO real certificado por CI.

## Ajuste final
Base e51d469f80ed63cc7873d0e4e0a45935da173b39, código b62bd4f7c9d168415fa73050b0a2ed698056a105. MC001 acotado a censo, asignación de IDs y baseline ejecutada (Hola: consultas, filas, bytes, inferencias; volumen propio fijo y ajeno creciente). Investigación exhaustiva en MC responsable. Regresiones Termux desde MC001; CAS/transacciones requieren claims, recibos y replay en MC003. OPPO físico aplazado. MT08 no requerido.
