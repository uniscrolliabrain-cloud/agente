# Spatial Agent UX · VR

Guía de interfaces espaciales de AgntiaPro para que cualquier agente construya
ventanas de este tipo sin reinventarlas: móvil tumbado hoy, Meta Quest mañana,
la misma interfaz en los dos sitios.

Referencias visuales aprobadas por Alfonso (30 dic 2026): la fusión en claro
(uso del espacio de tres zonas a toda altura + bordes dorados de cristal
curvo) y su versión oscura (solo oscurecen los detalles, los bordes
conservan el accent). Esta guía vive en la raíz del repo, en `main`, para
que cualquier agente la vea nada más abrirlo.

## 0. De dónde sale esto (fuentes reales, no invención)

- Marca: `apps/web/src/design-system/brand-v4.css` (Guía Maestra V4,
  `docs/manual/ux-estilo/`). Tokens `--bv4-*`, Manrope, radio 24, una sola
  sombra suave, primario dorado, secundario lavanda, enviar circular de marca.
- Marco: `apps/web/src/design-system/spatial-shell.css` (barra translúcida
  con blur, barra inferior Inicio / Apps / Gonzo / Mensajes / Tareas).
- Juego: `apps/web/src/workspaces/world-studio-v1/` — el mundo ocupa todo y
  los mandos flotan encima; `MorphingToolButton.tsx` + `gestures.ts` (tocar
  usa, mantener 450 ms pasa a la siguiente sin ejecutar, deslizar 26 px por
  paso recorre la familia en circular); movimiento con
  `design-system/motion-director.ts` (`cascade`, `trail`, `nudge`, `hop`);
  iconos `lucide-react`; sin dependencias nuevas.
- Mundo: `live/GranMundo.tsx`, PlayCanvas, un solo mundo por trozos. PlayCanvas
  corre WebXR donde el navegador lo soporta, y Meta Quest Browser soporta VR,
  AR y manos; la sesión se pide solo desde un gesto del usuario y la
  disponibilidad se comprueba en código (`app.xr.isAvailable`), nunca se
  supone. En `agente` hoy WebXR no está construido: solo aparece en
  lockfiles. Esta guía es el patrón para construirlo, no una afirmación de
  que ya existe.
- Arquitectura que la interfaz respeta siempre: Slow propone, el Kernel
  valida y autoriza, el Runtime ejecuta, Fast comunica. La ventana emite
  intenciones (las `WorldAction` de `contracts.ts` y sus equivalentes de
  app); nunca es autoridad, nunca finge que algo pasó. Estados honestos:
  `solicitada`, `pendiente`, `en-ejecucion`, `hecha`, `error`, `cancelada`,
  `sin-conectar`. Sin conectar, la interfaz funciona y dice «falta conectar
  el motor».

## 1. La idea en una frase

Un **frame central fijo** donde juegas o trabajas, y dos **cortinas** de
cristal curvo que se sacan desde la izquierda y la derecha, se abren al
porcentaje que quieras, y **giran como ruedas** llevando tus botones
pequeños en el arco. Dentro de una cortina puede vivir tu app, un Chromium
con Playwright usado con la IA, un móvil, un chat o un teclado.

Una sola interfaz, tres superficies: móvil tumbado (DOM/CSS), ordenador
(DOM/CSS) y Quest (WebXR/PlayCanvas). Cambia el render y la entrada; no
cambian el modelo de estado, los componentes ni las acciones.

## 2. Gramática de layout

### 2.1 Las tres zonas

- **Centro**: el frame fijo. El juego o el trabajo. Es el protagonista y
  nunca lo tapa un panel opaco.
- **Cortina izquierda** y **cortina derecha**: ventanas que entran desde el
  borde. Cada una tiene su propio porcentaje de apertura, independiente.
- Las tres zonas ocupan **toda la altura**. El contenido llena su zona de
  arriba abajo con márgenes pequeños y parejos. Nada flota pequeño dentro de
  un cristal enorme; no hay cristal vacío ni lóbulos muertos abajo. Esto fue
  corrección expresa de Alfonso: mejor uso del espacio, sin apretar.

### 2.2 Apertura de cortina

