# El espacio de juegos

Una empresa más (`juego`) en la misma instalación y la misma base que Agntia, con sus datos separados. Es de una familia: una o más personas que dirigen y una o más que colaboran. Solo abre Maya, Gonzo, el juego, Agntia Code y Mi espacio (Drive, documentos, hojas, PDF y perfil). El correo está cerrado.

## Alta

En **Ajustes › Espacio de juegos**, solo el fundador y desde Agntia. Por dentro es `POST /api/juego`:

```json
{ "nombre": "…", "dueno": { "nombre": "…", "direccion": "…", "clave": "…" }, "colaborador": { "nombre": "…", "direccion": "…", "clave": "…" } }
```

`direccion` es lo que va antes de la arroba. El fundador pone la primera contraseña de las dos cuentas, de 10 caracteres o más; es la única alta en que no la elige cada persona con su enlace. Después cada una puede cambiar la suya. La dirección sirve para entrar; no crea un buzón de correo. Solo puede haber un espacio de juegos. Los nombres y las direcciones viven en la base, nunca en el repositorio.

## Añadir a alguien

Quien dirige, dentro del espacio, en **Mi perfil › Mi cuenta › Añadir a alguien**. Se escribe su nombre y su dirección, se dice quién es (mamá, papá, hija o hijo) y sale un enlace de un solo uso, que caduca en 3 días, para que esa persona elija su contraseña. No se recrea nada: el chat, los archivos y los mundos siguen igual. Mayúsculas y minúsculas dan lo mismo en la dirección. Cómo se ve: [captura](ux-estilo/referencias/37-familia-de-tres.jpg).

Mamá y papá dirigen; hija e hijo colaboran. Quienes dirigen cuidan por igual de quien colabora: leen sus chats y archivos, reciben los avisos, cambian a Maya y Gonzo y añaden personas. Entre ellos, cada uno lo suyo: no ven los chats ni los archivos del otro, ni pueden cambiarle la contraseña o quitarle el acceso. Mientras no haya entrado nunca, se le puede dar otro enlace. Si después olvida su contraseña, la app todavía no la recupera.

## Si una contraseña no entra

El fundador no puede verla ni volver a ponerla desde Ajustes. Para la de quien colabora, quien dirige entra en el espacio y, en **Mi perfil › Mi cuenta**, toca a esa persona y «Ha olvidado su contraseña»: sale un enlace de un solo uso para elegir otra. Si ahí pone «sin acceso», antes hay que devolvérselo.

## Qué se abre

La lista está en `apps/server/src/juego.ts` y se aplica en el servidor. Lo que no está en ella devuelve 403, también para el dueño. Quien colabora no puede borrar conversaciones.

## Interfaz

Portada, barra lateral y barra de abajo propias, siempre en oscuro: `apps/web/src/juego/`. Solo sale en la empresa `juego`. El juego, Drive, hojas y perfil son las pantallas de siempre. «Crear juego» prepara el encargo y lo lleva al chat de Gonzo; guardar el proyecto y publicarlo en Roblox todavía no está hecho.

Para jugar juntos se pone el mismo código de sala en todos los aparatos: caben ocho. Entre dos, la voz va directa de un aparato a otro; con más, pasa por el servidor sin guardarse. En Rodaje, «mi compañero» sigue pensado para dos.

El chat de la familia y quién está conectado salen de `/api/juego/casa` (`apps/server/src/juego-casa.ts`).

## Maya y Gonzo

Maya ayuda con el cole y acompaña; Gonzo enseña a programar. Quien dirige cambia su frase, su carácter y lo que saben en «Cómo son Maya y Gonzo». Detrás van siempre, y no se cambian desde la app, cómo se programa en Roblox y los límites con un menor (`apps/server/src/juego-gonzo.ts`). Por dentro, el chat de Maya es el hilo del agente `laia` y el de Gonzo, el de `lucas`. No es la Elia de Agntia: no lleva su historia ni su motor.

