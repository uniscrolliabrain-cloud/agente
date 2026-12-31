# Runtime determinista y procedimientos

El runtime administra tareas durables. Un procedimiento v2 se expresa como una lista ordenada de pasos tipados, entradas y condiciones; no presupone un DAG arbitrario. Los mecanismos de ejecución deben preservar la identidad de la operación durante reintentos, cancelaciones y reinicios.

## Ciclo operativo

1. Una propuesta se admite por la autoridad competente.
2. El runtime registra y reclama trabajo conforme a estado y lease.
3. Resuelve contratos, roles, entradas y condiciones; solicita revisión si corresponde.
4. El ejecutor procesa la capacidad por el adaptador registrado.
5. Se conserva resultado, checkpoint, evidencia y estado de la operación.
6. Las proyecciones y la cognición consumen los resultados autorizados.

La existencia de un checkpoint no sustituye al recibo de un efecto. Distinguir aceptado, confirmado, rechazado antes de despacho e incierto. Ante incertidumbre, reconciliar antes de repetir. La idempotencia requiere binding exacto a operación y entrada, no simplemente una etiqueta textual. El repaso automático marca como inciertos los envíos sin despacho vigente, pero no los permisos de una operación o de un paso mientras su tarea siga viva.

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

### ¿Se hizo? Un solo recibo

`GET /api/operations/receipts/:id` junta la decisión, la tarea y las reservas del efecto ([effects.ts](../../apps/server/src/engine/authority/effects.ts)). No guarda otra verdad. Lo ve quien lo pidió y quien puede aprobar.

| Estado | Qué quiere decir |
|---|---|
| `pending_approval`, `denied`, `approved`, `started` | Espera el sí, no se permitió, aprobado sin empezar, en marcha |
| `accepted_unconfirmed` | Fuera lo aceptaron. No es «hecho» |
| `confirmed`, `partial`, `no_effect` | Consta que se hizo, que se hizo una parte, o que no salió |
| `uncertain` | No se sabe, o las pruebas se contradicen. No se repite solo |
| `reconciled_executed`, `reconciled_not_executed` | Una persona lo comprobó |

Lo incierto y lo aceptado se aclaran con `POST …/receipts/:id/reconcile` y `outcome` (`executed` o `not_executed`). Solo quien puede aprobar, una vez, y sin repetir ni deshacer nada. La reserva conserva lo que demostró; al lado queda quien lo aclaró.

### El recibo de cada orden en el chat

Cada vez que un agente usa una herramienta que hace algo, [recibos.ts](../../apps/server/src/recibos.ts) deja un recibo debajo de su respuesta. Vale igual para LAIA y para los demás. Lo escribe el servidor con lo que contestó la herramienta, no el agente. Es para verlo, no para aprobarlo.

- **Sin recibo, no está hecho.** Se abre antes de hacer nada; si no se puede abrir, la orden no se ejecuta. Si el agente cuenta que ha hecho algo y no hay recibo, la pantalla lo dice. Reconocer la frase es aproximado; que no hay recibo, no.
- **Repetido.** Lo que crea algo nuevo no se hace dos veces en el mismo mensaje con los mismos datos. En otro mensaje sí se hace, y el recibo avisa de que es igual que uno anterior. Con otros datos no se reconoce como repetido. El agente lee los últimos recibos del chat antes de contestar.
- **Encargos.** Un trabajo de fondo, una imagen o algo preparado dicen cómo están al mirarlo, no cómo estaban al pedirlos. Lo preparado en `correo_preparar` y `prepare_whatsapp`, los encargos de Patrimonio y las piezas de Render no se actualizan solos.
- **Herramienta nueva.** Si solo mira, va en `LECTURAS`. Si no, deja recibo sola; en `ESCRITURAS` se dice con qué palabras. `tests/chat-views.test.ts` falla si se olvida.
- **Fuera de aquí:** Elia, Agntia Code, las charlas del juego y lo que un agente hace por una alarma.

