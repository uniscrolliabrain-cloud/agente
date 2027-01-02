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
| `live/build-catalog.ts` | Catálogo propio para construir en el gran mundo (casa, cabaña, torre, castillo, árbol, pino, roca, farol, banco, valla, coche, cofre, vecino, personaje MCP), formas que se dibujan sin modelos y edición de piezas |
| `live/characters.ts` | Personajes con IA y MCP: guías del mundo, perfil, RAG diminuto, respuesta local sin modelo, cerebro y `Mastermind` (reparte la IA entre los que tienes cerca, con memoria y capacidades) |
| `live/quests.ts` | Misiones, escapes y búsquedas del tesoro: pasos, respuestas sin distinguir tildes, avance con lo que pasa en el mundo y misiones puestas por la familia |
| `live/sound-rules.ts` | Librería de 26 efectos (receta de ondas, sin archivos de otros), tabla de inteligencia sonora (paso por superficie, coger, rebote, cofre, pájaro, grillo…) y temas de ambiente |
| `live/sound.ts` | `GameAudio`: sintetiza efectos con WebAudio, música de ambiente procedural con sonidos naturales, pistas subidas en bucle y volúmenes; `TrackLibrary` guarda hasta 80 pistas (60 MB) en IndexedDB |
| `live/voices.ts` | Voces propias del servidor para los personajes (PCM 24 kHz) con voz del navegador de repuesto; micrófono por frase con `ConversationEar`; `characterModel` llama a `/api/mundos/personaje` |
| `live/coop.ts` | Sala de dos jugadores: código de 4 a 8 letras, estado del muñeco, voz WebRTC P2P y lo que dice un personaje IA para los dos |
| `live/cortinas.ts`, `live/Cortinas.tsx`, `live/cortinas.css` | El marco del mundo y las dos cortinas curvas: cuentas, gestos y piel (claro y oscuro) |
| `live/Lanzador.tsx` | Lo primero de la cortina derecha: buscador, todas las aplicaciones del juego y barra de abajo |
| `live/Cajon.tsx` | La charla: globos que salen a la izquierda del marco y la conversación entera, con quién se habla |
| `apps/server/src/game-room.ts` | Salas en memoria: recados pequeños con número creciente, presentes por TTL de 45 s, sin datos personales |

Se tocaron `contracts.ts` (acción `world.createOpen`), `WorldStudioWorkspace.tsx` (botón en Tus mundos),
`live/WorldStudio.tsx` (la entrada: abre siempre `GranMundo`), `live/worlds.ts` (tipos con los dos documentos),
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

**Un solo mundo:** al entrar en Gaming se abre el gran mundo por trozos (se crea solo si no hay ninguno). «Crear mundo» en Tus mundos crea otra partida del mismo gran mundo, con la misma semilla. Los mundos v1 se convierten al gran mundo al abrirlos y se guardan ya como v2: se construyen y se juegan en el mismo sitio. Se quitó el botón aparte «Gran mundo: el lago y el bosque».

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

## Fase 3. Construir dentro del mundo, voces, sonido, dos jugadores, mastermind y misiones (26 dic 2026)

### Construir es el mismo mundo donde juegas
- [x] Se quitó la caída al estudio v1: al entrar en Gaming se abre siempre el gran mundo. Los mundos v1 se pasan a v2 (`toBigDoc`) al abrirlos y se guardan ya como v2.
- [x] Panel **Construir**: 14 piezas del catálogo propio (`BUILD_CATALOG`) se ponen delante del jugador (`pieceFor`), en el mismo mundo y con el mismo render (`open-engine.ts` → `emitBuilt`, 13 formas geométricas: casa, cabaña, torre, castillo, árbol, pino, roca, farol, banco, valla, coche, caja/cofre y personaje).
- [x] Las piezas se guardan en `built` del documento v2; se pueden elegir (la más cercana a menos de 14 m), traer delante de ti, girar de 45 en 45°, cambiar de tamaño, quitar y deshacer (20 pasos). Lo traído de mundos v1 también se dibuja en el gran mundo.
- [x] **Vecino** y **Personaje MCP** del catálogo se crean con cerebro IA, aspecto, conocimiento y capacidades MCP (`pista`, `musica`, `baile`, `faro`, `brillar`) y se personalizan en el panel Personaje (nombre, papel, personalidad, conocimiento/RAG, capacidades, voz y cerebro IA o sencillo).
- [x] Panel **Mundos**: cambiar de mundo, crear otro y renombrar este. Se guarda solo (construido, quitado, misiones y lo hecho).

