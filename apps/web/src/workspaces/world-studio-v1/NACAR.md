# Nácar, el abismo y los cielos de otros mundos (NACAR_V1)

Estudio inicial hecho el 27 de diciembre de 2026 sobre `main` (`d8cc4b723`).
Todavía no hay código de juego de Nácar. Este documento dice qué es, qué piezas
de Agntia World se pueden reutilizar y cómo se organizaría el trabajo en cinco
macroturnos (MT01 a MT05). Se ajustará cuando llegue la carpeta de referencia y
la petición definitiva.

## Qué es Nácar

Un mundo nuevo dentro de Gaming, en tres tramos que se viven seguidos:

1. **El mar y el abismo.** Se navega por la superficie, se bucea y se baja por
   profundidades cada vez más oscuras: bosques submarinos gigantes, arrecifes
   musicales, ballenas archivistas, ríos submarinos, jardines gravitatorios,
   naufragios de otras civilizaciones, el valle de las criaturas transparentes
   y el océano dentro del océano.
2. **La ciudad de Nácar y el ascensor cósmico.** Una civilización abisal con
   identidad propia (los Talásicos), su academia de las corrientes, plazas
   esféricas, artesanos de la luz, archivos de las mareas, mercado de sonidos,
   hospital de los océanos y asamblea de las especies. En el centro hay una
   torre de tránsito. Quien supera la primera prueba la activa y sube en una
   cápsula: la geometría se rompe, todo calla, aparecen las estrellas y se
   llega a Aérea.
3. **Aérea.** Un planeta de islas flotantes sobre un mar de nubes: cascadas
   infinitas, varios soles, lunas cercanas, árboles de viento, ciudades de
   cristal, seres aerícolas y criaturas de las tormentas. En las islas está el
   gran acrobranch celestial (puentes, tirolinas, parkour de gravedad, vuelo
   planeado, laberintos de tres dimensiones, escalada, navegación entre
   tormentas, plataformas sincronizadas, recorridos cooperativos y el salto de
   confianza) y las diez escuelas de conocimiento (Asteria, Harmonia,
   Geometria, Vitalia, Mnemos, Mechania, Agora, Chronia, Imaginaria y Empiria)
   con sus diez misterios.

La mitología es original. Toma arquetipos de muchas culturas (el océano, el
axis mundi, la ascensión, el laberinto, el árbol cósmico) sin sacralizar
ninguna religión ni reproducir sus divinidades. El Custodio de las Mareas no
es un dios: cuida una tecnología de tránsito y tiene memoria, humor y
responsabilidades.

La progresión no es puntos. Es **capacidad**: lo que aprendes te deja llegar a
sitios a los que antes no llegabas. El aprendizaje se comprueba haciendo
(orbitar una luna, sostener una estructura contra el viento, resolver una
secuencia musical, restaurar un ecosistema), no memorizando.

Hay además **Meta Self**: encarnar un rato a otra forma de vida (ballena,
organismo luminoso, Talásico, criatura voladora, árbol atmosférico, robot,
inteligencia de una estación, criatura de una nube) y percibir el mundo a su
manera. Al terminar, el ser recupera su autonomía y el jugador conserva lo
aprendido.

## Regla de diseño: sistemas, no 70 cosas sueltas

Los 70 puntos de la propuesta se agrupan en doce sistemas reutilizables:

| Sistema | Qué resuelve | Nácar | Aérea | Escuelas |
|---|---|---|---|---|
| Mundo por trozos | Cargar y soltar alrededor | Fondo marino y profundidad | Islas y nubes | Igual |
| Movimiento | Andar, nadar, volar, gravedad | Natación 3D, lastre, corrientes | Planeo, viento, salto, gravedad variable | Retos físicos |
| Tránsito | Pasar de un mundo a otro | Torre, cápsula | Llegada | Puertas y estaciones |
| Ecosistemas | Fauna, flora y relaciones | Arrecifes, bosques, ballenas | Islas, tormentas, árboles de viento | Vitalia, Empiria |
| Habitantes | Identidad, memoria y conversación | Talásicos, Custodio | Seres aerícolas, inteligencias | Agora, Mnemos |
| Retos | Pruebas con reglas comunes | Primera prueba, arrecifes | Acrobranch | Diez escuelas |
| Construcción | Editar el mundo | Jardines, luz, hogares | Puentes, jardines atmosféricos | Mechania, Imaginaria |
| Conocimiento | Capacidades y descubrimientos | Observar, interpretar | Vuelo, cartografía | Progresión entera |
| Fenómenos | Clima, luz, astronomía | Profundidad, corrientes | Soles, tormentas, mareas | Asteria, Chronia |
| Meta Self | Encarnar y percibir | Ballena, organismo, Talásico | Voladora, árbol, nube | Tribunal de perspectivas |
| Persistencia | Guardar lo que cambia | Progreso, puertas, capacidades | Igual | Igual |
| Audio | Ambiente, música y silencio | Abismo, arrecifes, ballenas | Viento, tormentas | Harmonia |

## Qué se puede reutilizar de Agntia World

Mirado en `main` (`d8cc4b723`). Las rutas son relativas a la raíz.

| Pieza de Nácar | Reutilizable | Dónde está hoy | Qué falta |
|---|---|---|---|
| Guardar mundos y progreso | Sí, como base | `packages/domain/src/world-doc.ts`, `apps/server/src/worlds.ts` (`/api/mundos`) | Un documento que guarde el mundo Nácar y sus capacidades sin romper v1 y v2 |
| Mundo por trozos, 4 × 4 km, LOD, instancing, mapa lejano | Sí | `live/worldgen.ts`, `live/streaming.ts`, `live/open-engine.ts` | Semilla y reglas propias de Nácar; hoy el terreno es del lago |
| Terreno con semilla y superficies | Sí, como patrón | `worldgen.ts` (`heightAt`, `surfaceAt`, `chunkProps`) | Fondo marino con cañones, fosas, fuentes hidrotermales y capas de profundidad |
| Agua, olas y barco | Parcial | `open-engine.ts` (`matWater`, `boat`, `waveAt`) | Mar profundo en tres dimensiones; la barca de remos no sirve para bucear |
| Nadar | Parcial | `open-engine.ts` (`SWIM`, `swim`, salir del agua) | Nadar con eje vertical (subir, bajar, flotar, lastre) y cámara 3D |
| Andar, correr, saltar, trepar, tirolina | Sí | `open-engine.ts`, `worldgen.ts` (`treeClimb`, `zipLineOf`) | Llevar tirolina y trepar a islas flotantes; gravedad variable |
| Gravedad y clima del panel | Parcial | `worldSettingsSchema.gravity`, `BigEngine.adjust` | Gravedad por región y dirección, no un solo número global |
| Edificios con interior (Nácar, escuelas, estación) | Sí | `live/campus/plano.ts`, `live/campus/taller.ts`, `live/campus/pintor.ts`, `live/campus/campus.ts` | Estilo y piezas propias; el taller ya da muros, arcos, cúpulas, cristal, agua y rótulos |
| Mapa del campus | Sí | `live/campus/mapa.ts`, `live/campus/MapaCampus.tsx` | Mapa de Nácar y de Aérea; profundidad en el primero |
| Gente con cuerpo articulado y música de vida | Sí | `live/campus/figura.ts`, `live/campus/gente.ts`, `live/campus/gente-datos.ts`, `live/campus/semana.ts` | Talásicos y aerícolas con su aspecto; la semana escrita está vacía a propósito |
| Criaturas que se montan y animales | Sí | `live/campus/criaturas.ts`, `live/campus/animales.ts` | Ballenas, criaturas transparentes, de tormenta; montar ballenas y criaturas voladoras |
| Personajes con IA, memoria y Mastermind | Sí | `live/characters.ts`, `apps/server/src/worlds.ts` (`/personaje`), `live/voices.ts` | Voces y perfiles de Nácar; `MENTES_ENCENDIDAS` sigue en `false` |
| Elia como acompañante | Sí, como patrón | `live/campus/gente.ts` (`acompana`), `apps/server/src/elia.ts`, `live/GranMundo.tsx` | El acompañante de tránsito puede ser un personaje propio con el mismo camino |
| Misiones, escapes y búsquedas | Sí, como base | `live/quests.ts`, `world-doc.ts` (`worldQuestSchema`) | Pruebas por capacidad, no solo llegar/coger/responder |
| Bocadillos con typewriter | Sí | `live/SpeechBubble.tsx` | Nada nuevo |
| Sonido, ambiente e inteligencia sonora | Sí | `live/sound-rules.ts`, `live/sound.ts` | Sonidos y temas de abismo, arrecife, viento, tormenta y silencio |
| Voces propias del servidor | Sí | `live/voices.ts`, `/api/mundos/voces` y `/habla` | Nada estructural |
| Dos jugadores por sala y voz | Sí | `live/coop.ts`, `apps/server/src/game-room.ts` | Probar en dos aparatos reales; recorridos cooperativos |
| Rodaje (cámaras, tomas, guion) | Sí | `live/rodaje.ts`, `live/film.ts`, `live/RodajePanel.tsx` | El viaje del ascensor puede usar el mismo gancho de película |
| Mandos: dos cajones, paneles y modo jugar | Sí | `live/GranMundo.tsx`, `live/Cajon.tsx`, `PlayMode.tsx`, `world-studio.css` | Paneles de capacidades, escuelas, Meta Self y viaje |
| Construir dentro del mundo | Sí | `live/build-catalog.ts`, `live/construido.ts`, `WorldStudioWorkspace.tsx` | Piezas y reglas propias; jardines y naves |
| Pruebas puras con `tsx --test` | Sí | `apps/web/tests/*.test.ts` | Pruebas de cada sistema nuevo |