Se guardan en `chat-recibos`, de cada persona, y se borran con «Borrar y olvidar».

### Publicar y retirar un procedimiento v2

Solo el dueño de la empresa, y nunca un agente. `POST /api/operations/procedures` enseña qué cambiaría; con `confirm: true` lo publica. `POST …/procedures/:id/retire` lo retira. `GET /api/operations/procedures` da el historial con autor.

Una versión no se cambia por dentro: `PROCEDURE_VERSION_CONFLICT`. Volver a una anterior es publicarla otra vez. Retirarlo, o quitarlo del puesto, para lo aprobado que aún no ha salido; publicar otra versión, no. Slow ve hasta 20 procedimientos y 20 capacidades por puesto; lo que no cabe queda en el registro.

### Qué recuerda quien contesta

| Memoria | Quién la escribe | Quién la lee | De quién es | Cómo se quita |
|---|---|---|---|---|
| Lo decidido y lo hecho | `ReceiptMemoryProjector`, al leer el diario | El chat, y la pantalla Conocimiento | De la persona para la que se trabaja | «Borrar y olvidar», o retirar el recuerdo |
| Lección de un fallo | El mismo; nunca de algo en duda | El chat | De esa persona | Igual, y al caducar su recuerdo |
| Aviso de la campana | `publishOutcome` y el repaso de avisos | La campana | De esa persona | Al borrar el aviso |
| Decisión, reserva y recibo | La puerta y el ejecutor | El recibo | De la empresa | No se borra con un chat |

Elia, Agntia Code y Gonzo tienen lo suyo aparte. Si la memoria se atasca, sale en Estado y no se da por recordado.

## Procedimientos v1: pasos `calculate` y `capability`

Al conjunto cerrado de herramientas de los procedimientos v1 se añaden dos pasos, registrados como herramientas y sujetos a la misma allowlist (`allowedTools`), al mismo fence y a las mismas vistas:

- `calculate`: aritmética determinista declarada en JSON, nunca código. Operaciones: `sum`, `count`, `subtract`, `percent` (`{part,total}` o `{of,rate}`), `group`, `sort` y `aggregate`, con filtro opcional `where` y filas en `rows` o `values`. El dinero va en céntimos enteros con moneda explícita (`money: true` y `currency` o campo `currency` de la fila); una moneda ausente o mezclada, un importe no entero o un total cero fallan en claro. Los importes ausentes no se convierten en cero: se cuentan en `missing` y `complete` queda en `false`. `apps/server/src/engine/execution/sop-calculate.ts`.
- `capability`: invoca una capacidad registrada por el `CapabilityRunner` existente (`capabilityId` e `input`). El runner pone permisos, aprobación y recibo. El ejecutor comprueba antes de despachar que exista runner, rol y capacidad instalada, y marca esos rechazos como `retry_safe`; una capacidad que exige aprobación y se usa desde una receta deja la tarea en `waiting_approval` con una propuesta en `actions`, y al aprobarla la tarea continúa por ese mismo paso una vez con el vínculo completo revalidado por el runner; sin propuesta disponible se deniega antes de despachar. Los pasos `required: false` con `when` permiten que la receta siga funcionando cuando la capacidad hija no está instalada.

La definición de un SOP puede declarar `inputs` (nombre, descripción y si es obligatorio). Si falta uno obligatorio, el ejecutor falla antes del primer paso con `FALTA_DATO` y no gasta pasos de modelo. Las referencias `{{input.x}}`, `{{paso.campo}}` y `{{state.x}}` se interpolan en parámetros y condiciones; en `when`, un resultado vacío se considera falso.

Un paso de modelo redacta, clasifica y propone: no calcula, no autoriza y no afirma que algo se envió, publicó o cobró. Todo lo que sale fuera queda como propuesta (`prepare_email`, `prepare_event` o una capacidad con aprobación).