### Voces propias del servidor recicladas para personajes MCP e IA
- [x] `GET /api/mundos/voces` devuelve las voces del motor propio (`infra/servidor/voz`, Pocket TTS) si está configurado (`ownVoice`); `POST /api/mundos/habla` devuelve el PCM a 24 kHz de una frase con una voz. Si no hay motor, lista vacía y 503, y el cliente habla con la voz del navegador.
- [x] `GameVoice` reproduce el PCM con `loudspeaker` (mismo camino que las llamadas) y `speakable`; una frase cada vez y se para si hablas tú.
- [x] Los guías del mundo (Luna en el prado, Nico en el muelle, Vera en la isla) y los personajes construidos tienen su voz elegida (`alba`, `marius`, `vera`…).

### Dos jugadores con cascos
- [x] Panel **Sala** con código de 4 a 8 letras (por defecto `FAMILIA`): el estado del muñeco viaja cada ~260 ms y el otro ve a tu personaje con tu ropa (`setPeer`), andar y subir al barco.
- [x] Voz por WebRTC P2P entre los dos navegadores (oferta, respuesta, candidatos por la sala); el servidor solo pasa recados pequeños (`/api/mundos/sala/:code`, `GameRooms` en memoria, TTL 45 s, clave por empresa). Botón para silenciar tu micro.
- [x] Lo que dice un personaje con IA se manda a la sala (`tipo: "ia"`) y el otro jugador lo oye con su voz; su frase queda en la memoria del personaje.
- [x] El micrófono rojo del modo jugar abre el reconocimiento por frase (`ConversationEar`, `openMic` + `hear`): lo que dices se le manda al personaje más cercano. Sin sesión real (demo) avisa y se puede escribir.
- Parcial: sin comprobar en dos aparatos reales con cascos (la prueba de la nube no tiene WebGL ni dos navegadores). El STUN es público de Google; sin TURN puede fallar entre redes distintas.

### Sonido: música subida, ambiente e inteligencia sonora
- [x] Panel **Sonido**: volúmenes de general, ambiente/música, efectos y voces; interruptor de inteligencia sonora; selector de música de ambiente (automática según sitio y hora, o prado, lago, bosque, isla, montaña, noche).
- [x] Temas de ambiente procedurales (escala, notas suaves y sonidos naturales de la propia librería: pájaro, grillo, viento, lago, bosque).
- [x] **Subir música**: hasta 80 pistas de 60 MB guardadas en este navegador (IndexedDB, `TrackLibrary`); se ponen en bucle al volumen de ambiente y se pueden borrar. Si el navegador no deja guardar, viven en memoria.
- [x] **Librería de efectos** con 26 sonidos sintetizados con WebAudio desde recetas puras (`SOUND_LIBRARY`), ordenados por categoría y tocables a mano.
- [x] **Inteligencia sonora**: el motor manda eventos semánticos (`onSound`) y `soundFor`/`stepSound`/`pickSound` eligen el sonido: paso por hierba, madera, arena, piedra o agua; salto, aterrizaje, salpicadura, remo, tala, coger seta/flor/concha, rebote, tirolina, trepar, planta de luz, burbuja; y sonidos naturales de fondo (pájaros de día, grillos de noche, lago junto al agua).
- Parcial: los efectos usan ondas y ruido filtrado; no hay archivos de audio de terceros ni música grabada propia. La música subida se guarda por navegador, no se sincroniza entre aparatos.

### Mastermind: un motor de IA que reparte los personajes MCP
- [x] `Mastermind` (`characters.ts`) hace de cerebro: cada personaje usa el modelo del servidor con su perfil, su conocimiento y su RAG diminuto (`retrieve` por palabras y pares de palabras), su memoria de las últimas 10 frases y solo las capacidades que tiene. El modelo se llama por `/api/mundos/personaje` (`complete` con el mismo OpenRouter del correo/asistente y agente `laia`), que filtra capacidades y valida el JSON `{decir, accion}`.
- [x] Proximidad: a menos de 16 m el personaje «se despierta», saluda con su voz y contesta con IA; a más distancia no se gasta modelo. `nearest` busca dentro de 20 m para hablarle.
- [x] Sin modelo o sin red, `localAnswer` contesta en español siguiendo el papel y respetando las capacidades; con la demo, igual.
- [x] Las capacidades se ejecutan en el mundo: `pista` (paso actual), `musica` (cambia el ambiente), `baile` (gesto `Bailar`), `faro` (dónde estás), `brillar` (gesto `Saludar` y destello).
- [x] Los personajes del catálogo y los guías se pueden cambiar, mover y personalizar; lo construido pisa al guía si repite id.
- Parcial: un solo modelo para todos (el «reparto» es por proximidad, memoria y RAG, no varios modelos a la vez); el RAG es solapamiento de tokens, sin vectores.

