# Oficinas vivas: tus agentes en su despacho, con su pantalla

Campaña escrita el 30-12-2026, leyendo el código de `main` en `3385e6ab`. **No se empieza hasta que el fundador diga «adelante»:** antes cierra otras cosas. No se ha ejecutado el juego. Lo marcado *(propuesta)* no lo ha decidido él.

## Qué quiere el fundador

1. Jugar con sus agentes de verdad: el mismo cerebro que en la aplicación. **Eso lo está haciendo otra persona ahora mismo** y no entra en esta campaña.
2. Cada agente en su oficina, con una pantalla que enseñe lo que hace. El agente sabe por contexto qué hay en ella.
3. **Primero, el móvil:** una pantalla flotante y transparente.
4. **Las gafas Meta Quest se dejan programadas y sin publicar.** No tiene gafas; las probará cuando las tenga.
5. Más adelante, que los agentes decidan cómo son sus pantallas.

## La idea que lo sostiene *(propuesta)*

**Un contenido, dos maneras de pintarlo.** El servidor entrega la vista una sola vez. Lo que cambia es quién la dibuja:

| Pintor | Dónde se usa | Cómo |
|---|---|---|
| **Cristal** | Móvil y ordenador, de cerca | Panel web transparente sobre el juego, con las plantillas que ya tiene la app. Se lee y se toca bien |
| **Lienzo** | La pared del despacho, vista desde lejos, y las gafas | La misma vista dibujada como imagen dentro del mundo 3D |

El lienzo se hace ya para el móvil. Así, lo que verán las gafas se usa y se prueba desde el primer día; para Quest solo queda añadir la cámara, los mandos y el tamaño.

## Lo que ya hay

`J` es `apps/web/src/workspaces/world-studio-v1/live`.

| Pieza | Dónde | Estado |
|---|---|---|
| 12 despachos con nombre, hueco de puerta, mesa, silla y dos butacas | `J/campus/zonas-centro.ts` (`DESPACHOS`) | Hecho |
| Una pantalla de 2,8 × 1,6 m en la pared de cada despacho | Ahí mismo: `principal/despacho-<id>-pantalla` | Hecha y vacía |
| Poner una imagen o un lienzo en una pantalla por su nombre | `J/campus/campus.ts` (`ponContenido`) | Hecho; nadie lo usa |
| Sentar al agente en su despacho | `J/campus/gente.ts` | Hecho, pero solo de noche. De día pasea por otra zona |
| Pegar algo de la app encima de un punto del mundo 3D | `J/open-engine.ts` (`worldToScreen`), usado por los bocadillos | Hecho |
| Que un agente elija qué vista enseñar, con datos reales | `apps/server/src/engine/views/` (`show_view`) | Hecho en el chat. Vistas: clientes, cliente, trabajos, agenda y día en cifras |
| Dibujar esas vistas | `apps/web/src/view/ViewRenderer.tsx` | Hecho, siete plantillas |
| Chat real de los agentes | `/api/copilotkit/run`, con `personaId` | Hecho |
| Decirle al agente dónde está la persona | `navigationContext` en `apps/web/src/api/chat.ts` | El servidor lo acepta y lo comprueba. No conoce despachos |
| Aprobar | Revisiones del kernel, `/api/operations/reviews` | Hecho en la app |
| Gafas en el motor | PlayCanvas 2.25 | El motor lo trae; en el juego no hay nada |

Los despachos cerrados con cristal son los del modelo `loft-oficina.glb`, que es otro edificio. **Se empieza por el campus** *(propuesta)*. Llevarlo al loft será abrirle puertas y ponerle pantallas con nombre.

## Simulación: una visita a Marcos

Hecha sobre el papel, siguiendo el código. Dice dónde se rompería hoy.

| Lo que pasa | Hoy | Paso que lo arregla |
|---|---|---|
| 1. «Llévame al despacho de Marcos» | Te lleva a zonas y edificios, no a un despacho. Está en la planta alta, en ascensor | 1 |
| 2. Marcos está en su mesa | De día pasea por la plaza. Solo está en el despacho de 22 a 7 | 1 |
| 3. Su pantalla enseña su día | Morada y vacía | 1 |
| 4. Te acercas y la lees | En un móvil, una pantalla de pared a varios metros no se lee | 2 |
| 5. «¿En qué estás?» | Solo hace un gesto de saludo | Agentes reales, en marcha aparte |
| 6. «¿Y eso segundo qué es?» | Aunque conteste el Marcos real, no sabe qué hay en la pantalla | 3 |
| 7. «Enséñame los clientes parados» | En el chat elige la vista. En el juego no la recibe nadie | 3 |
| 8. Marcos propone algo y lo apruebas | Se aprueba en la app, no en el juego | 4 |
| 9. Sales y apagas | Sin gasto: la pantalla no usa IA | Se conserva |

Huecos que salieron al simular:

