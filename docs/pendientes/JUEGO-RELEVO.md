# Relevo del juego

Para quien siga con el juego (FreeBuff u otro agente). Escrito el 28 de diciembre de 2026 y puesto al día el 29. Se lee entero en cinco minutos y evita tener que explorar el repositorio.

**Todo está en `main` y publicado.** Las ramas viejas del juego (`claude/intelligent-brahmagupta-63zgeo` y otras) ya no se usan: sal siempre de `main` actualizada, en una rama nueva.

**Hay un solo juego:** el gran mundo (`W/live/GranMundo.tsx`). El estudio antiguo, la plaza pequeña, se quitó el 29 de diciembre. Un mundo guardado de entonces se convierte solo al abrirlo.

**El juego se maneja con dos cortinas** desde el 30 de diciembre: están explicadas en [Mandos](../../apps/web/src/workspaces/world-studio-v1/GRAN_MUNDO.md#mandos-construir-jugar-y-rodar). Sin probar: móvil real, voces y agentes con el servidor de verdad.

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

- **Todos piensan:** gente, criaturas y animales contestan con IA al hablarles, con historia, conflicto y motivos. Tus ocho agentes contestan con su chat de verdad.
- **Los personajes obedecen:** sígueme, espérame, llévame a…, vuelve a tu sitio.
- **Pantalla «Personajes»** (menú del juego): Voz con mandos en directo, Historia, Pistas, Etapas y Probar.
- **Tu voz con efectos** en la sala de dos.
- **Oficina y sala de la academia** por dentro.
- **Figuras:** Barba y traje, Sol, Sol (versión 1), Laia y Robot. Se eligen en Cuerpo › Figura.
- **Motos:** una violeta y otra al 60 % turquesa. Se conducen y todos van agarrados al manillar.
- **Coche volador** (`VOLADOR` en `open-engine.ts`): se eleva unos 7 m al coger velocidad y se posa al parar. Si te bajas sobre el agua o un tejado, vuelve al último suelo por el que pasó.
- **Acompañantes en la sala:** cada jugador ve también a los del otro (`acompanaDe` en `W/live/campus/gente.ts` y `acomp` en `W/live/coop.ts`); si los dos llevan a la misma persona, manda la de su aparato. Falta probarlo con dos móviles reales.

## Dónde está cada cosa

`W` es `apps/web/src/workspaces/world-studio-v1`.

| Qué | Dónde |
|---|---|
| Entrar: qué mundo se abre y qué pasa si falla | `W/live/WorldStudio.tsx` y `W/live/entrada.ts` |
| Pantalla del juego, charla, órdenes y guion en marcha | `W/live/GranMundo.tsx` (`obedece`, `lleva`, `sucesoRef`, `sendText`, `guardaFicha`) |
| Motor 3D: andar, coches, motos, cámara, acompañantes | `W/live/open-engine.ts` (`encarga`, `cumple`, `MOTOS`, `ASIENTO`, `PUNO`) |
| Entender una orden dicha | `packages/domain/src/planes.ts` (`ordenCuerpo`) |
| Historia, conflicto y prompt de partida de cada uno | `W/live/mentes.ts` y `W/live/seres.ts` |
| Hablar con un agente de verdad | `apps/web/src/hooks/useAgenteJuego.ts` y `sayAgente` en `GranMundo.tsx` |
| Pistas y etapas | `packages/domain/src/guion.ts` |
| Qué se guarda de un mundo y sus límites | `packages/domain/src/world-doc.ts` |
| Sitios a los que se puede ir | `W/live/viaje.ts` (`destinos`, `destinoDicho`) |
| Pantalla «Personajes» | `W/live/FichaPersonaje.tsx`, `apps/web/src/voz-fx/MandosVoz.tsx` |
| Motor de voz | `apps/web/src/voz-fx/` y `packages/domain/src/voz-fx.ts` |
| Lista de figuras | `W/personas.ts` (nombre, foto, altura) |
| Animar figuras | `W/live/figura-hecha.ts` (`CLIPS`) |
| Poner las manos en el manillar | `W/live/agarre.ts` |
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

### 1. Que giren las ruedas de las motos

La moto es una sola malla. En Blender: separa cada rueda, pon su origen en el eje y llámalas `RuedaDelante` y `RuedaDetras`. `moto.mjs` trata el modelo como una sola pieza, así que habrá que adaptarlo. Después, gira esas piezas en `Construido.lleva` según lo que avance.

### 2. La sala de la academia

El original solo tiene 4.818 caras y se ve basto. Hace falta un modelo mejor o rehacerlo en Blender con `fotos/academia-charlas.webp` delante. Si cambia la forma, hay que volver a sacar las paredes con `muros.mjs`.

### 3. El jardín

Solo hay foto: `fotos/jardin.webp`. Hace falta el GLB.

### 4. Los despachos de la oficina

Están cerrados con cristal. Hay que abrir una puerta en el modelo y en `interiores.json`.

### Cuerpos de Maya y de Gonzo

Ya se les puede llamar (ver [ESPACIO-JUEGOS](../manual/ESPACIO-JUEGOS.md)). En el mundo, Gonzo sigue siendo una persona con gorra y Maya no está: falta su GLB, con esqueleto de persona y los movimientos de las demás figuras.

1. El responsable los hace en Agntia Code › + › Estudio › Personajes › Con IA, desde una imagen de cuerpo entero, de frente, de pie, brazos algo separados y fondo liso. Cuesta dinero: no lo lances tú.
2. Se guardan en `W/por-mejorar`, se aligeran con `scripts/juego/figura.mjs` y se conservan los 17 huesos y los 7 movimientos.
3. Se añaden a `FIGURAS` (`W/personas.ts`) y `ARCHIVO` (`W/live/figura-hecha.ts`). El vecino `lucas` pasa a llevar la suya y Maya entra como vecina, solo en el espacio de juegos. Ya obedecen «sígueme» como los demás.

### Regalo para la madre: su personaje

Lo pide el responsable. Su figura se crea ya, pero queda guardada en su perfil sin activar. Cuando ella pulse «Conectar», se la pone en el mundo y su retrato habla con su propia voz, no con una IA que se haga pasar por ella. Hasta entonces no lo ve nadie más. Su retrato y su GLB van en el almacén privado del espacio, nunca en este repositorio, que es público. Falta hacerlo entero.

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
