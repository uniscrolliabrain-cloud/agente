# Coherencia transversal: una sola inteligencia

28 de diciembre de 2026. Recoge la visión explicada por el fundador en conversación y una lectura del código de `main` en [`252f7fd1c`](https://github.com/uniscrolliabrain-cloud/agente/tree/252f7fd1c0d92cfae0e6b666bbc72a7e63f0927d).

**Es comprensión, no un encargo.** No autoriza a cambiar código, encender interruptores ni abrir un frente nuevo. Se ha leído el código; no se ha probado en producción ni se han mirado los interruptores del servidor. Las rutas sin carpeta inicial parten de `apps/server/src`.

## 1. La visión del fundador

- **Hay una sola inteligencia**, al estilo de Jarvis. Los agentes son sus personalidades: la cara y el oficio con los que se habla con ella.
- Un agente es una interfaz, un cuaderno y una memoria interactivos. **No es un proceso que viva por su cuenta.**
- Un agente solo actúa por sí mismo **mientras una persona habla con él**, y con las herramientas que se le han dado. La única excepción es la alarma puesta por una persona, con su tope de tiempo.
- El resto lo hace el **runtime**, a veces con un paso de modelo. El agente lo recuerda después en primera persona, como hecho por él.
- **La interconexión es del runtime.** No consiste en que los agentes se escriban entre ellos.
- Recorrido de una orden: Fast conversa → Slow propone → el kernel aprueba → el runtime ejecuta → queda como recuerdo del agente.
- La inteligencia tiene que poder manejar **todas** las interfaces, aplicaciones, capacidades y conectores. El worker también.
- **Todo tiene que quedar escrito en el bus y el grafo multicapa.** Slow y Presenter siguen ahí la vida profesional de cada agente y la apuntan exclusivamente desde ahí.
- Debe poder verse desde el punto de vista de un agente, de un usuario o de un cliente que ha entrado.

### Cómo trabajar sobre esto

- Mirar el conjunto antes que una pieza. «Mándale un trabajo a Juan», una alarma o un cliente que entra son el mismo circuito, no funciones aparte.
- Usar lo que ya existe: kernel, bus, grafos, cognición, Slow, Presenter y runtime. No crear sistemas paralelos.
- Mirar las fechas y la historia de cada pieza antes de decir que falta.
- No todo aviso debe gastar un modelo: las reglas filtran y Slow entra cuando hay algo que interpretar.

## 2. El diseño ya estaba escrito

- [Documento maestro](../legacy/docs/auditoria-integral-30-angulos/03-harness-conversacional/00-ARQUITECTURA-COGNITIVA-CONVERSACIONAL-MASTER.md), 15 de noviembre. Dos circuitos:
  - **Por detrás:** hechos → bus → grafo → memoria → atención → Slow, si hace falta → Presenter → tarjetas preparadas.
  - **Por delante:** persona → Fast con las tarjetas ya listas → si pide algo, kernel → runtime → sus hechos vuelven al circuito de detrás.
- [Grafo multicapa (C03)](../legacy/docs/auditoria-integral-30-angulos/03-harness-conversacional/campanas-redisenio-v2/C03-REVISION-ULTRAGRANULAR-GRAFO-COGNITIVO-MULTICAPA.md): hechos, pensamientos, pruebas, entidades, conocimiento, memoria y atención. Capas lógicas de una proyección que se puede reconstruir, no bases separadas.
- [Arquitectura vigente](../manual/03-ARQUITECTURA.md) y [Cognición](../manual/09-COGNICION.md).

## 3. Cómo está el cuerpo

| Parte | Estado | Dónde |
|---|---|---|
| Hablar | Muy unido. Cada turno junta conversación, memoria, ficha del profesional, datos de la empresa y trabajo de código | `engine/cognition/v2/runtime.ts` (`chat`) |
| Memoria | Común a todos los agentes: pertenece a la persona, no al personaje | `engine/cognition/v2/` |
| Hacer | El runtime trabaja con permisos y justificante | `engine/authority/`, `engine/execution/` |
| Recordar lo hecho | Las tareas terminadas o fallidas, las acciones ejecutadas y los pasos de procedimiento se convierten en recuerdo. **No dicen de qué agente** | `engine/cognition/v2/receipt-kinds.ts` |
| Sentir | A medias: ver los apartados 4 y 5 | `kernel/subscribers/events.ts` |
| Pensar | Slow observa los turnos de conversación y atiende encargos. No observa los hechos de la empresa | `engine/cognition/v2/slow-observation.ts` |
| Atención | Al hablar se elige el contexto. `GlobalAttentionWorkspace` solo se usa desde una ruta de consulta | `cognition-v2-routes.ts` |

**En una frase:** el circuito de delante está casi completo; el de detrás se corta a mitad. Lo que siente el kernel no llega a Slow.

## 4. Qué se puede manejar hoy

| Zona | El agente, en el chat | El worker | ¿Avisa al bus? |
|---|---|---|---|
| 22 módulos de empresa (fichas) | Busca, crea y cambia. No aprueba, firma, paga ni archiva | 45 capacidades en 17 módulos. Faltan Tienda, Posventa, Portal, Selección y Automatizaciones | Sí: `ficha.changed`, con el nombre del agente |
| Correo | Busca, lee y prepara | Prepara; el envío lo aprueba una persona | Sí |
| Citas y WhatsApp | Las prepara | Las prepara, con aprobación | Sí, como acción |
| Drive y documentos propios | Busca, lee, ordena, crea y cambia | PDF y lecturas; sin capacidad para el Drive propio | No |
| GitHub | Lee, crea ramas, guarda archivos y abre propuestas | Sin capacidad propia; el código va por Computer o `code_run` | No |
| Agenda propia y alarmas | Lee la agenda. La alarma la pone una persona en la pantalla | No | No |
| Hojas | No | No | No |
| Redes, Stripe y Google Business | Solo sus fichas internas | Solo sus fichas internas | No: rutas a medias y sin pantalla |

Sin comprobar: Gaming, Elia y las aplicaciones de modelos.

## 5. Dónde se abre el circuito

1. **Faltan avisos.** Hay 193 tipos definidos en `engine/events/types.ts` y una búsqueda automática localiza unos 50 con emisor. Es orientativo: algunos se emiten con el tipo en una variable. `assistant.tool.invoked`, «el agente ha usado una herramienta», está definido y nadie lo emite.
2. **Falta el agente en el aviso.** `source.personaId` existe, pero las tareas y acciones no lo rellenan. Lo llevan las fichas (como `agente`) y los pensamientos del kernel.
3. **Hay avisos que no se recogen.** `ficha.changed` llega al bus y a las reacciones, pero no está entre los que el kernel convierte en pensamiento.
4. **El grafo está partido en tres:** el de la empresa (`engine/business/graph.ts`), los pensamientos (`kernel/graph/`) y el cognitivo (`engine/cognition/v2/graph.ts`), que relaciona registros de memoria.
5. **La ficha del profesional no sale del grafo.** Lo que cuenta que hizo se lee de tareas, agenda e historias.
6. **La propuesta de Slow no llega sola al kernel.** Existe `POST /api/cognition-v2/slow/:id/submit`, sin pantalla que lo llame, y depende de `COGNITION_V2_SLOW_EXECUTORS`.
7. **Los encargos entre profesionales solo producen texto.** Funcionan en `engine/transversal/errands`, con `TRANSVERSAL_V3`, pero no ejecutan ni quedan en la ficha de quien los hizo. «Dile a Juan que prepare…» se entiende; «Mándale un trabajo a Juan», no.
8. **El paso de modelo de un procedimiento no sabe quién es.** `llm_generate`, en `engine/sop-executor.ts`, lleva escrito siempre el nombre de Marcos y no recibe la ficha del profesional.
9. **La alarma va por un camino aparte.** `despertador.ts` abre el chat del agente a su hora y guarda la conversación, pero no pasa por el kernel ni avisa al bus.

## 6. El orden que sale del propio diseño

Todo avisa → cada aviso lleva su agente → el grafo lo une → Slow y Presenter apuntan solo desde ahí → el agente lo cuenta en primera persona.

`personaId` dice a quién se atribuye el trabajo, no quién tiene permiso: la autoridad sigue siendo de la persona autenticada y del kernel.

## 7. Pendiente de decidir por el fundador

- La [lista de pendientes](LISTA.md) tiene el grafo de varias capas y la atención global como «aparcado: no conectar hasta que la medición lo pida». El fundador los describe como la base. **Hay que decidir cuál manda**; aquí no se ha cambiado.
- El repositorio está en [cierre](CIERRE.md) y no abre frentes nuevos. Falta decidir cuándo se retoma esto.
- Los sprints hechos por el runtime (23 de diciembre) se archivaron el 26 y se conservan: ver [Guardado](GUARDADO.md). Son un antecedente de «el runtime lo hace y el agente lo cuenta», no la solución completa.