El catálogo de la empresa `agntia` vive en `clientes/agntia/sops/<area>.ts` (captar, vender, legal, entregar, dinero y dirigir) y se reexporta desde `clientes/agntia/sops.ts`; las recetas se asignan a profesionales en `team.json` y `personas/*/actor/professional.json`. La carga en una empresa existente (`scripts/seed-sops-agency.ts --ensayo`) solo crea las recetas que faltan y no pisa las editadas en el panel.

Véase [Kernel](07-KERNEL.md), [Capacidades](11-CAPACIDADES.md) y [Operaciones](14-OPERACIONES.md).

## Planes de sprints archivados

No se programan ni ejecutan los procedimientos del plan de quince días. Si una
tarea guardada aún apunta a sus pasos históricos, se rechaza antes de ejecutar
ningún paso. Los registros y los informes guardados permanecen disponibles
según sus permisos. Véanse [Cognición](09-COGNICION.md) y el
[registro de piezas guardadas](../pendientes/GUARDADO.md).

## Edición parcial, documentos propios, recetas y verificación

- **Editar una selección.** Activa `AGNTIA_RESPONSE_SELECTION=true` en el servidor y `VITE_AGNTIA_RESPONSE_SELECTION=true` al construir la web. En el editor de una respuesta guardada, selecciona el texto y pulsa **Reemplazar selección**. Escribe el texto exacto y guarda. El servidor comprueba la revisión vigente y que el resto no haya cambiado. El historial permite restaurar una versión. El original y el recibo del agente se conservan. Es una edición humana directa.
- **Documentos de un profesional.** Activa `AGNTIA_PROFESSIONAL_CORPUS=true`. La carga admite PostgreSQL de una instalación con publicación y activación verificables. El dueño aporta documentos, manifiesto con sus hashes de Git y el componente de cognición. Las referencias deben constar en la publicación activa de ese profesional. Se indexa y vincula expresamente cada documento, con dos confirmaciones distintas. La ruta existente `POST /api/cognition-v2/rag/prepare` admite `personaId` además de `query` para preparar la consulta de ese profesional fuera de Fast.
- **Recetas propuestas.** Activa `AGNTIA_LEARNING_REVIEW=true` y construye la web con `VITE_AGNTIA_LEARNING_REVIEW=true`. En Ajustes, el propietario ve sus propuestas, los éxitos confirmados y sus fallos. Puede descartarlas o pegar una especificación en el formato de `POST /api/sops/patterns/compile` para aceptar y guardar un borrador inactivo. La firma de un patrón por sí sola no determina el orden ni los parámetros de los pasos. La publicación y activación conservan sus propias aprobaciones.
- **Verificación.** `AGNTIA_VERIFICATION_EVENTS=true` registra el resultado del verificador ya utilizado por el runtime. Si la opinión del modelo difiere de las reglas, el Kernel muestra un aviso para revisión humana. La opinión no certifica efectos ni abre una aprobación de ejecución. Las estadísticas administrativas de los últimos treinta días separan las verificaciones con una segunda opinión de las que solo aplicaron reglas. Si no hubo comparación, devuelven `agreementRate: null`.

Para cargar un documento, ejecuta `pnpm corpus:profesional --help` en la instalación que quieras configurar. Los tres pasos reciben el mismo manifiesto, componente, empresa, persona, propietario y referencia.

1. `plan` muestra el digest que hay que confirmar antes de indexar.
2. `indexar --confirmo <digest>` usa el RAG existente y muestra el digest de la fuente ya indexada. Puede usar la configuración de embeddings de esa instalación.
3. `vincular --ingesta <digest-del-plan> --confirmo <digest-del-vínculo>` registra el vínculo al documento indexado. Si cambió la publicación, la activación o el documento, se rechaza la operación. El índice común no incluye esas fuentes en búsquedas ni en la reparación automática de vectores.
