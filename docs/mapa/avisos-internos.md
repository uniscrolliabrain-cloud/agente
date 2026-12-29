# Avisos internos: quién avisa y quién escucha

Cuando pasa algo, una pieza lo dice y otras lo oyen. Aquí está la lista entera. **Una prueba la compara con el código** (`tests/kernel/inventario-avisos.test.ts`): si aparece uno nuevo sin apuntar, falla.

## Quién avisa

De qué empresa es cada aviso se sabe de una de estas tres formas. Nunca se adivina.

- **ámbito**: lo dice la petición o la tarea que se está haciendo.
- **explícita**: quien avisa escribe la empresa.
- **instalación**: es del servidor, no de una empresa.

Si no se sabe, el aviso no se reparte: queda en la **bandeja sin empresa**, que solo ve quien lleva la instalación (`GET /api/observation/unassigned`).

| Archivo | Avisos | Empresa | Qué cuenta |
|---|---|---|---|
| `actions.ts` | 2 | ámbito | Lo que pasa con una acción que pide permiso |
| `app.ts` | 2 | explícita | Un correo que entra o sale; una ficha que cambia |
| `auth-routes.ts` | 2 | instalación | Entrar, y no poder entrar |
| `cognition-v2-routes.ts` | 1 | explícita | Un recuerdo que la persona retira |
| `index.ts` | 2 | instalación | El servidor arranca o se repasa |
| `lo-hizo.ts` | 1 | explícita | Lo que un agente hizo en una app |
| `kernel/subscribers/bus-emitter.ts` | 2 | explícita | Un turno interno y sus notas |
| `engine/build-applier.ts` | 1 | explícita | Un cambio de montaje aplicado |
| `engine/conversation.ts` | 1 | ámbito | Las tarjetas que se usaron en un chat |
| `engine/model.ts` | 1 | ámbito | Una tarjeta nueva |
| `engine/service.ts` | 10 | ámbito, explícita e instalación | La vida de las tareas; el repaso general es de la instalación |
| `engine/sop-executor.ts` | 1 | ámbito | Un paso de un procedimiento |
| `engine/tenant.ts` | 1 | ámbito | Solo un comentario: no avisa |
| `engine/worker.ts` | 1 | ámbito | Cómo va una tarea |
| `engine/security-v2/cognition-adapter.ts` | 1 | explícita | Una comprobación de seguridad |
| `engine/execution/pattern-publication.ts` | 1 | explícita | Un procedimiento aprendido que se activa |
| `engine/events/bus.ts` | 1 | explícita | El propio reparto: guarda lo que otros dicen |
| `engine/context/engine.ts` | 1 | ámbito | Lo que se preparó para un trabajo |
| `engine/agents/governance.ts` | 1 | ámbito | Un permiso negado |
| `engine/agents/runtime.ts` | 3 | ámbito | Un agente empieza, acaba o falla |
| `engine/agents/personas/activation.ts` | 1 | explícita | Un agente se enciende o se apaga |
| `engine/policy/engine.ts` | 3 | ámbito | Lo que dicen las normas |
| `engine/policy/state-machine.ts` | 5 | ámbito | Un cambio de estado, o uno que no se permite |
| `engine/authority/adapters.ts` | 1 | explícita | Lo que decide la puerta de permisos |
| `engine/verification/events.ts` | 2 | explícita | Una comprobación y si alguien no está de acuerdo |
| `engine/cognition/v2/doubts.ts` | 1 | explícita | Una duda |
| `engine/cognition/v2/human-turns.ts` | 1 | explícita | Lo que dice la persona |
| `engine/cognition/v2/legacy-backfill.ts` | 1 | explícita | Recuerdos antiguos que se traen |
| `engine/cognition/v2/memory.ts` | 2 | explícita | Un recuerdo nuevo o retirado |
| `engine/cognition/v2/notes.ts` | 1 | explícita | Una nota |
| `engine/cognition/v2/opinions.ts` | 1 | explícita | Una opinión |
| `engine/cognition/v2/prompts.ts` | 1 | explícita | Lo que se le preparó al modelo |
| `engine/cognition/v2/rag.ts` | 2 | explícita | Un documento que se lee o se retira |
| `engine/cognition/v2/representation-publication.ts` | 1 | explícita | Una pantalla publicada |
| `engine/cognition/v2/slow.ts` | 3 | explícita | Cómo va un análisis de fondo |
| `engine/observation/cards.ts` | 1 | explícita | Un informe |
| `engine/business/graph.ts` | 1 | ámbito | Un cambio en las fichas de la empresa |
| `engine/transversal/compose.ts` | 1 | explícita | Mensajes y encargos entre personas |

