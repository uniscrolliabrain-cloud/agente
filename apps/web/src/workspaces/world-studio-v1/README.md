# Agntia World Studio (Gonzo) · guía de conexión

Interfaz del estudio de mundos. Se abre desde **Gaming** en el menú lateral. No toca el chat ni el servidor.
Sin conectar nada, funciona la interfaz y cada acción dice «falta conectar el motor». Nunca da por hecho algo que no ha pasado.

## Verla
- Laboratorio: `pnpm --filter @agente/ui-lab dev` y abrir `/?embed=1&view=lucas-world-studio&tema=oscuro` (o `claro`).
- En la app: menú lateral, **Gaming** (vista `gaming`). Se monta sin propiedades en `apps/web/src/config/visual-composition.tsx`: ahí se conectan las de abajo.

```tsx
<WorldStudioWorkspace
  onAction={(accion) => miBackend(accion)}      // devuelve { status, message? }
  onVoice={() => {}}                            // micrófono del modo jugar
  renderer={MiMotor} rendererState="listo" persistence="guardado"
  worlds={mundos} scene={escena} assets={catalogo}
/>
```

## Distribución
El mundo ocupa todo el espacio y los mandos flotan encima. En el móvil se oculta la barra superior de la app; quedan la barra inferior y el menú lateral deslizando desde la izquierda. No hay barra de Lucas: se habla con él desde el botón de IA de la app. Nombre del mundo, guardar y compartir están en el menú derecho, en Juego. Al jugar, ocupa la pantalla entera.

Con la hoja del chat abierta en el móvil, el estudio se queda con el hueco libre (`useCovered.ts` mide `.mobile-chat-sheet` y no la modifica). En ordenador el chat va al lado y el estudio se estrecha. Según el alto que quede, se ocultan primero la ficha y los nombres, y después el carrusel y la cámara.

Probar siempre también con la versión compilada: la demo junta todos los estilos del laboratorio en uno y puede cambiar márgenes.

## Archivos
| Archivo | Qué es |
|---|---|
| `contracts.ts` | Tipos: mundo, escena, entidad, recurso, personaje, cerebro, cámara, acciones, estados y propiedades |
| `WorldStudioWorkspace.tsx` | Pantalla completa y única salida de acciones (`act`) |
| `MorphingToolButton.tsx` + `gestures.ts` | Botón que se transforma. La lógica de gestos es pura y tiene pruebas |
| `tools.ts` | Familias de herramientas y cuáles salen según lo seleccionado |
| `WorldViewport.tsx` | `PhotoRenderer`, vista previa con la foto de referencia |
| `SidePanel.tsx` | Menú derecho: Construir, Escena y Juego |
| `CharacterPage.tsx` + `Avatar3D.tsx` | Taller de personajes y cerebro del personaje (no el de Gonzo) |
| `AssetViews.tsx` | Carrusel, biblioteca y ficha de recurso |
| `PlayMode.tsx` | Joystick, hablar, usar y volver |
| `fixtures.ts`, `assets/` | **Datos e imágenes de ejemplo.** Se sustituyen con las propiedades |

Reutilizado de la app: tokens `cv3`, foco y Escape de `agenda-v1/useSheet`, iconos `lucide-react`. Sin dependencias nuevas.

## Gestos
| Gesto | Resultado |
|---|---|
| Tocar un botón | Usa la herramienta visible |
| Mantener 450 ms | Pasa a la siguiente, sin ejecutar |
| Deslizar (26 px por paso) | Recorre la familia, circular |
| Flechas izquierda y derecha | Lo mismo con teclado |
| Deslizar el mundo | Mueve la foto; al llegar al borde cambia de pantalla. La franja izquierda abre el menú de la app |
| Deslizar el menú derecho | Lo guarda |
| Mantener una pieza del carrusel | Abre sus variantes |

El nombre de la herramienta dura 1,5 s. Los gestos de los botones no llegan al menú lateral de la app ni a la cámara.

## Movimiento
Usa el reloj del director de escena (`design-system/motion-director.ts`): mismo paso, curva y desenfoque. El director lleva la entrada y la salida de la pantalla; `data-mo-own` le dice que el interior lo mueve `motion.ts`:
- `cascade` / `useCascade`: piezas en dominó al abrir el menú, cambiar de pantalla, sección, categoría, selección u hoja.
- `trail`: inercia al pasar de pantalla con el dedo. `nudge`: empuje a las piezas vecinas. `hop`: salto de lo que cambia.

Nada queda en bucle salvo las animaciones del personaje que se elijan. Con «reducir movimiento» todo aparece quieto.

## Acciones que emite (`WorldAction`)
`entity.select`, `entity.transform`, `entity.duplicate`, `entity.delete`, `entity.look`, `asset.place`, `asset.import`, `terrain.edit`, `character.save`, `scene.settings`, `camera.set`, `world.open`, `world.create`, `world.save`, `world.share`, `mode.set`, `player.move`, `player.interact`, `player.say`.

`onAction` puede ser asíncrona y devolver `solicitada`, `pendiente`, `en-ejecucion`, `hecha`, `error`, `cancelada` o `sin-conectar`. Lo que pida Lucas por conversación debería producir estas mismas acciones, para no tener dos formas de cambiar un color. Si no devuelve nada, solo se muestra el nombre de la acción.
`entity.transform` hoy avisa de la herramienta elegida; el movimiento continuo debe resolverse dentro del renderer, no con un workflow remoto. `player.move` llega en cada movimiento del joystick: conviene leerlo en local.

