# Patrón sistémico: Slow propone escribiendo thoughts, pero la decisión de Kernel no es un evento correlacionable de primera clase

## Por qué este patrón importa

La inteligencia distribuida necesita que la propuesta (Slow) y la autoridad (Kernel) se relacionen de forma visible y durable. Hoy Slow escribe thoughts (`writeReasoning`, `writeDelegation`). El Kernel los acepta en el grafo. Pero no hay un evento explícito y correlacionable de “esta propuesta fue admitida / denegada / diferida” que otros circuitos (Runtime, UI, memoria) puedan consumir de forma estándar. La decisión queda implícita en el hecho de que el thought se escribió o en efectos posteriores.

## Cómo está hecho hoy

`apps/server/src/kernel/authors/slow-author.ts`:

- `writeReasoning` y `writeDelegation` construyen un `Thought` y lo pasan a `kernel.appendThought`.
- El thought lleva `attention.metadata.progress` y provenance.
- No hay un campo o evento separado de “decisión de autoridad”.

`apps/server/src/kernel/kernel.ts`:

- `appendThought` valida ownership, escribe el thought y audita `thought.appended`.
- No hay un paso de “admisión de propuesta” distinto de “escribir el thought”.
- `closeTurn` cierra el turno y audita, pero no emite una decisión tipada sobre las propuestas del turno.

La autorización real de efectos (SOP, capacidades) ocurre en otras fronteras (sop-executor, capability runner). No hay un puente estándar que diga “esta propuesta de Slow fue admitida por Kernel y se convirtió en esta operación”.

## Qué se pierde

- Un circuito Fast o la UI no puede preguntar de forma tipada “qué propuestas de este turno fueron admitidas”.
- Si un efecto ocurre más tarde, no hay un vínculo durable y consultable entre el thought de Slow y la decisión que lo autorizó.
- La correlación entre propuesta y autoridad se reconstruye a posteriori (por turnId, por logs) en lugar de ser un hecho de primera clase.

## Consecuencia

La inteligencia está en las relaciones. Sin una decisión explícita y correlacionable, la relación entre Slow y Kernel queda implícita. Otros circuitos no pueden apoyarse en ella de forma predecible.

## Cómo lo solucionaría (una vez)

- No cambiar el modelo de thoughts. Slow sigue proponiendo escribiendo.
- Añadir un evento durable y tipado de decisión (`proposal.admitted`, `proposal.denied`, `proposal.deferred`) que Kernel emite cuando acepta o rechaza una propuesta relevante.
- El evento lleva el `thoughtId`, el `turnId`, el motivo tipado y la correlación.
- Runtime, UI y memoria pueden consumir ese evento (con checkpoint/replay) en lugar de inferir la decisión.
- La autoridad sigue en Kernel. El evento no concede autoridad; la registra.

Con esto la relación propuesta → decisión se vuelve consultable y durable sin romper la especialización de Slow y Kernel.