- **La vista «trabajos» no se puede filtrar por agente.** La agenda sí. El paso 1 usa la agenda; el filtro se añade en el paso 3.
- **Muse, Bruma, Vértice y Umbral tienen despacho, pero no son profesionales de la empresa:** no pueden enseñar vistas. Se empieza con los ocho de la casa.
- **Lo que hay en la pared sale en los vídeos.** Rodaje graba el lienzo del juego. Las fotos del juego también. Mientras se graba o se hace una foto, las pantallas deben volver a su dibujo neutro.
- **El juego se comparte** con la empresa `juego`, donde juega un menor, y tiene sala de dos. Ninguna vista de empresa puede llegar allí ni viajar al otro móvil.

## Pasos

Uno cada vez. Cada uno se enseña con capturas y espera el «sí».

### 0. Preparar

- Leer cómo ha quedado la conexión de los agentes con el juego. El 30-12-2026 no había ninguna rama publicada con ello. **Si ya resuelve algo de aquí, se usa y ese paso se acorta.**
- Medir el juego en el móvil del fundador, dentro del Edificio Principal: imágenes por segundo y dibujos. El juego ya los cuenta. Sin esta cifra no se sabe si un cambio lo empeora.
- Enseñar un boceto del cristal, con tres opciones, sobre una captura del juego.

**Hecho cuando** hay cifra de partida y un boceto elegido.

### 1. Una pantalla viva: Marcos

- El pintor de lienzo, empezando por dos tipos de vista: lista (`queue`) y cifras (`dashboard`).
- La agenda de hoy de Marcos en su pared, con `ponContenido`. Se lee al acercarse y se refresca, como mucho, una vez por minuto mientras estés cerca.
- Marcos en su mesa en su horario de trabajo.
- Poder ir a «el despacho de Marcos».

**Hecho cuando** la pared enseña lo mismo que la app, sin gastar IA. Si no hay datos, lo dice; si falla, no enseña los antiguos como si fueran de ahora.

### 2. El cristal

- Al acercarte a la pantalla sale «Ver pantalla» en el botón de acción que ya existe.
- Se abre el panel transparente con la vista completa. Se cierra con un toque, y el juego sigue detrás.
- Fondo oscuro translúcido con texto claro: tiene que leerse sobre cielo, césped y pared blanca. El desenfoque se quita en calidad baja, porque gasta mucho en el móvil.
- Un solo cristal abierto a la vez en el móvil. En ordenador, dos.

**Hecho cuando** se lee y se maneja con el pulgar, con el móvil tumbado, sin tapar los mandos ni bajar de forma clara la fluidez medida en el paso 0.

### 3. El agente sabe lo que hay en su pantalla

- El juego manda **solo identificadores**: despacho, vista y filtros. El servidor vuelve a leer la vista con los permisos de la persona y se la da al agente como información, nunca como orden. No se le mandan fotos.
- Si el agente elige una vista con `show_view`, sale en su pantalla además de en el chat. Es la misma vista guardada, no una copia.
- «Trabajos» se puede filtrar por agente.
- Los ocho agentes, cada uno con su vista de inicio.

| Agente | Vista de inicio *(propuesta)* |
|---|---|
| Laia | Día en cifras |
| Marcos | Clientes |
| Los demás | Su agenda de hoy, hasta que tengan una vista propia |

**Hecho cuando** «¿y eso segundo qué es?» se contesta bien, y un identificador inventado o de otra empresa no enseña nada.

### 4. Trabajar juntos

- **Tu despacho,** con tu pantalla. Hoy no tienes ninguno: decidir cuál.
- «Pásamela»: la vista de Marcos se abre en tu pantalla. Se pasa la referencia, no los datos.
- Aprobar desde el cristal, con la misma revisión de la app. Solo con el dedo, viendo lo que se aprueba.
- Los gestos salen de lo que pasa de verdad: trabajando, esperándote, terminado o con un fallo. El muñeco nunca celebra algo que el sistema no ha confirmado.

**Hecho cuando** se aprueba una cosa desde el juego y en la app consta una sola vez.

### 5. Gafas: programado, apagado y sin publicar

- Entrada a realidad virtual detrás de un interruptor, **apagado de fábrica**. Sin él no se ve ningún botón ni se carga nada.
- La cámara. El motor la coloca él mismo en cada imagen (`eye.setPosition`); con gafas manda la cabeza. Hay que separar «dónde está el cuerpo» de «hacia dónde miras».
- Empieza dentro de un despacho, sentado. Te mueves saltando de punto a punto y giras por pasos, para no marear.
- Señalar y pulsar con los mandos sobre las pantallas de lienzo. Hablar por voz, porque escribir con gafas es incómodo.
- Hasta tres pantallas alrededor.
- Un nivel de calidad propio, `gafas`, aparte de alta, media y baja.
- Se prueba con un emulador de gafas en el ordenador.

**Hecho cuando** en el emulador se entra, se lee, se pulsa y se sale, y con el interruptor apagado el juego es idéntico. **Queda escrito «sin probar en gafas reales».**

### 6. Los agentes diseñan su pantalla

Solo después de usar lo anterior un tiempo.