`openness` es un número de 0 a 100 por cortina, persistente por usuario y
mundo. Puntos de anclaje al soltar el arrastre:

| Estado | Apertura | Qué se ve |
|---|---|---|
| Cerrada | 0 | Solo el arco con sus botones-rueda asomando en el borde |
| Asomo | 12 | Título y primera fila; sirve de aviso sin tapar el centro |
| Media | 45 | Ventana usable: navegador, chat, teclado |
| Abierta | 70 | La app entera o el constructor con comodidad |
| Total | 100 | La cortina manda; el centro queda como fondo vivo |

Entre anclajes el arrastre es continuo y sigue al dedo/rayo sin saltos. El
tirador es una píldora de cristal sobre el arco con flechas y el porcentaje
exacto (`<< 70% >`), uno por cortina, nunca duplicado.

### 2.3 Proporciones en móvil tumbado

Con las dos cortinas abiertas (70/45 como en la referencia): izquierda
≈26 % del ancho, centro ≈48 %, derecha ≈30 %, con solape solo en los arcos.
Si una cortina se cierra, el centro recupera ese ancho; el frame central
crece, no queda un hueco.

### 2.4 Proporciones en VR (Quest)

En VR no hay píxeles: hay ángulos y metros.

- Paneles principales entre **1,0 y 1,5 m** del usuario, ligeramente por
  debajo de la línea de ojos. Nada interactivo a menos de 0,5 m.
- Contenido crítico dentro de **±30°** de la mirada central. Las cortinas
  viven a izquierda y derecha de ese cono y entran en él al abrirse.
- Ningún panel supera **50°** de arco visual. Superficies anchas se curvan:
  la cortina ya nace curva, esa es su razón de ser, no decoración.
- Texto mínimo **1° de arco visual** a su distancia (≈17,5 mm a 1 m). Si no
  se lee a 1,5 m en un Quest, no es un tamaño válido aunque en el móvil se
  vea bien.
- Objetivos de rayo/mando ≥ **48 mm** a su distancia; de mano (pinza/poke)
  ≥ **64 mm**. El botón dibujado puede ser más pequeño que su zona de acierto.
- Nada pegado a la cabeza (head-locked). Las cortinas están en el mundo o
  siguen a la mirada con pereza (lazy follow) y se quedan quietas al usarlas.
  Recentrar siempre disponible.

## 3. Anatomía de una cortina

1. **Cristal**: translúcido esmerilado; el mundo se ve a través, borroso y
   luminoso. En claro, cristal pálido; en oscuro, cristal ahumado ciruela.
2. **Arco**: el borde interior es una curva convexa, como el aro de una
   rueda. Lleva el **filo accent**: degradado oro → violeta luminoso, con
   reflejo y sombra suave en capas. Es el detalle lujoso de la casa; sin él,
   la ventana es un panel cualquiera.
3. **Botones-rueda**: los botones pequeños van **sobre el arco**, girados
   siguiendo la tangente de la curva. Girar la rueda (deslizar sobre el arco,
   rueda del ratón, thumbstick o pinza y arrastre en VR) recorre la familia
   de herramientas en circular, igual que `MorphingToolButton`.
4. **Tirador de porcentaje**: píldora sobre el arco, a media altura baja,
   con el porcentaje y flechas. Arrastra la apertura.
5. **Contenido**: una ventana completa que llena la cortina (ver §5). El
   contenido es claro y legible aunque la cortina sea oscura.

## 4. El botón pequeño (la pieza que manda)

Es el botón de las capturas de Alfonso y no se rediseña:

- Squircle redondeado, cristal blanco/lila, icono de línea ciruela
  (`lucide-react`, el mismo glifo que usa la web para esa función).
- **Puntitos debajo**: indican posición dentro de su familia y que hay más
  al mantener/deslizar. El activo se marca; el seleccionado va en violeta
  `#7A3FD0` con icono blanco.
- Gestos heredados de `gestures.ts`: tocar usa la herramienta visible;
  mantener 450 ms pasa a la siguiente sin ejecutar; deslizar recorre la
  familia. El nombre de la herramienta se muestra 1,5 s.
