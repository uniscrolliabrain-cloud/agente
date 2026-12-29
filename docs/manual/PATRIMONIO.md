# Patrimonio: archivos, grafo y propuestas de cambio

Una pantalla para ver juntos los archivos de Drive y lo guardado en Conocimiento. Se abre desde Apps, el buscador o diciendo «abre el patrimonio». No sustituye a Drive ni a Conocimiento: subir, mover, compartir y borrar se sigue haciendo allí.

| Parte | De dónde sale | Estado |
| --- | --- | --- |
| Archivos: por tipo, lista o cuadrícula, orden y buscador | `/api/drive` (los 50 últimos) y `/api/mediateca` | Funciona |
| Colecciones | Colecciones de la mediateca y carpetas de Drive. «Nueva colección» crea una carpeta | Funciona |
| Grafo | Tipos, la etiqueta más usada y lo compartido, contados sobre esa misma lista | Funciona. No es el grafo de negocio |
| Historial | Fecha de guardado y del último cambio | Funciona. No enseña las versiones de en medio |
| Permisos de los agentes, fichas y Neo | `/api/archivos` | Funciona, con servidor |
| Siete versiones de un documento | `/api/patrimonio/tandas` | **La pantalla está; falta el servidor.** Con 404 se dice que no está conectado |
| Ramas y propuestas de cambio | `/api/patrimonio` | **La pantalla está; falta el servidor.** Mientras dé 404, se dice que no está conectado |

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

## Permisos de los agentes

Se abren desde la ficha de un archivo y desde Archivos › Más opciones, que valen para todo o para la colección abierta. Contratos en `packages/domain/src/permisos-agentes.ts`; el servidor los guarda en `apps/server/src/espacio/permisos.ts`.

- **Ocho cosas:** ver que existe, leer, recordar, proponer la ficha, crear dentro, cambiar, mover y tirar a la papelera. Cada una: sí, pregunta o no. De fábrica, sí, que es como estaba.
- **Manda lo más cercano:** archivo, su carpeta, las de encima y todo. En el mismo sitio, lo dicho para un agente gana a lo de todos.
- **«Pregunta»** deja un pedido en la portada. El sí vale una vez y caduca en una hora.
- **La memoria es una para todo el equipo.** Si un agente no puede recordar un archivo, sale de ella y los demás lo leen abriéndolo.
- **Un agente no se abre la puerta** moviendo el archivo a otra carpeta: se compara antes de mover.
- **Solo una persona** comparte, publica, firma, borra para siempre y cambia permisos.

## Fichas

`GET/PUT /api/archivos/fichas/:clave`, con `version`: si otro la cambió, 409. `POST …/escribir` devuelve un borrador de la IA y no guarda nada; las cifras y citas que no están en el archivo se quitan. Un agente solo puede dejar una propuesta. Al guardar, la ficha se parte en tarjetas (`packages/domain/src/ficha-archivo.ts`) y entra en la memoria.

## Neo

Une archivos por las personas, empresas, temas y etiquetas de sus fichas. No guarda uniones aparte: se calculan (`packages/domain/src/neo.ts`), y las que salen de una ficha sin aprobar van en raya discontinua. Tres vistas de lo mismo: órbita, hilos y tiempo. `POST /api/archivos/preguntar` contesta con lo que hay en la memoria y dice de qué archivo sale. Un archivo sin ficha no está unido a nada: la pantalla los cuenta y deja escribirla.

## Damask

La pantalla no habla con Damask. Cuando el adaptador esté listo, sus archivos pueden llegar por `/api/mediateca` con la forma de `MediaItem` y aparecerán aquí sin tocar la pantalla.

Código: `apps/web/src/workspaces/patrimonio-v1` y `permisos-v1`; servidor, `apps/server/src/espacio`. Pruebas: `apps/web/tests/patrimonio.test.ts`, `taller.test.ts` y `archivos.test.ts`, y `tests/permisos-archivos.test.ts`.
