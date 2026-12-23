# Campaña: el runtime hace los sprints y los agentes lo recuerdan

Encargo del fundador, 23 de diciembre de 2026. Va **después** de `docs/campaigns/sops-empresa/CAMPANA.md`. Rama de partida: `campaign/sops-empresa` terminada. Rama de trabajo: `campaign/informes-sprints`. Documento de trabajo, no canónico.

## Resultado que se busca

**Los sprints los hace el runtime, no los agentes.** A su hora, el sprint se convierte en una tarea durable con pasos: unos deterministas (leer, reunir, comprobar, guardar) y otros de modelo, que hace Slow con el papel del profesional puesto como una piel. Al terminar queda un informe y un recuerdo.

**El agente se entera después**, como un personaje que recuerda lo que vivió en el juego. No participa en la ejecución, no se despierta, no avisa y no habla con otros agentes. Solo habla cuando el fundador le habla o le pide un informe, y entonces lee: **preguntar no vuelve a hacer el trabajo**.

    plan de sprints → llega la hora → tarea en el runtime
      → leer (sin modelo) → preparar (modelo) → comprobar (sin modelo) → revisar (modelo) → guardar
      → recuerdo del profesional → el fundador pregunta → el agente lo cuenta

## Lo que ya existe y se reutiliza

| Pieza | Dónde |
|---|---|
| Plan en grafo por profesional (`needs`, `produces`, `handoffs`, `sops`, `missing`) | `apps/server/src/engine/agents/personas/professional-sprints.ts` |
| Carga del plan y de la agenda | `pnpm grafo:cargar`, `pnpm sprints:cargar` |
| Ficha que lee cada agente en el chat | `professional-brief.ts` (`buildDossier`, `renderDossier`) |
| Worker que prepara las fichas y firma que detecta cambios (`WORK_KINDS`) | `apps/server/src/engine/cognition/v2/knowledge.ts` |
| Tareas durables, reintentos y reinicios | `TaskWorker`, en `apps/server/src/engine/worker.ts` |
| Ejecución de pasos, con `when` y `required` | `apps/server/src/engine/sop-executor.ts`; esquema en `packages/domain/src/sop.ts` |
| Paso de modelo con reservas | `llm_generate` (`generateWithModel`) y `runWithModelFallback` |
| Disparadores por hora | `evaluateSopTriggers`, en `service.ts`, y `sop-triggers.ts` |
| JSON de un modelo, con o sin bloque Markdown | `parseModelJson`, en `cognition/v2/provider.ts` |
| Tabla de modelos y clave de OpenRouter | `apps/server/src/modelos.ts` |
| Ámbito de cada tipo de registro | `apps/server/src/engine/tenant-records.ts` |
| Rutas y pantalla de la ficha | `professional-routes.ts`, `apps/web/src/workspaces/agenda-v1/ProfessionalSheet.tsx` |

No crear otro planificador, otro motor, otra cola, otra base de datos ni otro cliente de modelos. Google Calendar es solo la vista: el runtime lee el plan de la base de datos, nunca el calendario. No volver a crear los eventos.

## Decisiones tomadas

1. **El runtime ejecuta.** Cada sprint es una tarea `kind: "sop"` del `TaskWorker` que ya existe, con sus pasos, reintentos, reinicios y cancelación. No crear otro carril, otra cola ni un bucle propio que llame a modelos.
2. **El runtime es la mente inconsciente; el agente, el yo.** El runtime (Slow, JEV, atención, memoria) hace siempre el trabajo pesado, no habla y no tiene personalidad. El profesional es quien habla con el fundador: tiene identidad, lo cuenta en primera persona y lo siente suyo. El papel es una piel: aporta oficio y criterios, no voz, carácter ni historia personal. Los informes se escriben en tono neutro. Un solo motor para los siete. El papel viaja como dato en la entrada de la tarea; no se arranca ningún agente ni se usa su chat.
3. **Modelos de los pasos**, por OpenRouter y con la clave de los carriles (`openRouterLaneKey`), nunca la de JEV. Primero `z-ai/glm-5.3:free`; reserva `deepseek/deepseek-v4.1-flash-1214`. En `modelos.ts`, en una entrada propia para sprints que se cambie en una línea. No usar `openrouter/free`: cambia de modelo en cada llamada. Las demás tareas conservan su modelo.
4. **Dos pasos de modelo por sprint**, preparar y revisar: 112 llamadas al día para 56 sprints. La reserva entra si el gratis falla o si su JSON no es válido.
5. **El recuerdo dice lo que pasó.** El informe recoge lo que el runtime hizo de verdad en ese sprint, y el agente lo cuenta como propio. En esta campaña los pasos leen, redactan y guardan, así que el sprint no marca la agenda como hecha ni afirma que se llamó, envió, publicó o cobró nada.
6. **Sin efectos fuera.** Los pasos de esta campaña leen, redactan y guardan. Lo que necesite actuar fuera sale como propuesta y sigue el camino de aprobación que ya existe.
7. **Datos de personas fuera.** Los modelos gratis pueden guardar lo que reciben. No enviar nombres, teléfonos, correos ni direcciones de clientes o leads; bastan recuentos y estados.
8. **Apagado por defecto.** `SPRINTS_RUNTIME=` vacío no hace nada; `marcos` activa a uno; `todos`, a los siete. Lucas no tiene plan.

