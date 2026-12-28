# El Bosque de las Dos Orillas

Rama de trabajo `campaign/agntia-world-bosque`. Este archivo acompaña al código en cada corte. El recorrido inicial, las galerías, las excursiones, el ciclo estacional, la carta del álamo y su archivo están en el código de la rama. El estado de sus comprobaciones se registra al final.

## Qué se juega

En la isla, el bosque recuerda los lugares donde el agua cambió de dirección. Sus habitantes discrepan sobre si las raíces guardan lo que sucedió o lo que todavía podría suceder. El jugador llega a un claro acogedor, encuentra un sendero que se hunde y baja a un bosque con suelo, copas y habitantes propios. Debajo cambia la luz. Siguen existiendo senderos, horizontes y refugios.

La historia principal tiene tres olas. **Llegada** alterna curiosidad, humor y una pausa íntima antes del descenso. **Raíces** pasa del vértigo a la ternura, de ahí a una ausencia inquietante y luego a un hogar iluminado. **Regreso** pasa de una despedida a una celebración pequeña; la próxima visita abre otro ramal. Una escena fuerte siempre tiene cerca un lugar para parar.

## Base técnica

`apps/web/src/workspaces/world-studio-v1/live/GranMundo.tsx` es el punto de entrada jugable; `open-engine.ts` dibuja el mundo y mueve al jugador; `worldgen.ts` ya reparte el terreno y la flora por semilla. El Campus es la referencia de escala, geometría sencilla y señalética. El Bosque reutiliza los mandos y el motor de Gran Mundo. Los NPC de esta campaña tienen ubicación, aspecto y frases escritas. Se reutilizan las piezas y la composición de colores del juego.

- Cada claro tiene un motivo visual legible desde lejos, una escena breve y una salida de vuelta. Los ramales se calculan por semilla e índice. En memoria quedan únicamente la zona visible y los accesos inmediatos.
- El paso subterráneo debe partir de un hueco visible en la isla y tener salida en ambos sentidos. Puede representarse como un cambio de zona en el mismo motor. El terreno, luz y controles tienen que coincidir con esa representación.
- Los encuentros de baja intensidad cuentan como contenido completo. Sentarse, escuchar una frase o mirar un fenómeno tiene el mismo peso que alcanzar un hito.
- Cambios de partida solo con un contrato explícito. Para el primer corte los hitos y el diálogo pueden ser de sesión. Las ideas de años, civilizaciones y consecuencias tienen una primera escena jugable antes de crecer a sistemas completos.

## Cortes de producción

| Corte | Entrega concreta | Gate focal |
|---|---|---|
| 01 · Llegada | Entrada visible en la isla, claro de llegada, caminos en bucles, NPC escritos, puntos de interés y regreso. Primera bajada y vuelta por el mismo motor. | Cargar desde Gran Mundo, entrar, hablar y volver. Comprobar tipos y transiciones. |
| 02 · Raíces | Bosque subterráneo con ramales repetibles, orientación por colores, claros de respiro, personajes propios y regreso desde cualquier sector. | Recorrer tres sectores, retroceder y entrar de nuevo; número de elementos visibles acotado. |
| 03 · Estaciones imposibles | Árbol colosal, luces que reaccionan, islas suspendidas, río al revés, floración fugaz, auroras, migración celeste, bosque dentro de tronco, paisaje estacional, pueblo bajo una hoja. | Cada motivo tiene un lugar y una interacción o acontecimiento visible. |
| 04 · Archivo de lo olvidado | Umbrales, ruina con pistas, glifos, biblioteca en un árbol, sendero cambiante, señal del cielo, artefacto experimental, mapa incompleto, ritual por patrón y misterio heredado. | Seguir un hilo de pistas con rutas alternativas y una salida clara. |
| 05 · Vecinos | Árbol con recuerdos, animales distintos, compañero que decide seguirte, pueblo diminuto, sentidos de otra especie, amistad que cambia, plantas rítmicas, lluvia con identidad, rescate y reencuentro. | Hablar con cada grupo y comprobar cambios y límites de la sesión. |
| 06 · La máquina y la semilla | Máquina arraigada, claro de tiempo desigual, dos inteligencias antiguas, una isla alternativa, seres híbridos, eco del futuro, nave en raíces, visión extraña, cambio de forma y jardín simbiótico. | Entrar y salir de cada alteración recuperando controles y aspecto. |
| 07 · Noche y silencio | Huellas sin dueño, tormenta imposible, aldea vacía, criatura incomprensible, noche profunda, sueño, plaga ficticia del bosque, voces imitadas, tala por tormenta y horizonte silencioso. | La tensión deja descansos y retorno voluntario. |
| 08 · Cosas que dejan huella | Refugio, jardín, mezclas de materiales, oficios, aldea, restauración, confianza de criatura, mecanismo de transporte, colección personal y expedición. | Usar lo construido, volver y comprobar qué quedó guardado. |
| 09 · La biografía | Especie naciente, regreso a un lugar transformado, fiesta, legado, afectos, eclipse, renacimiento, memoria de un acto, cultura cambiante y el misterio del origen. | Recorrer al menos dos secuencias de distinta intensidad y comprobar sus consecuencias. |
| 10 · Continuidad | Revisitar la isla, comprobar los enlaces y los mandos táctiles, y preparar un mapa de puntos de partida para nuevos capítulos. | Gates focales y recorrido móvil completo. |

