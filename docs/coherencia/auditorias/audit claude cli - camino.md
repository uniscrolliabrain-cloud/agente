# El camino: de lo que hay a un sistema que trabaja, lo cuenta y lo recuerda

**Claude Code · 28-12-2026 · Código:** `main` en `252f7fd1c` · **Encargo y visión:** [README](../README.md)

La [primera auditoría](audit%20claude%20cli.md) dice **qué falta**. Esta contesta otra pregunta del fundador: **¿cómo llega el código desde lo que es hasta que todo esté conectado, los agentes hagan el trabajo, lo recuerden como suyo y se pueda manejar en automático?**

La [auditoría de la nube](audit%20claude%20nube.md) se hizo por separado y llega a lo mismo en lo esencial. Aquí se une su orden con este: ver §5.

Es de solo lectura: no se ha cambiado la aplicación, ni producción, ni `main`.

## 1. Respuesta corta

**Los motores ya funcionan. Fallan las uniones entre ellos.** Una tarea se crea, se ejecuta, pide permiso, continúa tras el sí y deja recuerdo. Pero hay cinco cortes:

1. **Marcos no puede encargar nada.** Solo Laia, con su chat clásico, tiene la herramienta para poner trabajo en marcha.
2. **El recuerdo nace vacío.** Guarda «se completó una tarea» y su código, sin decir cuál ni qué salió.
3. **Lo que nace solo no es de nadie.** Un trabajo por reloj o por una idea aceptada no lleva el nombre de ningún agente.
4. **Verde no significa hecho.** 39 recetas acaban como completadas sin su paso principal.
5. **Lo que se hace en las apps no se recuerda.** Marcos crea una ficha y después no consta que la creara él.

Son arreglos de unión, no sistemas nuevos. **Con tres retoques en una copia desechable, Marcos pasó de no saber cuánto salió un presupuesto a tener delante «Total 350 euros»** (§4).

## 2. Cómo se ha comprobado

Se arrancó la aplicación real en memoria, con los ocho profesionales, un modelo simulado, base de datos vacía, sin claves y con las llamadas web bloqueadas. **Coste: cero. Llamadas a internet: cero.** Las dos comprobaciones están en [`comprobaciones/`](../../pendientes/coherencia-transversal/comprobaciones/) y cualquier agente puede repetirlas.

Lo que esto **no** demuestra: la calidad de las respuestas (el modelo era simulado; se mira qué le llega, no qué contesta) ni que la configuración sea idéntica a la de producción. El correo y la cita aprobados también eran simulados.

## 3. Qué pasó al recorrer el circuito

| Unión | Resultado | Prueba |
|---|---|---|
| Pedir → encargar | 🔴 | Marcos recibe 25 herramientas y ninguna pone trabajo en marcha. Además, su ficha le dice que sus procedimientos «no se ponen en marcha desde esta conversación» ([`professional-brief.ts`](../../../apps/server/src/engine/agents/personas/professional-brief.ts)). `delegate_task` solo está en [`conversation.ts`](../../../apps/server/src/engine/conversation.ts) |
| Encargar → ejecutar | 🟢 | Tres tareas creadas, tres terminadas |
| Ejecutar → permiso → seguir | 🟢 | «Pedir testimonio» se paró, esperó el sí, envió (simulado) y terminó sus 5 pasos |
| Ejecutar → decir la verdad | 🔴 | 41 recetas usan capacidades no instaladas. 39 acaban con estado `succeeded`; solo un texto dice «parcial» |
| Resultado → recuerdo | 🔴 | 20 recuerdos creados. **Ninguno nombra el trabajo ni el resultado** |
| Recuerdo → quien lo hizo | 🟡 | Marcos ve el título en su ficha solo si la tarea lleva su nombre. El recuerdo se guarda para la persona, no dice qué agente fue |
| Recuerdo → lo que lee Fast | 🟡 | Le llegan unos 17 trozos de datos internos (`effectConfirmation`…) incluso al decir «Buenos días»: ocupan sitio y no cuentan nada |
| Fallo → aprender | 🔴 | De un fallo queda un código cifrado, no la causa |
| App → sistema | 🟡 | Las fichas y el correo sí avisan. Hojas, Drive, agenda y Estudio, no |
| App → recuerdo | 🔴 | Marcos creó una ficha y un documento: cero recuerdos de ambos |
| Algo pasa → propuesta | 🟢 | Una ficha pasó a «Cliente» y apareció «Preparar el arranque de…» |
| Propuesta aceptada → agente | 🔴 | La tarea nace sin agente asignado |
| Reloj → tarea | 🟡 | Nace y termina, pero sin agente |

### Las 99 recetas, ejecutadas

| Resultado | Recetas |
|---|---|
| Terminan en verde | 89, de las que **39 no hicieron su paso principal** |
| Esperan aprobación, como deben | 7 |
| Fallan | 2: una por la fecha de prueba que usé y otra porque no había navegador |
| No se pudieron crear en la prueba | 1: `investigar-leads` exige otro agente |

