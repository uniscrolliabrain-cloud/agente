# Diseño y cableado

Todo es **propuesto**. No añade otro navegador, otro chat ni otra memoria.

## 1. Las piezas

```mermaid
flowchart TD
  M[Menú morado del juego] --> V[Ventana.tsx]
  V --> A[Marco de Agntia: /?ventana=chat]
  V --> B[Marco de vídeo: YouTube o TikTok]
  V --> C[Visor del navegador]
  A --> S1[Las API de siempre, con tu sesión]
  C --> E[/api/code/estudio: codeDoor/]
  E --> P[Estudio.hacer: turno, permiso y corte]
  I[Agntia Code, por MCP] --> P
  P --> W[apps/worker: Chromium aislado]
  G[Motor del juego] -.sigue en marcha.- V
```

| Contenido | Camino | Por qué ese y no otro |
|---|---|---|
| Agntia | Marco de la misma casa | Con el ancho real sale el diseño de móvil (V12). El teclado queda separado del juego |
| Vídeos | Marco del proveedor | Es el único con sonido e imagen fluida (V11) |
| Webs | Fotos del Chromium del servidor | Muchas webs no se dejan meter en un marco, y la IA tiene que poder manejarlo |

## 2. Archivos

`W` es `apps/web/src/workspaces/world-studio-v1`.

| Archivo | Nuevo o cambia | Qué hace | Ola |
|---|---|---|---|
| `W/live/teclas.ts` | Nuevo | Distingue escribir de jugar | 0 |
| `W/live/GranMundo.tsx`, `open-engine.ts` | Cambian | Soltar teclas; después, casilla del menú y ventana | 0, 1 |
| `apps/server/src/code/estudio/{comandos,estudio}.ts` | Cambian | Turnos, corte y permisos | 0, 4, 5 |
| `apps/worker/src/{server,browser}.ts` | Cambian | Olvidar perfil, tamaño de móvil, JPEG, enlaces | 0, 4 |
| `W/live/ventana/Ventana.tsx` | Nuevo | Marco, pestañas y botones | 1 |
| `W/live/ventana/estado.ts` | Nuevo | Tamaños, sitios y memoria. Sin React, para probarlo | 1 |
| `W/world-studio.css` | Cambia | Bloque nuevo `VENTANA_V1` | 1 |
| `apps/server/src/worlds.ts` | Cambia | `GET /api/mundos/ventana`: si está encendida | 1 |
| `apps/web/src/main.tsx`, `App.tsx` | Cambian | Entrada `?ventana=` | 2 |
| `apps/web/src/lib/ventana-recados.ts` | Nuevo | Recados entre el marco y el juego | 2 |
| `apps/server/src/app.ts`, junto a la línea 816 | Cambia | Quién puede enmarcar la app (V18) | 2 |
| `W/live/ventana/video.ts`, `Video.tsx` | Nuevos | Enlace pegado → reproductor | 3 |
| `W/live/ventana/Web.tsx` | Nuevo | Visor. Usa `estudio/api.ts` | 4, 5 |
| `packages/domain/src/estudio/tipos.ts` | Cambia | Campos nuevos, siempre opcionales | 4, 5 |

`GranMundo.tsx` ya tiene 1.135 líneas: la ventana va en su carpeta y allí solo entra lo justo para montarla.

## 3. La ventana

| Estado | Qué se ve |
|---|---|
| Cerrada | Nada. Es como empieza |
| Bolita | Un botón redondo. Si te necesitan, lleva un punto |
| Panel | Pegada a la derecha, a toda la altura. Tumbado y ordenador |
| Flotante | Suelta y se arrastra. De pie, siempre es esta |
| Grande | Casi toda la pantalla. El mundo sigue detrás |

- Ancho del panel: `clamp(280px, 25vw, 480px)`. En ordenador ancho se estira desde el borde.
- La variable `--gm-ventana` aparta `gm-corner`, `ws-pads`, `gm-prompt`, avisos y globos, igual que `--gm-charla` aparta la palanca.
- En móvil tumbado solo cabe una: abrir la charla del juego encoge la ventana, y al revés.
- No sale en Rodaje, Construir ni con la ficha de un personaje abierta. Se guarda y vuelve.
- El tamaño, el sitio y la última pestaña se guardan en el aparato. **Nunca** la dirección de una web ni lo escrito.
- El 3D no cambia de tamaño: la ventana va encima. Encoger no recarga lo de dentro.
- Piezas de siempre: hoja clara, esquinas de 28, botones redondos de 44.

## 4. Agntia dentro

`main.tsx` ya abre el observador con `?observer=1`. Se añade `?ventana=<pantalla>` igual.

