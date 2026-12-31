# Patrimonio: archivos, grafo y propuestas de cambio

Una pantalla para ver juntos los archivos de Drive y lo guardado en Conocimiento. Se abre desde Apps, el buscador o diciendo «abre el patrimonio». No sustituye a Drive ni a Conocimiento: subir, mover, compartir y borrar se sigue haciendo allí.

| Parte | De dónde sale | Estado |
| --- | --- | --- |
| Archivos: por tipo, lista o cuadrícula, orden y buscador | `/api/drive` (los 50 últimos) y `/api/mediateca` | Funciona |
| Colecciones | Colecciones de la mediateca y carpetas de Drive. «Nueva colección» crea una carpeta | Funciona |
| Grafo | Tipos, la etiqueta más usada y lo compartido, contados sobre esa misma lista | Funciona. No es el grafo de negocio |
| Historial | Fecha de guardado y del último cambio | Funciona. No enseña las versiones de en medio |
| Permisos de los agentes, fichas y Neo | `/api/archivos` | Funciona, con servidor |
| Siete versiones de un documento | `/api/patrimonio/tandas` | Escrito y cableado, **sin probar** |
| Ramas y propuestas de cambio | `/api/patrimonio` | Escrito y cableado, **sin probar** |
| Sala: explorar, conocimiento, mesas, mapas, equipo, lectura de carpetas, repasos y versiones | `/api/patrimonio/hacer/:op` | Escrito y cableado, **sin probar** |

En la demostración, las ramas, las propuestas, las siete versiones, las fichas y los permisos son de ejemplo, y Neo busca sin IA.

## Lo que espera la pantalla

Tipos y comprobaciones en `apps/web/src/api/patrimonio.ts`. Toda respuesta lleva `X-Tenant-Id` con la empresa de la sesión; sin ella el cliente la rechaza. Las fechas van en ISO.

| Ruta | Devuelve |
| --- | --- |
| `GET /api/patrimonio` | `EstadoPatrimonio`: ramas y propuestas |
| `GET /api/patrimonio/propuestas/:id` | `Propuesta` |
| `POST /api/patrimonio/propuestas/:id/decision` | La `Propuesta` como queda |

La decisión envía `{ decision: "aprobar" | "pedir_cambios", revision, motivo? }`.

- **Quién decide:** la identidad, el permiso, la procedencia y la firma los calcula el servidor. `puede` solo enseña u oculta botones: el servidor vuelve a comprobarlo al recibir la decisión.
- **Aprobar no es fusionar:** `fusionada` se devuelve solo con la firma del kernel y el efecto confirmado. Si no se sabe, `incierta`.
- **Dos personas a la vez:** si `revision` ya no es la última, 409.
- **Errores:** `{ "error": "frase para una persona" }`. 403 sin permiso, 409 si cambió, 503 si Damask no responde. El 404 de `GET /api/patrimonio` significa «sin conectar»: no usarlo para otra cosa.
- **Corte al enviar:** la pantalla vuelve a leer la propuesta y no repite el envío.

## Siete versiones

Un documento, siete agentes: Laia, Marcos, Carla, Ana, Pedro, Antonio y Juan. Cada uno escribe la suya en su rama y recibe una nota de 0 a 10. La persona compara, monta la suya párrafo a párrafo y la lleva a propuesta. Se abre desde la portada de Patrimonio o en la ficha de un documento.

Tipos y comprobaciones en `apps/web/src/api/tandas.ts`.

| Ruta | Qué hace |
| --- | --- |
| `GET /api/patrimonio/tandas?archivo=` | `{ tanda }`, o `{ tanda: null }` si ese archivo no tiene versiones. `archivo` es `empresa:<id>` (mediateca) o `drive:<id>` |
| `POST /api/patrimonio/tandas` | Encarga las versiones: `{ archivo, agentes }`. Gasta: la pantalla pide confirmación. Repetir el envío no puede encargarlas dos veces |
| `PUT /api/patrimonio/tandas/:id/flujo` | Guarda nota mínima, repeticiones (0 a 3) y SOP de cada agente: `{ revision, flujo }` |
| `POST /api/patrimonio/tandas/:id/montaje` | `{ revision, elegidas }`, de qué agente es cada parte. Devuelve `{ propuesta }` |