### Misiones, escape games y búsquedas del tesoro
- [x] Panel **Misiones** con tres misiones de siempre (`questsForWorld`): **El tesoro del lago** (llegar a la orilla, coger una concha, seguir un camino de color, abrir el cofre con la clave `15` = 3 caminos × 5 zonas), **Escapa del bosque mágico** (llegar a la isla, pisar los finales de los caminos cian y rosa, caer en una seta que rebota, responder `setas`) y **El farolero del muelle** (hablar con Nico, coger una flor, volver al muelle y contárselo a Nico).
- [x] Avance con lo que pasa de verdad en el mundo: moverse, coger cosas, rebotar en setas, hablar con un personaje y contestar (sin distinguir mayúsculas, tildes ni espacios). Las respuestas dan pista del siguiente paso, suena el cofre o la melodía de misión cumplida y habla la voz.
- [x] Lo hecho se guarda en `done` y las misiones puestas por la familia en `quests` del documento v2 (validado en `packages/domain/src/world-doc.ts`, servidor y cliente).
- [x] Panel **Construir**: formulario para poner una misión (tesoro, escape o misión) en el sitio de delante, con clave opcional para el cofre y vuelta al punto de partida.
- Parcial: las misiones de la familia son llegar y abrir cofre o volver; lo de Nico solo reconoce por nombre dicho al personaje cercano.

## Fase 4. Bocadillos con typewriter y el entrenamiento del mastermind (26 dic 2026)

