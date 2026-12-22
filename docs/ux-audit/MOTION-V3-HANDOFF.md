# MOTION V3 — Handoff para subir el movimiento de AgntiaPro a nivel cinematográfico

**Estado: ejecutado.** Ver `apps/web/src/design-system/motion-director.ts`, `motion-boot.ts` y `motion-v1.css`. Pendiente: validar la fluidez en el móvil del responsable.

Instrucción temporal de trabajo (no es manual canónico). Rama de trabajo: `main`
(el responsable autoriza commit y push directo a `main`, sin PR). Base: `24be0c7b6`.

## 1. Qué quiere el responsable (palabras suyas)

> «Subir el nivel de las pantallas a nivel animaciones, transiciones, cascadas y
> elementos sutiles, elegantes, cinematográficos y orquestados para llegar a nivel
> ultrapro sin complicarnos demasiado.»
>
> «Que siempre lo nuevo entre blurry y se materialice en un zoom in leve y al irse
> igual se va en zoom out, se vuelve blurry y desaparece. Le falta que respire, un
> poco etéreo pero lujoso, elegante, minimalista y más cinematográfico.»

Objetivo de esta v3: **«a lo bestia» en calidad, no en cantidad**. Más dirección
(qué se mira primero), menos niebla general. Claro y oscuro. Todas las pantallas.

## 2. Contexto del producto

- App web personal (Vite + React + TS) en `apps/web`, servida en el móvil Android
  del responsable (Termux, `http://127.0.0.1:5173`). Se usa sobre todo en móvil
  (390 px). **El rendimiento en un Android medio importa.**
- Estética aprobada (no cambiar): Manrope; texto ciruela, nunca negro puro;
  acento morado; degradado morado→oro solo en la acción principal; claro con
  rellenos lila suaves y tarjetas blancas; oscuro gris tipo Spotify, radio 14 px,
  botones píldora. Tokens `--cv3-*` en `apps/web/src/design-system/claro-v3.css`.
- **Prohibido el lenguaje técnico** en cualquier texto visible.

## 3. Canon de movimiento (fuente: repo `uniscrolliabrain-cloud/agntia-iamotion`)

`knowledge/agntia-aesthetic/CANON.md` y `src/factory/graphics/editorial-motion.ts`:

- Respuesta 120–200 ms · paneles 200–350 ms · aparición 500–680 ms · cascada 35–85 ms.
- Curvas `cubic-bezier(.22,1,.36,1)` y `cubic-bezier(.2,.8,.2,1)`.
- «Reposo editorial, transición selectiva, retorno sereno». **Nada infinito.**
- Revelado editorial de texto: por grupos/palabras, opacidad 0→1, pequeño
  desplazamiento en em → 0, desenfoque ≤ 8 px → nítido; escalonado ≤ 120 ms.
- Pose de botón: luz que sigue al puntero (`--ag-light-x/y`), elevación, presión.
- Con `prefers-reduced-motion: reduce` se conserva toda la información y acciones.

v2 alargó tiempos a 860 ms con curva `(.16,1,.3,1)` a petición del responsable
(«etéreo»). Se puede mantener para el protagonista; el resto debe ir más corto.

## 4. Estado actual (v1 + v2, ya en `main`)

