# Campaña final de El Mundo

Para el agente que la ejecute. Rama: `campana/freebuff-final`. Haz las fases en orden, una por PR, y marca aquí cada casilla al acabar.

## Reglas
1. Lee antes `AGENTS.md`, `docs/manual/ESPACIO-JUEGOS.md` y `docs/pendientes/JUEGO-RELEVO.md`. Si contradicen esta campaña, manda `AGENTS.md`.
2. Trabaja siempre en una rama nueva que salga de `main` al día, no escribas directo en `main`. Para cada fase: cambio, `pnpm typecheck`, `pnpm lint`, pruebas de lo tocado, `pnpm test` una vez al final, PR, y unir solo con GitHub en verde. Unir a `main` publica la app.
3. Comprueba la publicación en https://app.agntiapro.com/api/health (campo `revision`) antes de empezar la fase siguiente.
4. El repositorio es PÚBLICO: nada de llaves, contraseñas, datos ni nombres de personas.
5. No gastes dinero: nada de generar imágenes ni llamar a modelos de pago. No toques la voz, el motor, la arquitectura ni los permisos de quién ve qué.
6. No quites nada que no se pida aquí. Sin pantallas nuevas: ventanitas y lo que ya hay.
7. No añadas ni propongas avisos de peligro: se quitaron a propósito.
8. Tono y estilo: adolescente, manga, humor seco. Nada infantil, sin diminutivos.
9. Textos nuevos de pantalla en los catálogos de idiomas (`scripts/traduccion/comprueba.ts`).
10. Si algo ya está hecho, márcalo y sigue. Si falla dos veces, apúntalo en «Atascos» y pasa a la fase siguiente. No digas «probado» si no lo has ejecutado.

## Fase 1. Colocar las fotos (ya preparadas)
En esta rama ya están 49 fotos con su nombre, tamaño y carpeta finales. No hay que descargar ni convertir nada.
- `apps/web/src/juego/img/muro/ciencias/`: 28
- `apps/web/src/juego/img/muro/frances/`: 11
- `apps/web/src/juego/img/academia/`: 7 (`fr0` a `fr6`)
- `apps/web/src/juego/img/manga/`: 3 (`mercado`, `estadio`, `faro`)

- [x] Crea una rama desde `main` y trae solo las fotos: `git checkout origin/campana/freebuff-final -- apps/web/src/juego/img` (se trajeron solo las 49 nuevas).
- [x] Manga: comprueba que las tres salen solas en «Crear manga». (Comprobado con las fotos y `import.meta.glob`; falta verlo en navegador.)
- [x] Academia de francés: comprueba que las portadas `fr0` a `fr6` salen; `fr7` sigue con su dibujo de reserva. (Comprobado con los archivos y `import.meta.glob`; falta verlo en navegador.)

## Fase 2. Ciencias en el muro
- [x] `ciencias.ts.txt` (en esta carpeta) es `packages/domain/src/muro/ciencias.ts` de `main` con 21 piezas más. Compáralo con el de `main` y añade las nuevas sin pisar cambios posteriores. (28 piezas: las 7 publicadas y 21 nuevas.)
- [x] Faltan dos fotos, `hielo` e `iman`. Deja `reserva: true` en las piezas que las usan, para que no salga un hueco. (`ciencias-casa` y `ciencias-iman`.)
- [x] Cada foto tiene que cuadrar con su texto: mírala. Si no cuadra, cambia el texto, no la foto. (Revisadas las 28; el texto de `ciencias-metal-frio` se ajustó a la parada de autobús.)
- [x] Pruebas del muro en verde y vista en móvil. (Pruebas 18/18; falta verlo en un móvil real.)

## Fase 3. Francés en el muro
- [x] `frances.ts.txt` va como `packages/domain/src/muro/frances.ts`. Da de alta `frances` en `TEMAS` (`packages/domain/src/muro/index.ts`) y en `apps/web/src/juego/fotos-muro.ts` y `Muro.tsx` si hace falta. (`fotos-muro.ts` y `Muro.tsx` no hacían falta: la carpeta nueva entra sola.)
- [x] Revisa que cada foto cuadra con su texto y que el francés está bien escrito. (Revisadas las 11 fotos y el francés. `frances-calle` y `frances-escribir` se quedan con `reserva: true` como en el txt; falta verlo en un móvil real.)

## Fase 4. Repaso en tamaño móvil (360 y 412 de ancho, y tumbado)
Con cuentas de prueba en una copia local. Arregla solo fallos reales.
- [ ] Entrada: arriba solo el perfil, debajo el carrusel de juegos. La llamada, dentro de Chat.
- [ ] Juegos: carrusel, tocar y entrar; jugar y construir solo con el móvil tumbado. `/nacar/` se maneja con el dedo.
- [ ] Galería: subir, ver, descargar, compartir, llevar a Maya o Gonzo, historia y manga.
- [ ] Música: sale de Estudio > Clips de sonido; con menos de dos canciones suenan las de reserva.
- [ ] Mesa y curso de DJ, ajedrez, manga, francés, ciencias y Luau Academy abren sin errores de consola.
- [x] Botones de las cortinas sin dibujo: va en `apps/web/src/workspaces/world-studio-v1/live/Cortinas.tsx`, no en `apps/web/src/live/`. La cortina reescribía el trazado de todos los `path` de su interior, también los de los iconos; ahora solo toca su propio SVG. Visto en una página local a 360, 412 y tumbado: los 8 botones se ven con su dibujo y entran en pantalla.