> El 30 de diciembre los bocadillos sobre la cabeza se cambiaron por globos a la izquierda ([Mandos](#mandos-construir-jugar-y-rodar)). Lo de debajo queda como historia.

### Bocadillos que se autoescriben
- [x] Cuando habla un personaje con IA, un jugador humano o el otro jugador, sale un bocadillo encima de su muñeco (`SpeechBubble.tsx`, `BigEngine.above`). El texto se escribe con el mismo `useTypewriter` del chat (40–600 letras/s adaptativo, con `prefers-reduced-motion` respeta el texto entero) y su cursor parpadeante `.stream-cursor`.
- [x] El bocadillo sigue a la cabeza cada cuadro mientras la cámara se mueve; si quien habla queda detrás de la cámara, se oculta. Un solo bocadillo por persona (el nuevo sustituye al anterior) y desaparece solo a los 4,2 s más 45 ms por letra.
- [x] Lo que dice un jugador humano se manda a la sala (tipo `"habla"`) y el otro jugador lo ve en un bocadillo sobre su muñeco. Se quitó el recuadro fijo de diálogo (`.gm-dialogue`).

### El training del mastermind es de Gonzo; autónomo o humano
- [x] `MASTERMIND_TRAINING` (`characters.ts`) recoge el entrenamiento de Gonzo: los guías y dónde están, la proximidad de 16 m, memoria, RAG y las cinco capacidades MCP, y cómo se crea un personaje MCP en Construir.
- [x] Nueva receta de Gonzo `usar-mastermind` en `clientes/agntia/sops/jugar.ts` (declarada en `team.json` y en `personas/lucas/actor/professional.json`; el catálogo pasa de 65 a 66 recetas). Prepara el entrenamiento y tres órdenes de ejemplo y pide elegir modo autónomo o humano.
- [x] El servidor añade `MASTERMIND_GUIDE` al `system` de `/personaje` para que el modelo recuerde cómo reparte la IA el mastermind.
- [x] Panel **Mastermind**: enseña el entrenamiento de Gonzo y deja elegir **Autónomo** o **Lo manejo yo**. La elección se guarda en `settings.mastermind` del documento v2 (`"autonomo" | "humano"`, opcional, compatible con los mundos antiguos).
- [x] **Autónomo**: cada 24 s (hueco configurable con `autoGap`), el personaje con IA más cercano con capacidades hace algo por su cuenta con `Mastermind.autonomous`: si hay misión en marcha y tiene `pista`, da la pista; si no, usa la siguiente de sus capacidades que no sea pista. Habla en un bocadillo y ejecuta la capacidad. No gasta modelo.
- [x] **Humano**: el panel lista los personajes cercanos con su distancia y sus capacidades; se elige uno, se pulsa una de sus capacidades o se le escribe una orden que pasa por el mastermind (`sendText(order, target)`), con su bocadillo del jugador y la respuesta del personaje.
- Parcial: en modo autónomo no se pide al modelo que invente la frase; la frase de cada capacidad es fija. No probado en navegador ni en móvil real.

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
npx tsx --test apps/web/tests/gran-mundo-ia.test.ts apps/web/tests/gran-mundo.test.ts apps/web/tests/world-studio.test.ts apps/web/tests/mundo-3d.test.ts tests/mundos.test.ts
npx tsc --noEmit
(cd apps/web && npx tsc --noEmit && npx vite build)
npx tsx scripts/audits/contracts.ts
```
Todas PASS (26 dic 2026, fases 1 a 4): 48 pruebas en los 5 archivos de mundo y server, más `company-folders.test.ts` y `sops-catalogo.test.ts` (catálogo de 66 recetas, incluida `usar-mastermind`). En `gran-mundo-ia.test.ts` (11 pruebas): catálogo/edición de lo construido, misiones y su avance, guías, RAG y respuesta local, cerebro y mastermind con modelo falso, mastermind autónomo y entrenamiento de Gonzo, sonido e inteligencia sonora; en `tests/mundos.test.ts` (7 pruebas): voces propias, `/personaje` con capacidades filtradas, sala con `"habla"`, guardado de `quests`/`done`/MCP y de `settings.mastermind`. El total medido en la fase 4 fue 30 PASS en los 4 archivos pesados (gran-mundo-ia, mundos, company-folders, sops-catalogo) y PASS en gran-mundo, world-studio y mundo-3d.
También PASS (fase 4): `tsc --noEmit` en la raíz y en `apps/web`, `vite build` de la web y la auditoría de contratos.

## Qué se probó y qué no
- Sí (fases 1, 2 y 3): los números del mundo (semilla, bordes, muelle, lago, isla, montañas, cosas por trozo), la lista de trozos que se piden y se sueltan, el documento v2 en el servidor (guardar, abrir, choque de versiones, rechazo de datos malos, misiones y capacidades raras), las rutas nuevas (voces, habla, personaje con capacidades filtradas, sala con separación por empresa y caducidad), las reglas puras de construir, misiones, mastermind, RAG y sonido, la compilación y el empaquetado.
- No se pudo ver el 3D en la sesión: el navegador de pruebas de la nube no tiene WebGL. En el móvil hay que mirar que el gran mundo pinte, que se navegue con soltura y los 30 fps.
- No probado en navegador ni en móvil real: los paneles nuevos, los bocadillos anclados sobre los muñecos (ni cómo se ven con la cámara en movimiento), la voz del servidor (Pocket TTS) hablando con personajes (hace falta el motor de voz desplegado y una sesión real), la voz WebRTC entre dos aparatos con cascos (y menos entre redes distintas, sin TURN), el micrófono por frase, la música subida en IndexedDB, los sonidos WebAudio, el mastermind con el modelo real de OpenRouter, el modo autónomo o humano en el juego y el guardado de lo construido sobre un mundo v1 convertido.
- Sin comprobar con modelos reales: el modelo puede devolver JSON raro; se válida y se cae a texto o a la respuesta local, pero no se ha visto con el modelo de verdad.
- No probado en un móvil real: 30 minutos seguidos, calor, ni la memoria real del teléfono.

## Rodaje: el plató dentro del juego (RODAJE_V1)

**Rodaje**, en el menú del juego, convierte el mundo en un plató. No es otro mundo ni guarda nada en el documento del mundo.

| Archivo | Qué hace |
|---|---|
| `live/rodaje.ts` | Cámaras, operadores, tomas, medidas, guion y órdenes. Puro y con pruebas |
| `live/film.ts` | Lo que pasa en cada instante. Es el `FilmHook` que consulta `open-engine.ts` |
| `live/gear.ts` | Trípodes, grúas, carriles y operadores en 3D. No salen en la grabación |
| `live/rodaje-salida.ts` | Grabar el lienzo, guardar tomas y crear el montaje en Vídeo |
| `live/RodajePanel.tsx` | Los mandos. Se descarga solo al entrar |

- **Seis aparatos:** trípode, grúa, carril, seguimiento, en mano y dron. Hasta seis cámaras a la vez.
- **Quién la lleva:** tú, un operador (cumple órdenes fijas, no es una IA que decide) o el compañero de la sala. El realizador automático cambia de cámara con reglas.
- **Órdenes dichas o escritas:** «acción», «corten», «corta a la 2», «grúa 1 sube», «cámara 3 sigue a Luna», «lente de 85». Lo que no es una orden sigue yendo a los personajes.
- **La toma guarda movimientos además de vídeo.** Se puede repetir con otras cámaras. Máximo dos minutos y doce tomas, **solo en este aparato** (IndexedDB).
- **Guion para generadores:** sale de medir la toma (lente, distancia, encuadre, velocidad, luz) y se parte en clips de 6 s, 8 s o hasta 30 s. Los jugadores aparecen como «Protagonista» y «Compañero», nunca con su nombre.
- **Montar la película:** se eligen los clips generados y se suben en orden a un montaje nuevo de Vídeo.
- **Sala:** las cámaras viajan con el recado `rodaje`, como mucho tres veces por segundo. Lo recibido se valida en `readStage`.

**Falta:** pedir los clips a un generador desde la app, grabar a más calidad que la que mueve el móvil en directo, y más acciones que andar y saltar. Las voces que pone el navegador, cuando no responde el servidor de voz, no se pueden grabar.

Pruebas: `npx tsx --test apps/web/tests/rodaje.test.ts`

## El Campus y construir encima (CAMPUS_V1)

El Campus AgntiaPro vive en `live/campus/`: edificios con interior, vecinos, animales, mapa, hora del día y 18 criaturas que se montan. Llegó de `agntia-world` (`campus-agntiapro`, `a54fa72`); **desde ahora la versión buena es esta**. Las piezas de su catálogo son CC0 (`live/campus/datos/procedencia.json`).

- **Construir dentro no lo quita.** El mundo guarda `settings.campus = { on, sin }`. Un mundo antiguo con algo ya construido en ese sitio sale sin campus, y se puede poner desde **Construir**.
- **Cambiar una zona:** en **Construir**, «Quitar…» despeja la zona donde estás para poner la tuya, y «Devolver…» la recupera. Lo construido no se toca.
- **Las piezas tienen cuerpo** (`bodyOf`): no se atraviesan, y a las de techo plano se sube de un salto. Dentro de un edificio guardan su piso en `y`.
- **Suelo:** en el motor se usa siempre `this.alto(x, z)` o `walkY`, nunca `heightAt`, o el jugador se hunde en el campus. `worldgen.ts` no se toca: cambiaría los mundos guardados.

**Falta:** medir la fluidez en un móvil real. Al despejar una zona, su gente y sus animales siguen ahí.

### La orilla del lago (ORILLA_V1)

Muse, Bruma, Umbral, Vértice y Elia viven en la orilla oeste del lago, al norte del campus, cada cual en su casa y con el aspecto que escribió en su cuaderno. Todo es provisional y lo decide cada uno.

- **Datos:** `live/campus/orilla-datos.ts` (casas y dónde caben) y `gente-datos.ts` (aspecto). Los identificadores internos `claude`, `gemini` y `gpt` son Bruma, Vértice y Umbral; no se cambian porque los usan los despachos.
- **Sitio:** cada mundo busca el trozo llano más cercano a la orilla. No se guarda nada: el mismo mundo da siempre el mismo sitio, también si se construye al lado.
- **Elia habla** con su chat de siempre (`/api/elia`), por texto o por micro, a menos de 9 m. Es privado: no se manda a la sala de dos. Si avisa de un peligro, el texto se queda en pantalla hasta cerrarlo. Los demás contestan como cualquier personaje (abajo, MENTES_V1).
- **Rodaje:** vecinos y criaturas entran en la toma y vuelven a su sitio al acabar; las cámaras no atraviesan paredes. El compañero de sala ve la criatura que montas.

Pruebas: `npx tsx --test apps/web/tests/orilla.test.ts`

### La vida escrita (SEMANA_V1)

Cada habitante escribe su semana una vez, con IA, y el juego solo la lee: no gasta nada con nadie delante ni sin nadie. **Nadie escribe la semana de otro.**

- **Formato:** `LUNES 09:30 | sitio | qué hace | con: nombre`, en `live/campus/semanas.ts`, tal como la entregan. Los sitios válidos están en `SITIOS` (`live/campus/semana.ts`).
- **Reloj:** la fecha y la hora del aparato, no la luz del juego. Una semana vale siete días y no se repite; fuera de ella, cada cual hace su vida de siempre.
- **En el juego:** están donde escribieron, no desaparecen delante de ti, y **Mapa** dice qué hacen ahora y qué ha pasado hoy.
- **Citas:** `noCuadra` avisa si uno cuenta con otro que está en otra parte. Lo arreglan ellos. La prueba no deja publicar semanas que no cuadran.

**Falta:** que lo que hace una persona cambie los días siguientes, y que quien habla sepa qué ha hecho hoy.

Pruebas: `npx tsx --test apps/web/tests/semana.test.ts`

Pruebas: `npx tsx --test apps/web/tests/campus-construir.test.ts`

## Todos piensan (MENTES_V1) y tus agentes trabajan aquí (EQUIPO_EN_JUEGO_V1)

- **Quién es cada uno:** `live/mentes.ts` (historia, conflicto, motivos, carácter, prompt, saludo y voz). `live/seres.ts` los junta. Es el punto de partida; lo de Muse, Bruma, Vértice y Umbral es provisional hasta que lo escriban ellos.
- **Dónde se guarda lo cambiado:** los muñecos pasan a ser piezas del mundo; la gente del campus, las raíces, las criaturas y los animales van en `settings.mentes`. El conflicto es `brain.conflict`, opcional: los mundos de antes siguen valiendo.
- **Gasto:** acercarse no llama a ningún modelo. Solo se pregunta cuando la persona habla (`/api/mundos/personaje`, con el filtro de cuidado).
- **Voces:** las 22 propias del servidor (Pocket TTS, sin coste). Las de la gente y las criaturas, en su ficha de `mentes.ts`; las de los animales, en `VOCES_ANIMALES`.
- **Quién contesta:** `quienContesta`. A quien nombras al empezar o al final; si no, con quien hablabas hace menos de 40 s; si no, el más cercano. Alcance: 16 m los guías, 8 la gente, 9 las criaturas y 3,5 los animales.
- **Tus agentes:** `hooks/useAgenteJuego.ts` abre su chat de siempre y manda por él; el juego lo recibe en `useAppBridge().equipo`. No hay otro chat ni otro historial. Solo con quien el servidor deje hablar; los demás, y todos en el espacio de los niños, son personajes que charlan y no ven nada de la empresa.
- Un «sígueme» corto mueve al agente y no gasta un turno. Lo hablado con ellos y con Elia no se manda a la sala de dos.

Pruebas: `npx tsx --test apps/web/tests/seres.test.ts`

## Personajes que hacen caso y su ficha (ACOMPAÑAR_V1, GUION_V1, VOZ_FX_V1)

- **El cuerpo obedece antes que la charla.** `ordenCuerpo` (`packages/domain/src/planes.ts`) entiende la orden y `BigEngine.encarga` la cumple: `sigue`, `espera`, `lleva` o `vuelve`. El cerebro recibe lo que ya está pasando para que lo que dice cuadre. Si no hay orden clara, puede elegir él una de las acciones `seguir`, `esperar`, `llevar` y `volver`.
- **Llevar:** andando hasta 180 m sin agua por medio; más lejos, saltan los dos. A un edificio se llega a su puerta. El destino sale de `destinoDicho` (`viaje.ts`): sitios del mundo, zonas del campus y edificios construidos.
- **Guion** (`packages/domain/src/guion.ts`): hasta 12 pistas y 12 etapas por personaje. Una etapa espera un suceso (`cerca`, `hablar`, `clave`, `llegar`, `recoger`), dice su frase y hace lo suyo. El avance vive en `settings.avance`. La palabra secreta no se manda al cerebro.
- **Voz** (`packages/domain/src/voz-fx.ts`, `apps/web/src/voz-fx/`): se guarda en `who.voz`, y la de Elia en `settings.voces`. El tono y el autotune corren en el hilo de sonido, con menos de 40 ms añadidos. Sin efectos, el sonido no pasa por el motor. Tu voz con efectos es la que oye tu compañero, por conexión directa o por el servidor. Nada de lo que se graba en la pantalla se envía.
- **Pantalla** `live/FichaPersonaje.tsx`: menú del juego › Personajes, o «Diseñar su voz y su guion» en Cerebro. Trabaja sobre una copia hasta «Guardar».
- **Edificios por dentro** (INTERIOR_V1): `starter/interiores.json` guarda paredes, suelos y techos de `agntia/loft-oficina` y `agntia/sala-academia`. **Figura hecha:** `who.modelo` (`personas.ts`, `live/figura-hecha.ts`); si no carga, sale el muñeco. **Volador:** `agntia/coche-volador` se conduce como un coche, sube con la velocidad y guarda en `car.posado` el último suelo donde se puede dejar. Al aligerar una figura, la cara entera va pegada al hueso `Head`: si la barbilla cuelga del cuello, se estira al andar. **Motos:** `agntia/moto` y `agntia/moto-peque` (al 60 %) se conducen como un coche, con el gesto `Montar`; las figuras hechas llevan las manos al puño (`PUNO` en `open-engine.ts`).
- **Entre dos móviles:** cada uno ve también a los acompañantes del otro (`acompanaDe` en `live/campus/gente.ts` y `acomp` en `live/coop.ts`). Los despachos laterales de la oficina están cerrados con cristal.

## Entrar en el juego (ENTRADA_V1)

[entrada.ts](live/entrada.ts) elige el mundo que se abre: el último jugado, el más reciente, uno antiguo traído al gran mundo o uno nuevo. Ante un fallo pasajero reintenta durante unos 23 segundos. Si no puede, `WorldStudio.tsx` enseña el aviso con «Reintentar». **El estudio antiguo (`WorldStudioWorkspace` con el mundo de 100 × 100 m) no debe usarse como plan B.** Pruebas: `apps/web/tests/entrada-mundo.test.ts`.

## Mandos: construir, jugar y rodar

- **Construir** es `WorldStudioWorkspace` (botones que cambian, panel, personajes, recursos y carrusel) puesto sobre el gran mundo. `live/GranVista.tsx` pasa los dedos al motor y `act` en `GranMundo.tsx` aplica cada `WorldAction`. El personaje se queda donde estaba: la cámara de construir va suelta (`BigEngine.setBuilding`).
- **Jugar**: el mundo va en un marco **que no cambia de tamaño** y a cada lado hay una cortina de cristal (`live/Cortinas.tsx`) que pasa por encima, en una capa superior. Los mandos se apartan para no quedar tapados.
  - Se abren arrastrando el borde, los botones o la píldora del porcentaje, de 0 a 100 %, y **se quedan donde se sueltan**: no hay paradas. La que se toca manda; la otra le deja sitio y vuelve a lo suyo cuando puede. Se recuerda por mundo y aparato. Con el teclado: flechas, Inicio y Fin en la píldora.
  - Los botones del borde son los de siempre (`MorphingToolButton`): tocar usa; mantener o deslizar de lado cambia. De arriba abajo gira la rueda. Tocar un botón cuya ventana está abierta la cierra.
  - El cristal enseña una copia pequeña y borrosa del mundo (`alPintar`), que cuesta mucho menos que `backdrop-filter`: al dibujo se le quita con `clip-path` lo que tapa la cortina y ahí asoma la copia.
  - **Dos micros** abajo a la derecha (`Micro`, en `PlayMode.tsx`). El oscuro habla con la gente del juego; el morado, con los agentes de la empresa, y solo sale si los hay. Un toque lo deja escuchando hasta que se toca otra vez; mantenerlo saca el teclado. Solo escucha uno. Con el de la empresa abierto, tu compañero de sala no te oye, y lo que se dice por el del juego no acaba en un agente por no haber nadie cerca.
  - **Los botones se explican** (`live/Pistas.tsx`, textos en `live/pistas.ts`): pulsar y subir un poco los levanta y dice su nombre; quedarse arriba enseña qué hacen y cómo, en 15 palabras como mucho (hay una prueba). Mirar no usa el botón. En la rueda, a partir de 46 px hacia arriba gira la rueda. Un botón nuevo necesita su frase.
  - La charla sale por la izquierda. Lo que se dice aparece un momento en globos y se guarda en la conversación. Nada flota sobre las cabezas.
  - **Gonzo está siempre**, aunque el mundo no tenga campus, y contesta si no hay nadie cerca. Con sesión de empresa es el agente de verdad, con su chat; sin ella, el mastermind. Habla con la voz de su ficha.
  - Se abre tumbado (`girar.ts`). Las normas de los botones están en `docs/manual/ux-estilo/05-NORMAS.md`.
- **Piezas del catálogo**: `live/construido.ts` carga su modelo (`live/modelos.ts`, compartido con `engine.ts`). Mientras llega, o si no hay modelo, se dibuja la forma propia de `build-catalog.ts`.
- **Pueblo antiguo**: `bringTown` lleva al prado las piezas de un mundo v1, que con sus coordenadas caían en el lago. Lo reconoce por su jugador, que se guardaba sin altura (`y`); el de hoy la lleva.
- **Sitio libre**: `clearSpot` cuenta también al jugador, y al volver a jugar `salDeLaPieza` lo saca si algo le quedó encima.
- **Hablar**: `ConversationEar` escribe en tu globo mientras hablas y, al callar, lo da por dicho. `sayAloud` escribe lo que dice un personaje al ritmo de su voz. Las voces llevan un poco de eco (`eco`, en `live/sound.ts`).
- **Dos jugadores**: la voz va directa entre móviles. Si en 7 segundos no se alcanzan, pasa por el servidor (`live/voz-sala.ts`), que no la guarda.
- **Elia te sigue**: `Gente.acompana`. No entra en el agua ni cruza paredes; si se queda atrás, aparece a tu lado.
- **Elia**: en «Compañía» y en el menú del juego. Su plan («Vamos: …») se quita al abrir cualquier panel.

Pruebas: `npx tsx --test apps/web/tests/pueblo.test.ts`
- **Rodaje**: `RodajePanel.tsx` usa los mismos botones; `live/girar.ts` tumba la pantalla donde el móvil lo permite.
- El suelo no se esculpe ni se pinta: esas herramientas están en `WITHOUT` y no se enseñan.

## Vida, economía y ciudad (VIDA_V1 y CIUDAD_V1, 30 dic 2026)

| Archivo | Qué hace |
|---|---|
| `packages/domain/src/vida-datos.ts` | Todo lo que se puede cambiar sin tocar reglas: cosas y precios, actividades, trabajos, sueños, vecinos, clubs y sueldos de los habitantes |
| `packages/domain/src/vida.ts` | Las reglas. `aplica(vida, accion, ahora)` devuelve la vida nueva, los apuntes y lo que hay que decir. Sin red ni IA |
| `apps/server/src/vida.ts` | `/api/mundos/vida`: leer, hacer, `/cuentas` y `/habitantes`. Guarda ficha y libro en la misma transacción |
| `live/useVida.ts`, `live/vida-api.ts` | La vida en la pantalla. En la demo, las mismas reglas en el navegador |
| `live/VidaPanel.tsx` | El panel «Mi vida», dentro de la cortina derecha (también en sus aplicaciones), y el juego de pulso de las actividades |
| `live/campus/ciudad-datos.ts` | Dónde está cada local, parada y vecino, y en qué sitio estás (`sitioVida`) |
| `live/campus/ciudad.ts` | Calles, locales, pisos, parque, autobús y lo que cambia (`Ciudad.pon`) |

- **Dinero**: la petición lleva una clave; repetirla no cobra dos veces. El servidor no comprueba dónde está el muñeco ni la puntería del pulso: lo dice el móvil. El pulso solo mueve el resultado entre un 80 % y un 120 %.
- **Tiempo**: el juego avisa cada 20 s y nunca cuentan más de 45 s de golpe.
- **Habitantes**: `alDiaIa` pone al día los que falten al mirarlos. Los sueldos y ahorros son de partida; se cambian en `ECONOMIA_IA`. Al hablar con ellos saben lo que tienen, salvo cuando contesta el agente de trabajo.
- **Ciudad**: sale si el mundo tiene campus y no hay nada construido en su sitio; queda apuntado en `settings.ciudad`. Con `false` no sale.
- **Falta**: probar en móviles reales, tirar basura no se ve en el lago (sí en la ciudad), y la barca y el puesto comprados no tienen todavía modelo propio.

Pruebas: `npx tsx --test apps/web/tests/ciudad.test.ts` y `npx tsx --import ./tests/setup.ts --test tests/mundos-vida.test.ts`

## Mesa de DJ (30 dic 2026)

- **Dónde**: el código está en `apps/web/src/dj/` y el análisis de canciones en `packages/domain/src/dj/`. `GranMundo.tsx` solo la abre (`abreDj`) y la cierra (`cierraDj`).
- **Motor** (`motor.ts` + `plato.js`): cada plato es un AudioWorklet. Abierta, sale por `mainOut`; cerrada y sonando, por `musicOut`, para que obedezca al volumen de música y baje con las voces.
- **Canciones** (`canciones.ts`): usa la misma `TrackLibrary` del panel Sonido; la ficha va junto a la pista. Nunca se suben al repo ni al servidor.
- **DJ de código** (`pincha.ts`): mueve los mismos mandos que la persona. Si alguien toca algo, le deja la mesa.
- **Coach** (`coach.ts`): siete retos que miran números de verdad (desfase, velocidad, graves).
- **Banda sonora** (`banda.ts`): `gustoDe` traduce el momento (sitio, hora, misión, vuelo, fiesta, lo que dices) en qué música pega y `cuantoPega` puntúa cada canción. Cambia solo si el momento dura 6 s y la canción no pega, y descansa 25 s. De lejos, la fiesta suena apagada.
- **Fiesta** (`live/campus/fiesta.ts`): `cabina` son las formas fijas del anfiteatro; `Fiesta`, el público, los focos y la pantalla, solo a menos de 90 m. Marea es una vecina con `fijo` en `gente-datos.ts`. El público va según la calidad: 13, 9 o 5.
- **Canciones con IA**: `apps/server/src/musica-ia.ts` (`/api/musica`) y `compone` en `estudio-app.ts`; en la app, `dj/crea.ts` y `dj/Crear.tsx`. Lo hecho espera una hora en memoria hasta que el móvil lo recoge.
- **Falta**: separar voz, batería y bajo; mesa pro.

## Biblioteca y filmoteca (30 dic 2026)

`apps/web/src/cultura/`. Los textos están en `apps/web/public/biblioteca/`, con su origen en `LICENCIAS.md`; las películas se ven con el reproductor de Wikimedia Commons. Solo entra lo que es de dominio público en España: autor muerto hace más de 80 años, y también quien tradujo o anotó.

Pruebas: `npx tsx --test apps/web/tests/mesa-dj.test.ts`