## Conectar el motor
Un renderer es un componente que acepta `RendererProps`. Debe llamar a `onSelect` y `onCamera`. `box` es la caja proyectada de cada entidad, de 0 a 1. Si el motor usa el arrastre lateral para girar la cámara, no debe llamar a `onSpareDrag`; a Personajes y Recursos se entra entonces por el menú derecho.

## Qué funciona hoy (MUNDO_3D_V1)
Gaming abre `live/WorldStudio.tsx`: el mismo estudio con un mundo de verdad detrás.
- `live/doc.ts`: el documento del mundo (`packages/domain/src/world-doc.ts`), cambios puros y deshacer. `live/engine.ts`: PlayCanvas, se descarga aparte y solo pinta cuando algo cambia. `live/LiveRenderer.tsx`: dedos, nombres y viñetas. `live/doll.ts`: el muñeco de Personajes en 3D.
- Piezas: `starter/` (57 de KayKit, CC0) van en la app; las del World Computer llegan por `/api/mundos/piezas` si responde (`WORLD_ASSETS_URL`, por defecto `http://127.0.0.1:8810`).
- Se guarda solo en `/api/mundos`; en la demo, en el navegador. Compartido: lo edita todo el equipo; si dos cambian a la vez, gana el primero y al otro se le avisa.
- Jugar: joystick, choques, saltar, hablar con vecinos y conducir. Los vecinos siguen rutinas. El micrófono abre la llamada con quien esté en el chat.
- Sin WebGL se queda la foto de antes (`PhotoRenderer`).
- **Falta:** cerebro con IA de los vecinos (se guarda, aún no conversa), que Gonzo construya desde el chat, varios jugadores a la vez y sonido. «Gravedad» solo cambia el salto; «Jugadores» solo se guarda.

## Pruebas
`npx tsx --test apps/web/tests/world-studio.test.ts apps/web/tests/mundo-3d.test.ts apps/web/tests/gran-mundo.test.ts tests/mundos.test.ts`

## El gran mundo del lago y el bosque (GRAN_MUNDO_V2)
Hay **un solo mundo**: al entrar en Gaming se abre el gran mundo por trozos (documento v2, semilla fija). Se crea solo si no existe; «Crear mundo» en Tus mundos crea otra partida del mismo gran mundo. Los mundos antiguos (v1) se convierten al gran mundo al abrirlos y se guardan ya como v2: se construyen y se juegan en el mismo sitio. Se juega en la misma pantalla, con PlayCanvas y el muñeco de siempre.
- Fase 2: trepar árboles gigantes hasta su copa, una tirolina de 222 m desde el mirador, tres caminos de colores que se encienden al pisarlos y el bosque de setas que rebotan y plantas de luz.
- `packages/domain/src/world-doc.ts`: `bigDocSchema` (v2: semilla, ajustes, `built`, `cut`); `storedWorldDocSchema` acepta v1 y v2; `toBigDoc` convierte un mundo v1.
- `live/worldgen.ts`: terreno por semilla de 4 × 4 km en 40 × 40 trozos de 100 m (prado, lago de unos 1,5 km², isla de unos 800 m con bosque mágico de cinco zonas y unos 160 árboles gigantes, muelle, mapa lejano). `live/streaming.ts`: qué trozos se piden, cuáles antes según la dirección y cuáles se sueltan.
- `live/open-engine.ts`: trozos con tres niveles de detalle y culling, instancing para hierba, flores, juncos y conchas, agua, muelle, barca, jugador (andar, correr, saltar, nadar), botón único según lo que tengas delante, contador de imágenes por segundo y calidad automática o a mano.
- `live/GranMundo.tsx`: pantalla y guardado (solo se guarda lo que cambia: `built`, `cut`, `quests` y `done`).
- Fase 3: **construir dentro del mismo mundo** (catálogo propio `build-catalog.ts`, panel Construir, mover, girar, tamaño, quitar y deshacer), **sonido** (librería de efectos sintetizados e inteligencia sonora `sound-rules.ts`, música de ambiente propia, pistas subidas en `sound.ts`), **voces** propias del servidor para los personajes (`voices.ts`, `/api/mundos/voces` y `/habla`), **mastermind** y personajes MCP con RAG, memoria y capacidades (`characters.ts`, `/personaje`), **sala de dos jugadores** con voz WebRTC y estado compartido (`coop.ts`, `/sala/:code`, `game-room.ts`) y **misiones, escapes y búsquedas del tesoro** (`quests.ts`).
- Detalle de lo hecho, lo que falta y las licencias: [GRAN_MUNDO.md](GRAN_MUNDO.md).
- **Falta:** modelos descargados, animaciones, criaturas, tribu, poblado, historia, Gonzo, y más pruebas en móvil real, con cascos y entre dos aparatos.

## Gonzo y el chat (GONZO_CHAT_V1)

Gaming es la casa de Gonzo. No hay otro chat: es el de siempre, con su propia conversación.

- Se abre desde el menú, desde su ficha («Hablar con Gonzo») o cuando cualquier profesional te pasa con él: manda el aviso `agntia.interlocutor.v1` del servidor, no el texto del mensaje.
- En Gaming el botón pone «Gonzo» y la pestaña abre su conversación. Al salir vuelve la que había. Si Gonzo te pasa con otra persona, sigues con ella en el chat completo.
- `studio-chat.ts` decide (sin efectos, con pruebas en `apps/web/tests/studio-chat.test.ts`) y `useStudioChat.ts` lo aplica. Una respuesta en curso nunca se corta.
- Su identidad sigue siendo `agntia-lucas`: conserva permisos, voz, modelo e historia. El nombre sale de `work-name.ts` en el servidor; «pásame con Lucas» también funciona.
