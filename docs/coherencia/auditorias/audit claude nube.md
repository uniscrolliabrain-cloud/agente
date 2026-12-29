# Auditoría de coherencia transversal · Claude Code en la nube

28 de diciembre de 2026. Recoge la visión explicada por el fundador en conversación y una lectura del código de `main` en [`252f7fd1c`](https://github.com/uniscrolliabrain-cloud/agente/tree/252f7fd1c0d92cfae0e6b666bbc72a7e63f0927d).

Se hizo por separado de la [auditoría de Claude CLI](audit%20claude%20cli.md); el apartado 12 las compara.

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

- [Documento maestro](../../legacy/docs/auditoria-integral-30-angulos/03-harness-conversacional/00-ARQUITECTURA-COGNITIVA-CONVERSACIONAL-MASTER.md), 15 de noviembre. Dos circuitos:
  - **Por detrás:** hechos → bus → grafo → memoria → atención → Slow, si hace falta → Presenter → tarjetas preparadas.
  - **Por delante:** persona → Fast con las tarjetas ya listas → si pide algo, kernel → runtime → sus hechos vuelven al circuito de detrás.
- [Grafo multicapa (C03)](../../legacy/docs/auditoria-integral-30-angulos/03-harness-conversacional/campanas-redisenio-v2/C03-REVISION-ULTRAGRANULAR-GRAFO-COGNITIVO-MULTICAPA.md): hechos, pensamientos, pruebas, entidades, conocimiento, memoria y atención. Capas lógicas de una proyección que se puede reconstruir, no bases separadas.
- [Arquitectura vigente](../../manual/03-ARQUITECTURA.md) y [Cognición](../../manual/09-COGNICION.md).

## 3. Cómo está el cuerpo

| Parte | Estado | Dónde |
|---|---|---|
| Hablar | Muy unido. Cada turno junta conversación, memoria, ficha del profesional, datos de la empresa y trabajo de código | `engine/cognition/v2/runtime.ts` (`chat`) |
| Memoria | Común a todos los agentes: pertenece a la persona, no al personaje | `engine/cognition/v2/` |
| Hacer | El runtime trabaja con permisos y justificante | `engine/authority/`, `engine/execution/` |
| Recordar lo hecho | Las tareas terminadas o fallidas, las acciones ejecutadas y los pasos de procedimiento se convierten en recuerdo. **Pero ese recuerdo está casi vacío:** ver el apartado 8 | `engine/cognition/v2/receipt-kinds.ts` |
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

| Elia, Modelos IA, mundos, Estudio | Cada una con su propio chat o guardado | No | No |
| Agntia Code | Sesiones con diario propio, aparte del de la empresa (`code/cognition/journal.ts`) | `code_run` y `code_await` sí pasan por el kernel | Solo por ese puente |

Que Elia, los modelos sueltos y los mundos vivan aparte parece deliberado: así lo dicen los comentarios de sus archivos. No se cuenta como fallo.

## 5. Dónde se abre el circuito

1. **Faltan avisos.** Hay 193 tipos definidos en `engine/events/types.ts` y una búsqueda automática localiza unos 50 con emisor. Es orientativo: algunos se emiten con el tipo en una variable. `assistant.tool.invoked`, «el agente ha usado una herramienta», está definido y nadie lo emite. La prueba «todo SystemEventType del enum aparece en algun bus.emit» no lo detecta: busca el nombre en todo el código y lo encuentra en la propia lista de tipos.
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

- La [lista de pendientes](../../pendientes/LISTA.md) tiene el grafo de varias capas y la atención global como «aparcado: no conectar hasta que la medición lo pida». El fundador los describe como la base. **Hay que decidir cuál manda**; aquí no se ha cambiado.
- El repositorio está en [cierre](../../pendientes/CIERRE.md) y no abre frentes nuevos. Falta decidir cuándo se retoma esto.
- Los sprints hechos por el runtime (23 de diciembre) se archivaron el 26 y se conservan: ver [Guardado](../../pendientes/GUARDADO.md). Son un antecedente de «el runtime lo hace y el agente lo cuenta», no la solución completa.

## 8. Qué pasa cuando algo falla

Comprobado el 28 de diciembre ejecutando el código de este commit con una base de datos de prueba, sin modificarlo.

| Prueba | Resultado |
|---|---|
| Una tarea termina: «Llamar a Construcciones Pérez», resultado «aceptan 1200 euros» | El recuerdo guarda tipo, fecha e identificador. **Ni título ni resultado.** Al preguntar por ese cliente, el contexto cognitivo no lo trae. Las tareas recientes sí llegan al chat por otra vía (`sucesos`), pero solo con título y estado, de los últimos 7 días |
| Añadir `personaId` al origen del aviso | Se guarda y llega hasta el recuerdo. El camino para saber quién lo hizo ya funciona |
| Añadir un campo `agente` a los datos de `task.completed` | Se descarta sin avisar: el esquema no lo conoce |
| Repetir el aviso de una tarea con su clave | No se duplica |
| Repetirlo después de añadirle `personaId` | `EVENT_PUBLICATION_CONFLICT`: la huella cambia. Hay que preverlo para los trabajos a medias durante una actualización |
| Un aviso que un proyector no puede procesar | Tras 5 intentos queda en `dead_letter` y **ese lector no avanza más en esa empresa**, ni un mes después. Los otros lectores siguen. Se ve en la pantalla de observación, pero nadie recibe un aviso y no se ha encontrado una herramienta para repararlo y seguir |
| La base falla al escribir un aviso | `emit` no lanza error: devuelve `persisted: false`. Al crear una ficha, **la ficha queda guardada y su aviso se pierde** |
| Un oyente en vivo está caído cuando sale el aviso | No lo recibe al volver |

Pruebas del repositorio relacionadas: 57 ejecutadas, 55 PASS, 0 FAIL, 2 SKIP (las que piden un PostgreSQL aparte).

### Dos repartos de avisos

- **Duradero** (`DurableProjector`): cursor, orden, reintentos y sin repetidos. Lo usan la proyección cognitiva, los recibos del kernel y el recuerdo de recibos.
- **En vivo** (`globalSubscribers`): solo existe en la memoria del proceso. De él dependen los pensamientos del kernel sobre lo ocurrido y las reacciones. Las reacciones se conectan en `index.ts`, no en `worker-entry.ts`: con un worker en proceso aparte, no ven lo que ese proceso emite.

### Lo que ya es sólido y no hay que rehacer

- **La puerta del kernel** (`engine/authority/gate.ts`): vuelve a comprobar persona, permiso, contenido y objetivo al aprobar y justo antes de soltar el trabajo. Lo que propone Slow siempre exige una persona.
- **Slow**: trabajos con turno, caducidad y cinco intentos como máximo; no acepta pruebas inventadas ni contexto revocado.
- **El diario duradero**: orden por empresa y detección de huecos y de cambios.
- **El cierre de tareas**: publica con clave y se recupera. Es el modelo para lo demás.

## 9. Cómo funcionaría

Ejemplo: «Laia, dile a Juan que llame a Pérez mañana y me cuente».

1. **Fast** contesta al momento con lo que ya tiene preparado.
2. **Slow** lo convierte en propuesta: qué, cuándo, para quién y qué frase lo pidió.
3. **El kernel** comprueba y, si hace falta, enseña a la persona el contenido exacto para aprobar.
4. **El runtime** lo hace a su hora, una sola vez, con un paso de modelo si toca.
5. **El hecho y su aviso se guardan juntos**, con el agente a quien se atribuye y la orden de la que viene.
6. **El grafo** une orden, Juan, Pérez, llamada y resultado.
7. **Slow y Presenter** lo apuntan en la vida de Juan, con enlace a la prueba.
8. Al hablar con **Juan**, lo cuenta en primera persona. Al hablar con **Laia**, sabe que lo hizo Juan. En la ficha de Pérez aparece también. **Es el mismo hecho visto desde tres sitios, no tres copias.**

### Reglas que no se rompen

1. Si ocurrió, está escrito; si no está escrito, el agente no dice que lo hizo.
2. Nada se hace dos veces por reintentar. Lo incierto se dice y se comprueba.
3. Todo hecho tiene persona responsable, agente atribuido y origen.
4. El agente atribuido lo pone el servidor, nunca el modelo, y no da permisos.
5. Un aviso malo no detiene la vida de los demás. Excepción: una revocación de permiso o de fuente sí debe detener, para no enseñar algo retirado.
6. El grafo y las memorias se pueden borrar y reconstruir desde el diario con el mismo resultado.
7. Lo que Slow escribe no vuelve a despertar a Slow. Toda cadena tiene límite de pasos y de gasto.
8. Sin nadie delante se apunta, porque eso son reglas y no gasta modelo. La interpretación de Slow espera a la persona, salvo alarma o cupo.
9. Quien mira ve solo lo suyo. El permiso se comprueba al leer.

«Robustez absoluta» no significa que nada falle, sino que ningún fallo pierda, repita, invente u oculte algo.

## 10. Por dónde crecería

Cada paso se apoya en el anterior y no se avanza sin su prueba. Todo usa piezas existentes.

| | Paso | Pieza que ya existe | Prueba para darlo por bueno |
|---|---|---|---|
| 1 | Hecho y aviso, juntos: fichas, acciones, correo y alarmas | Transacciones y clave de publicación, como en las tareas | Cortar el proceso en medio: están los dos o ninguno |
| 2 | Cada aviso dice qué agente | `source.personaId` | Toda tarea y acción nueva lo lleva, y un trabajo a medias sobrevive a la actualización |
| 3 | El recuerdo tiene contenido | `FiveMemories.fromEvent` | «¿Qué pasó con Pérez?» trae el resultado, y borrar la fuente borra el recuerdo |
| 4 | Un aviso malo se aparta, se repara y se retoma | `dead_letter` y sus alertas | El caso del apartado 8 deja pasar al siguiente, salvo revocaciones |
| 5 | El kernel y las reacciones leen del diario | `DurableProjector` | Apagar, emitir y encender: lo recibe una vez |
| 6 | El grafo une las capas | `cognition_v2_edges` y sus pruebas de origen | Borrar y reconstruir da lo mismo |
| 7 | Slow observa hechos, agrupados por asunto | `SlowObservationBridge.observe`, que hoy nadie llama | Mil avisos no hacen mil llamadas, y su propia nota no lo despierta |
| 8 | La ficha del profesional sale del grafo | `knowledge` y Presenter | Juan y Laia cuentan el mismo hecho, cada uno a su manera |
| 9 | La propuesta llega al kernel y se aprueba viendo el contenido | `proposeFromSlow` y la revisión | Se aprueba exactamente lo que se ve; si cambia, no vale |
| 10 | Entran las demás zonas, una a una | Los registros de capacidades | Fichas y tareas primero; agenda, documentos y hojas después; conectores de fuera al final |

**Los pasos 1 a 4 son la base.** Conectar más aplicaciones antes solo multiplicaría avisos perdidos, sin nombre o sin contenido.

### El punto de vista de un cliente

Hoy todos los recuerdos se crean como privados de una persona de la empresa, y la mente exige ser miembro. Un cliente que entra no tiene sitio. Es una decisión de permisos anterior a cualquier pantalla: qué puede ver, de quién y hasta cuándo.

## 11. Cinco órdenes, de principio a fin

Seguidas leyendo el código, salvo lo marcado como ejecutado.

| Orden | Hasta dónde llega | Dónde se corta |
|---|---|---|
| «Laia, dile a Juan que llame a un cliente mañana y me cuente» | Se entiende, Slow la trabaja como Juan y el resultado vuelve al hilo, sin perderse ni duplicarse | **El encargo no tiene dónde guardar «mañana»** (`errandSchema`) y produce un texto, no una llamada. Si Slow propone una operación, el aviso dice que está «en Revisión», pero no se ha encontrado código que la lleve allí sola |
| Juan cambia una ficha y luego se pregunta a Laia | La ficha es común: Laia ve el dato nuevo si la consulta. El aviso sale con el nombre del agente | No nace recuerdo ni lo ve Slow. Laia no lo sabe por sí misma |
| Entra un correo importante sin nadie conectado | Se guarda y avisa al bus | El kernel lo apunta, pero Slow no lo observa. Al volver, se ve si el agente mira el correo |
| Suena una alarma y el servidor se reinicia a mitad | No se repite. Pasado su tope aparece «Se cortó a medias» | Nadie sabe hasta qué paso llegó, y no pasa por el kernel ni el bus |
| Un cliente abre su portal | Ve solo lo que se decidió enseñarle, con una llave que caduca. Está bien protegido | Es una página para leer. No habla con la inteligencia, y su visita no deja aviso |

### WhatsApp

Está bien defendido: comprueba la firma, no duplica mensajes y se recupera de una caída. Cada mensaje abre **un procedimiento**, no la conversación con un agente. Si ese procedimiento no está cargado y activo, el mensaje se rechaza. Escribir a Laia por WhatsApp no es hoy la misma Laia del chat.

### Los procedimientos con hora pueden perder su turno (ejecutado)

El reloj de `engine/sop-triggers.ts` solo dispara si el repaso cae **dentro del minuto exacto**.

| Caso, con un procedimiento diario a las 09:00 | Disparos |
|---|---|
| Repasos a las 08:59, 09:00 y 09:01 | 1 |
| Servidor reiniciándose de 08:59 a 09:01 | **0** |
| Repaso lento: 08:59:58 y después 09:01:01 | **0** |
| Dos repasos en el mismo minuto | 1 |

No se recupera ni avisa. En uno mensual, se pierde el mes. Hoy no se nota porque los procedimientos de Agntia no usan hora; los de la academia (`clientes/_academia/sops-academia.ts`) sí. Las alarmas de la agenda ya lo resuelven con una hora de margen (`TARDE` en `despertador.ts`): es el modelo a seguir.

### Copias

La copia de la base se hace con `pg_dump`, así que incluye diario, memoria y grafo. No se ha probado una restauración.

## 12. Comparación con la auditoría de Claude CLI

**Coincidimos**, sin habernos leído: las piezas existen y falta cerrar el circuito; hay varias autoridades; el grafo no une personas, clientes y trabajo; Agntia Code está al lado.

**Lo que aporta la suya y yo no podía ver**, porque miró producción: ningún procedimiento cargado, ninguna tarea guardada, 937 de 938 relaciones del grafo son «derivado de», y hay dos formatos de procedimiento que no se hablan.

**Correo y fichas:** su primera versión decía que no emitían acontecimientos; ya está corregida. Sí lo hacen, desde `app.ts`: `ficha.changed`, `email.received` y `email.sent`. Lo que falla es lo siguiente: que alguien los recoja y que no se pierdan. En agenda, Drive, Hojas y Agntia Code sí coincidimos.

**Lo que añade esta:** qué pasa cuando algo falla. Su plan pone primero un procedimiento de punta a punta. Si se cierra sin los arreglos del apartado 10, nacería una memoria sin contenido y sin agente.

## 13. Un solo orden, juntando las dos

> **Sustituido el mismo día.** El fundador no quiere empezar por una operación suelta: se plantea el sistema entero. El orden vigente está en [robustez y cierre](audit%20claude%20nube%20-%20robustez.md).

Sustituye a la tabla del apartado 10 como propuesta de orden. Decide el fundador.

| | Paso | Se da por bueno cuando |
|---|---|---|
| 1 | **Elegir una operación real y pequeña**, sin modelo ni envíos: el vencimiento de una factura | Está escrito qué es que salga bien y qué es que salga mal |
| 2 | **Que esa operación no pierda nada:** hecho y aviso juntos, agente atribuido, recuerdo con contenido | Se corta el proceso en cada paso y no falta ni se repite nada |
| 3 | **Que Juan lo cuente** en primera persona y Laia sepa que lo hizo Juan | Los dos cuentan el mismo hecho, con enlace a la prueba |
| 4 | **Que un fallo no pare el resto:** aviso malo apartado, oyentes que recuperan lo perdido, reloj con margen | Pasan los casos de los apartados 8 y 11 |
| 5 | **Repetir el molde** con fichas, correo, agenda, Drive y Hojas, una cada vez | Cada una pasa las mismas pruebas que la primera |
| 6 | **El grafo une y Slow observa** lo que ya llega completo | «¿Qué sabemos de este cliente?» se responde recorriendo relaciones |
| 7 | **Slow propone y la persona aprueba** viendo el contenido exacto | Una propuesta llega a Revisión sola y se ejecuta solo tras el sí |
| 8 | Cargar el catálogo por tandas, capacidades hijas y Agntia Code | Dejan la misma huella que la factura |
| 9 | Punto de vista del cliente | Ve lo suyo y nada más |

**La idea que ordena todo:** primero una operación perfecta, después muchas iguales. No muchas a medias.

## 14. Qué no se ha comprobado

- Producción: ni datos ni interruptores.
- Llamadas de voz, vídeo y juego en marcha: solo lectura parcial.
- Actualizar de versión con trabajos a medias.
- Restaurar una copia y dos procesos contra PostgreSQL: comprobado después, ver [robustez y cierre](audit%20claude%20nube%20-%20robustez.md).
- Ningún proveedor ni modelo real. Todo lo ejecutado usa datos inventados.
