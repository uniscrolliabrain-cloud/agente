# Relevo del juego

Para quien siga con el juego (FreeBuff u otro agente). Escrito el 28 de diciembre de 2026 y puesto al día el 29. Se lee entero en cinco minutos y evita tener que explorar el repositorio.

**Todo está en `main` y publicado.** Las ramas viejas del juego (`claude/intelligent-brahmagupta-63zgeo` y otras) ya no se usan: sal siempre de `main` actualizada, en una rama nueva.

**Hay un solo juego:** el gran mundo (`W/live/GranMundo.tsx`). El estudio antiguo, la plaza pequeña, se quitó el 29 de diciembre. Un mundo guardado de entonces se convierte solo al abrirlo.

## Cómo empezar

```bash
git clone https://github.com/uniscrolliabrain-cloud/agente && cd agente
git switch -c juego/lo-que-sea
pnpm install
(cd scripts/juego && npm install --no-package-lock)   # solo si vas a tocar modelos 3D
```

Mensaje para pegar al agente:

> Lee `AGENTS.md` y `docs/pendientes/JUEGO-RELEVO.md`. Trabaja en una rama nueva que salga de `main`. Haz la tarea 1 de «Qué falta» y nada más. No toques `main`, no publiques y no cambies botones ni pantallas sin preguntarme. Enséñame capturas antes de darla por hecha y háblame en español sencillo.

## Con quién trabajas

El fundador no programa. Quiere español sencillo, respuestas cortas y ver capturas. Sol es su hijo y Laia es de la casa: que no salgan feos. Le importa que los personajes obedezcan y que todo se pueda cambiar desde la pantalla.

## Reglas que no se saltan

1. **Unir a `main` publica en producción.** Solo si el fundador lo pide. Nunca `push` directo a `main`, `antesala`, `produccion` ni `antesala-lista`, ni `push --force`.
2. **No cambiar sitio, forma, color, icono ni función de un botón** sin su «sí» con capturas de antes y después. Lo nuevo usa las piezas que ya hay. [Normas](../manual/ux-estilo/05-NORMAS.md).
3. No tocar secretos, cuentas, Fly, Doppler ni bases de producción. La voz, el teléfono y el vídeo se quedan como están.
4. No crear sistemas paralelos: ampliar los que hay.
5. Cada archivo de código nuevo empieza con un comentario en español sencillo que dice qué hace.
6. Decir la verdad de las pruebas: qué pasa, qué falla y qué no se ha probado.
7. Al terminar: actualizar `CHANGELOG.md` y [GRAN_MUNDO](../../apps/web/src/workspaces/world-studio-v1/GRAN_MUNDO.md), `commit` y `push` en la rama.

## Qué está hecho

- **Los personajes obedecen:** sígueme, espérame, llévame a…, vuelve a tu sitio.
- **Pantalla «Personajes»** (menú del juego): Voz con mandos en directo, Historia, Pistas, Etapas y Probar.
- **Tu voz con efectos** en la sala de dos.
- **Oficina y sala de la academia** por dentro.
- **Figuras:** Barba y traje, Sol, Sol (versión 1) y Laia. Se eligen en Cuerpo › Figura.
- **Motos:** una violeta y otra al 60 % turquesa. Se conducen y las figuras van agarradas al manillar.

## Dónde está cada cosa

`W` es `apps/web/src/workspaces/world-studio-v1`.