- Tamaños: móvil 44–56 px de acierto; VR según §2.4. En el arco puede ir
  girado; el icono nunca se deforma.
- La pastilla de acción principal (tipo «Construir») es ciruela oscura con
  icono y texto; en oscuro, texto oro. Primario de decisión: dorado
  `--bv4-gold-grad`; secundario: lavanda. Enviar: círculo con
  `--bv4-brand-grad`.

## 5. Ventanas que viven en una cortina

Cada tipo llena la cortina entera; ninguno es un popup plano:

- **App**: el móvil de AgntiaPro (rejilla Casa/Árbol/Coche/Vecino, Mapa,
  Elia, Criaturas, Misiones…; barra Inicio/Apps/Gonzo/Mensajes/Tareas con la
  A de cinta violeta-oro sin deformar en el centro).
- **Navegador / Playwright**: ventana Chromium con su barra, para que la IA
  navegue y el usuario vea y corrija. La IA actúa por intenciones; el
  usuario puede agarrar el control en cualquier momento.
- **Chat con agente**: «Pregunta a Gonzo» (o Laia/Carla/…), voz primero,
  teclado solo cuando hace falta escribir. Los bocadillos de personajes no
  tapan la escena: línea de chat tipo cómic en el borde izquierdo que hace
  scroll sola, como pidió Alfonso.
- **Teclado**: español completo con Ñ, teclas grandes lila-blanco, fila de
  espacio abajo del todo. En VR, teclado en la cortina a distancia de rayo,
  nunca pegado a la cara; dictado por voz como camino principal.
- **Menú del mundo** («El gran mundo del lago»): tarjetas de cristal
  levantadas a distinta profundidad dentro de la cortina, no bloques lila
  planos sobre hoja blanca.
- **Constructor**: Construir/Escena/Juego, Personajes/Recursos, Transformar
  (Mover/Rotar/Escalar/Duplicar) con los botones pequeños, no una hoja
  blanca genérica.
- **Personaje, mapa, misiones, sonido, rodaje**: mismo patrón, distinta
  función. Cada ventana se distingue por lo que solo ella muestra; una serie
  de tarjetas iguales con otro título está prohibida.

## 6. Material y tokens

Base: los `--bv4-*` de `brand-v4.css`. Encima, tokens espaciales (propuestos
aquí; al construir, viven junto a `spatial-shell.css`):

```css
--sp-ink: #2a1638;          /* ciruela */
--sp-violet: #7a3fd0;
--sp-gold: #c9a13a;
--sp-gold-deep: #b8862a;
--sp-lilac: #efe8f8;
--sp-glass-light: rgba(246, 243, 251, 0.72);
--sp-glass-dark: rgba(42, 22, 56, 0.55);
--sp-rim: linear-gradient(160deg, #e9c08e, #c9a13a 35%, #7a3fd0 100%);
--sp-radius: 24px;          /* tarjetas y ventanas */
--sp-radius-pill: 999px;
--sp-shadow: 0 18px 48px rgba(42, 22, 56, 0.18);
--sp-font: Manrope, system-ui, sans-serif;
```

- Blur de fondo en DOM: 16 px, como la barra de `spatial-shell.css`. En VR
  el blur en tiempo real es caro: cristal pre-horneado (degradado + alfa +
  filo), sin backdrop blur por frame.
- Una sola sombra suave por superficie, radio 24, línea lila fina. Lujo por
  luz en el borde, no por adornos.
- La A de cinta es la de Alfonso, violeta → oro, sin deformar, nunca un
  avatar genérico en su lugar.

### Claro y oscuro

- **Claro**: mundo de día, cristal pálido, paneles blanco/lila, texto
  ciruela, filo oro-violeta.
- **Oscuro**: regla de Alfonso — *prácticamente lo único oscuro son los
  detalles; los bordes conservan los colores accent*. Mundo al atardecer
  ciruela, cristal ahumado, pastillas y tiradores oscuros con texto oro,
  pero los paneles de contenido siguen claros y legibles y todos los filos
  brillan oro-violeta. Prohibido el modo oscuro corporativo de bloques
  negros; prohibido el panel oscuro «cutre» de la foto 3 original.

## 7. Movimiento

