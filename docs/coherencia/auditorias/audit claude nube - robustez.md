# Robustez y cierre: el sistema entero

**Claude Code en la nube · 28-12-2026 · Código:** `main` en `252f7fd1c` · Continúa la [auditoría de la nube](audit%20claude%20nube.md) y se apoya en [el camino](audit%20claude%20cli%20-%20camino.md) de Claude CLI.

**Decisión del fundador (28-12-2026):** se hace todo. No se plantea empezar por un caso pequeño. Se sigue auditando hasta no encontrar nada más, y al final lo cierran Astra y Fable.

Es solo lectura: no se ha cambiado la aplicación. Las rutas sin carpeta inicial parten de `apps/server/src`.

## 1. Hallazgos nuevos

Ejecutado con datos inventados, sin red, sin modelos y con una base vacía. «Leído» significa que se ha visto en el código sin ejecutarlo.

| | Hallazgo | Cómo se sabe | Dónde |
|---|---|---|---|
| 1 | **Una llamada de teléfono puede hacerse dos veces.** Si el proveedor tarda y no se sabe si marcó, se borra la reserva. Al repetir con la misma clave, vuelve a marcar. El propio cliente avisa de que el resultado es incierto, pero la ruta no distingue ese caso | Ejecutado: una clave, dos peticiones de marcar. [`llamada.mts`](../comprobaciones/llamada.mts) | `voice-routes.ts` |
| 2 | **Borrar un chat no borra lo que se recuerda de él.** Desaparece de la lista, pero su resumen se entrega al agente en un chat nuevo. Los mensajes siguen también en el diario. La pantalla no lo avisa | El resumen, ejecutado: [`borrado.mts`](../comprobaciones/borrado.mts). El diario, leído | `threads-routes.ts`, `engine/cognition/v2/conversation-summary.ts` |
| 3 | **Un corte en mal momento deja una ficha sin su aviso.** Se mató el proceso entre guardar y avisar: quedó la ficha y ningún aviso | Ejecutado con PostgreSQL y un corte real. El control sin corte guarda los dos | `fichas.ts`, `app.ts` |
| 4 | **Las acciones aprobadas avisan igual que las fichas**, después de guardar y sin clave. No se ha encontrado quien recupere ese aviso | Leído | `actions.ts` |
| 5 | **Las alertas del sistema no llegan a nadie.** Las generales solo se escriben en el registro interno; las de observación hay que ir a mirarlas. Sí llega un aviso cuando fallan diez tareas en una hora | Leído | `index.ts` (`LogAlertHandler`), `engine/observation/alerts.ts` |
| 6 | **De los avisos de negocio, solo el cierre de tareas comprueba que se guardó.** Crear, cambiar o controlar una tarea, las acciones, las fichas, el correo y el grafo no lo miran | Leído, buscando todos los `emit` | `engine/service.ts` (`publishOutcome`) |
| 7 | **El resultado de una llamada de teléfono solo se conoce si alguien lo consulta.** No se ha encontrado ninguna entrada para que el proveedor avise al terminar | Leído | `voice-routes.ts` |
| 8 | **Con dos servidores, algunos límites se duplicarían.** Los topes de peticiones y las salas de juego viven en la memoria de cada proceso | Leído. Hoy no afecta si hay un solo proceso | `rate-limit.ts`, `game-room.ts` |

El 1 y el 2 son los más delicados: uno molesta a un cliente y el otro toca la privacidad. **Que la voz saliente esté encendida depende de `VOICE_OUTBOUND_ENABLED`, y no se ha mirado en producción.**

### Una corrección

Se había dicho que los oyentes en vivo pierden lo que pasa mientras están caídos. **Las notificaciones no:** `recoverNotifications` relee el diario desde donde se quedó. Es un modelo que ya existe para las reacciones y el kernel, que no lo tienen.

## 2. Lo que se intentó romper y aguantó

| Prueba, con PostgreSQL real | Resultado |
|---|---|
| Dos procesos publican los mismos 40 avisos con clave | 40, ninguno repetido |
| Dos procesos escriben a la vez en la auditoría encadenada | La cadena sigue válida |
| 1.500 avisos, de 20 en 20 | Sin huecos ni repetidos. Escritos en 4 s y proyectados en otros 4 s |
| Preparar el contexto con 100, 400 y 1.000 recuerdos | 224, 342 y 342 ms: no se dispara |
| Trabajador parado y arrancado de nuevo | Recupera lo escrito mientras no estaba |
| Copia de seguridad y restauración | Recupera los chats y archivos de dos empresas. Con una base pequeña de prueba |
| Separación entre empresas | Pasa, con un usuario de base de datos restringido |

Archivos de prueba del repositorio que necesitan PostgreSQL: **58 pruebas, 58 PASS**. Incluyen las dos que antes quedaron en SKIP. Dos fallaron al principio por mi montaje (base reutilizada y contraseña vacía) y pasaron con bases limpias.

También están bien resueltos: el correo programado, que vuelve a comprobar el permiso al salir y repite con la misma clave; y el texto ajeno de correos, archivos, fichas y GitHub, que se entrega marcado como información y no como órdenes. Esa marca ayuda, pero no es una garantía: el freno de verdad es que esas herramientas no envían, pagan ni fusionan.

## 3. El sistema entero, por capas