| Archivo | Qué hace |
|---|---|
| `apps/web/src/design-system/motion-v1.css` | Toda la capa: tokens `--mo-*`, keyframes (`mo-view`, `mo-rise`, `mo-pop`, `mo-sheet`, `mo-exit`, `mo-ink`…), cascada por patrones de clase (`-card`, `-row`, `-item`, `-panel`, `-section`) con `nth-child` hasta 12, menú en ola, diálogos, acordeones, tacto, hover, luz al puntero, chat, salidas y tema. Usa `translate`/`scale` independientes para no pisar `transform` de componentes. Importado el último en `App.tsx`. |
| `apps/web/src/design-system/motion-light.ts` | `installPointerLight` (luz al puntero), `withThemeTransition` (círculo de luz al cambiar tema), `withSceneTransition` (View Transitions entre pantallas: clase `mo-nav`), `installExitGhosts` (MutationObserver: al desmontarse un diálogo/menú/hoja flotante, deja una copia inerte `[data-mo-ghost]` que se disuelve). |
| `apps/web/src/App.tsx` | `useTheme` usa `withThemeTransition` + `flushSync`; `setView` envuelto en `withSceneTransition` (salta si la vista no cambia); instala luz y fantasmas. |
| `apps/web/src/components/chat-ux-v2/InkText.tsx` + `MessageListUX.tsx` + `MessageBubbleUX.tsx` | Chat: cada palabra en streaming «asienta la tinta»; la respuesta final entra con `data-enter="settle"` sin re-animar; respuesta entera entra por bloques. |

Exclusiones obligatorias: **Agntia Code** (`.agcode-shell`, `workspaces/code-v1`) — no
tocar nunca; el chat tiene su propio movimiento; esqueletos/cargadores/cursor.

## 5. Diagnóstico tras ver el vídeo de v2 fotograma a fotograma

1. **Primer fotograma pobre**: «Conectando con el agente...» en texto suelto arriba
   a la izquierda (`App.tsx` ~línea 255). Es lo peor del vídeo.
2. **Todo se mueve a la vez**: la escena entera se desenfoca (`.shell__main > *`
   con `mo-view`) y además cada tarjeta lleva desenfoque propio → niebla, no
   coreografía. Falta jerarquía: protagonista → acción → secundario.
3. **El marco se mueve**: la barra superior y la inferior (`.mnav`) entran
   desenfocadas al cargar; parece recarga. El marco debe ser fijo.
4. **Títulos en bloque**: deberían revelarse por palabras (canon editorial).
5. **Sin atmósfera**: el resplandor lila de fondo está siempre igual.
6. **Faltan detalles de lujo**: cifras que cuentan al llegar; un único reflejo de
   luz que cruza el botón con degradado.
7. **Riesgo de rendimiento**: `filter: blur` en 12+ elementos simultáneos puede ir
   a tirones en Android; lujoso pasa a parecer lento.

## 6. Tareas de la v3 (en orden)

1. **Apertura de marca**: sustituir la pantalla «Conectando…» por el logo LAIA en
   color centrado que respira una vez (escala .96→1, desenfoque→nítido) y luego la
   app emerge de él (el logo se aleja y disuelve). Texto, si hay, profesional:
   p. ej. nada, o «Preparando tu espacio».
2. **Jerarquía de escena**: quitar el desenfoque global de `.shell__main > *`.
   Definir un protagonista por pantalla (primer `h1`/hero o primera tarjeta
   destacada): solo él lleva desenfoque + zoom + respiro. El resto: fundido +
   `translate` 8–10 px, sin blur, cascada 40–60 ms. Máximo ~3 elementos con
   `filter` animándose a la vez.
3. **Marco fijo**: `.v2-topbar`, `.cn-top`, `.mnav`, `.shell__left` (en escritorio)
   sin animación de entrada en cambios de pantalla ni en carga (salvo la apertura
   de marca). Solo el contenido se mueve.
4. **Títulos editoriales**: componente o utilidad que parta `h1` de pantallas en
   palabras (como `InkText`) con escalonado ≤ 120 ms. Preferible un componente
   reutilizable usado en las cabeceras principales, o un pequeño efecto en
   `motion-light.ts` que envuelva palabras de `.shell__main h1` al montarse
   (cuidado: no romper texto que React actualice; si se hace por DOM, solo en
   títulos estáticos y sin tocar nodos que React controle — más seguro como
   componente).
5. **Atmósfera**: una capa de luz (pseudo-elemento en `.shell__main` o en las
   cabeceras) que se enciende despacio (1.2–1.6 s) una vez por pantalla. Claro:
   lila/oro muy suave; oscuro: violeta tenue. Nada en bucle.