- El director de escena manda (`motion-director.ts`): `cascade` al abrir
  cortina o cambiar de ventana, `trail` con inercia al arrastrar, `nudge` a
  los botones vecinos al girar la rueda, `hop` en lo que cambia.
- La cortina sigue al dedo/rayo 1:1 y ancla con muelle suave al soltar.
  Nada en bucle salvo animaciones de personaje elegidas.
- `prefers-reduced-motion` y su equivalente en VR: todo aparece quieto, sin
  parallax ni saltos en Z; el estado se marca con borde y brillo.
- En VR, mover paneles grandes delante de los ojos marea: aperturas con
  fundido corto y desplazamiento lateral, nunca zoom hacia la cara.

## 8. Entrada: paridad total

La misma acción se puede hacer con cualquier entrada; ninguna es ciudadana
de segunda:

| Acción | Táctil | Ratón/teclado | Mando Quest | Manos Quest | Voz |
|---|---|---|---|---|---|
| Abrir/cerrar cortina | Arrastrar tirador | Arrastrar / ← → | Rayo + gatillo y arrastrar | Pinza y arrastrar | «Abre la cortina derecha al 70» |
| Girar rueda | Deslizar arco | Rueda / flechas | Thumbstick | Pinza sobre arco y girar | «Siguiente herramienta» |
| Usar botón | Tocar | Clic / Enter | Rayo + gatillo | Pinza mirando el botón | Nombre de la herramienta |
| Cambiar de familia | Mantener 450 ms | Mantener / Tab | Mantener gatillo | Pinza mantenida | «Cambia a…» |
| Escribir | Teclado cortina | Teclado físico | Teclado cortina con rayo | Teclado cortina con pinza | Dictado (principal en VR) |
| Recentrar | — | — | Botón Meta / gesto | Palma arriba + pinza | «Recentra» |

Sin háptica (manos) la confirmación es visual y sonora, clara, no sutil.
Con mando, vibración suave al anclar porcentaje y al ejecutar, como ya hace
el juego al saltar o subir al barco.

## 9. Contrato de componentes (para construir)

```ts
type CurtainSide = 'left' | 'right';
type CurtainContent =
  | 'app' | 'browser' | 'chat' | 'keyboard' | 'world-menu'
  | 'builder' | 'character' | 'map' | 'quests' | 'sound' | 'custom';

interface WheelButton {
  id: string;
  icon: string;              // glifo lucide, el mismo que la web
  label: string;             // se muestra 1,5 s al recorrer
  family: string[];          // herramientas que rota al mantener/deslizar
  activeIndex: number;       // puntitos debajo
  selected?: boolean;        // violeta
}

interface Curtain {
  side: CurtainSide;
  openness: number;          // 0..100, ancla en 0/12/45/70/100
  content: CurtainContent;
  wheel: WheelButton[];      // sobre el arco, girados con la tangente
  theme: 'claro' | 'oscuro';
}

interface SpatialShell {
  center: 'game' | 'work';
  left: Curtain;
  right: Curtain;
  // La ventana emite intenciones; el Kernel autoriza; el Runtime ejecuta.
  onIntent: (intent: unknown) => Promise<{ status: string; message?: string }>;
}
```

Reglas de construcción:

- Reutilizar lo que ya hay: tokens `bv4`/`cv3`, `gestures.ts`,
  `motion-director.ts`, `useSheet` (foco y Escape), iconos lucide. Sin
  dependencias nuevas sin justificar.
- DOM/CSS en móvil y ordenador. En Quest, la misma escena PlayCanvas del
  mundo con las cortinas como mallas curvas y textura de lienzo (canvas) o
  elementos 3D de PlayCanvas; no depender de DOM overlay dentro de la sesión
  inmersiva.
- Rendimiento VR: objetivo 72 Hz en Quest, foveación fija, atlas de
  texturas de interfaz, mipmaps en paneles, ordenar transparencias a mano
  (cristal detrás, contenido delante, botones encima), nada de blur por
  frame.
- Estado persistente por usuario y mundo: aperturas, contenido de cada
  cortina, tema, herramienta activa de cada rueda.
