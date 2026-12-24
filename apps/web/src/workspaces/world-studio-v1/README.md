# Agntia World Studio (Lucas) · guía de conexión

Interfaz del estudio de mundos. Se abre desde **Gaming** en el menú lateral. No toca el chat ni el servidor.
Sin conectar nada, funciona la interfaz y cada acción dice «falta conectar el motor». Nunca da por hecho algo que no ha pasado.

## Verla
- Laboratorio: `pnpm --filter @agente/ui-lab dev` y abrir `/?embed=1&view=lucas-world-studio&tema=oscuro` (o `claro`).
- En la app: menú lateral, **Gaming** (vista `gaming`). Se monta sin propiedades en `apps/web/src/config/visual-composition.tsx`: ahí se conectan las de abajo.

```tsx
<WorldStudioWorkspace
  onAction={(accion) => miBackend(accion)}      // devuelve { status, message? }
  onAskLucas={(texto) => { /* envío a tu chat */ }}
  onOpenLucas={() => { /* abre su conversación */ }}
  onVoice={() => {}} lucasBusy={false}
  renderer={MiMotor} rendererState="listo" persistence="guardado"
  worlds={mundos} scene={escena} assets={catalogo}
/>
```

## Archivos
| Archivo | Qué es |
|---|---|
| `contracts.ts` | Tipos: mundo, escena, entidad, recurso, personaje, cerebro, cámara, acciones, estados y propiedades |
| `WorldStudioWorkspace.tsx` | Pantalla completa y única salida de acciones (`act`) |
| `MorphingToolButton.tsx` + `gestures.ts` | Botón que se transforma. La lógica de gestos es pura y tiene pruebas |
| `tools.ts` | Familias de herramientas y cuáles salen según lo seleccionado |
| `WorldViewport.tsx` | `PhotoRenderer`, vista previa con la foto de referencia |
| `SidePanel.tsx` | Menú derecho: Construir, Escena y Juego |
| `CharacterPage.tsx` + `Avatar3D.tsx` | Taller de personajes y cerebro del personaje (no el de Lucas) |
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
| Deslizar el mundo | Mueve la foto; al llegar al borde cambia de pantalla |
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
Un renderer es un componente que acepta `RendererProps`. Debe llamar a `onSelect` y `onCamera`. `box` es la caja proyectada de cada entidad, de 0 a 1. Si el motor usa el arrastre lateral para girar la cámara, no debe llamar a `onSpareDrag`; las pantallas se cambian entonces con las pestañas.

## Qué funciona hoy
- **De verdad:** gestos, menú derecho, pantallas, selección sobre la foto, zoom y desplazamiento, muñeco con colores, ropa y animaciones, hora, luz y clima como filtro de la foto, modo jugar con joystick que pasea la vista, viñeta con lo que escribes.
- **Solo emite la acción:** mover, rotar, escalar, duplicar, eliminar, pintar, colocar, importar, terreno, guardar, compartir, gravedad, jugadores, usar.
- **Sin conectar:** motor, guardado, catálogo, envío a Lucas y micrófono. Los borradores viven en memoria y se pierden al recargar.

Los ejes de colores de la cafetería forman parte de la foto; no son manipuladores.

## Pruebas
`npx tsx --test apps/web/tests/world-studio.test.ts`