6. **Detalles**: cifras KPI que cuentan 0→valor en ~700 ms al entrar en vista
   (respetar formato `es-ES`, «€», «%»; no tocar datos); un barrido de luz único
   sobre el botón con degradado (`--cv3-grad`) al aparecer.
7. **Salidas**: mantener lo de v2 (escena con View Transitions y fantasmas) pero
   revisar que la salida sea más corta que la entrada (≈ 320–420 ms) y que el
   protagonista entrante no compita con la escena saliente.
8. **Revisar en oscuro** cada pantalla: contrastes, que ningún color fijo de modo
   claro aparezca (ya se arregló la burbuja del chat en v2).

## 7. Restricciones

- No tocar Agntia Code. No cambiar colores, tipografías ni maquetación salvo lo
  imprescindible para el movimiento o un fallo visible de modo oscuro.
- Nada infinito. `prefers-reduced-motion: reduce` desactiva todo y deja todo legible.
- Sin dependencias nuevas (no Framer Motion ni GSAP): CSS + Web Animations API +
  View Transitions, como ahora.
- No quitar lógica multitenant (lo hace el responsable). No tocar servidor,
  secretos, Doppler, Fly ni bases de datos.
- No borrar ramas. No force-push. Si el push se rechaza: `git fetch origin main &&
  git merge --no-edit FETCH_HEAD` y reintentar.
- No poner identificadores de modelo en commits ni archivos.

## 8. Cómo verificar (obligatorio antes de entregar)

```bash
cd apps/web && npx tsc --noEmit -p .                 # tipos
npx tsx --test "apps/web/tests/*.test.ts"            # 142 pruebas web (desde la raíz)
cd apps/web && npx vite build                        # build
cd apps/web && npx vite --host 127.0.0.1 --port 5173 --strictPort   # servidor para probar
```

Recorrido grabado con Playwright (el navegador está en `/opt/pw-browsers/chromium`;
la versión de Playwright del repo no trae el suyo). Sesión demo con datos ficticios:

```ts
import { chromium } from "playwright";
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const c = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2,
  recordVideo: { dir: "<carpeta>", size: { width: 390, height: 780 } } });
await c.addInitScript(() => {
  localStorage.setItem("agente_auth", JSON.stringify({ token: "demo:agntia-demo", mode: "sample", tenantId: "agntia-demo" }));
  localStorage.setItem("agente_theme", "light"); // o "dark"
});
const p = await c.newPage(); await p.goto("http://127.0.0.1:5173/");
// Navegar: abrir menú (.v2-topbar-menu) y pulsar .shell__left .v2-nav-item por texto
// (Centro de mando, Apps, Formación, Chat, Tareas, Documentos, Conocimiento, Equipo, Analítica).
// Ajustes: botón de la barra con aria-label que contiene «juste»; tema: .aj-theme; cerrar: Escape.
```

Para juzgar el movimiento, extraer fotogramas densos de cada transición:
`ffmpeg -ss <t> -t 1.6 -i video.mp4 -vf "fps=10,scale=195:-1,tile=8x2" -frames:v 1 hoja.png`
y mirarlos. Comprobar también `document.getAnimations()` para confirmar qué se
anima. Enseñar al responsable un vídeo mp4 (H.264) del recorrido en claro y oscuro.

Limitación conocida: el vídeo headless va a 25 fps sin GPU; la suavidad real
solo se valida en el móvil del responsable. Decirlo, no suponerlo.

## 9. Criterios de aceptación

- Primer fotograma: marca LAIA, nunca texto suelto.
- En cada pantalla se distingue a la primera qué es lo principal; el resto acompaña.
- El marco (barras, menú) no se mueve al cambiar de pantalla.
- Entrar: se materializa (desenfoque → nítido, zoom leve, respiro). Salir: se
  aleja, se desenfoca y desaparece. Igual en claro y oscuro.
- Ninguna animación infinita; con reducir movimiento todo queda quieto y legible.
- `tsc`, pruebas web y build en verde; vídeo enviado; resumen breve en español,
  sin jerga técnica, con lo probado y lo no probado.