- **La nota la pone el servidor.** La pantalla la enseña. JEV hoy clasifica notas, no puntúa archivos: hay que ampliarlo. Sin puntuar es `null` y no pasa.
- **El servidor comprueba el montaje:** todas las partes, solo de versiones que llegan a la mínima. Una nota alta no concede permiso.
- **El original no se toca.** El montaje crea una propuesta y sigue el camino de arriba, con la firma del kernel.
- **Los SOP** son los de la empresa. Elegirlos aquí no los activa ni los cambia.
- **Sin decidir:** cómo se parte un PDF, una imagen o una hoja en partes. La pantalla solo trabaja con texto por partes.

## Sala

Todo lo que se puede hacer con el patrimonio está en una sola lista, `apps/server/src/patrimonio/operaciones.ts`. De ahí salen las cuatro entradas:

| Quién | Por dónde |
| --- | --- |
| La persona | Patrimonio › Sala, con `POST /api/patrimonio/hacer/:op` |
| Un agente en el chat, o al que despierta una alarma | `patrimonio_ver` y `patrimonio_hacer`, además de sus herramientas de archivos |
| Un SOP | Pasos `capability` con `patrimonio.<op>` y `archivos.<herramienta>` |

- **PostgreSQL manda.** Neo4j es una copia para caminos largos: lo que devuelve se vuelve a comprobar con los permisos.
- **Un nudo es una dirección** (`archivo:`, `pieza:`, `chat:`, `sop:`, `tema:`…). Es la misma en carpetas, grafo, mapa y tiempo, y una cosa puede estar en muchos sitios sin copiarse.
- **Lo de un agente nace como propuesta y personal.** Aceptar, decidir quién lo ve, elegir una versión y borrar para siempre es de la persona.
- **Las citas se comprueban** en el original. Si la frase no está, no se guarda.
- **Ramas:** un cambio nunca toca el original hasta que una persona lo aprueba. Si al aplicar se corta, queda «sin confirmar» y se termina sin repetir lo hecho. Al unir un documento se conservan su formato y sus fotos: se junta por bloques, y lo que un agente no ha tocado se queda como estaba.
- **JEV** puntúa doce criterios (`packages/domain/src/patrimonio/tipos.ts`). Sin clave o al llegar al tope, la nota es `null`, nunca un cero ni un aprobado.
- **Los trabajos largos tienen hora de parar** (encargos 45 minutos, tandas 40, lotes 60) y siguen por donde iban.


Se abren desde la ficha de un archivo y desde Archivos › Más opciones, que valen para todo o para la colección abierta. Contratos en `packages/domain/src/permisos-agentes.ts`; el servidor los guarda en `apps/server/src/espacio/permisos.ts`.

- **Doce cosas:** ver que existe, leer, recordar, proponer la ficha, crear dentro, cambiar, mover, tirar a la papelera, unir cosas, escribir borradores, evaluar y publicar lo ya aprobado. Cada una: sí, pregunta o no, y puede llevar fecha de caducidad. De fábrica, sí, menos publicar, que es no.
- **Manda lo más cercano:** archivo, su carpeta, las de encima y todo. En el mismo sitio, lo dicho para un agente gana a lo de todos.
- **«Pregunta»** deja un pedido en la portada. El sí vale una vez y caduca en una hora.
- **La memoria es una para todo el equipo.** Si un agente no puede recordar un archivo, sale de ella y los demás lo leen abriéndolo.
- **Un agente no se abre la puerta** moviendo el archivo a otra carpeta: se compara antes de mover.
- **Solo una persona** comparte, aprueba, firma, borra para siempre y cambia permisos.

## Fichas

`GET/PUT /api/archivos/fichas/:clave`, con `version`: si otro la cambió, 409. `POST …/escribir` devuelve un borrador de la IA y no guarda nada; las cifras y citas que no están en el archivo se quitan. Un agente solo puede dejar una propuesta. Al guardar, la ficha se parte en tarjetas (`packages/domain/src/ficha-archivo.ts`) y entra en la memoria.

## Proyectos