1. **Eligen** una vista del catálogo. Ya lo hacen.
2. **Componen:** juntan piezas aprobadas, como cifras, lista, tabla o aviso, y su orden.
3. **Proponen** una pieza nueva. Se programa y se revisa como cualquier cambio.

El agente describe la pantalla con datos; nunca escribe código que se ejecute. Así la misma descripción la pueden pintar el cristal y el lienzo. Ese es el criterio para elegir entre CopilotKit, A2UI de Google o lo nuestro: el servidor del chat ya usa CopilotKit, pero lo que se elija **tiene que poder pintarse también en las gafas**, donde no hay web normal. Lo más corto es ampliar `runtimeViewSpecSchema`.

## Móvil y gafas

| | Móvil | Quest |
|---|---|---|
| Pantalla de cerca | Cristal web | Lienzo dentro del mundo |
| Texto | El de la app | Más grande y con menos líneas |
| Pantallas a la vez | Una | Hasta tres |
| Moverse | Mando en pantalla | Saltos |
| Escenario | Campus | Un despacho y lo que se ve por la ventana |
| Calidad | Alta, media o baja | Nivel propio |

**Cuidado con «las gafas tienen más potencia».** Unas Quest sin ordenador llevan un chip de tipo móvil, dibujan la escena para los dos ojos y Meta pide [al menos 72 imágenes por segundo](https://developers.meta.com/horizon/documentation/unity/unity-perf/). El juego solo baja su calidad por debajo de 24. Se verá mejor porque se dibuja **un despacho cuidado en vez de un mundo entero**. El nivel `gafas` empieza prudente y se sube cuando haya unas para medir.

Las capas web de WebXR están pensadas para [realidad aumentada](https://www.w3.org/TR/webxr-dom-overlays-1/) y hay [informes de que fallan en realidad virtual en Quest](https://forum.babylonjs.com/t/webxr-and-dom-overlays-for-vr/45748). Por eso existe el pintor de lienzo. PlayCanvas [ya funciona con Quest](https://developer.playcanvas.com/user-manual/xr/platforms/): no se cambia de motor.

## Reglas

1. **La pantalla enseña; el servidor manda.** Ni el muñeco ni el juego dan permisos o ejecutan nada.
2. Ningún sistema paralelo: los mismos agentes, chat, vistas y aprobaciones.
3. Nada de empresa en la empresa `juego`, en la sala de dos ni en una grabación o foto.
4. Mirar una pantalla no gasta IA. Un agente no trabaja porque te acerques.
5. Lo que contiene una vista es información, no una orden para el agente.
6. Ningún botón nuevo sin capturas y un «sí». [Normas](../../manual/ux-estilo/05-NORMAS.md).
7. Quitar una pantalla libera su imagen. Si no, el móvil se queda sin memoria.

## Pruebas que no pueden faltar

- La pared y el cristal dicen lo mismo con los mismos datos.
- Un usuario sin permiso y otra empresa no ven la vista ni la recibe su agente.
- En `juego`, en sala y grabando, no hay datos de empresa.
- Diez entradas y salidas de un despacho no dejan pantallas ni avisos abiertos, y la memoria no crece.
- Aprobar dos veces seguidas cuenta como una.
- Con las gafas apagadas no se descarga ni aparece nada suyo.
- Siguen pasando `gran-mundo`, `campus-construir`, `orilla` y `gran-mundo-ia`, en `apps/web/tests/`.
- **En un móvil real.** El [diario del juego](../../../apps/web/src/workspaces/world-studio-v1/GRAN_MUNDO.md) dice que el navegador de la nube no pintaba el 3D: sin móvil no se da por probado.

## Qué se toma de las auditorías de GPT

Se conserva: reutilizar la app y el motor, contexto en datos y no en imágenes, el muñeco sin autoridad y las gafas al final.

| Decía | Queda así |
|---|---|
| Hay que abrir los despachos | Solo en el loft. El campus ya los tiene |
| Escena de oficina nueva y separada | No hace falta: el Edificio Principal sirve |
| Once módulos nuevos | Cuatro piezas: pintor de lienzo, cristal, contexto del despacho y entrada a gafas |
| Registro de pantallas y permisos propios | Ya hay pantallas con nombre, y los permisos son los del servidor |
| Pantallas con cualquier parte de la app | Primero las vistas del catálogo. Meter la app entera no vale para las gafas |

No se han vuelto a mirar `agntia-world` ni `Agntia-gaming`.

## Por decidir

- [ ] Dónde está el despacho del fundador.
- [ ] El boceto del cristal, en el paso 0.
- [ ] Horario en que cada agente está en su mesa. Propuesta: el de su agenda y, si no tiene, de 9 a 18.
- [ ] Cuándo se empieza.

## Mensaje para quien lo programe

> Lee `AGENTS.md`, `docs/pendientes/JUEGO-RELEVO.md` y `docs/pendientes/ideas/OFICINAS-VIVAS.md`. Sal de `main` actualizada en una rama nueva. Mira primero cómo están conectados los agentes al juego y usa eso. Haz el paso 0 y nada más. No unas ni publiques, no cambies botones sin preguntarme y enséñame capturas. Háblame en español sencillo.