El Campus (`CAMPUS_V1`) es la mejor referencia de cómo está montado: el plano y
el taller son datos puros y matemáticas sin motor, las pruebas los leen sin
navegador, y el motor solo llama al campus en cuatro sitios (`alto`, choque,
techo de cámara y `accion`). Nácar debe seguir esa misma separación.

## Qué no existe todavía y hay que hacer

- **Buceo 3D de verdad.** Hoy solo hay nadar en superficie (`SWIM`). Falta
  profundidad, subir y bajar, lastre, flotabilidad, presión visual por capas,
  cámara libre y vuelta a la orilla.
- **Luz y niebla de profundidad.** El color, la niebla y la luz deben cambiar
  por franjas: superficie clara, zona media azul, abismo oscuro con
  bioluminiscencia. Reutilizar `Sky`/`Cielo` y `Pintor` como patrón.
- **Corrientes.** Un campo de vectores por zonas (frío, denso, río, anomalía)
  que empuja al jugador y a las embarcaciones. También sirven de transporte.
- **Aérea.** No hay cielo con islas, ni nubes navegables, ni vuelo planeado, ni
  gravedad por regiones. `GRAVITY` hoy es un número global.
- **Tránsito entre mundos.** No hay ascensores ni transferencia persistente
  entre dos espacios. Debe ser una máquina de estados pura (prueba → ceremonia
  → cápsula → ruptura → silencio → estrellas → llegada) con su película.
- **Pruebas por capacidad.** Las misiones actuales son pasos de llegar, coger,
  hablar y responder. Hacen falta pruebas con simulación propia: orbitar,
  resistir viento, afinar frecuencias, restaurar un ecosistema, reconstruir una
  máquina, resolver una secuencia temporal.
- **Meta Self.** No hay forma de cambiar de cuerpo, sentidos, cámara y reglas
  de movimiento y volver con lo aprendido.
- **Capacidades persistentes.** No hay registro de lo que el jugador sabe hacer
  que abra sitios nuevos.
