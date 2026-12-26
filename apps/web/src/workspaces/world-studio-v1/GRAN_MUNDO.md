# El gran mundo del lago y el bosque mágico (GRAN_MUNDO_V2)

Mundo abierto dentro de Gaming, en la misma pantalla y con el mismo motor PlayCanvas de `live/`.
Se entra desde **Tus mundos → Gran mundo: el lago y el bosque**. Crea un mundo nuevo con la semilla de la
familia (`BIG_SEED = 20261225`) y lo guarda en `/api/mundos` como cualquier otro mundo (versión 2).

## Archivos nuevos
| Archivo | Qué hace |
|---|---|
| `packages/domain/src/world-doc.ts` | Añade el documento v2 (`bigDocSchema`): semilla, ajustes, `built` y `cut`. Los v1 siguen valiendo (`storedWorldDocSchema` es la unión). `toBigDoc` pasa un mundo v1 al gran mundo sin perder sus piezas |
| `live/worldgen.ts` | Terreno con semilla: altura, superficie, zonas de la isla, muelle, olas, cosas de cada trozo, calidad de imagen y mapa lejano. Solo matemáticas, sin motor |
| `live/streaming.ts` | Qué trozos se cargan cerca, cuáles se piden antes según hacia dónde vas y cuáles se sueltan |
| `live/open-engine.ts` | El motor del mundo abierto: trozos, niveles de detalle, copias por hardware (instancing), agua, muelle, barco, jugador, cámara, cuentas de rendimiento y calidad automática |
| `live/GranMundo.tsx` | Pantalla: canvas, mandos de jugar, contador de imágenes por segundo, calidad a mano y guardado de lo que cambia |

Se tocaron `contracts.ts` (acción `world.createOpen`), `WorldStudioWorkspace.tsx` (botón en Tus mundos),
`live/WorldStudio.tsx` (abre un v2 en `GranMundo`), `live/worlds.ts` (tipos con los dos documentos),
`PlayMode.tsx` (`exitLabel` y `talk` para reutilizar los mandos) y `apps/server/src/worlds.ts` (acepta v1 y v2).

## Qué cumple de la lista (25 dic 2026)

### Bloque 1. Mundo gigante por trozos
- [x] Trozos de 100 × 100 m.
- [x] 4 × 4 km: 40 × 40 trozos. `BIG_CHUNKS` se puede subir sin tocar el resto.
- [x] Cargar los trozos cercanos mientras andas, sin pantalla de carga (se construye como mucho un trozo cada 4 ms por cuadro).
- [x] Soltar los trozos que quedan fuera del radio.
- [x] Pedir antes los trozos hacia los que vas (franja de 3×3 trozos en la dirección del movimiento, primero en la cola).
- [x] Terreno con semilla: misma semilla, mismo mundo (prueba).
- [x] Trozos sin escalones ni grietas: la altura es una sola función continua y los bordes se comparten (prueba).
- [x] Tres niveles de detalle: cerca (terreno fino y todas las cosas), medio (terreno más simple y árboles sencillos), lejos (solo terreno). El mapa lejano enseña montañas a kilómetros.
- [x] Hierba, flores, juncos y conchas agrupados por trozo con **instancing** por hardware (`MeshInstance.setInstancing`); el resto del trozo va en una sola malla.
- [x] No dibujar lo que queda fuera de la vista: cada trozo y cada grupo de copias lleva su caja (`aabb`) y el motor hace culling por cámara. Lo tapado por montañas **no** se oculta aparte (falta oclusión).
- [x] Montañas y la isla a kilómetros: malla lejana de 100 m por celda (`farCells`) con niebla.
- [x] Tres calidades (alta, media, baja) elegidas según el móvil (`pickQuality`) y botón para cambiarla; la automática baja sola si ves menos de 24 imágenes por segundo.
- [x] Contador interno: imágenes por segundo, trozos, dibujos, triángulos y memoria (si el navegador la da).
- [x] Guardar solo lo que cambia: `cut` (árboles cortados, setas, flores y conchas cogidas). La semilla reconstruye todo lo demás.
- [x] Los mundos antiguos (v1) siguen abriéndose igual. `toBigDoc` permite llevarlos al gran mundo.

### Bloque 6. El lago (lo que toca al primer paseo)
- [x] Lago inmenso con orilla de espuma y fondo visible donde cubre poco. Mide unos 1,7 km de ancho por 1,6 km de fondo y ocupa unos 1,5 km²: se rodea la isla en barco y hay agua honda entre el muelle y la playa.
- [x] Barco de madera con remos: subir, conducir, atracar y bajar en cualquier orilla; flota meciéndose con `waveAt`, la misma ola que se dibuja. La barca empieza en agua de más de 4 m.
- [x] Muelle de madera con farolillos, barriles y postes.
- Parcial: olas bajas fijas en la malla del agua (sin reflejos, sin tormentas, sin islotes, sin peces, sin la criatura). El agua no se mueve sola: el barco sí se mece.