## Fase 5. Pendientes de código
Comprueba primero en `main` si siguen pendientes.
- [x] Lo que quede en `docs/pendientes/SOL-WORLD.md` y en «Qué falta» de `docs/pendientes/JUEGO-RELEVO.md` que no necesite dinero, el servidor ni una decisión del responsable. (Revisado: lo que queda pide modelos o Blender, el servidor o tocar permisos; no se toca.)
- [x] Ver a los acompañantes del otro jugador dentro del mundo. (Hecho: la sala manda los acompañantes de cada jugador y el otro aparato los mueve siguiendo a ese jugador. Prueba `apps/web/tests/sala-acompanantes.test.ts` en verde; falta probarlo con dos móviles reales.)
- [x] Cuerpos 3D de Maya y Gonzo en el mundo: solo si ya existe un GLB en el repositorio. Si no, apúntalo y sigue. (No hay GLB de Maya ni de Gonzo en el repositorio; queda apuntado.)

## Fase 6. Cierre
- [x] Actualiza `ESPACIO-JUEGOS.md`, `CHANGELOG.md` y las listas de pendientes. (`ESPACIO-JUEGOS.md`, `JUEGO-RELEVO.md` y `CHANGELOG.md` al día; `SOL-WORLD.md` sigue igual porque lo que queda no cambia.)
- [x] Informe final al responsable, en español sencillo y de diez líneas como mucho: publicado, comprobado, sin comprobar y qué le toca a él. (Hecho en la entrega de la campaña.)

## No lo hagas: le toca al responsable
- Conectar `elmundodesol.agntiapro.com` en Cloudflare y el servidor (con Claude CLI).
- Instalar la caja de Agntia Code en el servidor.
- Poner saldo en OpenRouter y probar la IA, la voz y las llamadas en móviles de verdad.
- Encender «Canción» y la bola del mundo en los clips de Estudio.
- Crear cortometrajes: sigue en «Próximamente» hasta que él lo pida.

## Fotos que faltan (las hace él)
Cuando las pase: 840x560 en webp, salvo las de DJ, a 720x480 en `apps/web/src/dj/img/`.
Estilo para todas: viñeta a color de manga juvenil actual, horizontal 3:2, tinta segura, trama de puntos, fondo detallado, sin texto, nada infantil ni 3D.
- `muro/ciencias/hielo`: primer plano de la mano de una chica apretando un cubito de hielo que gotea; aguanta con los dientes apretados mientras dos amigos miran un móvil con la pantalla vacía. Turquesa.
- `muro/ciencias/iman`: un zorro DJ naranja con gorra negra hacia atrás, cascos verdes y sudadera negra sujeta un electroimán de taller; llaves, sartenes y una bicicleta vuelan hacia él. Acero y naranja.
- `academia/fr7`: chica de media melena violeta escribe de madrugada con un gato negro al lado; del cuaderno salen un tren de vapor, un pirata y una luna que rompen la ventana. Rosa fucsia.
- DJ `completa`: dos platos de neón, uno naranja y otro turquesa, cuyas ondas de luz se funden en una sola sobre una azotea de noche.
- DJ `bucle`: chica DJ atrapa un anillo de luz que gira sobre la mesa, con la misma silueta repetida en círculo.
- DJ `eco`: zorro DJ lanza una onda en un túnel de metro y vuelve repetida, cada vez más apagada.
- DJ `sesion`: chica y zorro DJ de espaldas ante una azotea llena de gente al amanecer, con toda la ciudad encendida.

## Atascos
- No hay sesión de cuenta real de juego en el entorno: las vistas de móvil y navegador no se pueden mirar; se comprueba con typecheck, build y pruebas.
- Los PR se unen con la integración de GitHub cuando la CI está en verde; el servidor tarda en publicar la revisión nueva y `/api/health` puede tardar en mostrarla.
- Fase 4: sin sesión real de juego no se pudieron repasar en un móvil la entrada, el carrusel, la galería, la música ni los juegos; de las cortinas solo se comprobó el componente en una página local a 360, 412 y tumbado.
- Fase 5: no hay GLB de Maya ni de Gonzo en el repositorio. Lo que queda de `SOL-WORLD.md` y de «Qué falta» de `JUEGO-RELEVO.md` pide modelos o Blender, el servidor o permisos; no se ha tocado. Los acompañantes de la sala se probaron con una prueba de código, sin dos móviles reales.
- Fase 6: documentación y listas al día. No se pudieron mirar pantallas con cuenta real ni probar con dos móviles reales; las fotos que faltan (`ciencias/hielo`, `ciencias/iman`, `academia/fr7` y las de DJ) las hace el responsable.