- **Lista cerrada:** `chat`, `agenda`, `tasks`, `drive`, `docs`, `hojas`, `pdf`, `correo`, `libro`. Otra cosa: «Esa pantalla no está aquí». `gaming` nunca: sería el juego dentro del juego.
- **Pinta solo la pantalla.** Sin menús, asistente de voz, llamadas, avisos, instalación ni telón de regalo.
- **Solo vale dentro de un marco de la misma casa.** Abierta suelta, entra la app normal.
- **Un chat, un dueño.** La app de fuera abre en Gaming el chat de Gonzo. El marco abre otro agente y no cambia el «último agente» del aparato. Si es el mismo, el marco no lo abre y lo dice.

Recados, comprobando `origin` y `source`, y con forma cerrada:

| De | Recado | Qué hace |
|---|---|---|
| Marco | `{ v: 1, t: "lista", pantalla }` | Quita el «Abriendo…» |
| Marco | `{ v: 1, t: "titulo", texto }` | Cambia el título |
| Marco | `{ v: 1, t: "fuera" }` | La sesión ha caducado: se cierra |
| Juego | `{ v: 1, t: "ir", pantalla }` | Cambia sin recargar |
| Juego | `{ v: 1, t: "duerme", si }` | Encogida, deja de preguntar al servidor |

Un recado nunca lleva claves, ni pide enviar, borrar o aprobar nada.

## 5. El navegador y el mando

```mermaid
stateDiagram-v2
  [*] --> Tuyo
  Tuyo --> DeLaIA: pulsas «Sigue tú»
  DeLaIA --> Tuyo: tocas la página o «Parar»
  DeLaIA --> TeNecesita: pide entrar, CAPTCHA o un paso
  TeNecesita --> Tuyo: lo coges tú
  TeNecesita --> DeLaIA: dices «sí» a ese paso
  Tuyo --> [*]: cierras y se olvida
```

| Regla | Dónde se cumple |
|---|---|
| Mientras es tuyo, la IA no lee, no fotografía, no toca y no ve la dirección | `comandos.ts` y el resumen que recibe (`Estudio.cuenta`) |
| Tocar la página te da el mando | `Estudio.hacer`, con quien `persona` |
| Tu «parar» no hace cola (V15) | Marca aparte, que `contexto.navega` mira **antes de cada orden** al Chromium. Lo que ya salió puede acabar; se dice |
| La IA nunca se da el mando | Ya es así, con V02 cerrado |
| La contraseña no se guarda ni se enseña a la IA | Campo oculto. Va al Chromium y no queda en versiones, actividad ni registro |

### El freno (V06)

Buscar la palabra «comprar» no basta: un botón puede decir cualquier cosa y la IA puede tocar por coordenadas. Por eso se frena **por tipo de orden**, no por palabras:

| Orden de la IA | De fábrica |
|---|---|
| Leer, bajar, fotografiar | Pasa, si el mando es suyo |
| Abrir otra dirección | Pasa si es la misma web. A otra, pide paso: una dirección también puede sacar datos |
| Tocar, escribir, teclas | Pide paso cada vez |
| Lo mismo en una web que has soltado | Pasa hasta que cierres o pasen 30 minutos |

Un paso guarda sesión, dirección, orden exacta y foto con el punto marcado. Vale una vez y dos minutos. Si la página cambia, caduca. Si no se sabe si se hizo, se dice y **no se repite solo**.

Aun así, soltar a la IA en una web con tu sesión es darle lo que tú puedes hacer allí. La ventana lo dice con esas palabras.

## 6. Interruptores

| Interruptor | De fábrica | Apaga |
|---|---|---|
| `JUEGO_VENTANA=1`, en la app | Apagado | Toda la ventana |
| `JUEGO_VENTANA_PANTALLAS=agntia,video,web` | Vacío | Cada pestaña |
| `ESTUDIO_ENABLED` y `ESTUDIO_NAVEGADOR_*`, ya existen | — | El navegador |

`GET /api/mundos/ventana` contesta `{ enabled, pantallas }`. En Sol World, siempre `false`, decidido en el servidor con `esJuego`. Se registra antes de `/:id`, como `piezas`. Si falla o no contesta, no hay ventana y el juego sigue igual.

## 7. Lo que se descarta

| Idea | Motivo |
|---|---|
| Otro Playwright para el juego | Ya hay dos usos del mismo servicio |
| Usar `/api/browsers` | Es de los chats y no tiene turnos. Unirlos es otra decisión |
| Pintar las pantallas dentro del juego sin marco | V12 y V03 |
| Ver YouTube por el Chromium del servidor | Sin sonido y a saltos |
| Retransmisión de vídeo del navegador | Con JPEG a demanda basta. Se revisa si la puerta 4 no se cumple |
| Disfrazar el navegador para que Google lo acepte | Va contra sus normas y no es fiable |
| Que Laia conduzca | Pide contrato de capacidad y Kernel. Otra campaña |
| Aplicación de Android con WebView propio | Cambia la app entera para esto |