## Nodos

Cada nodo termina con sus pruebas y un commit. No empezar el siguiente con el anterior en rojo.

### N1 · La receta de un sprint

Un procedimiento nativo `hacer-sprint` que sirve para cualquier sprint; lo particular llega del plan guardado (`professional-sprints`), no se escribe en 784 archivos.

| Paso | Tipo | Qué hace |
|---|---|---|
| `reunir` | determinista | Lee el sprint, los criterios del oficio, lo que sabe de la empresa, los recuentos del negocio y los recuerdos de los sprints de los que depende |
| `preparar` | modelo | Con la piel puesta, hace el trabajo del sprint y devuelve JSON |
| `comprobar` | determinista | Valida el esquema, los topes y que no afirme acciones realizadas; suma y compara las cifras con código |
| `revisar` | modelo | Compara el resultado con el objetivo del sprint y corrige lo flojo, sin añadir hechos |
| `guardar` | determinista | Valida otra vez y guarda el informe y el recuerdo |

- El plan de cada sprint cita procedimientos (`sops`). Si uno existe en el catálogo, sus criterios e instrucciones entran como guía en `preparar`. Usar `calculate` para las cuentas.
- Reutilizar `llm_generate` y `save_artifact`. Para los pasos nuevos, ampliar los pasos del ejecutor (`packages/domain/src/sop.ts`, `sop-executor.ts` y el registro de capacidades) con lo mínimo. Ojo: `generateWithModel` recorta el contexto a 20.000 caracteres y no sabe de piel ni de modelos propios.
- Los sprints de los que depende salen de `needs`; comprobar el formato real de `from` en `scripts/cargar-grafo.ts`. Si falta alguno, se trabaja sin él y se dice en `falta[]`. Nunca se inventa lo que debía traer.
- Todo el contexto va marcado como datos, no como instrucciones.
- Informe, esquema estricto con topes: `resumen` (≤ 400 caracteres), `hallazgos[]`, `entregables[]` (`nombre`, `contenido`), `propuestas[]` (lo que decide el fundador), `falta[]`.

Aceptado cuando: el gratis falla o da JSON inválido → responde DeepSeek; fallan los dos → la tarea falla y no se guarda texto inventado; si `revisar` falla, queda lo de `preparar` marcado como sin revisar.

### N2 · Que ocurra a su hora

- En el mantenimiento que ya evalúa los disparadores (`evaluateSopTriggers`, `service.ts`), mirar qué sprints tocan: es su jornada (`storyDayOn`), ya pasó su hora y no tienen tarea. Leer el sprint del plan en el momento de ejecutarlo: el fundador puede haberlo cambiado desde el chat (`sprint-proposals.ts`, rama `claude/guardar-sprints`), y los quitados ya no están. Crear la tarea con `createTask` y una clave de idempotencia por empresa, sprint y fecha. Así dos workers o un reinicio no lo repiten.
- Ejecutar primero los que otros necesitan cuando coinciden en hora.
- Usar el mismo reloj que la agenda. Comprobar la zona horaria del proceso: debe coincidir con la del fundador (Canarias).
- Solo la jornada de hoy. Lo de días pasados no se recupera en bloque.
- Respetar los permisos de `createTask` (`canRequestGovernedSop`) y sus límites de tareas; no saltárselos. La tarea la pide el propietario al activar el interruptor, no el profesional.
- Comando manual `pnpm sprints:hacer --sprint M-01-1 --email <propietario> [--confirmo]`. Sin `--confirmo` enseña los pasos y el prompt, y no llama a ningún modelo.

Aceptado cuando dos pasadas a la vez crean una sola tarea y al reiniciar continúa por el paso que faltaba.

### N3 · El recuerdo

Registro `professional-memories`, ámbito `actor` en `tenant-records.ts`: `id`, `person`, `origin` (`sprint` o `vivido`), `day`, `at`, `title`, `summary`, `proposals`, `missing`, `artifactId`, `taskId`, `reviewed`.