| Qué | Dónde |
|---|---|
| Entrar: qué mundo se abre y qué pasa si falla | `W/live/WorldStudio.tsx` y `W/live/entrada.ts` |
| Pantalla del juego, charla, órdenes y guion en marcha | `W/live/GranMundo.tsx` (`obedece`, `lleva`, `sucesoRef`, `sendText`, `guardaFicha`) |
| Motor 3D: andar, coches, motos, cámara, acompañantes | `W/live/open-engine.ts` (`encarga`, `cumple`, `MOTOS`, `ASIENTO`, `PUNO`) |
| Entender una orden dicha | `packages/domain/src/planes.ts` (`ordenCuerpo`) |
| Pistas y etapas | `packages/domain/src/guion.ts` |
| Qué se guarda de un mundo y sus límites | `packages/domain/src/world-doc.ts` |
| Sitios a los que se puede ir | `W/live/viaje.ts` (`destinos`, `destinoDicho`) |
| Pantalla «Personajes» | `W/live/FichaPersonaje.tsx`, `apps/web/src/voz-fx/MandosVoz.tsx` |
| Motor de voz | `apps/web/src/voz-fx/` y `packages/domain/src/voz-fx.ts` |
| Lista de figuras | `W/personas.ts` (nombre, foto, altura) |
| Animar figuras y poner las manos en el manillar | `W/live/figura-hecha.ts` (`CLIPS`, `coge`) |
| Muñeco normal | `W/live/campus/figura.ts` (mundos con campus) y `W/live/doll.ts` (sin campus) |
| Piezas para construir | `W/starter/catalogo.json`, `W/starter/*.glb`, fotos en `W/starter/mini/` |
| Paredes y suelos de los edificios | `W/starter/interiores.json` y `W/live/construido.ts` |
| Cerebro de los personajes en el servidor | `apps/server/src/worlds.ts` |
| Qué se contesta a un menor ante un peligro o algo sexual | `apps/server/src/juego-cuidado.ts` |
| Estilos | `W/world-studio.css` (la pantalla nueva empieza en `FICHA_V1`) |
| Modelos originales y fotos | [`W/por-mejorar`](../../apps/web/src/workspaces/world-studio-v1/por-mejorar/LEEME.md) |
| Herramientas de modelos y capturas | `scripts/juego/` |

## Qué falta

De más fácil a más difícil. Una tarea cada vez.

### 1. Las manos del muñeco normal en la moto

Ya va sentado, visto en el juego. Las manos se quedan un poco cortas y no llegan al manillar; las figuras (Sol, Laia, traje) sí. La postura está en `W/live/campus/figura.ts` (busca `monta`). Míralo con `node scripts/juego/banco.mjs muneco`.

### 2. El robot como personaje

`por-mejorar/robot-companero.glb` tiene el mismo esqueleto que Sol y Laia. Antes de meterlo, enséñale una captura: dijo que hay que mejorarlo.

1. `cd scripts/juego && node aligera.mjs robot-companero.glb /tmp/robot .1 .01 1024 Idle,Walk,Run,Jump,Wave,Disco,Cheer`
2. Copia `/tmp/robot.glb` a `W/assets/persona-robot.glb`. Que pese menos de 500 KB.
3. Haz su foto, `W/assets/persona-robot.webp`, de 360 × 520 y con el fondo transparente.
4. Añádelo a `FIGURAS` en `W/personas.ts` y a `ARCHIVO` en `W/live/figura-hecha.ts`.
5. Si al andar se le estira la cara, usa `figura.mjs` en lugar de `aligera.mjs` (ver «Trampas»).

### 3. El coche volador

`por-mejorar/coche-volador.glb` mide 1 de largo y no tiene movimientos. Aligéralo, dale unos 4,5 m de largo y ponlo mirando a **+z** (`moto.mjs` es el ejemplo). Va en `catalogo.json` con `"kind":"vehiculo"`, su archivo en `starter/` y su foto de 224 × 224 en `starter/mini/`. Con eso ya se conduce como un coche. Que vuele es otra tarea: en `open-engine.ts`, el bloque `else if (this.car)`; pregunta antes cómo lo quiere.

### 4. Que giren las ruedas de las motos

La moto es una sola malla. En Blender: separa cada rueda, pon su origen en el eje y llámalas `RuedaDelante` y `RuedaDetras`. `moto.mjs` trata el modelo como una sola pieza, así que habrá que adaptarlo. Después, gira esas piezas en `Construido.lleva` según lo que avance.

### 5. La sala de la academia

El original solo tiene 4.818 caras y se ve basto. Hace falta un modelo mejor o rehacerlo en Blender con `fotos/academia-charlas.webp` delante. Si cambia la forma, hay que volver a sacar las paredes con `muros.mjs`.

### 6. El jardín

Solo hay foto: `fotos/jardin.webp`. Hace falta el GLB.

### 7. Los despachos de la oficina

Están cerrados con cristal. Hay que abrir una puerta en el modelo y en `interiores.json`.

### 8. Entre dos móviles

Cada jugador ve a los acompañantes del suyo, no a los del otro. Las posiciones de la sala van por `W/live/coop.ts`.

