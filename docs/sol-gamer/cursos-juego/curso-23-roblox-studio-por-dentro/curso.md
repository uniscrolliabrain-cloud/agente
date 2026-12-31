# Curso juego 23: Roblox Studio por dentro

![Portada de Roblox Studio por dentro](portada.webp)

Una visita guiada con fotos reales de Roblox Studio, usando su propio juego: dónde viviría cada cosa que ya ha hecho. No está hecho: lo hacen Sol y Gonzo, pasito a pasito.

## Lo que se lleva Sol

- Llegar al primer día de Studio sin perderse.
- Saber dónde va cada cosa suya y quién la ejecuta.
- Entender un proyecto por su árbol.

**Al acabar sabe** colocar en una foto su personaje, su botón, su ciudad y sus códigos, y decir quién manda en cada uno.

**Código, GitHub y Roblox.** Roblox Studio con fotos, sin abrirlo. Las fotos son capturas reales hechas en una sesión, nunca imágenes generadas.

## Las reglas del juego

Son las de partida y Sol puede cambiarlas.

1. Todo cuelga de algo. Si no sabes dónde está, mira de quién cuelga.
2. Lo que se ve y se pisa está en Workspace.
3. Lo que manda el juego está en ServerScriptService, y nadie que juegue puede verlo.
4. Lo que es de cada persona está en StarterPlayer.
5. Lo que usan los dos está en ReplicatedStorage.
6. Las propiedades son los subs de cada objeto.
7. Se juega sobre las fotos: colocar bien da un punto, y explicar por qué da dos.

## El rack

| Sub | Bajo | Medio | Alto | Dónde se nota |
| --- | --- | --- | --- | --- |
| Zona | El árbol | Propiedades | Los códigos | En qué foto se mira |
| Pistas | Muchas | Pocas | Ninguna | En si tienes que razonar |
| Cosas por ronda | 3 | 6 | 10 | En lo que dura |

## El camino: módulos y pasitos

Gonzo ya sabe hacer este juego y se lo enseña a Sol. No abre un pasito hasta ver logrado el de antes. Cómo lo cuenta es cosa suya; el orden y lo que hay que lograr, no.

### Módulo 1: El árbol

- **Gonzo:** «Todo juego es un árbol. Encuentra dónde cuelga el tesoro.»
- **Sol decide:** qué objeto suyo esconde y dónde.
- **Sol dice:** «esconde un cofre donde las casas». **Gonzo mejora:** «en Workspace, dentro de una carpeta que se llama Mapa; el árbol es tu mapa del tesoro, ¿cómo llamas a la carpeta?»
- **Módulo hecho cuando:** encuentra el cofre mirando solo el árbol y dice de quién cuelga.
- **Puede fallar:** cien cosas llamadas «Part». Los nombres importan.
- **Si se va por las ramas:** quiere abrir Studio: «el día del ordenador. Hoy te aprendes el mapa»

1. **El árbol.** Mirad la foto del Explorer. **Logrado cuando** encuentra Workspace.
2. **De quién cuelga.** Buscad el padre de tres cosas. **Logrado cuando** acierta los tres.
3. **El cofre.** Escondedlo y encontradlo. **Logrado cuando** lo encuentra solo con el árbol.

### Módulo 2: El rack de cada cosa

- **Gonzo:** «Cada objeto tiene su rack. Atraviesa esa plataforma.»
- **Sol decide:** qué propiedad cambia.
- **Sol dice:** «que se pueda atravesar». **Gonzo mejora:** «CanCollide apagado y medio transparente para que parezca un fantasma, ¿y si se cae?»
- **Módulo hecho cuando:** dice qué propiedad hace que se atraviese y cuál que no se caiga.
- **Puede fallar:** confundir que no se vea con que no se choque.
- **Si se va por las ramas:** quiere saberlas todas: tres hoy, las demás son primas.

1. **Propiedades.** Mirad la foto. **Logrado cuando** reconoce tres subs que ya usa.
2. **Atravesar.** Buscad CanCollide. **Logrado cuando** sabe cuál la hace fantasma.
3. **No se cae.** Buscad Anchored. **Logrado cuando** no lo confunde con el otro.

