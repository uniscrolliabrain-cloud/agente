# Patrón sistémico: el bus es durable pero no tiene checkpoint de replay para consumidores

## Por qué este patrón importa

La inteligencia distribuida necesita que un consumidor (Slow, Kernel, UI, worker) pueda retomar desde el último punto que procesó sin perder ni duplicar efectos. El bus persiste eventos y tiene causalidad, pero no expone un checkpoint de replay estándar. Si un consumidor se cae después de leer pero antes de actuar, o si hay un `pendingCommit` / `commitOutcome: unknown`, la relación entre lo emitido y lo procesado se rompe.

## Cómo está hecho hoy

`apps/server/src/engine/events/bus.ts` → `EventBus.emit`:

- Escribe de forma durable (con transacción, dedupe opcional, publicationKey).
- Devuelve `EmitResult` con `persisted`, `pendingCommit`, `commitOutcome: "unknown"`, `duplicate`.
- Publica a subscribers en vivo (`globalSubscribers.publish`) solo después del commit.
- Tiene causalidad explícita (`causal.kind`, antecedente).

No hay un mecanismo estándar de:
- Checkpoint por consumidor ("he procesado hasta el evento X").
- Replay desde un punto para un consumidor que se reinicia.
- Distinción clara entre "evento emitido pero aún no procesado por este consumidor" y "procesado".

Hay `pendingCommit` y `commitOutcome: unknown` para el productor, pero el consumidor no tiene un contrato equivalente de "he consumido esto de forma durable".

## Qué se pierde

- Un worker o un circuito Slow puede recibir un evento, empezar a actuar y caerse. Al reiniciar no sabe si ya lo procesó o no.
- La UI o un Presenter puede ver un evento en vivo y no poder reconstruir el estado si se desconecta.
- La correlación entre "se emitió" y "se actuó" queda en logs o en memoria local, no en un checkpoint compartido.

## Consecuencia

La inteligencia está en las relaciones. Sin replay/checkpoint, las piezas no pueden reanudar de forma predecible. El bus es durable para el productor, pero no para el consumidor.

## Cómo lo solucionaría (una vez)

- No cambiar el modelo de emisión. Mantener la causalidad y la durabilidad actuales.
- Añadir un contrato mínimo de checkpoint por consumidor: un registro durable de "último evento procesado" (por tenant + consumidor + filtro).
- El consumidor, al arrancar, pide replay desde su checkpoint. El bus (o un query) entrega los eventos posteriores.
- El checkpoint se avanza solo después de que el consumidor confirme que ha actuado de forma durable.
- No convertir el bus en orquestador. Sigue siendo transporte + causalidad. El replay es una capacidad de consulta, no de ejecución.

Con esto los circuitos pueden reanudar sin perder ni duplicar, manteniendo la especialización del bus.