El modelo simulado tuvo que pensar 122 veces. Con uno de pago, eso sería gasto: **no conviene ponerlas todas en automático.**

### Un fallo del programa, con causa

Una receta con un paso «guardar» (`save_artifact`) que no indique `data` **rompe la tarea entera**: el resultado acaba conteniéndose a sí mismo y no se puede escribir (`Converting circular structure to JSON`). Está en [`sop-executor.ts`](../../../apps/server/src/engine/sop-executor.ts), donde pone `{ result: results }`. Las 99 del catálogo indican `data` y se libran; una receta nueva hecha a mano puede caer. Arreglo: guardar una copia de los resultados, no el original.

## 4. La demostración

Mismo circuito, en una copia desechable y con tres retoques de una línea:

| Retoque | Archivo |
|---|---|
| El recuerdo incluye título y resultado | [`cognition/v2/memory.ts`](../../../apps/server/src/engine/cognition/v2/memory.ts) |
| La ficha del profesional incluye el resultado, que hoy se lee y se descarta | [`professional-brief.ts`](../../../apps/server/src/engine/agents/personas/professional-brief.ts) |
| La tarea termina contando qué salió, no solo «2 de 2 pasos» | [`sop-executor.ts`](../../../apps/server/src/engine/sop-executor.ts) |

| Lo que recibe el agente | Hoy | Con los retoques |
|---|---|---|
| Marcos, «¿cuánto salió el presupuesto?» | El título, sin la cifra | El título y «Total 350 euros» |
| Laia, «¿qué ha hecho Marcos hoy?» | Nada del presupuesto | El trabajo y su resultado |
| Recuerdos que nombran la reunión aprobada | 0 | 1 |

**No es el arreglo final.** Falta decir qué agente lo hizo. Y un resultado puede traer texto de fuera, como un correo o una web: hay que guardarlo marcado como dato y nunca como orden. El código ya evita hoy pasar resultados a la memoria por ese motivo; no hay que perder esa defensa.

## 5. El camino, etapa a etapa

Cada etapa se nota al usar la aplicación y se prueba sin gastar. **No se empieza una sin cerrar la anterior.** Ninguna cambia el diseño.

**Primero una operación perfecta, después muchas iguales** (idea de la auditoría de la nube). Las etapas 1, 2 y 3 se hacen con una sola receta, por ejemplo el vencimiento de una factura, sin modelo ni envíos.

### Etapa 1 · Decir la verdad

- **Cambio:** un trabajo sin su paso principal acaba como «parcial» en el estado, la ficha, el aviso y el recuerdo. Cada receta señala qué paso es imprescindible y cómo se sabe que salió bien. Se arregla el fallo de «guardar».
- **Dónde:** `packages/domain/src/sop.ts`, `sop-executor.ts`, `activity.ts`.
- **Hecho cuando:** `las99.mts` da 0 recetas en verde sin su paso principal.
- **Riesgo:** bajo.

Va primero porque, **si se arregla antes la memoria, los agentes recordarán con seguridad trabajos que no hicieron.**

### Etapa 2 · Recordar lo hecho

- **Cambio:** los tres retoques de §4, más el agente que lo hizo. El recuerdo se escribe en frases («Marcos preparó el presupuesto de X; salió 350 €; lo aprobó Y») y los datos internos dejan de llegar a Fast.
- **Quién lo hizo ya tiene sitio:** `source.personaId`. La auditoría de la nube comprobó que, si se rellena, llega hasta el recuerdo. Lo pone el servidor, nunca el modelo, y no da permisos.
- **Que no se pierda:** el hecho y su aviso se guardan juntos, y un aviso defectuoso no detiene a los demás. Hoy pueden fallar ambas cosas (auditoría de la nube, §8).
- **Dónde:** `memory.ts`, `receipt-kinds.ts`, `professional-brief.ts`, `sop-executor.ts` y donde se emiten los avisos de tareas y acciones.
- **Hecho cuando:** en otra conversación, a Marcos le llega qué hizo, cuándo y qué salió; a Carla no le llega como suyo.
- **Riesgo:** medio. Los recuerdos ya guardados no se tocan: el formato nuevo vale para los siguientes.

### Etapa 3 · Hablar y que se ponga a ello

- **Cambio:** sacar `delegate_task` del chat de Laia y dársela a todos por `chatTools` ([`app.ts`](../../../apps/server/src/app.ts)). Cada agente encarga solo recetas suyas y la tarea nace con su nombre y su conversación. Se quita la frase que se lo prohíbe.
- **Hecho cuando:** «Marcos, haz el presupuesto de X» crea la tarea a su nombre, contesta «voy», y al volver a preguntar da el resultado.
- **Riesgo:** medio. Si algo sale fuera, sigue esperando el sí.

### Etapa 4 · Cargar recetas que funcionen

