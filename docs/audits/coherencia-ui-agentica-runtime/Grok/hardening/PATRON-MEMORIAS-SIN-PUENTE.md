# Patrón sistémico: memorias especializadas sin puente automático

## Por qué este patrón importa

La inteligencia distribuida necesita continuidad: lo que un rol o un turno aprende debe poder ser recordado por otro rol o en otro momento, cuando la política lo permite. Hoy hay varias memorias especializadas (episódica, procedimental, semántica, autobiográfica, working, recibos) que se escriben y se leen por separado. No hay un puente automático que las relacione de forma visible y controlada. La continuidad se pierde entre circuitos.

## Cómo está hecho hoy

`apps/server/src/engine/cognition/v2/memory.ts` → clase `FiveMemories`:

- `fromEvent`: crea memoria episódica o procedimental a partir de un recibo de runtime.
- `remember`: memoria semántica pedida explícitamente por la persona.
- `semanticFromCard`: resumen derivado de una tarjeta.
- `autobiographical`: agrega episodios ya autorizados.
- `reportedPattern` y `failureLesson`: hipótesis a partir de reportes, sin autoridad.
- `working`: memoria de corta duración con TTL.
- `recall`: lee por kind, con límite y degradación.

Cada escritura exige evidencia, autorización y no reescribe historia. Eso está bien. Lo que no existe es un mecanismo que, al cerrar un turno o al cambiar de rol, proponga de forma explícita un puente (por ejemplo, “este recibo de ejecución es relevante para la memoria semántica de mañana”) y lo deje pendiente de política.

Hay también `apps/server/src/engine/memory.ts` (memoria de agente clásica) y `receipt-memory.ts`. Tres superficies de memoria que no se relacionan de forma automática.

## Qué se pierde

- Un rol termina un turno con evidencia. Al día siguiente otro rol (o el mismo) no tiene un camino tipado para recuperar esa continuidad sin que alguien la pida explícitamente.
- Las hipótesis (patrones, lecciones) se escriben con `authority: "none"` y `review: "proposed"`, pero no hay una superficie clara que las presente como candidatas a promover.
- La UI y el Fast circuit no proyectan de forma sistemática “qué memoria se actualizó en este turno” ni “qué puente está pendiente”.

## Consecuencia

La inteligencia está en las relaciones. Sin puente, cada circuito recuerda por su cuenta. La continuidad que el sistema promete (otro rol mañana recuerda y continúa) no se materializa de forma predecible.

## Cómo lo solucionaría (una vez)

- No fusionar las memorias. Mantener los kinds especializados.
- Añadir un puente explícito y no autoritativo: al cerrar un turno o al emitir un recibo, proponer un registro de “puente candidato” (con evidencia, kind destino y política requerida). Queda pendiente de autorización.
- La presentación puede mostrar, de forma no autoritativa, “se propuso recordar esto para mañana” o “hay un puente pendiente”.
- La autorización fresca sigue en Kernel. El puente no concede acceso.

Con esto la continuidad se vuelve visible y controlada sin romper la especialización de las memorias.
