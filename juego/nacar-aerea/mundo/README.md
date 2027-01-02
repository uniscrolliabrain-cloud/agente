# Nácar / Aérea · mundo jugable

Mundo 3D explorable de Agntia World construido con el motor PlayCanvas que ya usa el proyecto (`infra/world-computer/motor`). Recorre en continuo la costa, el océano con profundidades, la ciudad abisal de Nácar, la torre de tránsito y el archipiélago celestial de Aérea.

## Cómo se juega

Usa las piezas de la app (motor, mando y cuerpos de los personajes), así que se construye desde ella:

```bash
pnpm install
cd apps/web
npx vite -c vite.nacar.config.ts         # desarrollo
npx vite build -c vite.nacar.config.ts   # queda en apps/web/dist/nacar
```

- Escritorio: WASD/flechas para mover, ratón o arrastrar para mirar, Espacio para saltar/planear/subir, Bajar (C/Ctrl) para descender, E/Enter para interactuar.
- En el móvil, solo tumbado: de pie sale un aviso y el juego espera.
- Cada uno entra con su personaje de El Mundo (`src/mundo/cuerpos.ts`); sin sesión, con el de partida.
- Táctil: joystick a la izquierda, botones Subir/Bajar/Acción a la derecha (HUD mínima superpuesta; no hay menús ni botones nuevos de navegación).
- En el agua: mantén Bajar para sumergirte y Subir para ascender. Las corrientes luminosas te empujan.
- En Aérea: mantén Subir/Saltar en el aire para planear. Si caes por debajo de y=245 vuelves al último refugio seguro.
- Parámetros de URL para revisión: `?zona=N04` (N01–N18, A01–A05), `?nuevo=1`, `?pos=x,y,z&yaw=..&pitch=..`, `?hud=0`.

## Recorrido principal

1. **N01 Ensenada de la Aguja**: costa, sendero, muelle, barca, Aguja con veta de nácar, espiral luminosa y pradera submarina.
2. **N02 Jardín de los Faroles**: avenida de roca, tres faroles (el tercero se repara desde la válvula de derivación), algas y lámparas vivas.
3. **N03 Desfiladero del Canto**: columnas basálticas, balcones, glifos, cintas de vibración y **Boro**, criatura resonante con memoria propia.
4. **N04 Plaza de las Mareas Menores**: Corazón de las Mareas, pabellones concha, viviendas, talleres y jardines.
5. **N05 Archivo de la Ballena**: esqueleto de ballena, torre de lectura, libro vivo y estanterías de tabletas.
6. **N06 Sima del Umbral**: Anillo del Umbral, embarcadero de Orven y base de la **torre de tránsito**.
7. **Ascensor** de la torre: sube de la Sima a **A01 Dársena del Alisio** y baja de vuelta; al primer viaje se enciende el Anillo del Umbral.
8. **Aérea**: A01 (arco de bienvenida, kiosco de Senda, tirolina de práctica), A02 (Arco de las Cuerdas, puente flexible, tirolina del Alisio a A03), A03 (semillas huecas, invernadero, cascada, puente textil), A04 (Aguja de Asteria, esfera armilar, prisma de tres caras).

## Barrios y lugares de Nácar (N07–N18)

Escenas propias en `src/mundo/escenas/nacar-barrios.ts`:

- **N07 Barrio del Revés**: casas colgadas del revés bajo losas de basalto flotantes.
- **N08 Bazar de las Cosas Inútiles**: puestos con toldos de color, objetos raros y campana mayor.
- **N09 Comedor de las Tres Mareas**: tres mesas largas y tres calderas de colores.
- **N10 Jardines del Pulso Lento**: terrazas circulares, hojas anchas y faroles que respiran despacio.
- **N11 Clínica de las Aletas**: pabellón de concha, cápsulas de reposo y botica.
- **N12 Arrecife de los Resonadores**: anfiteatro de cuernos de coral y tótem central.
- **N13 Talleres de la Luz Tenaz**: taller de ventanal redondo, yunque y barras de luz.
- **N14 Mercado Vertical**: torres con balcones, cestas colgadas y una corriente que sube.
- **N15 Cementerio de las Formas**: lápidas que recuerdan un anillo, una esfera, un disco o una sombra.
- **N16 Umbral de Agua Doble**: dos puertas anulares de agua frente a un estanque.
- **N17 Asamblea de los Tres Anillos**: podio con tres aros encontrados y gradas curvas.
- **N18 Refugio de las Lámparas Lejanas**: cúpula cálida y un camino de lámparas que se pierde.

## Habitantes (28)

- **Boro** (N03): criatura resonante; memoria de temas y reacciones a la reparación del farol.
- **Sira, Orven, Ulo, Iri, Danel, Anél, Tesa, Nima, Ravel, Eda, Senda** (P01–P12, `src/mundo/habitantes/perfiles.ts`): identidad, oficio, colores, silueta, gorro y equipo propios; rutina de vaivén alrededor de su ancla; miran al viajero si se acerca; memoria persistente por habitante (encuentros, temas, confianza, recuerdos) y reacciones a lo que el viajero hace en el mundo.
- **P13–P28** (Marea, Lumo, Olma, Narel, Tilo, Vela, Suro, Oren, Fisol, Armi, Aixa, Nevo, Sima, Oda, Neris, Eiro): segunda tanda situada en los barrios N07–N18 (ya con escena propia), el arrecife, talleres, mercado, cementerio, umbral y asamblea; tienen figura propia y diálogo con memoria.

El diálogo no es una frase fija: rota según encuentros, añade contexto si el viajero ya reparó el farol o activó el ascensor, y cada perfil puede reaccionar una sola vez a un suceso concreto.

## Fauna animada

Grupos ligeros (una entidad por cardumen) que orbitan y derivan: lúmparas del Jardín (N02), copos de marea (N04), veleros de nido (N05), lúmparas de la Sima (N06), agujas de rocío (A03) y pliegues flotantes (A01).

## Qué se ha comprobado y qué no

Comprobado en este entorno (Chromium headless con render por software y servidor `vite preview`):

- Con toques simulados en una pantalla de 844 × 390: mover, mirar a la vez, saltar, bajar, subir y hablar.
- `npm test` (pruebas puras de datos, estado, tirolinas y explanada).
- Capturas sin errores de página de N01–N18 y A01–A04 (`tests/visual.mjs`).
- Recorrido funcional con teclado real (`tests/recorrido.mjs`): ascensor N06→A01 y vuelta (enciende el anillo y guarda `ascensorActivado`), tirolina de A02 con aterrizaje en A03 (`tirolinaA02Realizada`), diálogo con Tesa (dos respuestas distintas y memoria con 2 encuentros) y con Sira en N04.

No comprobado: GPU real, móvil real, rendimiento en hardware modesto, ni la duración del viaje a velocidad normal en un navegador con 60 fps (en software el bucle va muy lento; el viaje se aceleró solo para la prueba con `__nacar.acelerar`). Las escenas N07–N18 están construidas y revisadas en captura, sin errores de consola. No hay servicio LLM conectado en este repositorio: la mente de los habitantes es local, determinista y persistente.

## Estructura

```
src/motor/      geometria, nucleo, cielo, focos, entrada (original, sin GLBs externos)
src/mundo/      datos, estado, hud, jugador, fauna, escenas/, habitantes/
tests/          mundo.test.ts (vitest), visual.mjs y recorrido.mjs (Playwright)
public/mundos/  manifiesto nacar-aerea.json
assets/         LICENCIAS.md
```

Arte: todo original y procedural (geometría low-poly generada por código). Licencias en `assets/LICENCIAS.md`.