- **Cambio:** empezar por unas diez que terminen de verdad, sin capacidades sin instalar. El catálogo del chat deja de cortarse en 50.
- **Hecho cuando:** diez recetas reales terminan y el agente las recuerda.
- **Riesgo:** medio. **Escribe en producción: necesita el sí del fundador.**

### Etapa 5 · Que las apps también cuenten

- **Cambio:** todas avisan por el bus que ya existe y con los mismos cuatro datos: quién, qué, sobre qué y resultado. La memoria recoge también los avisos de fichas y correo, que hoy salen y nadie apunta. Después Drive, hojas, agenda, alarmas, Estudio y Agntia Code. Hoy una alarma guarda su resultado aparte ([`despertador.ts`](../../../apps/server/src/despertador.ts)) y no entra en los trabajos de la ficha del agente.
- **Hecho cuando:** Marcos crea una ficha, y mañana sabe que la creó él.
- **Riesgo:** medio. Una app cada vez.

### Etapa 6 · Automático, con tres niveles

- **Cambio:** cada receta lleva un nivel que decide el fundador:

| Nivel | Qué puede hacer | Ejemplo |
|---|---|---|
| **Solo** | Trabajar sin ti, sin modelo y sin que salga nada fuera | Avisar de una factura que vence |
| **Prepara** | Dejarlo listo y esperar tu sí | Un correo al cliente |
| **Contigo** | Solo si estás hablando con el agente | Lo que gasta modelo |

- **Uniones que faltan:** lo que nace del reloj o de una idea lleva agente. La hora de las recetas es **UTC, no la tuya**. Y una receta diaria que usa modelo **se pierde ese día** si a esa hora no estás: la hora solo coincide durante un minuto ([`sop-triggers.ts`](../../../apps/server/src/engine/sop-triggers.ts)) y se descarta antes de crear la tarea ([`service.ts`](../../../apps/server/src/engine/service.ts), `evaluateSopTriggers`). Debe quedar pendiente hasta que vuelvas. Yo solo lo he leído; la auditoría de la nube ejecutó un caso parecido: si el servidor se reinicia en ese minuto, la receta tampoco sale. Las alarmas ya tienen una hora de margen: es el modelo a copiar.
- **Hecho cuando:** entras por la mañana y ves qué se hizo solo, qué espera tu sí y qué espera a que hables.
- **Riesgo:** medio. Respeta la norma actual: nada gasta modelo si no estás, salvo tus alarmas.

### Etapa 7 · Una sola puerta de permisos

- **Cambio:** unir los dos formatos de receta (`sops` y `procedures`) para que Slow pueda proponerlas y el kernel autorizarlas. Correo, gestoría y Agntia Code pasan por la misma puerta.
- **Hecho cuando:** para cualquier trabajo se ve quién lo pidió, quién lo autorizó y qué costó.
- **Riesgo:** **alto.** De una en una y con marcha atrás.

### Etapa 8 · Las capacidades de los otros repositorios

- **Cambio:** instalar las 43 que piden las recetas, empezando por gestoría. Hoy fijarlas impide arrancar la aplicación (ver la [primera auditoría](audit%20claude%20cli.md), §4.3).
- **Hecho cuando:** esas 41 recetas hacen su paso principal.
- **Riesgo:** **alto.** Primero en una instalación de prueba.

Unir el grafo, que Slow observe los hechos de la empresa y aprender recetas nuevas vienen después: necesitan que haya trabajos reales, verdaderos y con nombre.

## 6. Qué notará el fundador

| Al cerrar | Podrá |
|---|---|
| Etapas 1 y 2 | Fiarse de un «hecho» y preguntar por cualquier trabajo |
| Etapas 3 y 4 | Decirle a un agente «hazlo» y que lo haga |
| Etapa 5 | Preguntar a un agente también por lo hecho en las apps |
| Etapa 6 | Despertarse con trabajo hecho y una lista corta para aprobar |
| Etapas 7 y 8 | Ver toda la empresa por una sola puerta |

### Dónde difieren las dos auditorías

| | Nube | Esta | Propuesta |
|---|---|---|---|
| Qué va primero | Que no se pierda ningún aviso | Que «hecho» sea verdad | Las dos, sobre la misma receta: etapas 1 y 2 |
| Que los agentes puedan encargar trabajo | No lo trata como paso | Etapa 3 | Mantenerla: sin eso no hay «hazlo» |
| Cargar recetas | Casi al final | Etapa 4, solo unas diez | Decide el fundador |

**Recomendación: las etapas 1, 2 y 3 juntas forman la primera versión de lo que pide.** No cargan nada en producción, no necesitan los otros repositorios y se comprueban con el mismo circuito, sin gastar.

## 7. Lo que no se ha mirado

- La calidad real de las respuestas.
- El circuito con voz, teléfono o vídeo.
- Las capacidades de los otros repositorios por dentro.
- Si el resultado aparece solo en la conversación donde se pidió. Al terminar se crea un aviso y la tarea conserva su conversación, pero no se ha visto en pantalla.
