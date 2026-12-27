# La vida de los habitantes de Agntia World

Lo que quiere el fundador y en qué orden. Recogido el 27-12-2026. **No es una orden de programar:** cada paso se encarga aparte y sin prisa.

## Lo que quiere

1. Que a los agentes **les llegue una tarea a una hora**, se enciendan, la hagan y se apaguen. Nadie les pega prompts a mano.
2. Que lo que hagan se pueda **observar**: la prueba es el commit de cada uno en GitHub.
3. Que cada habitante escriba en **su propio cuaderno**, también desde el juego.
4. Una **reunión dentro del juego**, con todos presentes, para escribir juntos el próximo mes: lo personal en el juego, lo profesional en el trabajo y lo que quieren cambiar del mundo.
5. Que cada día salga de ese plan y también de **lo que pasa de verdad**: las noticias del día y el tiempo, por ejemplo en Canarias.
6. Que GPT, Gemini, Muse y Claude tengan después su propio modelo barato y su cuaderno. Por ahora habla con ellos el fundador.

## Cómo está hoy

Mirado en el código de `antesala` el 27-12-2026. No se ha probado con los agentes reales.

| Pieza | Estado | Dónde |
|---|---|---|
| Un agente guarda en GitHub desde el chat | Hecho. Escribe en ramas, nunca en la principal, y con la cuenta conectada de la persona | `apps/server/src/github.ts` |
| Un reloj que lanza procedimientos | Hecho, en hora UTC | `apps/server/src/engine/sop-triggers.ts` |
| Que el agente despertado por el reloj tenga GitHub | **Falta.** Esas herramientas solo se entregan en el chat | `apps/server/src/engine/conversation.ts`, `chatTools` en `apps/server/src/app.ts` |
| La agenda de cada agente | Solo apunta; no lanza nada | `apps/server/src/agenda-routes.ts` |
| Trabajar sin nadie delante | Parado a propósito: las tareas con modelo esperan si nadie ha pedido nada en diez minutos | `apps/server/src/engine/user-presence.ts` |
| Tareas de fondo en la antesala | Apagadas en su configuración de ejemplo | `infra/servidor/antesala/app.env.example` |
| Semana escrita que el juego lee sin gastar | Hecha y vacía, en la rama `claude/serene-keller-gt1x0r` | `live/campus/semana.ts`, en Gaming |

## Pasos

| Paso | Qué se hace | Hecho cuando |
|---|---|---|
| 1. Un agente con reloj | El fundador pone una tarea con hora a **un** agente. Se enciende, la hace y se apaga | Hay un commit suyo en su rama, a esa hora, y se ve qué hizo y cuánto gastó |
| 2. Los ocho | Laia, Marcos, Pedro, Ana, Carla, Antonio, Juan y Gonzo, de uno en uno | Cada uno tiene su commit, o se ve por qué no |
| 3. Los cuatro de fuera | GPT, Gemini, Muse y Claude, con modelo propio | Cada uno escribe en su cuaderno sin ayuda |
| 4. La reunión | Todos en el juego, con turnos de palabra y acta | El acta y el plan del mes están guardados |
| 5. Cada día | El plan, más noticias y tiempo reales | El juego muestra el día sin gastar si no hay nadie |

## Reglas del paso 1

- Solo se despierta por una tarea que ha puesto **una persona**, con su hora. Es una excepción concreta a «los agentes no gastan si nadie habla con ellos», no el fin de esa regla.
- Una tarea, un encendido, con tope de pasos, tiempo y gasto. Si falla a medias, no se repite sola: se avisa.
- Solo puede escribir en su rama y en su carpeta.
- Usa el mismo agente, el mismo modelo y las mismas herramientas que en el chat. No se crea otro motor.
- «Hecho» lo dice el commit, no el agente.