## Relevo

Cada corte se cierra con un commit de código y su evidencia aquí. Registrar qué se puede recorrer, dónde aparece en el juego, qué datos guarda, qué gate se ejecutó y qué queda pendiente. Publicar en esta misma rama según avance. La versión de una escena en el plan no se cuenta como implementada.

## Estado del primer corte

- **Construido.** Once claros, doce sendas, dieciocho vecinos fijos con modelo 3D y diálogo escrito, más doce habitantes de ramales. Hay banco, pista de alas, estanque, buzones, arco de entrada, gotas suspendidas, casas y taller. Seis encuentros modifican lo que dice un vecino al volver a hablarle en la misma sesión.
- **Subsuelo.** La boca tiene desnivel en el terreno. Al elegir bajar, el motor coloca al jugador en una cuenca con bóveda, árboles, raíces colgantes, luces y niebla. Dos cruces permiten ramificar sin límite fijo de profundidad y desandar. A partir de la segunda orilla cambia la disposición de los muros según semilla y dirección. El suelo y la bóveda base se comparten. El estado de los ramales y encuentros vive durante la sesión.
- **Cómo llegar.** En Gaming abre el gran mundo, el menú y **Bosque**. Pulsa **Ir al patio de la isla**. Sigue las losas ámbar hasta **La boca del bosque** y elige **Bajar por la grieta**. Bajo tierra, las sendas verdes llevan a la raíz de los regresos y a la mesa encendida. El panel del bosque permite salir a la isla.
- **Gate ejecutado.** Comprobación focal de geometría, datos y grafo en el entorno de herramientas. 11 claros alcanzables, 12 sendas, 1860 muestras de terreno en 5 semillas y 256 niveles lógicos con retorno correcto. Tras separar la caché del camino clásico, se comprobaron también 1170 losas nuevas con IDs distintos y se confirmó que los tres caminos clásicos siguen siendo tres antes y después de generar las sendas nuevas. Quedó un [test focal reproducible](../../apps/web/tests/bosque-dos-orillas.test.ts) en el repositorio. Los gates del repositorio y el recorrido en navegador se ejecutaron después, en el corte siguiente.
- **Continuación.** Las tres puertas siguientes ya salen del álamo, el mirador y el vivero. Véase el tercer corte.

```sh
pnpm exec tsx --test apps/web/tests/bosque-dos-orillas.test.ts
pnpm --filter @agente/web exec tsc --noEmit
```

## Segundo corte y primeras maravillas

- Cada ramal profundo monta 49 tramos conectados, tres atajos y un puente corto con dos rampas. Muros, puertas y rampas usan el índice de colisiones del juego. Al cambiar de dirección se retira la malla anterior y solo queda montada la galería actual.
- Busca el cruce morado de la memoria o el cruce ámbar de las lámparas. La luz verde indica la vuelta al cruce exacto del ramal anterior. El rellano de la pasarela tiene una pausa propia en cada uno de los cuatro ambientes. El menú **Bosque** conserva la salida directa a la superficie.
- En la isla, la corriente asciende en el mirador, una flor se abre al quedarte unos segundos junto al vivero y la aurora se mueve sobre el álamo. El motor prepara sus mallas al acercarte y las oculta al alejarte.
- **Gate focal ejecutado en el entorno de herramientas.** 128 diseños distintos de 49 tramos, cuatro ambientes y 32 recorridos de colisión, con los pasos y atajos libres y los muros retirados al salir. Los tres ciclos de movimiento pasaron 744 muestras de tiempo. El gate reutiliza la lógica pura y el índice de colisiones del proyecto. El corte siguiente incorpora los resultados del runner, el typecheck y la interfaz táctil emulada.

```sh
pnpm exec tsx --test apps/web/tests/bosque-dos-orillas.test.ts apps/web/tests/bosque-laberinto.test.ts apps/web/tests/gran-mundo.test.ts
pnpm --filter @agente/web typecheck
```

## Tercer corte · Entrar en las maravillas

| Desde | Puerta | Recorrido |
|---|---|---|
| El álamo de las cartas | Entrar en el álamo | Arcos de corteza, árboles al otro lado y la carta que echó raíces. |
| El río que subió | Subir con la corriente | Tres islas elevadas con dos puentes pisables. Una caída dentro de la zona devuelve a la primera isla. |
| Vivero de alitas | Bajar a la escala de Pizca | Pasar bajo hojas gigantes, ver la plaza de la gota y llegar a Correos del rocío. La escala se representa con las piezas del escenario. |