### Falta probar de verdad

- El juego en el móvil, con las voces y el cerebro del servidor. Aquí las respuestas eran simuladas.
- La sala de dos con dos móviles y la voz cambiada.

## Blender desde Agntia Code, con modelos gratis

El Computer de Agntia Code ya trae Blender 4.5 sin pantalla y `blender-fotos`. El chat de Agntia Code no tiene modelos gratis en su lista (`CODE_MODELS`); el camino gratis es su **Terminal** con FreeBuff. Escrito leyendo el código: falta probarlo allí.

En el Terminal, una sola vez:

```bash
cd ~/repos/agente && git fetch origin && git switch -c juego/lo-que-sea origin/main
(cd scripts/juego && npm install --no-package-lock)
npx freebuff
```

Para el agente que trabaje ahí:

- **Abrir:** `node scripts/juego/abre.mjs robot-companero.glb /tmp/robot/antes.glb`. Los archivos de `por-mejorar` no se abren directamente en Blender.
- **Mirar:** `blender-fotos /tmp/robot/antes.glb /tmp/robot/fotos-antes`. Hace cuatro fotos y da los datos del modelo.
- **Cambiar:** escribe un guion de Python y lánzalo con `blender -b --factory-startup --python-exit-code 1 --python guion.py`. Un cambio pequeño por guion.
- **Comparar:** otras cuatro fotos del resultado. Si no puedes ver imágenes, dilo y enséñaselas al fundador; no digas que ha quedado bien.
- **No perder nada:** en las figuras conserva los 17 huesos, sus nombres y los movimientos `Idle`, `Walk`, `Run`, `Jump`, `Wave`, `Disco` y `Cheer`. No sobrescribas los originales: guarda como `robot-companero-2.glb`.
- **Guardar:** `node scripts/juego/guarda.mjs /tmp/robot/despues.glb robot-companero-2`.
- **Qué se le da bien:** colores, brillo, tamaño, separar o quitar piezas, colocar cosas. **Qué no:** esculpir caras o pelo a ciegas.

## Cómo comprobar tu trabajo

```bash
node scripts/juego/banco.mjs traje            # abre el juego y deja capturas en /tmp/juego
npx tsx --test "apps/web/tests/*.test.ts"      # pruebas de la web
(cd apps/web && npx tsc --noEmit)              # que todo encaje
pnpm typecheck
pnpm test:arquitectura
```

El banco necesita Playwright con su Chromium. Usa el juego de verdad con un servidor de mentira y borra al acabar los dos archivos `_prueba` que crea en `apps/web`. En la página, `window.motor` es el motor: `goTo(x, z, giro)`, `move(0, -1)` para ir adelante, `zoomTo` y `camYaw` para la cámara.

Lo último que se pasó, el 29 de diciembre, con `main` ya unido en la rama: tipos, auditorías y la batería completa. Con cuatro partes a la vez, 18 archivos del servidor se quedaron sin tiempo y falló una prueba de velocidad; repetidos aparte, pasan todos. En la misma escena, la rama y `main` van a la misma velocidad y se ven igual.

## Trampas ya descubiertas

- **La cara que se estira.** Los modelos traen la barbilla enganchada al hueso del cuello. `figura.mjs` la pasa a la cabeza. Sol: `.09 .165 .06`. Laia: `.09 .19 .035`.
- **Aligerar estropea la boca.** Por eso `figura.mjs` aligera la cara menos que la ropa y el pelo.
- **Medidas.** Las figuras miden 1 de alto y se escalan con `alto` en `personas.ts`. Las piezas de `starter/` van en metros y miran a +z.
- **El manillar original era demasiado alto.** `moto.mjs` lo baja. Si cambias la forma, vuelve a medir `ASIENTO` y `PUNO`.
- **No uses `meshopt()` para guardar originales:** cambia su escala por dentro. Usa `guarda.mjs`.
- **La orden se cumple antes de preguntar al cerebro,** y al cerebro se le cuenta lo que ya está pasando. Si lo cambias, volverán a decir una cosa y hacer otra.
- **La palabra secreta de una etapa no se manda al cerebro,** para que no la cuente.
- **La carpeta `por-mejorar` no se importa desde el código.** Pesa unos 36 MB y no debe entrar en la app.