Antes de llamar al modelo se mira lo escrito (`apps/server/src/juego-cuidado.ts`). Si habla de un peligro o de algo sexual, la respuesta es fija, el modelo no interviene y a quien dirige le llega un aviso sin copiar el mensaje. Los personajes del juego contestan igual y también avisan, una vez por hora como mucho; su charla no se guarda, así que el aviso pide hablar con la persona. Lo que contesta el modelo de los personajes pasa por la misma revisión; lo de Maya y Gonzo, todavía no. Entiende español y las frases más claras en francés (`CUIDADO_FRANCES_V1`); la respuesta fija sale siempre en español. Es una lista de palabras: puede saltar jugando o no ver algo escrito de otra forma.

Contestan por el chat normal, no por Cognition V2: no hace falta tocar `COGNITION_V2_TENANTS`. Aparte de dibujar, no tienen herramientas de correo, archivos de empresa ni tareas.

Maya hace dibujos (`apps/server/src/juego-imagen.ts`): solo imágenes, con el modelo más barato (menos de un céntimo), ocho por persona y día y dentro del tope diario del Estudio. Antes de pagar se mira la descripción en español y en inglés; es una lista de palabras, no revisa la imagen ya hecha. Salen debajo de su respuesta (`GET /api/juego/casa/dibujos/:hilo`) y quien dirige los ve al leer ese chat. Hace falta `ESTUDIO_IA=1`; sin él, Maya no tiene la herramienta.

### Los cursos de Gonzo (`CURSOS_JUEGO_V1`)

En **Cursos**, en el menú y en la portada: 27 juegos con su portada, sus reglas, su rack y su camino de módulos y pasitos. «Empezar con Gonzo» abre el curso y su chat. Encima del chat sale el pasito de ahora: «Logrado» abre el siguiente y la equis sale del curso sin borrar lo hecho.

- Cada persona lleva su camino, también quien dirige. Uno no toca el de otro (`GET` y `PUT /api/juego/casa/cursos`).
- El orden lo lleva el servidor (`apps/server/src/juego-cursos.ts`). Gonzo recibe solo el pasito de ahora y el nombre de los módulos; no puede marcarlo como logrado. Sus límites siguen detrás.
- Con un curso abierto, la guía del curso sustituye a «cómo se programa en Roblox»: menos código de golpe y más preguntas. Sin curso, Gonzo es el de siempre.
- El contenido está en `apps/server/src/juego-cursos-datos.ts` y se corrige a mano. `{quien}` es el nombre de quien hace el curso. No se escriben nombres ni ideas de nadie: el repositorio es público.
- Portadas: `apps/web/src/juego/img/cursos/`, con el nombre del curso. Construir el juego necesita Agntia Code de este espacio o Roblox Studio en un ordenador.

### Luau Academy (`LUAU_ACADEMIA_V1`)

En **Academia**, en el menú y en la portada. Es un camino de 14 mundos al estilo Duolingo; de momento se juegan los Mundos 0 a 3, con 22 microlecciones y su reto, y los demás se ven como «Próximamente».

- Cada pantalla propone una cosa: elegir, verdadero/falso, parejas, huecos, ordenar piezas o líneas, predecir la salida o escribir código. Al aparato no le llega la respuesta buena; corrige el servidor comparando con las respuestas aceptadas. **No ejecuta código de nadie.**
- XP por ejercicio (5) y bonus al acabar (15 por lección, 25 por reto, 10 por el primer repaso), solo la primera vez. La racha cuenta días de práctica y no castiga: si se corta, al volver empieza en 1. Las insignias y el dominio por competencia van aparte del XP.
- El dominio necesita aciertos repetidos en varios formatos y sin pistas. El repaso sale de las lecciones ya hechas, primero de lo que más ha costado y mezclando formatos.
- El avance es de cada persona (`juego-casa`/`academia`). Se pausa y se continúa en el mismo ejercicio. Abrir un curso de Gonzo cierra la clase de la Academia, y al revés.
- Con una clase abierta, Gonzo recibe su tarjeta en el chat. Sin clase, sigue con su taller de siempre.
- Contenido: `apps/server/src/juego-academia-datos.ts`, `juego-academia-m0.ts` a `m3.ts` y `juego-academia.ts`. Pantalla: `apps/web/src/juego/Academia.tsx`. Portadas: de momento degradados y texto; faltan las ilustraciones de cada mundo.

