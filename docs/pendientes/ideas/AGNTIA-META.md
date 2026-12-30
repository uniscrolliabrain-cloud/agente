# AgntiaPro para Meta: escritorio espacial y mundo en realidad virtual

Campaña escrita el 30-12-2026. **No se empieza hasta que el fundador diga «adelante».** Se ha leído el código de `agente` (`3385e6ab`), `agntia-world` (`e40d297`) y `Agntia-gaming` (`8c4db0b`); no se ha ejecutado nada. Lo marcado *(propuesta)* no lo ha decidido él.

## Qué es

**Convertir lo que ya hay en una aplicación para las gafas de Meta,** con las pantallas de AgntiaPro alrededor de ti y el mundo de Agntia para entrar en él. **Las pantallas espaciales se construyen y se practican primero dentro del juego, en el móvil.** Lo de Meta queda programado y sin publicar hasta que el fundador tenga las gafas.

No es otro producto. Es la misma AgntiaPro, con los mismos agentes, datos y permisos, vista de otra manera. El fundador lo decidió el 15-12-2026 («esto lo estamos haciendo seguro»): `agntia-world`, `futuro/vision/2026-12-15-ESCRITORIO-ESPACIAL-META.md`.

## Las tres piezas

| Pieza | Qué ves | Con qué se hace |
|---|---|---|
| **1. Práctica en el juego** | En el móvil, dentro del mundo, tus pantallas flotan a tu alrededor, transparentes | El juego de hoy, PlayCanvas |
| **2. Escritorio espacial** | Con las gafas, tu habitación de verdad y las ventanas de AgntiaPro alrededor | Aplicación Android para Meta, con ventanas espaciales |
| **3. Mundo inmersivo** | Con las gafas, estás dentro del campus, en el despacho, con tus agentes | El mismo juego, con WebXR |

Las tres comparten **la mesa espacial**: la lista de qué pantallas tienes abiertas, cuál es la principal y dónde está cada una (delante, izquierda, derecha). Si la dejas de una forma en el móvil, así aparece en las gafas.

## Para qué gafas

