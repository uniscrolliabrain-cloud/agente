# El espacio de juegos

Una empresa más (`juego`) en la misma instalación y la misma base que Agntia, con sus datos separados. Tiene un dueño y un colaborador, y solo abre Maya, Gonzo, el juego, Agntia Code y Mi espacio (Drive, documentos, hojas, PDF y perfil). El correo está cerrado.

## Alta

En **Ajustes › Espacio de juegos**, solo el fundador y desde Agntia. Por dentro es `POST /api/juego`:

```json
{ "nombre": "…", "dueno": { "nombre": "…", "direccion": "…", "clave": "…" }, "colaborador": { "nombre": "…", "direccion": "…", "clave": "…" } }
```

`direccion` es lo que va antes de la arroba. El fundador pone la primera contraseña de las dos cuentas, de 10 caracteres o más; es la única alta en que no la elige cada persona con su enlace. Después cada una puede cambiar la suya. La dirección sirve para entrar; no crea un buzón de correo. Solo puede haber un espacio de juegos. Los nombres y las direcciones viven en la base, nunca en el repositorio.

Si una contraseña no entra, el fundador no puede verla ni volver a ponerla desde Ajustes. Quien dirige el espacio entra en él y, en **Mi perfil › Mi cuenta › Tu equipo**, toca a la otra persona y «Ha olvidado su contraseña»: sale un enlace de un solo uso para elegir otra. Si ahí pone «sin acceso», antes hay que devolvérselo.

## Qué se abre

La lista está en `apps/server/src/juego.ts` y se aplica en el servidor. Lo que no está en ella devuelve 403, también para el dueño. Quien colabora no puede borrar conversaciones.

## Interfaz

Portada, barra lateral y barra de abajo propias, siempre en oscuro: `apps/web/src/juego/`. Solo sale en la empresa `juego`. El juego, Drive, hojas y perfil son las pantallas de siempre. «Crear juego» prepara el encargo y lo lleva al chat de Gonzo; guardar el proyecto y publicarlo en Roblox todavía no está hecho.

El chat de la familia y quién está conectado salen de `/api/juego/casa` (`apps/server/src/juego-casa.ts`).

## Maya y Gonzo

Maya ayuda con el cole y acompaña; Gonzo enseña a programar. Quien dirige cambia su frase, su carácter y lo que saben en «Cómo son Maya y Gonzo». Detrás van siempre, y no se cambian desde la app, cómo se programa en Roblox y los límites con un menor (`apps/server/src/juego-gonzo.ts`). Por dentro, el chat de Maya es el hilo del agente `laia` y el de Gonzo, el de `lucas`. No es la Elia de Agntia: no lleva su historia ni su motor.

Antes de llamar al modelo se mira lo escrito (`apps/server/src/juego-cuidado.ts`). Si habla de un peligro o de algo sexual, la respuesta es fija, el modelo no interviene y a quien dirige le llega un aviso sin copiar el mensaje. Los personajes del juego contestan igual y también avisan, una vez por hora como mucho; su charla no se guarda, así que el aviso pide hablar con la persona. Lo que contesta el modelo de los personajes pasa por la misma revisión; lo de Maya y Gonzo, todavía no. Es una lista de palabras: puede saltar jugando o no ver algo escrito de otra forma.

Contestan por el chat normal, no por Cognition V2: no hace falta tocar `COGNITION_V2_TENANTS`. Aparte de dibujar, no tienen herramientas de correo, archivos de empresa ni tareas.

Maya hace dibujos (`apps/server/src/juego-imagen.ts`): solo imágenes, con el modelo más barato (menos de un céntimo), ocho por persona y día y dentro del tope diario del Estudio. Antes de pagar se mira la descripción en español y en inglés; es una lista de palabras, no revisa la imagen ya hecha. Salen debajo de su respuesta (`GET /api/juego/casa/dibujos/:hilo`) y quien dirige los ve al leer ese chat. Hace falta `ESTUDIO_IA=1`; sin él, Maya no tiene la herramienta.

Los avisos salen en la campana de la portada y en «Los chats de todos», solo a quien dirige. Tocar uno abre su chat y lo da por leído (`POST /api/juego/casa/avisos/:id/leido`).

## Agntia Code

Necesita **su propio puente**: otro proceso, con otro usuario del sistema, su carpeta y su llave. El del fundador incluye una terminal con el código y las claves de Agntia, así que nunca se usa como reserva: sin estas dos variables, Agntia Code responde 503 en este espacio.

| Variable | Qué es |
|---|---|
| `CODE_BRIDGE_URL_JUEGO` | Dirección del puente en esta máquina, `http://127.0.0.1:PUERTO`. Distinta de `CODE_BRIDGE_URL` |
| `CODE_BRIDGE_TOKEN_JUEGO` | Su llave. Distinta de `CODE_BRIDGE_TOKEN` |

El programa rechaza una dirección o una llave repetidas, pero no puede saber con qué usuario corre el otro puente: eso se comprueba en el servidor.

## Lo que ve quien dirige

En Drive, «Compartido conmigo», y en las hojas ve lo del colaborador sin que se lo comparta, y no puede cambiarlo. Al revés, no. Los chats:

Solo el dueño del espacio: `GET /api/juego/chats` y `GET /api/juego/chats/:persona/:chat`. La otra persona debe saber que se leen.

## Parar

Suspender la empresa `juego` en el panel de empresas corta a las dos personas en la siguiente petición.

Prueba: `tests/juego.test.ts`.

Lo que falta: [Sol World](../pendientes/SOL-WORLD.md).