Pruebas: `tests/juego-academia.test.ts`.

### Llamarles (`LLAMADA_JUEGO_V1`)

En el chat de cada uno hay un botón de llamada y otro de videollamada. Es la misma llamada de Agntia (`apps/web/src/components/LiveCall.tsx`) sobre el mismo hilo: lo hablado queda escrito, quien dirige lo puede leer y pasa por el mismo cuidado que lo tecleado.

No cuesta dinero de voz ni de cara; el modelo que contesta es el del chat. En este espacio solo hay voces de este servidor (Eve para Maya, Marius para Gonzo), el dictado es el propio y, si falla, la llamada lo dice: la voz de un menor no va a ElevenLabs, Anam ni Simli. Tampoco se piensa por adelantado, porque se saltaría el cuidado. De `/api/calls` solo se abre lo justo (`LLAMAR` en `apps/server/src/juego.ts`).

La cara es un retrato que dibuja el propio aparato (`CARA_VIVA_V1`, `apps/web/src/lib/cara-viva.ts`): abre la boca con el sonido, parpadea y se mueve un poco. Para cambiarlo, otra foto cuadrada en `apps/web/src/juego/img/` y sus medidas en `apps/web/src/juego/caras.ts`. Los retratos de la familia no se guardan aquí: el repositorio es público.

Los avisos salen en la campana de la portada y en «Los chats de todos», solo a quien dirige. Tocar uno abre su chat y lo da por leído (`POST /api/juego/casa/avisos/:id/leido`).

## Agntia Code

Necesita **su propio puente**: otro proceso, con otro usuario del sistema, su carpeta y su llave. El del fundador incluye una terminal con el código y las claves de Agntia, así que nunca se usa como reserva: sin estas dos variables, Agntia Code responde 503 en este espacio.

| Variable | Qué es |
|---|---|
| `CODE_BRIDGE_URL_JUEGO` | Dirección del puente en esta máquina, `http://127.0.0.1:PUERTO`. Distinta de `CODE_BRIDGE_URL` |
| `CODE_BRIDGE_TOKEN_JUEGO` | Su llave. Distinta de `CODE_BRIDGE_TOKEN` |

El programa rechaza una dirección o una llave repetidas, pero no puede saber con qué usuario corre el otro puente: eso se comprueba en el servidor.

## Lo que ve quien dirige

En Drive, «Compartido conmigo», y en las hojas ve lo de quien colabora sin que se lo comparta, y no puede cambiarlo. Al revés, no. Los chats:

Solo quien dirige, y nunca los de otra persona que también dirige: `GET /api/juego/chats` y `GET /api/juego/chats/:persona/:chat`. La otra persona debe saber que se leen.

## Parar

Suspender la empresa `juego` en el panel de empresas corta a todas las personas en la siguiente petición.

Prueba: `tests/juego.test.ts`.

Lo que falta: [Sol World](../pendientes/SOL-WORLD.md).

## Llamada de la familia

- La voz usa la sala del juego (`/api/mundos/sala/FAMILIA`): pasa por el servidor sin guardarse y no sale fuera. Código: `apps/web/src/juego/grupo.ts` y `Llamada.tsx`; servidor, `apps/server/src/juego-grupo.ts`.
- No hay cámara. El retrato se mueve en cada aparato con el sonido que llega.
- Maya y Gonzo solo entran si se les trae. Mientras están, lo que dice cada uno se pasa a texto con el oído propio. Sin ellos no se transcribe nada. Contestar gasta modelo.
- El cuidado del menor (`juego-cuidado.ts`) se mira antes de preguntar al modelo y otra vez en la respuesta.
- Si se juega con la llamada abierta, la partida no manda la voz otra vez.
- Los retratos se guardan en la base de datos del espacio, nunca en el repositorio. Un regalo solo lo ven quien lo deja y quien lo recibe, hasta «Conectar».
