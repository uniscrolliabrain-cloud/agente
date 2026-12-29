# El espacio de juegos

Una empresa más (`juego`) en la misma instalación y la misma base que Agntia, con sus datos separados. Tiene un dueño y un colaborador, y solo abre Gonzo, el juego y Agntia Code.

## Alta

`POST /api/juego`, solo el fundador y desde Agntia:

```json
{ "nombre": "…", "dueno": { "nombre": "…", "direccion": "…" }, "colaborador": { "nombre": "…", "direccion": "…" } }
```

`direccion` es lo que va antes de la arroba. Devuelve un enlace de un solo uso por persona, que vale 72 horas: al abrirlo, cada una pone su contraseña. La dirección sirve para entrar; no crea un buzón de correo. Solo puede haber un espacio de juegos. Los nombres y las direcciones viven en la base, nunca en el repositorio.

## Qué se abre

La lista está en `apps/server/src/juego.ts` y se aplica en el servidor. Lo que no está en ella devuelve 403, también para el dueño. Quien colabora no puede borrar conversaciones.

## Gonzo

Su papel está en `apps/server/src/juego-gonzo.ts`. Contesta por el chat normal, no por Cognition V2: no hace falta tocar `COGNITION_V2_TENANTS`. No tiene herramientas de correo, archivos de empresa ni tareas.

## Agntia Code

Necesita **su propio puente**: otro proceso, con otro usuario del sistema, su carpeta y su llave. El del fundador incluye una terminal con el código y las claves de Agntia, así que nunca se usa como reserva: sin estas dos variables, Agntia Code responde 503 en este espacio.

| Variable | Qué es |
|---|---|
| `CODE_BRIDGE_URL_JUEGO` | Dirección del puente en esta máquina, `http://127.0.0.1:PUERTO`. Distinta de `CODE_BRIDGE_URL` |
| `CODE_BRIDGE_TOKEN_JUEGO` | Su llave. Distinta de `CODE_BRIDGE_TOKEN` |

El programa rechaza una dirección o una llave repetidas, pero no puede saber con qué usuario corre el otro puente: eso se comprueba en el servidor.

## Ver los chats

Solo el dueño del espacio: `GET /api/juego/chats` y `GET /api/juego/chats/:persona/:chat`. La otra persona debe saber que se leen.

## Parar

Suspender la empresa `juego` en el panel de empresas corta a las dos personas en la siguiente petición.

Prueba: `tests/juego.test.ts`.