Un proyecto es una pieza de clase `proyecto`: no guarda nada aparte. La pantalla está en Proyectos (`apps/web/src/workspaces/proyectos-v1`); el servidor, en `apps/server/src/patrimonio/proyectos.ts`, y las reglas que comparten, en `packages/domain/src/patrimonio/proyecto.ts`.

- **El tablero son sus apartados.** Ideas, Por hacer, En marcha, En revisión y Hecho. El orden dentro de una columna es la prioridad, y una cosa está en una sola columna.
- **Lo demás:** Decisiones, Documentos, Apps, El libro, Conversaciones y Procedimientos. Se pone la dirección, nunca una copia. Las apps (`app:agenda`) y las páginas del libro (`libro:app/agenda`) tienen dirección propia y solo salen en la red si algo las nombra. Del libro se ve lo que esa persona puede ver.
- **Crear desde una lista:** `proyecto_nuevo` entiende `## Por hacer`, `- [ ] tarea`, `- [x] hecha`, `Fallo:`, `Idea:`, `Pregunta:`, el detalle con sangría y `@Quién` al final. No usa ningún modelo. Repetir la orden con el mismo `id` no duplica.
- **Hablando se hace todo.** Los ocho agentes tienen todas las órdenes de proyectos, en el chat y en los procedimientos, con la regla «Proponer conocimiento» de cada uno («Tirarlo a la papelera» para tirar).
- **Darlo por hecho es de la persona.** Si lo mueve un agente a Hecho, se queda en revisión. Lo hecho pasa a oficial y entra en la memoria. El tablero no se puede cambiar con `crear` ni con `cambiar`.
- **Lo que pide su sí a un agente:** sacar algo de Hecho (también deshaciendo), terminar o reabrir, cambiar quién lo ve y poner un proyecto preparado. Deja la petición en Proyectos y en Patrimonio (`Permisos.conSuSi`). El sí vale para eso exacto y para ese agente, una vez y durante una hora; después el agente repite la orden y se hace en nombre de la persona.
- **Deshacer y rehacer:** `proyecto_deshacer` vuelve paso a paso el tablero, el nombre y el texto. Escribe una versión nueva: no borra historia. Deshacer un apunte lo manda a la papelera. Un cambio nuevo cierra lo que se podía rehacer. Terminar, quién lo ve y la papelera tienen su propia vuelta.
- **Quién lo ve:** `proyecto_quien` cambia el proyecto y lo apuntado en él. Los archivos y los chats siguen con sus permisos.
- **Proyectos ya escritos:** `clientes/<empresa>/proyectos/*.md`. Se ofrecen a quien dirige y se ponen con un toque. Después manda lo guardado en la app, no el archivo.
- **Los de antes** (`/api/projects`) siguen donde estaban. La pantalla los ofrece y `proyecto_traer` hace uno nuevo con sus pasos.

Pruebas: `tests/proyectos.test.ts` y `tests/proyectos-hablando.test.ts`.

## Neo

Une archivos por las personas, empresas, temas y etiquetas de sus fichas. No guarda uniones aparte: se calculan (`packages/domain/src/neo.ts`), y las que salen de una ficha sin aprobar van en raya discontinua. Tres vistas de lo mismo: órbita, hilos y tiempo. `POST /api/archivos/preguntar` contesta con lo que hay en la memoria y dice de qué archivo sale. Un archivo sin ficha no está unido a nada: la pantalla los cuenta y deja escribirla.

## Damask

En Drive, el menú de un archivo propio tiene «Versiones guardadas»: encenderlas, subir una nueva, verlas y volver a una (`/api/drive/:id/damask`). Si Damask falla, esperan en Drive y se guardan después. Hace falta que el servidor tenga las variables de Damask. Ver [Damask](capacidades/DAMASK.md).

Código: `apps/web/src/workspaces/patrimonio-v1` y `permisos-v1`; servidor, `apps/server/src/espacio` y `apps/server/src/patrimonio`; dominio, `packages/domain/src/patrimonio`; SOP, `clientes/agntia/sops/patrimonio.ts`. Pruebas de lo anterior a la Sala: `apps/web/tests/patrimonio.test.ts`, `taller.test.ts` y `archivos.test.ts`, y `tests/permisos-archivos.test.ts`.