No se avanza aplicación por aplicación. **Cada capa se cierra en todas a la vez:** fichas, tareas, acciones, correo, agenda, alarmas, Drive, Hojas, GitHub, llamadas, WhatsApp, Estudio y Agntia Code. Las piezas ya existen; el orden evita construir sobre algo que miente o se pierde.

| | Capa | Qué queda resuelto en todo el sistema | Piezas que ya hay |
|---|---|---|---|
| 1 | **Verdad** | «Hecho» significa hecho. Parcial, fallido e incierto se distinguen. Lo incierto no se repite a ciegas, tampoco las llamadas | `outcome_unknown`, recibos, reconciliación |
| 2 | **Nada se pierde** | Hecho y aviso se guardan juntos. Un aviso malo se aparta sin saltarse revocaciones. Todo oyente importante recupera lo perdido. El reloj tiene margen y la hora de la persona | Clave de publicación, `DurableProjector`, `recoverNotifications`, margen de las alarmas |
| 3 | **Quién** | Todo lleva persona responsable, agente atribuido y orden de origen. El nombre lo pone el servidor y no da permisos | `source.personaId`, correlación |
| 4 | **Memoria** | El recuerdo cuenta qué, para quién y qué salió, con enlace a la prueba y marcado como dato. **Olvidar olvida:** borrar un chat alcanza sus resúmenes y notas | `FiveMemories`, `forgetNote`, revocaciones |
| 5 | **Grafo** | Persona, agente, cliente, trabajo y resultado unidos. Se puede reconstruir desde el diario | `cognition_v2_edges`, grafo de empresa |
| 6 | **Slow y Presenter** | Siguen los hechos agrupados, no solo las conversaciones, y escriben desde ahí la vida de cada profesional | `SlowObservationBridge`, `knowledge`, Presenter |
| 7 | **Hacer hablando** | Cualquier agente recibe una orden, la encarga y la cuenta. Con fecha si se le dice «mañana» | `delegate_task`, encargos, `nextRunAt` de las tareas |
| 8 | **Una puerta** | Slow propone, el kernel comprueba y la persona aprueba viendo el contenido exacto. Un solo formato de receta | `AuthorityGate`, `proposeFromSlow`, revisión |
| 9 | **Todas las capacidades** | Recetas, repositorios hijos y Agntia Code por la misma puerta | `CapabilityRunner`, registros, `code_run` |
| 10 | **Puntos de vista** | El mismo hecho visto como agente, como usuario o como cliente, comprobando el permiso al leer | Identidad, vistas, portal |
| 11 | **Vigilancia** | Si algo se atasca, alguien se entera sin ir a mirar | Alertas y notificaciones |

La vigilancia va la última en la tabla, pero conviene tenerla desde la capa 2: es la que dice si las demás aguantan.

## 4. Lista de cierre para Astra y Fable

El sistema se da por cerrado cuando todo esto se cumple **en cada zona**, con prueba y no con lectura:

- [ ] Cortar el proceso en cualquier punto no pierde ni repite nada.
- [ ] Repetir, retrasar o desordenar un aviso da el mismo resultado.
- [ ] Un aviso imposible no para a los demás, y alguien recibe el aviso.
- [ ] Nada incierto se reintenta solo: ni llamadas, ni mensajes, ni pagos.
- [ ] Ninguna receta acaba en verde sin su paso principal.
- [ ] El agente cuenta qué hizo y qué salió, y otro sabe que no fue él.
- [ ] Borrar y olvidar llega a resúmenes, notas y contexto.
- [ ] Borrar el grafo y reconstruirlo da lo mismo.
- [ ] Mil avisos no hacen mil llamadas a un modelo, y Slow no se despierta a sí mismo.
- [ ] Sin nadie delante no se gasta, salvo alarma con tope.
- [ ] Quitar un permiso surte efecto antes del siguiente paso.
- [ ] Una empresa, una persona y un cliente nunca ven lo de otro.
- [ ] Una actualización con trabajos a medias los termina bien.
- [ ] Una copia restaurada arranca y conserva diario, memoria y grafo.

**Cuándo parar de buscar:** dos rondas seguidas, hechas por auditores distintos, sin ningún hallazgo grave nuevo. Hoy no se cumple: esta ronda ha encontrado dos.

## 5. Decisiones del fundador

1. **Al borrar un chat, ¿se olvida también lo aprendido en él?** Hoy no. Puede ser siempre, nunca o preguntarlo al borrar, pero la pantalla debería decirlo.
2. **El diario guarda las palabras de las personas y no se ha encontrado forma de borrarlas.** Falta decidir cuánto se conservan y qué se hace si alguien pide su borrado. Conviene que lo mire quien lleve la parte legal.
3. **El grafo multicapa sigue «aparcado»** en la [lista de pendientes](../../pendientes/LISTA.md), y el repositorio en [cierre](../../pendientes/CIERRE.md). «Se hace todo» lo contradice: hay que actualizarlo antes de que alguien empiece.

## 6. Lo que sigue sin comprobarse

- Producción: datos, interruptores y configuración.
- Voz, vídeo y juego en marcha, y cualquier proveedor o modelo real.
- Actualizar de versión con trabajos a medias. Se sabe que añadir el agente cambia la huella de los avisos ya publicados.
- Agntia Code y Estudio por dentro.
- Restaurar una copia del tamaño real.