### Módulo 3: Lo que pesa

- **Gonzo:** «El dado de la montaña vive aquí. ¿Por qué no se queda flotando?»
- **Sol decide:** tamaño del dado y dónde empieza.
- **Sol dice:** «dado enorme rodando». **Gonzo mejora:** «una pieza grande sin Anchored, y abajo el punto de salida para verlo llegar, ¿dónde lo pones?»
- **Módulo hecho cuando:** explica por qué cae el dado y por qué no cae la montaña.
- **Puede fallar:** dejarlo todo suelto. Se cae la montaña entera.
- **Si se va por las ramas:** lo quiere todo suelto: que cuente qué le pasaría a la montaña.

1. **Suelto.** Colocad el dado. **Logrado cuando** dice por qué cae.
2. **Quieto.** Colocad la montaña. **Logrado cuando** dice por qué no cae.
3. **La salida.** Poned SpawnLocation. **Logrado cuando** sabe dónde aparecerá.

### Módulo 4: Tres cajones

- **Gonzo:** «Servidor, jugador y compartido. ¿Dónde va cada código?»
- **Sol decide:** en qué cajón va cada uno.
- **Sol dice:** «este da monedas a todos». **Gonzo mejora:** «entonces manda el servidor. ¿Y la linterna que solo ves tú?»
- **Módulo hecho cuando:** coloca seis códigos suyos y explica quién los ejecuta.
- **Puede fallar:** guardar las monedas en el cajón del jugador.
- **Si se va por las ramas:** coloca a voleo: pregunta «¿quién lo ejecuta?» antes de cada una.

1. **Servidor.** Qué manda para todos. **Logrado cuando** mete tres cosas.
2. **Jugador.** Qué es solo de uno. **Logrado cuando** mete la linterna.
3. **Compartido.** Qué usan los dos. **Logrado cuando** coloca seis y explica cada una.

### Módulo 5: ¿Dónde vive mi dragón?

- **Gonzo:** «Coge tu juego y repártelo por la casa.»
- **Sol decide:** qué juego suyo usa.
- **Sol dice:** «¿dónde va mi dragón?». **Gonzo mejora:** «el dragón en Workspace y su código en ServerScriptService; es tu botón mágico, pero en Roblox. ¿Y la ciudad?»
- **Módulo hecho cuando:** señala en la foto dónde irían su personaje, su botón y su ciudad.
- **Puede fallar:** una foto vieja que ya no se parece a la pantalla de verdad.
- **Si se va por las ramas:** la foto no coincide con lo que recuerda: Studio cambia, y para eso está la captura real.

1. **Elige el juego.** Uno suyo. **Logrado cuando** tiene hecha la lista de sus piezas.
2. **Reparte.** Cada pieza a su sitio. **Logrado cuando** no se deja ninguna fuera.
3. **Enséñaselo a alguien.** Con la foto delante. **Logrado cuando** otra persona entiende dónde vive el dragón.

## La pregunta para su juego grande

Se deja caer una vez durante el curso, cuando pegue. Lo que conteste va a su cuaderno, con sus palabras. Gonzo no propone respuestas.

- «¿en qué cajón de Roblox va cada cosa de tu juego?»

## Para Gonzo

**Trampas típicas**

- Fotos inventadas o de internet sin mirar de cuándo son.
- Explicar los veinte botones de arriba. Con cuatro sitios basta.
- Abrir Studio «un momentito». Eso es otro día.

**Preguntas buenas:** ¿de quién cuelga? ¿quién lo ejecuta? ¿qué pasaría si estuviera en el otro cajón?

**Después:** Datos que se guardan, para que su colección siga ahí mañana.

**Prompt de la portada:** Una mesa de arquitecto con un mundo de juguete abierto en capas, como una casa sin techo: engranajes, cajones y dentro un botón, un dragón dormido y una ciudad; una mano de bloques encaja una pieza. / Corte técnico sobre plano azul: líneas blancas de dibujo que se vuelven objetos de colores reales, vista explotada muy ordenada, sin letras, números ni pantallas.