| | Meta Quest 3 y 3S | Meta VR Glasses |
|---|---|---|
| Cuándo | Ya a la venta | [Primavera de 2027, 1.299,99 $](https://vr.org/meta-vr-glasses). Sin fecha exacta ni reserva |
| Cómo se maneja | Mandos y manos | [Miras y pellizcas con los dedos](https://developers.meta.com/vr/documentation/iwsdk/guides/get-started-glasses/). [Los mandos se venden aparte](https://www.knoxlabs.com/blogs/articles/meta-vr-glasses-specs-price-release-date) |

**Se diseña para mirar y pellizcar** *(propuesta)*, que es lo de las gafas nuevas. Los mandos se añaden como alternativa. En el móvil se practica igual: el centro de la pantalla es la mirada y el toque es el pellizco.

## Lo que impone Meta

Sacado de sus páginas oficiales con el buscador; desde aquí no se pueden abrir enteras. Volver a mirarlo al empezar la fase 4.

- [Las ventanas espaciales](https://developers.meta.com/vr/documentation/android-apps/meta-vr-layout-sdk/) son para aplicaciones Android hechas con Compose o React Native. Piden Horizon OS v207.
- **Pocas ventanas:** la principal y dos más con React Native. [Meta aconseja diseñar para dos](https://developers.meta.com/vr/design/multi-window-layouts/).
- **[Esas ventanas no pueden ser transparentes](https://developers.meta.com/vr/documentation/android-apps/meta-vr-layout-best-practices/).** El cristal transparente vale en el móvil y dentro del mundo; en el escritorio son opacas.
- El sistema decide el sitio final. La aplicación pide «a la derecha», no una coordenada.
- Deben leerse también a [800 × 500](https://developers.meta.com/vr/documentation/android-apps/whats-new-in-glasses/).
- Una web puede ir dentro de una aplicación Android, pero [la realidad virtual web no funciona ahí dentro](https://turbl.dev/blog/webxr-browser-support): el mundo hay que abrirlo con el navegador de Meta o [empaquetarlo como web inmersiva](https://developers.meta.com/vr/documentation/web/pwa-overview/).
- Dentro del mundo no se pueden usar pantallas web normales: hay [informes de que fallan en Quest](https://forum.babylonjs.com/t/webxr-and-dom-overlays-for-vr/45748). Hay que dibujarlas en 3D.
- Al menos [72 imágenes por segundo](https://developers.meta.com/horizon/documentation/unity/unity-perf/), y dibujando para dos ojos. Más calidad sale de pintar un despacho cuidado, no el mundo entero.

## Lo que ya tenemos

### En `agente`

`J` es `apps/web/src/workspaces/world-studio-v1/live`.

| Pieza | Dónde | Para qué sirve aquí | Qué le falta |
|---|---|---|---|
| Aplicación Android que abre la web | `apps/android` | Base del escritorio espacial, con su firma y su fábrica (`android-app.yml`) | Abre una sola pantalla. No tiene ventanas espaciales |
| Todas las pantallas de AgntiaPro | `apps/web` | El contenido de las ventanas | **No se pueden abrir sueltas:** no tienen dirección propia, solo se llega desde dentro |
| Sesión compartida entre ventanas | `apps/web/src/api/client.ts` | Entrar una vez y que valga para todas | Comprobarlo dentro de la aplicación de Meta |
| Vistas con datos reales que elige el agente | `apps/server/src/engine/views/` (`show_view`) | Que el agente te ponga una pantalla | Solo salen en el chat |
| Dibujar esas vistas | `apps/web/src/view/ViewRenderer.tsx` | Las siete plantillas del cristal | Una versión dibujada en 3D |
| 12 despachos con mesa y pantalla en la pared | `J/campus/zonas-centro.ts` | Primer escenario inmersivo | Las pantallas están vacías |
| Poner una imagen en una pantalla del mundo | `J/campus/campus.ts` (`ponContenido`) | Pintar las pantallas en 3D | Nadie lo usa todavía |
| Pegar algo de la app sobre un punto del mundo | `J/open-engine.ts` (`worldToScreen`) | Los cristales del móvil | Ya no lo usa la charla |
| PlayCanvas 2.25 | `apps/web/package.json` | [Funciona con las gafas de Meta](https://developer.playcanvas.com/user-manual/xr/platforms/) | La cámara la coloca el juego en cada imagen, y con gafas manda la cabeza |

### En `agntia-world`

El código útil ya se trajo a `agente`; de aquí salen las **decisiones**. Nada se reactiva.

- `ESCRITORIO-ESPACIAL-META.md`: Laia delante, Mi Empresa y documentos a la izquierda, operaciones a la derecha y una barra abajo. Con un gesto, del escritorio al mundo.
- `CAMPUS-VR-FORTNITE.md`: una habitación antes que un mundo. Despacho, recepción y sala de reuniones bastan para empezar.
- `conversaciones/2026-12-26-…/09-laia-empresa-habitable-y-sociedad.md`: jugar y que venga un empleado a contarte algo, o sacar el móvil dentro del juego.
- `2026-12-15-percepcion-inmersion-accesibilidad.md`: moverse con gestos ante la cámara del móvil. Queda para después.

Esos documentos hablan de Unreal. El campus ya vive en PlayCanvas, así que **se sigue con PlayCanvas** *(propuesta)*.

### En `Agntia-gaming`

La fábrica de piezas: Blender con plantillas (`casa.py`, `objeto.py`, `muneco.py`), aligerado de modelos y pedidos con visto bueno. Se le encarga el **despacho cuidado** para las gafas, sus muebles y el móvil virtual. Su propio plan llega hasta marzo; estos pedidos entran en su cola, no la adelantan.

## Fases

Cada una se enseña y espera el «sí».

### 0. Tres pruebas pequeñas que deciden el resto

Se tiran después. Son para no construir sobre algo que no funciona.

1. Una pantalla de AgntiaPro dentro de una ventana espacial de Meta, en su simulador: ¿se lee, se toca y mantiene la sesión?
2. El campus abierto en un emulador de gafas: ¿arranca y se ve por los dos ojos?
3. El juego medido en el móvil del fundador, dentro del Edificio Principal.

**Hecho cuando** las tres tienen un sí, un no o un «no se ha podido», con captura.

### 1. La mesa espacial y las ventanas sueltas

- Cada pantalla importante se abre sola con su dirección, sin menú alrededor. Primero cinco: chat con un agente, Mi Empresa, trabajos, agenda y aprobaciones.
- La mesa espacial: qué hay abierto, cuál es la principal y en qué lado va cada una. Guardada por persona y empresa.
- Lo que cambias en una ventana se ve en las demás.

**Hecho cuando** tres ventanas de un navegador normal, puestas una al lado de otra, trabajan como un solo escritorio. Esto ya sirve en ordenador.

### 2. Práctica dentro del juego

Lo primero que usará el fundador.

Diseño elegido el 30 de diciembre de 2026, con la guía «Spatial Agent UX · VR» del fundador. Sustituye a los tres cristales en arco.

- El juego va en un **marco fijo** en el centro. A los lados, dos **cortinas** de cristal curvo que se abren al porcentaje que se quiera, sin paradas: se quedan donde se sueltan. **Hecho en el juego el 30 de diciembre** (`W/live/Cortinas.tsx`). Si no caben, cede la que no se está tocando.
- En el borde curvo, los botones giran como una **rueda**: arriba y abajo gira, tocar usa, mantener o deslizar de lado cambia de herramienta. `gestures.ts` hoy anula el gesto vertical: hay que añadirlo, sin cambiar los otros.
- Dentro de cada cortina, una ventana a toda altura: apps, mapa, construir, misiones, chat con teclado, navegador. Las piezas se arrastran desde la cortina hasta el suelo del juego.
- En oscuro se oscurecen el cristal y los detalles; las ventanas siguen claras.
- El cristal borroso es una copia pequeña del juego, no un desenfoque en vivo: gasta poco y vale también para las gafas.
- Hay una **prueba suelta** fuera del repositorio, «Cortinas espaciales», privada del fundador. Probada en navegador con gráficos por programa; **sin medir en un móvil real ni en gafas**. El 30 de diciembre el fundador pidió pasarla al juego.
- **Siguiente bloque pedido por el fundador:** su aplicación de trabajo de verdad, dentro de una cortina, para jugar y trabajar a la vez. El micro morado ya habla con sus agentes.
- **De lejos** es una imagen dibujada en el 3D; **de cerca**, la pantalla web de verdad. La versión dibujada es la que luego usarán las gafas.
- El móvil de tu personaje enseña el aviso o la aprobación que te espera.

**Hecho cuando** el fundador hace una tarea real, como leer su agenda, hablar con un agente y aprobar algo, sin salir del juego, y el móvil no va claramente peor que en la fase 0.

### 3. Los agentes usan las pantallas

Depende de la conexión de los agentes con el juego, que hace otra persona. El 30-12-2026 no había ninguna rama publicada con ella: mirar primero cómo ha quedado.

- Cada agente, en su despacho y con su pantalla encendida con su trabajo real.
- El agente sabe qué hay en su pantalla y en las que compartes. Se le mandan los datos, no una foto, y el servidor vuelve a comprobar los permisos.
- «Ponme los clientes parados»: sale en la pantalla. «Pásamela»: aparece en tu mesa.
- Tu propio despacho.

**Hecho cuando** «¿y eso segundo qué es?» se contesta bien mirando la pantalla de un agente.

Hallazgos para quien lo programe: los agentes solo se sientan en su despacho de 22 a 7; «trabajos» no se puede filtrar por agente; Muse, Bruma, Vértice y Umbral no pueden enseñar vistas de empresa.

### 4. Aplicación de Meta: el escritorio espacial

- Una versión para Meta de la aplicación Android. La del móvil sigue igual.
- Ventana principal con Laia y dos al lado: Mi Empresa a la izquierda y operaciones a la derecha. Las demás se cambian desde la barra de abajo.
- Dentro de cada ventana, las pantallas sueltas de la fase 1. No se rehace ninguna.
- En un sistema sin ventanas espaciales, todo cabe en una.
- Letra y botones grandes. Hablar en vez de escribir.

**Hecho cuando** en el simulador se entra, se habla con Laia, se cambia una ventana y se aprueba algo.

### 5. Mundo inmersivo

- Un despacho cuidado, con tu mesa de pantallas y un agente delante. Por la ventana se ve el campus.
- La cabeza lleva la cámara. Empiezas sentado, te mueves a saltos y giras por pasos, para no marear.
- Miras y pellizcas; con mandos, apuntas y pulsas.
- Pantallas dibujadas en 3D, las mismas de la fase 2.
- Un nivel de calidad propio, `gafas`.

**Hecho cuando** en el emulador entras, lees tres pantallas, hablas con un agente, apruebas algo y sales. Con el interruptor apagado, el juego es idéntico.

### 6. Unirlo y dejarlo guardado

- Un botón lleva del escritorio al mundo y otro de vuelta, con la misma mesa.
- Dos paquetes firmados y guardados, **sin subirlos a ninguna tienda**.
- Lista de lo que hay que probar el primer día con gafas: lectura, mareo, calor, batería, mirada, pellizco, voz, fluidez y sesión.

**Hecho cuando** otra persona puede instalarlos siguiendo la hoja. Se escribe bien claro: **«sin probar en gafas reales»**.

### 7. Los agentes diseñan sus pantallas

Después de usarlo un tiempo. Hoy eligen una vista; luego juntarán piezas aprobadas, y más tarde propondrán piezas nuevas. Describen la pantalla con datos y nunca con código, para que el móvil, el escritorio y el mundo puedan pintarla. Con ese criterio se elegirá entre CopilotKit, que el chat ya usa, A2UI de Google o ampliar lo nuestro.

## Qué va a la vez y qué espera

| Vía | Fases | Puede empezar |
|---|---|---|
| Pantallas | 1 | Tras la 0 |
| Juego | 2, 3 y 5 | La 2, con la mesa de la fase 1. La 3, cuando estén los agentes |
| Aplicación de Meta | 4 y 6 | La 4, con las ventanas sueltas de la 1 |
| Fábrica de piezas | El despacho y el móvil virtual | Cuando se aprueben sus fotos de referencia |

Dos agentes no tocan `open-engine.ts` a la vez.

## Dónde se prueba sin gafas

| Qué | Dónde | Límite |
|---|---|---|
| Las pantallas y el manejo | El juego, en tu móvil | No da la sensación de profundidad |
| El escritorio espacial | [Simulador de Meta](https://developers.meta.com/vr/documentation/android-apps/spatial-sim-overview/) | Necesita un Mac con chip M o un Windows potente. **No funciona en esta nube** |
| El mundo inmersivo | [Emulador web de Meta](https://developers.meta.com/vr/blog/immersive-web-emulation-runtime-iwer-webxr-meta-quest-developer/) | Falta comprobar que va con PlayCanvas |
| Comodidad, mareo y fluidez de verdad | Solo con gafas | Pendiente |

## Reglas

1. La pantalla enseña; el servidor manda. Ni el muñeco ni las gafas dan permisos.
2. Los mismos agentes, chat, vistas y aprobaciones. Ningún sistema paralelo.
3. Nada de empresa en la empresa `juego`, donde juega un menor, ni en la sala de dos, ni en los vídeos y fotos del juego.
4. Mirar una pantalla no gasta IA.
5. Aprobar pide un gesto claro. Mirar algo un rato nunca aprueba.
6. Lo de Meta va apagado y no se publica.
7. Ningún botón nuevo sin capturas y un «sí». [Normas](../../manual/ux-estilo/05-NORMAS.md).

## Riesgos

| Riesgo | Qué se hace |
|---|---|
| La web no va bien dentro de una ventana de Meta | Lo dice la fase 0. Alternativa: rehacer solo cinco pantallas con React Native |
| Meta cambia sus herramientas antes de primavera | La mesa y las ventanas sueltas no dependen de Meta. Solo se tocarían las fases 4 a 6 |
| El escritorio y el mundo acaban siendo dos aplicaciones | Se acepta. Las une la mesa espacial |
| El móvil no puede con las dos cortinas | Uno vivo y dos dibujados |

## Por decidir

- [ ] ¿Hay un Mac con chip M o un Windows potente? Sin él, la fase 4 se programa pero no se ve.
- [ ] ¿Las tres pantallas de inicio son Laia, Mi Empresa y operaciones?
- [ ] ¿Dónde está el despacho del fundador?
- [ ] Cuándo se empieza.

## Mensaje para quien lo programe

> Lee `AGENTS.md`, `docs/pendientes/JUEGO-RELEVO.md` y `docs/pendientes/ideas/AGNTIA-META.md`. El objetivo es una aplicación para las gafas de Meta con pantallas espaciales, practicadas antes en el juego. Sal de `main` actualizada en una rama nueva. Haz la fase 0 y nada más. No unas ni publiques, no cambies botones sin preguntarme y enséñame capturas. Háblame en español sencillo.