### Bloques 3, 4, 7 y 11 (lo que ya se puede probar)
- [x] Andar, correr (Shift) y esprintar, saltar, nadar y salir del agua.
- [x] Palanca táctil reutilizada del estudio; también teclado (WASD/flechas, Shift, espacio, E).
- [x] Cámara de terceros que no entra en el suelo; un dedo gira, dos acercan.
- [x] Botón único que cambia según lo que tienes delante: `Subir al barco`, `Bajar del barco`, `Tirarse al agua`, `Cortar árbol`, `Coger seta`, `Coger flor`, `Coger concha` o `Saltar`. Vibración suave al saltar, aterrizar y subir o bajar.
- [x] Prado con colinas, hierba, flores por colores y un mirador (colina junto al punto de partida).
- [x] Isla grande en medio del lago: unos 800 m de diámetro, con playa alrededor y casi toda cubierta de bosque mágico (unos 0,47 km²). Dentro hay unos 160 árboles gigantes de 40 a 80 m, setas, flores y rocas; cinco zonas por rumbo con su color (cristal, setas, flores, agua, noche).
- [x] Cartel en pantalla que dice dónde estás (Prado, Navegando por el lago, Bosque mágico, En el muelle, En la isla) y cuánto queda al muelle o a la isla.

## Fase 2. Primera diversión (25 dic 2026)

**Un solo mundo:** al entrar en Gaming se abre el gran mundo por trozos (se crea solo si no hay ninguno). «Crear mundo» en Tus mundos crea otra partida del mismo gran mundo, con la misma semilla. Los mundos v1 siguen en Tus mundos y se abren en el estudio de siempre. Se quitó el botón aparte «Gran mundo: el lago y el bosque».

### Trepar (bloque 3 y 8)
- [x] Trepar árboles gigantes por el tronco: botón «Trepar» junto al tronco; arriba y abajo con la palanca o W/S; «Soltarse» para dejarse caer.
- [x] Plataforma de madera en la copa de cada árbol gigante, donde se descansa y se puede andar.
- [x] El muñeco tiene postura de trepar (brazos arriba y piernas alternando).
- Parcial: solo troncos de árboles gigantes. Lianas, raíces, rocas y agarrarse a bordes quedan para después.

### Tirolina (bloque 8)
- [x] Una tirolina de 222 m: sale de la tarima del mirador y llega a una torre de madera junto al camino del muelle. «Lanzarse por la tirolina» en la tarima; el cable acelera hasta 17,5 m/s, frena en la torre y se puede soltar en marcha con el botón o el salto.
- [x] El cable queda siempre a más de 2,5 m del suelo (prueba).
- Parcial: una sola tirolina (sin red, cascada ni saltos entre tirolinas).

### Tres caminos de colores (bloque 8)
- [x] Tres caminos de baldosas de colores en la isla: cian (cristal), rosa (setas) y dorado (flores). Salen de la orilla oeste (donde se baja del barco) y acaban dentro de cada zona.
- [x] Se encienden al pisarlos y se apagan solos a los 2,4 s (capa de luz sin iluminar).
- Parcial: tres caminos (sin caminos de árbol a árbol ni puentes).

### Zona del bosque: setas gigantes (bloque 7)
- [x] Setas que rebotan: rojas 8 m, violetas 14 m, azules 20 m; si caes encima te lanzan hacia arriba.
- [x] Plantas de luz: se encienden al pasar a menos de 3,4 m y se apagan solas.
- Parcial: flores que cantan, cascadas al revés y el árbol madre quedan para la isla completa.

## Qué falta (siguiente trabajo, por orden de la lista)
- Bloque 2: elegir estilo y lámina; traer barcos, muelles y piezas de Kenney (el `kenney_watercraft-pack.zip` ya está en Drive/Gaming); Blender en el servidor; esqueleto común y animaciones; catálogo con licencias y peso. **El barco, el muelle, el prado y la isla son de hoy geometría propia de pocas caras**, no modelos descargados.
- Bloque 1: oclusión de lo tapado por montañas.
- Bloques 3 a 16: todo lo demás (correr por cuestas, trepar, tirolinas, criaturas, tribu, poblado, historia, sonido, dos jugadores, Gonzo, guardado de partidas, etc.). Se ve lo que ya está arriba y lo que no.
- Modelos del trastero: falta cambiar la geometría propia por los modelos reales cuando tengan licencia apuntada.

## Licencias
Todo lo nuevo (terreno, barco, muelle, árboles, flores, setas, rocas) es **geometría y colores propios de este repositorio**, generados por código. No usa modelos de otros juegos.
- Se sigue usando `starter/` de KayKit (CC0) en el mundo v1 y el muñeco de bloques de `Avatar3D`/`doll.ts` (propio).
- `kenney_watercraft-pack.zip` (Kenney, CC0, https://kenney.nl/assets/watercraft-pack) está en Drive/Gaming y **todavía no se usa**.

## Pruebas que se ejecutaron
```
npx tsx --test apps/web/tests/world-studio.test.ts apps/web/tests/mundo-3d.test.ts apps/web/tests/gran-mundo.test.ts tests/mundos.test.ts
```
Todas PASS: 33 pruebas (17 de gran mundo: 11 de la fase 1, 4 de la fase 2 y 2 nuevas del lago y la isla; 1 nueva del servidor con el documento v2).
También PASS: `tsc --noEmit` en la raíz y en `apps/web`, y `vite build` de la web.

## Qué se probó y qué no
- Sí: los números del mundo (semilla, bordes, muelle, lago, isla, montañas, cosas por trozo), la lista de trozos que se piden y se sueltan, el documento v2 en el servidor (guardar, abrir, choque de versiones, rechazo de datos malos), la compilación y el empaquetado.
- No se pudo ver el 3D en la sesión: el navegador de pruebas de la nube no tiene WebGL. En el móvil hay que mirar que el gran mundo pinte, que se navegue con soltura y los 30 fps.
- No probado en un móvil real: 30 minutos seguidos, calor, ni la memoria real del teléfono.