## Quién escucha

- **duradero**: tiene su posición guardada. Si se cae, sigue donde estaba. Un hueco lo para; no lo salta.
- **recuperable**: oye en directo y, además, un repaso le trae lo que se perdió. A la tercera que falla, lo aparta y sigue.
- **en vivo**: si el servidor está parado, no lo oye. Vale porque lo que pasó **está en el diario**; lo que se pierde es una copia o un recuento.

Ninguno manda nada fuera al releer.

| Archivo | Oyentes | Clase | Qué hace | Si se cae | Si se repite |
|---|---|---|---|---|---|
| `engine/cognition/v2/projector.ts` | 1 | duradero | Crea y retira recuerdos | Sigue donde estaba | No cambia nada |
| `engine/cognition/v2/receipt-memory.ts` | 1 | duradero | Recuerda lo que se decidió y lo que se hizo | Sigue donde estaba | No cambia nada |
| `engine/cognition/v2/kernel-receipts.ts` | 1 | duradero | Apunta decisiones y avisa de lo que hay que mirar | Sigue donde estaba | No cambia nada |
| `engine/cognition/v2/delivery-recovery.ts` | 1 | duradero | Turno para recuperar entregas; no lee el diario | Otro coge el turno | No cambia nada |
| `engine/events/consumers/notifications.ts` | 2 | recuperable | Pone los avisos de la campana | El repaso los trae | Mismo número de aviso: no sale dos veces |
| `engine/reactions/engine.ts` | 1 | recuperable | «Cuando pase esto, propón aquello» | El repaso lo propone | Solo repite proponer, nunca mandar |
| `events-routes.ts` | 1 | en vivo | Refresca la pantalla abierta | La pantalla vuelve a pedirlo | Se ve igual |
| `engine/events/consumers/audit.ts` | 1 | en vivo | Copia de entradas y permisos negados | Falta en la copia; está en el diario | Mismo número: no se duplica |
| `engine/events/consumers/metrics.ts` | 1 | en vivo | Cuenta avisos | Se pierde el recuento | Cuenta de más |
| `engine/events/consumers/state-changed.ts` | 1 | en vivo | Copia de cambios de estado | Falta en la copia; está en el diario | Mismo número: no se duplica |
| `engine/events/consumers/state-denied.ts` | 1 | en vivo | Copia de cambios no permitidos | Falta en la copia; está en el diario | Mismo número: no se duplica |
| `engine/events/consumers/verification-disagreement.ts` | 1 | en vivo | Pide revisar un desacuerdo; hoy todos son solo opinión y no pide nada | No falta nada | Mismo número: no se duplica |
| `kernel/subscribers/events.ts` | 1 | en vivo | Notas internas sobre lo que pasa | Falta una nota interna | Se cierra una sola vez |
| `kernel/subscribers/thought-consumer.ts` | 1 | en vivo | Índice de notas internas | Falta en el índice | Mismo número: no se duplica |
| `kernel/subscribers/turn-consumer.ts` | 1 | en vivo | Índice de turnos internos | Falta en el índice | Mismo número: no se duplica |
| `kernel/subscribers/metrics-consumer.ts` | 1 | en vivo | Cuenta notas y turnos | Se pierde el recuento | Cuenta de más |
| `kernel/subscribers/audit-consumer.ts` | 1 | en vivo | Decisiones, en empresas sin memoria; con memoria lo hace el duradero | Falta en la copia; está en el diario | Mismo número: no se duplica |
| `kernel/subscribers/notifications-consumer.ts` | 1 | en vivo | Avisa de algo que revisar, en empresas sin memoria; con memoria lo hace el duradero | Falta el aviso; el hecho está en el diario | Mismo número: no sale dos veces |

## Ver lo que va con retraso y volver a intentarlo

`GET /api/observation/bus` enseña, para el dueño o quien administra, cuánto le falta a cada uno, lo que está parado y lo apartado. El estado del sistema avisa solo si hay algo.

Para volver a intentar uno: `POST /api/observation/bus/retry` con `consumer` y `eventId`.

- Uno **parado** recibe otra tanda de intentos. Sigue siendo el siguiente de la cola: nada se adelanta.
- Uno **apartado** se vuelve a procesar solo. Si falla otra vez, sigue apartado.
- Nada se salta ni se borra solo.