- **Ecosistemas vivos.** Animales y criaturas se mueven, pero no hay estados
  ecológicos (especie que desaparece, arrecife que se degrada, ecosistema que
  se restaura) ni evolución ambiental.
- **Un documento de mundo para Nácar.** `worldDocSchema` (v1) y `bigDocSchema`
  (v2) son estrictos y no admiten campos nuevos sin tocarlos.

## Cómo se organizaría el código

Carpeta nueva `apps/web/src/workspaces/world-studio-v1/live/nacar/`, con la
misma regla que el campus: **datos y matemáticas sin motor**, y el motor solo en
el borde.

| Archivo | Qué hace | Motor |
|---|---|---|
| `fondo.ts` | Fondo marino con semilla: profundidad, capas, cañones, fuentes, ríos, resto de naufragios | No |
| `cielo-aerea.ts` | Islas, nubes, corrientes de aire, cascadas, soles y lunas | No |
| `plan.ts` | Zonas con nombre, punto de llegada y capas de profundidad; lo usan mundo, mapa y pruebas | No |
| `nacar.ts` | Levanta la ciudad, la academia, las plazas, la torre y las escuelas con `Obra`/`Pintor` | Borde |
| `aerea.ts` | Levanta islas, puentes, escuelas y jardines | Borde |
| `movimiento.ts` | Reglas puras de nado 3D, planeo, corrientes y gravedad variable | No |
| `pruebas.ts` | Marco común de pruebas: estado, acciones, comprobación y recompensa en capacidad | No |
| `meta.ts` | Perfiles de encarnación (sentidos, cámara, movimiento, lo que aprende) | No |
| `transito.ts` | Máquina de estados del ascensor y del viaje | No |
| `vida.ts` | Ballenas archivistas, criaturas transparentes, de tormenta, ecosistemas | No |
| `guardado.ts` | Traduce el progreso a un documento guardable y lo recupera | No |
| `sonidos.ts` | Reglas de sonido y temas ambientales de Nácar y Aérea | No |
| `NacarMundo.tsx` (si hace falta) | Pantalla o gancho en `GranMundo.tsx` | Interfaz |

Reglas para no romper lo que ya funciona:

- `worldgen.ts` no se toca: cambiaría los mundos del lago ya guardados.
- v1 y v2 del documento siguen valiendo tal cual. Nácar entra como **v3**
  (`nacarDocSchema`) o como un módulo con su propio documento; se decide al ver
  la carpeta y la petición. Si es v3, `storedWorldDocSchema` pasa a unión de
  tres y el servidor lo acepta sin migrar lo anterior.
- Lo que se guarda es la diferencia: semilla, capacidades, pruebas hechas,
  puertas abiertas, piezas construidas y encarnaciones. El resto se reconstruye.
- El motor sigue llamando al mundo nuevo en pocos sitios: altura, choque,
  cámara, acción y cuadro. Nada de meter reglas de juego dentro de
  `open-engine.ts`.
- Las mentes (Talásicos, Custodio, acompañante, escuelas) no llaman a ningún
  modelo si no hay alguien delante ni una tarea puesta. Igual que hoy: identidad
  y permiso no salen de un modelo.

## Macroturnos

### MT01 — Nácar (el mar y el abismo)

- Andar por la orilla del mar de Agntia World, embarcar, sumergirse y nadar en
  tres dimensiones.
- Fondo marino con semilla: capas de profundidad, arrecifes, bosque submarino
  gigante, ríos y jardines. Luz, niebla y color por profundidad.
- Ciudad de Nácar: plazas esféricas, academia de las corrientes, archivos,
  mercado de sonidos, hospital, asamblea y artesanos de la luz, con el estilo
  propio de Nácar levantado con `Obra`.