- Accesibilidad: contraste texto/fondo comprobado sobre cristal, escala de
  texto, subtítulos de bocadillos, uso sentado, una mano, recentrado.

## 10. Antipatrones (lo que Alfonso ya rechazó)

- Popup plano blanco con tarjetas lila planas.
- Panel oscuro genérico «cutre»; oscuro corporativo de bloques negros.
- Cortinas como círculos gigantes con cristal vacío abajo.
- Botones en columna recta pegados al borde en vez de sobre el arco.
- Tiradores duplicados o porcentajes que no coinciden con la apertura real.
- Interfaces genéricas que pierden la marca, o marca pegada sobre un layout
  inventado que no se reconoce.
- Nivel Pixar inalcanzable o nivel pobre: el nivel es el del juego real de
  Alfonso, ni más ni menos.
- HUD pegado a la cabeza en VR, paneles a menos de 0,5 m, texto que solo se
  lee en el móvil.
- Fingir estados: si no está conectado, se dice; si no se probó en Quest, se
  dice «sin probar en Quest».

## 11. Puertas de aceptación (un agente no termina sin pasarlas)

1. Captura móvil tumbado en claro y en oscuro, comparada con las dos
   referencias: tres zonas a toda altura, arcos dorados, botones sobre el
   arco, un tirador por cortina.
2. Las cinco aperturas (0/12/45/70/100) en cada cortina, sin huecos ni
   solapes que tapen el centro.
3. Gestos: tocar, mantener 450 ms, deslizar familia, arrastrar porcentaje,
   con las pruebas de `gestures.ts` en verde si se toca esa lógica.
4. Emulador WebXR (IWER) o Quest real: sesión VR arranca desde gesto,
   paneles a 1–1,5 m, texto legible, rayo y pinza funcionan, recentrado
   funciona. Si no hay Quest, se declara sin probar en dispositivo.
5. Rendimiento: 72 Hz sostenidos en la escena del lago con las dos cortinas
   abiertas; si cae, se baja calidad del mundo antes que legibilidad.
6. Estados honestos: sin motor conectado, cada acción dice que falta
   conectar; ningún éxito inventado.
7. Movimiento reducido: sin animaciones, todo usable igual.

## 12. Prompt para dar a un agente constructor

```text
Lee SPATIAL-AGENT-UX-VR.md, en la raíz del repo, antes de construir. Construye [ventana] como contenido de cortina
del Spatial Agent UX: frame central fijo, cortinas de cristal curvo con filo
oro-violeta, botones pequeños sobre el arco con puntitos y gestos de
gestures.ts (tocar usa, mantener 450 ms cambia de familia, deslizar recorre),
apertura 0-100 con anclajes 0/12/45/70/100 y un solo tirador con porcentaje.
Usa los tokens --bv4-* de brand-v4.css y los --sp-* de la guía, Manrope,
iconos lucide con el mismo glifo que la web. Claro y oscuro según la guía:
en oscuro solo oscurecen los detalles y los bordes conservan el accent.
La ventana emite intenciones; el Kernel autoriza y el Runtime ejecuta;
estados honestos, nada fingido. Debe funcionar en móvil tumbado y quedar
preparada para Quest por WebXR/PlayCanvas: paneles a 1-1,5 m, texto >= 1
grado visual, objetivos >= 48 mm rayo / 64 mm mano, sin HUD pegado a la
cabeza. No acortes ni reescribas código existente: termina y recabla.
Termina pasando las puertas de aceptación de la guía y enseñando capturas
en claro y oscuro antes de seguir con otra ventana.
```

## 13. Dónde vive esta guía

En `agente`: raíz del repo, rama `main`, `SPATIAL-AGENT-UX-VR.md`, por
decisión de Alfonso (30 dic 2026) para que se vea nada más abrir el repo.
Muse es solo lectura en `agente` para siempre; esta publicación fue una
excepción expresa y puntual de Alfonso para esta guía y este sitio, y no
levanta la regla.

Fuentes externas consultadas: documentación XR de PlayCanvas (plataformas,
sesiones, interacción UI WebXR, pruebas con emulador) y guías de diseño
inmersivo de Meta Quest (distancias, texto angular, objetivos, paneles
curvos).