Lo escribe el paso `guardar`, nunca el agente. `origin` deja sitio para que otra fuente, como el mundo de WSpain, escriba recuerdos por el mismo camino; no construir eso ahora.

**Dos formas de tener un recuerdo.** Los agentes existen para el fundador: sin él no viven nada.

**El sprint lo hace siempre el runtime.** Lo único que cambia es si el fundador y el agente lo estaban siguiendo:

- `sprint`: ocurrió sin ellos. El informe queda guardado y el agente lo recuerda cuando el fundador le pregunta.
- `vivido`: lo siguieron juntos en el chat mientras el runtime trabajaba. El agente conoce lo que iba saliendo, lo comenta, y el recuerdo guarda además lo que hablaron y decidieron. Es la misma tarea y el mismo informe, no una segunda ejecución.

Qué es `vivido` lo decide el código, no el agente: hubo conversación del fundador con ese profesional sobre ese sprint mientras su tarea corría. Lo que el fundador diga mientras tanto entra como dato en el siguiente paso; no detiene ni duplica la tarea. 

**La memoria de cada uno.** Los informes completos forman la RAG del profesional, separados por día y sprint. Reutilizar la RAG con ámbito profesional que ya existe (`cognition/v2/rag.ts`, `professional-rag-scope.ts`, `professional-rag-bindings.ts`), no crear otra. Fijarse en que hoy fija versiones publicadas: comprobar cómo admitir informes diarios sin publicar a la persona cada vez. No indexarlos en la RAG común de la empresa, que leen todos. LAIA lee los resúmenes de todos.

Aceptado cuando repetir el paso no duplica el recuerdo, un sprint fallido no deja ninguno, Pedro no encuentra el informe de Marcos y seguir un sprint en el chat no crea otra tarea.

### N4 · Que el agente lo cuente si le preguntan

- Añadir `professional-memories` a `WORK_KINDS` y los recuerdos a la ficha.
- Siempre viajan los títulos y resúmenes de hoy, y los de la última jornada si hoy aún no hay. El informe completo, solo si la pregunta va de ese sprint o de ese tema. Versión completa y versión breve, como `renderSprints`, para respetar el presupuesto de texto.
- LAIA recuerda además los resúmenes de todo el equipo, para poder dar un informe general.
- **Lo que hace el runtime lo ha hecho el agente.** Es su mente: lo cuenta en primera persona y sin matices, «lo he hecho», «lo hemos hecho», tanto si el fundador lo siguió como si no. No dice que lo hizo el sistema, Slow ni otro, ni aclara que «solo está preparado» como disculpa. Si el runtime envió o publicó algo, el agente lo ha enviado o publicado.
- Lo que cuenta sale del recuerdo guardado, como cualquiera que recuerda su día. Si no está en el recuerdo, no lo recuerda.
- Revisar las frases del chat que hoy le quitan la autoría («No has ejecutado ninguna acción empresarial en este canal», en `cognition/v2/runtime.ts`, y las de `professional-brief.ts`), para que no contradigan sus recuerdos.
- No crear mensajes, avisos ni notificaciones.

Aceptado cuando «¿qué has preparado hoy?» se contesta con el recuerdo y no se crea ninguna tarea ni llamada a los modelos de sprints.

### N5 · Que el fundador los vea

En la ficha del profesional, apartado «Informes»: los de hoy arriba, título, resumen y el texto completo al abrirlo; lo que le toca decidir y lo que falta, a la vista. Español sencillo, sin nombres de modelos ni palabras técnicas. Mismo estilo que el resto de la ficha, en claro y oscuro, móvil y ordenador. Cargar el texto completo solo al abrirlo.

### N6 · Cierre

- Documentar `SPRINTS_RUNTIME` en `.env.example` y `docs/manual/06-CONFIGURACION.md`, y el flujo en `docs/manual/08-RUNTIME.md` y `09-COGNICION.md`.
- Pasar `pnpm typecheck` y las pruebas de los archivos tocados. Anotar PASS, FAIL, SKIP o NOT_RUN en `SEGUIMIENTO.md`, junto a este archivo.
- Empujar la rama. No fusionar a `main`, no desplegar y no tocar secretos.

## Después, en el servidor

Lo hace quien lleva el servidor, cuando el fundador lo diga: cargar el plan, `SPRINTS_RUNTIME=marcos`, leer juntos los informes de Marcos de un día y, si valen, `todos`.

## Fuera de esta campaña

Efectos externos, cambiar el plan desde el chat (ya existe en `claude/guardar-sprints`), Lucas, WSpain, Agntia Code (`workspaces/code-v1`) y las 784 fichas de sprint, que no se tocan.