- Primeros Talásicos y criaturas (ballena archivista y una transparente).
- Sonido ambiental de abismo y arrecife.
- Hecho cuando: se baja desde la superficie hasta la ciudad, se ve el cambio de
  profundidad y luz, se habla con un Talásico y se vuelve a salir. Pruebas puras
  de fondo, plan, movimiento, capas y documento.

### MT02 — El umbral

- Custodio de las Mareas con conversación y memoria.
- Primera prueba jugable que se aprueba observando e interviniendo en el
  ecosistema (no respondiendo una pregunta).
- Ceremonia de activación de la torre.
- Ascensor panorámico con su viaje: ruptura de la geometría, silencio, estrellas
  y ventanas a otros mundos. Reutiliza el gancho de película del Rodaje.
- Acompañante de tránsito.
- Llegada a Aérea y estado guardado que dice que el umbral está abierto.
- Hecho cuando: se aprueba la prueba, se viaja y se llega a Aérea; al volver a
  entrar, lo hecho sigue hecho. Pruebas de la máquina de estados y del guardado.

### MT03 — Aérea

- Primer archipiélago flotante con islas distintas y clima distinto.
- Puentes, plataformas, tirolinas y primeros saltos; vuelo planeado con alas o
  corriente ascendente; gravedad por regiones.
- Mar de nubes navegable y rescate al caer (no hay castigo duro).
- Seres aerícolas y criaturas de tormenta.
- Hecho cuando: se recorren tres islas con puente, tirolina y planeo, y una
  caída devuelve al jugador a un sitio seguro sin perder lo hecho.

### MT04 — Las escuelas

- Motor común de pruebas (física, acústica, ecológica, lógica, temporal,
  cooperativa, creativa) con evaluación por lo que haces.
- Primeras actividades de tres escuelas: Asteria (órbita), Harmonia (frecuencia)
  y Vitalia (ecosistema).
- Registro de capacidades y descubrimientos; lo aprendido abre sitios.
- Un habitante sintético que colabora en una prueba.
- Hecho cuando: se resuelven las tres primeras pruebas y cada una deja una
  capacidad que se ve y abre algo. Pruebas de cada actividad.

### MT05 — El universo vivo

- Memoria biográfica de habitantes y acontecimientos emergentes.
- Ecosistemas que cambian con el tiempo y con lo que hace el jugador.
- Meta Self con varias formas de vida, su percepción propia y la vuelta con lo
  aprendido.
- Nuevas puertas y destinos interplanetarios.
- Hecho cuando: al encarnar otra forma de vida cambia de verdad lo que se ve y
  se puede hacer, y al volver queda constancia. Pruebas de perfiles y de
  continuidad.

## Pruebas y límites

- Las reglas nuevas se prueban sin navegador con `npx tsx --test`, como
  `campus-construir.test.ts` y `semana.test.ts`.
- No hay WebGL en la nube: el 3D, el agua, la luz, el viaje y el móvil real se
  tendrán que ver en un aparato. Se dirá tal cual, sin darlo por bueno.
- Todo el arte nuevo será geometría y color propios por código, como el mar, la
  barca, el muelle y el campus. No se usa ningún modelo de fuera sin su licencia
  apuntada.
- No se cambia el contrato de v1 ni v2; lo que se añada va con versión nueva y
  pruebas de que lo antiguo sigue abriendo.

## Preguntas para el encargo definitivo

1. ¿Nácar es un mundo nuevo en Tus mundos, con su documento v3, o una región
   más del gran mundo actual? El estudio recomienda mundo nuevo con documento
   v3, para no tocar los mundos guardados.
2. ¿La primera entrega es solo MT01, o el tramo entero hasta llegar a Aérea?
3. ¿Qué carpeta y qué archivos trae la referencia (modelos, datos, diseño)? Se
   adaptará el plan a su contenido real.
4. ¿Cuántas pruebas de las diez escuelas entran en MT04?
5. ¿El acompañante de tránsito y los habitantes hablan con Elia o con el
   Mastermind de personajes? El estudio recomienda lo segundo, para que cada
   mundo tenga su reparto y su voz.
