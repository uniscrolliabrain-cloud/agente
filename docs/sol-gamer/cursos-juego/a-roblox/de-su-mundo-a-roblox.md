# De su mundo a Roblox

**En corto.** Rojo y Luau sirven hoy y no necesitan GPU ni Windows. Vinegar funciona, pero no es oficial: vale para practicar, no para el día de publicar. Para ese día recomiendo un Windows alquilado por horas, o cualquier Windows o Mac que os dejen, porque Roblox Studio pide muy poco. Una sesión de tres horas con GPU cuesta entre 2 y 5 dólares, más el disco.

Mirado el 30 de diciembre de 2026. Los precios y las normas de Roblox cambian: conviene repasarlos la víspera.

## Qué hace cada cosa

| Pieza | Para qué | Dónde corre | Cómo está hoy |
| --- | --- | --- | --- |
| Luau | El lenguaje de Roblox | En Roblox | Oficial |
| Rojo 7.7.1 | Convierte carpetas de archivos en un juego de Roblox, y al revés | En vuestro servidor, sin ventanas | [Al día](https://github.com/rojo-rbx/rojo/releases); lo hace la comunidad, no Roblox |
| roblox-ts 3.0.0 | Traduce TypeScript a Luau | En vuestro servidor | [Vivo](https://roblox-ts.com/), también de la comunidad |
| Open Cloud | Sube una versión nueva sin abrir Studio | En vuestro servidor, con una clave | [Oficial](https://create.roblox.com/docs/cloud/guides/usage-place-publishing.md) |
| Roblox Studio | El editor, con ratón y ventanas | [Windows o Mac](https://create.roblox.com/docs/studio/setup) | Oficial |
| Vinegar 1.9.4 | Abre Roblox Studio en Linux | En un Linux con escritorio y tarjeta gráfica | [Funciona, sin apoyo de Roblox](https://github.com/vinegarhq/vinegar/releases) |

## Qué pasa solo y qué hay que rehacer

Vuestro motor es TypeScript con PlayCanvas. No hay un botón que convierta un juego entero, y quien lo prometa miente. Va por partes:

| Parte del juego | Cómo pasa | Quién |
| --- | --- | --- |
| Reglas escritas sin dibujar nada: turnos, puntos, quién gana | Sola, con roblox-ts, o con la IA en Luau | Lo lee Sol |
| Sitio, giro y nombre de cada pieza del mundo | Con un conversor pequeño, porque el mundo se guarda como datos | Hay que escribirlo |
| Modelos 3D en GLB | Se suben: Roblox acepta GLB de [hasta 20 MB cada uno](https://create.roblox.com/docs/cloud/guides/usage-assets.md) | Se revisa cada uno |
| Números del rack | Se copian como variables | Sol |
| Andar, empujar, pesar y chocar | Se rehace. Roblox trae su propia física | IA y Sol |
| Cámara, luces, botones y sonido | Se rehace | IA y Sol |
| Guardar y jugar varios | Se rehace con lo de Roblox | IA y Sol |
| El terreno de 4 por 4 kilómetros | No se pasa. Se hace un mapa pequeño para ese juego | Sol |

**Lo he probado, sin Studio.** Con Rojo en Linux he compilado los siete códigos de los cursos y un mapa de dos piezas sacado del formato de vuestro mundo: salió un archivo de Roblox. Con roblox-ts traduje la regla del tres en raya y dio bien fila, diagonal y empate. No he abierto ese archivo en Studio ni lo he jugado en Roblox.

Como orientación, el motor de vuestro mundo tiene unas 10.700 líneas y 6.300 están en archivos que dibujan o tocan la pantalla. Esa parte es la que se rehace. Por eso conviene pasar juegos pequeños, no el mundo.

## El camino, en cinco pasos

1. **El juego se acaba en su mundo.** Otra persona lo termina sin ayuda y queda guardada la versión buena.
2. **Se pasa por trozos a Luau.** Uno cada vez, con el SOP `gonzo-roblox-001`. Sol lee cada trozo.
3. **Rojo lo monta.** Una orden, `rojo build -o juego.rbxl`, y sale el archivo. Si algo está mal colocado, falla aquí y gratis.
4. **Se prueba en un sitio privado de Roblox.** Open Cloud sube la versión y Sol entra desde su tablet. Sin Studio y sin alquilar nada.
5. **Sesión con Roblox Studio.** Para lo que pide ojos y manos: colocar, iluminar, aprender el programa y publicar.

El paso 4 necesita que el sitio exista ya: Open Cloud [actualiza un sitio, no lo crea](https://create.roblox.com/docs/cloud/guides/usage-place-publishing.md). Lo normal es crearlo en la primera sesión con Studio. Tampoco sube bien algunas piezas especiales, como las uniones de bloques o las superficies avanzadas: esas se publican desde Studio.

## Las carpetas del proyecto

```
mi-juego/
  default.project.json    el mapa: qué carpeta va a qué cajón
  mapa/                   las piezas del mundo
  src/server/             lo que manda el juego
  src/client/             lo de cada persona
  src/shared/             lo que usan los dos
```

Son los mismos tres cajones del curso 23. Va en un repositorio **privado**. La plantilla está en los archivos, en `a-roblox/plantilla-rojo`.

## ¿Vinegar o Windows alquilado?

| | Vinegar en un Linux alquilado | Windows alquilado |
| --- | --- | --- |
| ¿Abre Roblox Studio? | Sí, sin apoyo de Roblox | Sí, es lo oficial |
| Fallos conocidos | [Inicio de sesión, ventanas que no encajan y tarjetas NVIDIA](https://vinegarhq.org/Vinegar/Troubleshooting.html) | Los de cualquier Windows |
| Rojo dentro de Studio | El complemento [se instala a mano](https://github.com/rojo-rbx/rojo/issues/1247) | Con un clic o una orden |
| Claude o Agntia Code dentro de Studio | Roblox [solo lo explica para Windows y Mac](https://create.roblox.com/docs/studio/mcp) | Sí |
| Precio por hora | Unos [0,07 dólares con una RTX 3060 y 0,44 con una 4090](https://aliteq.com/vast-ai-pricing.md) en Vast.ai | [0,65 a 1 dólar](https://vagon.io/blog/best-cloud-pc-services) en AirGPU, Paperspace o Vagon |
| Tres horas | De 0,20 a 1,50 dólares | De 2 a 3 dólares, algo más con mejor tarjeta |
| Aparte | Disco mientras exista la máquina | Disco: unos 3,50 a 8 dólares al mes |
| De quién es la máquina | En Vast.ai, de particulares | De una empresa |

**Mi recomendación: Windows para publicar y Vinegar solo para practicar**, y si es posible en un Linux vuestro. No es por el precio. Es porque en una máquina de un desconocido no se debe iniciar sesión con la cuenta de un menor, y porque un día especial no puede acabar peleando con el instalador.

El problema de lentitud de Vinegar [se dio por cerrado en septiembre](https://github.com/vinegarhq/vinegar/issues/778), así que ha mejorado. No lo he instalado: esto sale de sus páginas.

**¿Hace falta GPU?** Para juegos pequeños, seguramente no. Roblox pide [Windows 10 o macOS 10.14 y 3 GB de memoria, y recomienda 8](https://create.roblox.com/docs/studio/setup). Un portátil normal prestado una tarde sale gratis. La GPU se nota al moverse con soltura por el mapa y a distancia, y en vuestro caso evita sorpresas.

## La sesión, paso a paso

**La víspera, sin alquilar nada**

- [ ] El juego compila con Rojo y se ha leído entero.
- [ ] La cuenta de Roblox tiene verificación en dos pasos y la comprobación de edad hecha.
- [ ] Hay una lista con tres cosas que hacer en Studio. Solo tres.
- [ ] Cartel, nombre y descripción preparados.

**El día, unas tres horas**

1. Un adulto enciende la máquina, instala Roblox Studio e inicia sesión. Unos 30 minutos, sin Sol delante.
2. Se abre `juego.rbxl`. Sol busca su dragón en el árbol y se hacen las capturas reales para el curso 23.
3. Las tres cosas de la lista, con las manos de Sol.
4. Se juega dentro de Studio con dos personas simuladas.
5. Se publica en privado y Sol entra desde su tablet.
6. Se guarda el archivo en GitHub. Con `rojo syncback` lo tocado en Studio vuelve a las carpetas.
7. Se cierra la sesión de Roblox y se **borra** la máquina, disco incluido. Apagarla puede seguir costando.

**Con Vinegar**, en un Linux con escritorio, cambian tres pasos: se instala con `flatpak install flathub org.vinegarhq.Vinegar`, el complemento `rojo.rbxm` se copia a mano en la carpeta de complementos, y si falla el inicio de sesión se apaga la opción de páginas web para usar el navegador. En Vast.ai la plantilla es [«Ubuntu Desktop (VM)»](https://docs.vast.ai/linux-virtual-desktop) y se maneja desde el navegador.

## Lo que pide Roblox para publicar

Sol tiene trece años, y eso cambia quién puede entrar:

| Quién entra | Qué pide Roblox |
| --- | --- |
| Solo Sol y quien edita | Cuenta en regla |
| [Hasta 10 invitados](https://en.help.roblox.com/hc/en-us/articles/203313890-How-to-Publish-Games-on-Roblox) para probar | Comprobación de edad. No está en todas las regiones |
| Amigos de confianza y mayores de 16 | Comprobación de edad, cuenta de más de dos días y un cuestionario |
| [Todas las edades](https://create.roblox.com/docs/production/publishing/kids-and-select) | Lo anterior, verificación en dos pasos, 1.000 Robux que se devuelven o dos meses de suscripción, y 100 partidas de mayores de 16 en 60 días |

Para menores de 18, la comprobación de edad se hace con una estimación por la cara. Es una decisión vuestra, no de Sol ni mía.

**Empezad por los diez invitados.** Es gratis, encaja con el éxito del curso y evita desconocidos. No he podido confirmar si está disponible en España: se ve en la propia cuenta.

## Comparado con vuestro «día Windows»

Vuestros documentos ya iban bien. El orden no cambia: su mundo primero, Roblox después y Studio al final. Cambian tres cosas:

- **Ese día ya no se convierte nada.** Se llega con el juego compilado y probado en Roblox. La sesión queda para Studio y la ceremonia.
- **Puede haber varias sesiones.** A unos 3 dólares, no hay que jugárselo todo a una.
- **Publicar una versión nueva no necesita alquiler.** Con Rojo y Open Cloud se hace desde vuestro servidor, siempre con vuestro sí.

## Cómo lo aprende Sol

El curso 27 son seis módulos: decidir la primera versión de su juego grande, repartir en tres montones, pasar el primer trozo, el día del ordenador, la lista del autor y publicar. Antes, el 23 le enseña Studio con fotos y el 21 le enseña a guardar versiones.

## Lo que falta en vuestro software

Lo he mirado en el código. El servidor en marcha no lo puedo ver.

- **Agntia Code de Sol.** Según el repositorio, no está montado. Necesita su propio puente, con usuario, carpeta y clave separados de los vuestros. Sin él, los cursos se hacen desde vuestra cuenta, con vosotros al lado.
- **La fábrica de Roblox.** Está escrita como plan en `docs/pendientes/SOL-WORLD.md`, punto 5, y es justo este camino: archivos Luau, Rojo y Open Cloud. No está hecha.
- **El texto fijo de Gonzo.** Hoy le ordena escribir archivos enteros de Luau y no nombrar nunca Roblox Studio. Choca con los cursos 1 a 16, que no llevan código, y con el 23 y el 27. Está en `juego-gonzo.ts` y no se cambia desde la pantalla. Este sería el arreglo, solo de la primera regla:

```
- El juego se hace primero en su mundo, con prompts. El código Luau, GitHub y Roblox Studio aparecen solo cuando lo dice la tarjeta del curso. Hasta entonces, no escribas código. Con la tarjeta delante, enseña trozos cortos que se puedan leer juntos. Roblox Studio se enseña con fotos reales y se abre solo en una sesión preparada con sus padres.
```

No he tocado nada de esto: es código, y me pedisteis solo los cursos y sus textos.