Cada excursión tiene tres paradas y vuelta al claro exacto. Salir de la zona retira su malla y sus suelos de colisión, también si se usa otro traslado del mundo. Los faroles de los claros tienen su propia clase y conservan la reacción de luz. Las plantas luminosas originales son del bosque de setas.

**Pruebas reproducibles**

```sh
node --import tsx --test apps/web/tests/bosque-excursiones.test.ts apps/web/tests/bosque-dos-orillas.test.ts apps/web/tests/bosque-laberinto.test.ts apps/web/tests/gran-mundo.test.ts
pnpm --filter @agente/web typecheck
pnpm --filter @agente/web build
```

El código comprobado quedó en `8337d0e`. Pasaron las 25 pruebas focales, el typecheck web y los builds de app y sitio. En Chromium se usó la interfaz real de Gran Mundo con tamaño móvil, botones táctiles y datos sintéticos. Pasaron el descenso, la entrada al ramal y el regreso al mismo cruce. También pasaron la entrada, la primera parada y la vuelta de las tres excursiones, el rescate tras una caída y la descarga de la excursión al trasladarse fuera de ella. Los escenarios se probaron en solitario. Queda la prueba en un teléfono real.

**Continuación.** La migración, las estaciones y la carta del álamo se enlazaron en el cuarto corte.

## Cuarto corte · La carta que aprendió a volver

1. En el álamo, pulsa **Abrir la carta sin dirección** y habla con Lena.
2. En el estanque, habla con Miga. La piedra deja alternar las cuatro estaciones. Cambian las copas, los brotes y el suelo de la arboleda.
3. En el mirador, habla con Oriel y pulsa **Esperar a la bandada**. La cámara encuadra el paso. Mover el personaje o girar la cámara devuelve el control normal.
4. Abre otra vez el panel del mirador, elige el color que viste y devuelve la carta a Albo. Un color incorrecto deja abierta la pista.
5. El otoño queda como estación de regreso tras completar la misión. Si vuelves al interior del álamo, la última parada tiene un detalle distinto.

La misión guarda su final con el documento de mundo existente. La piedra cambia la estación de esa sesión. Al abrir una partida completada, la arboleda vuelve a otoño. La bandada y la arboleda se dibujan en el motor del juego y quedan ocultas al alejarse. La misión usa diálogos escritos.

**Continuación.** El último anillo abre el Archivo de lo olvidado cuando Albo recupera su carta.

**Gates de este corte.** El código `d0e3af4` pasó 27 pruebas focales, el typecheck web y los builds de app y sitio. En Chromium con viewport móvil y entradas táctiles se comprobó el encuadre de la bandada, el rechazo de un color incorrecto, la entrega de la carta y su guardado. Se cambió de primavera a verano y se verificó que el otoño se recupera después de recargar una partida completada. El navegador usó una partida sintética con guardado local; falta probar el móvil físico.

```sh
node --import tsx --test apps/web/tests/bosque-*.test.ts apps/web/tests/gran-mundo.test.ts
pnpm --filter @agente/web typecheck
pnpm --filter @agente/web build
```

## Quinto corte · El Archivo de lo olvidado

- Tras entregar la carta a Albo, entra en el álamo. En **La semilla de la carta**, pulsa **Abrir el último anillo**. El regreso desde el Archivo devuelve a esa parada.
- Abre el cuaderno y recorre los tres estantes. Las figuras están talladas en tablas del escenario. Leerlas registra la pista y su descripción en el cuaderno. Las balizas conducen al cierre.
- El cierre solo acepta una combinación después de leer las tres tallas. Si pruebas otro orden, puedes seguir investigando. Al acertar, el motor cambia la escena y aparece un libro abierto donde estaban los huecos. La primera memoria y la apertura se recuperan mediante el guardado de misiones.
- Las tres misiones clásicas conservan su lista original. El juego monta las historias del bosque al componer la partida. El Archivo aparece en esa lista después de la carta.

**Siguiente corte.** Continuar el Archivo con una salida distinta, el sendero del agua quieta. Un reflejo del lago deberá revelar un paso físico entre dos claros. Introducir un descanso con NPC, una pista que se pueda llevar al estanque y una ruta de vuelta que no dependa de completar el acertijo.

**Gates.** Pasaron 41 pruebas que incluyen el bosque, Gran Mundo, las misiones clásicas y los planes de Elia. El typecheck y los builds de app y sitio pasaron en `f17404f`. En Chromium táctil se comprobó la entrada, la lectura de las tres tallas, el rechazo de un orden incorrecto, la apertura visible, el regreso al último anillo y la recuperación de la apertura al recargar la partida. La prueba usó una partida sintética con guardado local. Falta probar en móvil físico.

```sh
node --import tsx --test apps/web/tests/bosque-*.test.ts apps/web/tests/gran-mundo*.test.ts apps/web/tests/planes.test.ts
pnpm --filter @agente/web typecheck
pnpm --filter @agente/web build
```
