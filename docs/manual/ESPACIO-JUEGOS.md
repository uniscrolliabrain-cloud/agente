# El espacio de juegos

Una empresa más (`juego`) en la misma instalación y la misma base que Agntia, con sus datos separados. Es de una familia: una o más personas que dirigen y una o más que colaboran. Solo abre Maya, Gonzo, el juego, Agntia Code y Mi espacio (Drive, documentos, hojas, PDF y perfil). El correo está cerrado.

## Alta

En **Ajustes › Espacio de juegos**, solo el fundador y desde Agntia. Por dentro es `POST /api/juego`:

```json
{ "nombre": "…", "dueno": { "nombre": "…", "direccion": "…", "clave": "…" }, "colaborador": { "nombre": "…", "direccion": "…", "clave": "…" } }
```

`direccion` es lo que va antes de la arroba. El fundador pone la primera contraseña de las dos cuentas, de 10 caracteres o más; es la única alta en que no la elige cada persona con su enlace. Después cada una puede cambiar la suya. La dirección sirve para entrar; no crea un buzón de correo. Solo puede haber un espacio de juegos. Los nombres y las direcciones viven en la base, nunca en el repositorio.

## Añadir a alguien

Quien dirige, dentro del espacio, en **Mi perfil › Mi cuenta › Añadir a alguien**. Se escribe su nombre y su dirección, se dice quién es (mamá, papá, hija o hijo) y sale un enlace de un solo uso, que caduca en 3 días, para que esa persona elija su contraseña. No se recrea nada: el chat, los archivos y los mundos siguen igual. Mayúsculas y minúsculas dan lo mismo en la dirección. Cómo se ve: [captura](ux-estilo/referencias/37-familia-de-tres.jpg).

Mamá y papá dirigen; hija e hijo colaboran. Quienes dirigen cuidan por igual de quien colabora: leen sus chats y archivos, cambian a Maya y Gonzo y añaden personas. Entre ellos, cada uno lo suyo: no ven los chats ni los archivos del otro, ni pueden cambiarle la contraseña o quitarle el acceso. Mientras no haya entrado nunca, se le puede dar otro enlace. Si después olvida su contraseña, la app todavía no la recupera.

## Su propia dirección (`PORTADA_SOL_V1`)

`elmundodesol.agntiapro.com` es otra puerta a esta misma app y al mismo servidor. Sin sesión enseña su portada (`apps/web/src/portada-sol/`); al entrar lleva a El Mundo, también a quien tenga además otra empresa. Una cuenta que no sea del espacio no pasa por aquí. Quien entra con Google usa la web de siempre, que sigue igual.

- El servidor (`apps/server/src/portada-sol.ts`) cambia el título, la foto al compartir y el nombre al instalarla, y acepta ese origen exacto. No hace falta tocar `ALLOWED_ORIGINS` ni `PUBLIC_API_URL`.
- El proxy o el túnel tiene que dejar pasar el `Host` tal cual. Con otro `Host` sigue saliendo la portada, pero con el nombre de AgntiaPro al compartirla.
- Para verla en cualquier dominio: `/?portada=sol`.
- Cada dirección guarda lo suyo en el navegador: hay que entrar otra vez, y lo que solo vive en el aparato (música subida a la mesa de DJ, tema, avisos) no pasa de una a otra. Lo que está en la cuenta sale en las dos.
- Los enlaces para elegir contraseña siguen abriendo app.agntiapro.com.

## Si una contraseña no entra

El fundador no puede verla ni volver a ponerla desde Ajustes. Para la de quien colabora, quien dirige entra en el espacio y, en **Mi perfil › Mi cuenta**, toca a esa persona y «Ha olvidado su contraseña»: sale un enlace de un solo uso para elegir otra. Si ahí pone «sin acceso», antes hay que devolvérselo.

## Qué se abre

La lista está en `apps/server/src/juego.ts` y se aplica en el servidor. Lo que no está en ella devuelve 403, también para el dueño. Quien colabora no puede borrar conversaciones.

## Interfaz

Portada, barra lateral y barra de abajo propias, siempre en oscuro: `apps/web/src/juego/`. Solo sale en la empresa `juego`. El juego, Drive, hojas y perfil son las pantallas de siempre. «Crear juego» prepara el encargo y lo lleva al chat de Gonzo; guardar el proyecto y publicarlo en Roblox todavía no está hecho.

La portada baja como un muro (`PORTADA_MURO_V1`): entre lo de siempre salen los cursos en grande, primero el que se tiene abierto y al final los acabados; los juegos; Nácar y Aérea; y «Dentro del juego», que dice dónde está cada cosa. Al volver sigue por donde se dejó. Algo nuevo en el espacio tiene que verse también aquí.

Los juegos salen arriba en un carrusel (`CARRUSEL_JUEGOS_V1`, `apps/web/src/juego/Juegos.tsx`): el Lago del Bosque, Nácar y Aérea, el ajedrez, los de Agntia Code de cada uno y los que otros han hecho públicos. Un juego nuevo del espacio se añade a esa lista.

Jugar y construir solo van con el móvil tumbado (`SOLO_TUMBADO_V1`, `live/Tumba.tsx`): de pie, un aviso tapa el juego y ofrece girar o volver. Vale para El Mundo, los juegos de Agntia Code y Nácar (`mundo/tumbado.ts`). Solo mira pantallas táctiles: en ordenador no sale. El ajedrez, los cursos y «Crear juego» siguen valiendo de pie.

Entre los cursos salen también los mundos de Luau Academy, primero el que toca, y seis carruseles de consejos (`CONSEJOS_MURO_V1`): los personajes de las portadas de los cursos hablan encima de su foto. Los textos se corrigen en `apps/web/src/juego/consejos-datos.ts`; no piden nada al servidor ni usan imágenes nuevas.

Las materias que no son de juegos (ciencias, francés, valores…) van en `packages/domain/src/muro/` (`MURO_TEMAS_V1`): un archivo por materia y una línea en `index.ts`. Hay dos tipos de pieza: un carrusel de consejos, y una entrada corta que se abre en una ventanita, con una pregunta para comprobar si se ha entendido. El botón lleva la pregunta ya escrita al chat de Maya o de Gonzo. Las materias se turnan, así que no hay que tocar `Casa.tsx`. Lo que lleva `reserva: true` está hecho y guardado, pero no sale; quitarlo lo publica. Las fotos, a 840x560, en `apps/web/src/juego/img/muro/<materia>/`.

**Ciencias** (`packages/domain/src/muro/ciencias.ts`) tiene 28 piezas; `ciencias-casa` y `ciencias-iman` están en reserva porque faltan las fotos `hielo` e `iman`. El buscador de Maya reconoce las preguntas nuevas de Ciencias (`apps/server/src/juego-saber-ciencias.ts`). **Francés** (`packages/domain/src/muro/frances.ts`) tiene 6 piezas; `frances-calle` y `frances-escribir` están en reserva como en su texto original. Las fotos están en `apps/web/src/juego/img/muro/ciencias/` y `apps/web/src/juego/img/muro/frances/`. Pruebas: `tests/juego-muro.test.ts`, `tests/juego-ciencias.test.ts` y `tests/textos-juego.test.ts`.

**Modo Emperador** (`MODO_EMPERADOR_V1`, `packages/domain/src/muro/valores.ts`) son memes propios de valores y habilidades para la vida: Marco Aurelio, mandar en uno mismo, liderar, emociones, cuerpo, pensar creativo, en sistema y con criterio, y cómo funciona la cabeza. Hay dos piezas por tema; una sale y la otra está guardada. El texto del meme es el campo `meme` y lo pone la app encima de la foto, así que se corrige sin hacer otra imagen. No es terapia ni consejo médico. Las frases de Marco Aurelio van contadas con nuestras palabras. Fotos originales: commit `88eb12544`, `assets/generated/emperador/`.

Para jugar juntos se pone el mismo código de sala en todos los aparatos: caben ocho. Entre dos, la voz va directa de un aparato a otro; con más, pasa por el servidor sin guardarse. En la sala, cada jugador ve también a los acompañantes del otro (`acompanaDe` en `W/live/campus/gente.ts` y `acomp` en `W/live/coop.ts`); si los dos llevan a la misma persona, manda el que la lleva en su aparato. En Rodaje, «mi compañero» sigue pensado para dos.

El aviso de instalar (`InstallAppNotice`) sale también al abrir El Mundo desde el navegador: arriba, con «Descargar la app» («Télécharger l'application» en francés), lleva a `/descargar` (con `?l=fr` en francés), se cierra con una X, ocupa su sitio sin tapar nada y no sale dentro de la app instalada.

El chat de todos y quién está conectado salen de `/api/juego/casa` (`apps/server/src/juego-casa.ts`).

## Idioma de cada cuenta

- El idioma de la interfaz se guarda en la cuenta (`IDIOMA_CUENTA_V1`), no solo en el aparato. Al entrar desde cualquier aparato se abre en ese idioma.
- Quien dirige lo elige en **Ajustes › Tu correo AgntiaPro › Mi cuenta**: toca a la persona y elige su idioma. Cada persona puede cambiarlo con la bandera de **Ajustes**; si no elige ninguno, sigue el del aparato.
- Maya y Gonzo contestan siempre en el idioma de la cuenta. Las lecciones de la escuela de francés pueden explicar en español.

## Maya y Gonzo

Maya ayuda con el cole y acompaña; Gonzo enseña a programar. Quien dirige cambia su frase, su carácter y lo que saben en «Cómo son Maya y Gonzo». Detrás van siempre, y no se cambian desde la app, cómo se programa en Roblox y los límites con un menor (`apps/server/src/juego-gonzo.ts`). Por dentro, el chat de Maya es el hilo del agente `laia` y el de Gonzo, el de `lucas`. No es la Elia de Agntia: no lleva su historia ni su motor.

Antes de llamar al modelo se mira lo escrito (`apps/server/src/juego-cuidado.ts`). Si habla de un peligro o de algo sexual, la respuesta es fija y el modelo no interviene. Los personajes del juego contestan igual; su charla no se guarda. Lo que contesta el modelo de los personajes pasa por la misma revisión; lo de Maya y Gonzo, todavía no. Entiende español y las frases más claras en francés (`CUIDADO_FRANCES_V1`); la respuesta fija sale siempre en español. Es una lista de palabras: puede saltar jugando o no ver algo escrito de otra forma.

Contestan por el chat normal, no por Cognition V2: no hace falta tocar `COGNITION_V2_TENANTS`. Aparte de dibujar, no tienen herramientas de correo, archivos de empresa ni tareas.

Maya y Gonzo hacen dibujos (`apps/server/src/juego-imagen.ts`): solo imágenes, con el modelo más barato (menos de un céntimo), ocho por persona y día entre los dos y dentro del tope diario del Estudio. Antes de pagar se mira la descripción en español y en inglés; es una lista de palabras, no revisa la imagen ya hecha. Salen debajo de su respuesta (`GET /api/juego/casa/dibujos/:hilo`) y quien dirige los ve al leer ese chat. Hace falta `ESTUDIO_IA=1`; sin él, ninguno tiene la herramienta.

Copiar y guardar (`COPIAR_JUEGO_V1`, `apps/web/src/juego/Copiar.tsx`): cada mensaje tiene «Copiar» y al final del chat está «Copiar toda la conversación», que pone quién dice cada cosa y conserva el código tal cual. Un dibujo se copia (siempre como PNG), se descarga o se guarda en la carpeta «Descargas» del Drive de quien toca; si no existe, se crea. En un mensaje caben 30.000 letras: el servidor guarda hasta 32.000.

### La galería (`GALERIA_JUEGO_V1`)

Una ventanita (`apps/web/src/juego/Galeria.tsx`) que se abre desde el menú, la portada y el botón de imagen de los chats de Maya y Gonzo. Servidor: `apps/server/src/juego-galeria.ts`.

- **De todos:** lo que su dueño ha puesto ahí y las imágenes de la app, que salen solas de sus carpetas (`fotos-app.ts`). Subir directamente aquí, solo quien dirige: a los demás el mismo botón se lo guarda en «Mías».
- **Mías:** las imágenes del Drive de esa persona y los últimos dibujos de Maya y Gonzo. Lo subido va a la carpeta «Galería» de su Drive. Quien dirige no ve aquí lo privado de otra persona; en Drive sigue como siempre.
- Una imagen es de todos si su dueño la ha puesto en la galería **y** sigue compartida en Drive. Compartir desde Drive no la mete en la galería.
- Con cada una: llevarla a Maya o a Gonzo, crear una historia (chat de Maya), crear manga (a la primera viñeta vacía de su página; no pisa ninguna), descargar y compartir. El cortometraje sale como «Próximamente».
- En los chats de Maya y Gonzo hay dos botones: subir una foto del aparato, que va solo con ese mensaje, y abrir la galería.
- En el chat la imagen viaja como adjunto, reducida a 1280 puntos. Para dibujar a partir de ella, `crear_imagen` recibe su id y usa Muse Image 2 (un céntimo de dólar); sin imagen sigue Flux. Cuenta dentro de los ocho al día. El filtro mira el texto, no la imagen subida.
- **Enlace para Claude:** quien dirige lo hace y lo corta al final de «De todos». Abre `GET /api/auth/galeria` (la lista) y `/api/auth/galeria/:id` (la imagen; `?mini` para la pequeña) con la llave en la cabecera `x-galeria`. Solo lee, y solo lo de todos. Se guarda la huella, nunca la llave: no la escribas en el repositorio.

Prueba: `tests/juego-galeria.test.ts`.

### Los cursos de Gonzo (`CURSOS_JUEGO_V1`)

En **Cursos**, en el menú y en la portada: 27 juegos con su portada, sus reglas, su rack y su camino de módulos y pasitos. «Empezar con Gonzo» abre el curso y su chat. Encima del chat sale el pasito de ahora: «Logrado» abre el siguiente y la equis sale del curso sin borrar lo hecho.

- Cada persona lleva su camino, también quien dirige. Uno no toca el de otro (`GET` y `PUT /api/juego/casa/cursos`).
- El orden lo lleva el servidor (`apps/server/src/juego-cursos.ts`). Gonzo recibe solo el pasito de ahora y el nombre de los módulos; no puede marcarlo como logrado. Sus límites siguen detrás.
- Con un curso abierto, la guía del curso sustituye a «cómo se programa en Roblox»: menos código de golpe y más preguntas. Sin curso, Gonzo es el de siempre.
- El contenido está en `apps/server/src/juego-cursos-datos.ts` y se corrige a mano. `{quien}` es el nombre de quien hace el curso. No se escriben nombres ni ideas de nadie: el repositorio es público.
- Portadas: `apps/web/src/juego/img/cursos/`, con el nombre del curso. Construir el juego necesita Agntia Code de este espacio o Roblox Studio en un ordenador.

### Luau Academy (`LUAU_ACADEMIA_V1`)

En **Academia**, en el menú y en la portada. Es un camino de 14 mundos al estilo Duolingo; ya se juegan todos, con 72 microlecciones y 14 retos.

- Cada pantalla propone una cosa: elegir, verdadero/falso, parejas, huecos, ordenar piezas o líneas, predecir la salida o escribir código. Al aparato no le llega la respuesta buena; corrige el servidor comparando con las respuestas aceptadas. **No ejecuta código de nadie.**
- XP por ejercicio (5) y bonus al acabar (15 por lección, 25 por reto, 10 por el primer repaso), solo la primera vez. La racha cuenta días de práctica y no castiga: si se corta, al volver empieza en 1. Las insignias y el dominio por competencia van aparte del XP.
- El dominio necesita aciertos repetidos en varios formatos y sin pistas. El repaso sale de las lecciones ya hechas, primero de lo que más ha costado y mezclando formatos.
- El avance es de cada persona (`juego-casa`/`academia`). Se pausa y se continúa en el mismo ejercicio. Abrir un curso de Gonzo cierra la clase de la Academia, y al revés.
- Con una clase abierta, Gonzo recibe su tarjeta en el chat. Sin clase, sigue con su taller de siempre.
- Contenido: `apps/server/src/juego-academia-datos.ts`, `juego-academia-m0.ts` a `m13.ts` y `juego-academia.ts`. Pantalla: `apps/web/src/juego/Academia.tsx`. Portadas: `apps/web/src/juego/img/academia/`, con el nombre del mundo (`m0` a `m13`).

Pruebas: `tests/juego-academia.test.ts`.

### Las escuelas de la Academia (`ESCUELAS_V1`)

La Academia tiene pestañas: Luau Academy, con Gonzo, y las materias de Maya. Cada escuela guarda su avance aparte.

- Una escuela nueva es un archivo de datos con los tipos de `juego-academia-tipos.ts` y una línea en `apps/server/src/juego-escuelas.ts`. Las rutas son las mismas con `?escuela=`.
- `libre` abre todos los mundos desde el principio. `desde` en un mundo lo abre solo ese día; hasta entonces sale como «Próximamente».
- Cada profe tiene una sola clase abierta por persona y la recibe en su chat.
- Un mundo sin portada se ve con su color. La portada es `apps/web/src/juego/img/academia/<mundo>.webp`.

### Francés con Maya (`FRANCES_MAYA_V1`)

- Ocho mundos, 32 lecciones y 8 retos. Los cuatro primeros están abiertos; los otros se abren el 7, 14, 21 y 28 de enero de 2027. Contenido: `juego-frances-datos.ts` y `juego-frances-mundos-a.ts` y `-b.ts`.
- Al escribir en francés no cuentan las mayúsculas ni el punto final; los acentos, sí. Si solo fallan los acentos, lo dice. Hay botones con las letras acentuadas.

### Lo que sabe Maya (`SABER_MAYA_V1`)

- Maya tiene tarjetas de conocimiento por materia, escritas a mano. Al escribirle, el servidor busca las que encajan y se las pone delante, sin gastar en otro modelo. También mira los fallos típicos: «j'ai allé» trae la tarjeta de los verbos con être.
- Vale para su chat, sus llamadas y la llamada de grupo. Va aparte de «Cómo son Maya y Gonzo»: aunque quien dirige cambie su carácter, lo conserva.
- Francés: `juego-saber-frances*.ts`, con su forma de enseñar y de corregir. Una materia nueva es su archivo y una línea en `MATERIAS`, en `juego-saber.ts`.
- Ciencias: en el muro, `packages/domain/src/muro/ciencias.ts`; las entradas «Encuentra el fallo» hablan de un error de su propia foto, así que foto y texto van juntos. Las tarjetas, en `juego-saber-ciencias.ts`, con la física como fuerte y algo de química, biología y geología. En los problemas va paso a paso y no da la solución.
- Valores y habilidades: `juego-saber-valores.ts`, nueve tarjetas con los temas de Modo Emperador.

Pruebas: `tests/juego-frances.test.ts` y `tests/juego-ciencias.test.ts`.

### Taller de manga (`TALLER_MANGA_V1`)

«Crear manga», en el menú; también en el muro y al final de **Cursos**. Lo lleva Maya.

- Son ocho prompts: dónde, quién, por qué, con quién, qué pasa, cómo se ve, cómo suena y con qué tinta. En cada uno se elige (o se escribe «La mía»), se juega un duelo de prompts, se dibuja a mano y se ve crecer el prompt entero. Suena la música de siempre.
- Lo elegido es de cada persona: `GET` y `PUT /api/juego/casa/manga` (`apps/server/src/juego-manga.ts`). Lo escrito con sus palabras pasa por el mismo cuidado que el chat antes de guardarse.
- Maya recibe la historia y el paso en su chat durante las seis horas siguientes a tocar el taller; después vuelve a ser la del cole.
- «Pedírselo a Maya» abre su chat con el prompt escrito y no lo envía. Los dibujos gastan los ocho al día de siempre. `GET /api/juego/casa/manga/dibujos` trae los ya hechos para ponerlos en la página.
- A mano, cada prompt trae un reto (`mano`) y casi todos un calentamiento más fácil (`calienta`); cuatro enseñan además la ficha del personaje a color. En «Tu cuaderno» están las quince láminas.
- El cuaderno y la página se guardan solo en ese aparato, separados por persona (`apps/web/src/juego/manga/guarda.ts`). Para llevárselos: descargar o guardar en Drive.
- Contenido: `packages/domain/src/manga/taller.ts`. Pantallas: `apps/web/src/juego/manga/`. Fotos: `apps/web/src/juego/img/manga/`; si falta una, el taller funciona igual sin ella.

Pruebas: `tests/juego-manga.test.ts`.

### Llamarles (`LLAMADA_JUEGO_V1`)

En el chat de cada uno hay un botón de llamada y otro de videollamada. Es la misma llamada de Agntia (`apps/web/src/components/LiveCall.tsx`) sobre el mismo hilo: lo hablado queda escrito, quien dirige lo puede leer y pasa por el mismo cuidado que lo tecleado.

No cuesta dinero de voz ni de cara; el modelo que contesta es el del chat. En este espacio solo hay voces de este servidor (Eve para Maya, Marius para Gonzo), el dictado es el propio y, si falla, la llamada lo dice: la voz de un menor no va a ElevenLabs, Anam ni Simli. Tampoco se piensa por adelantado, porque se saltaría el cuidado. De `/api/calls` solo se abre lo justo (`LLAMAR` en `apps/server/src/juego.ts`).

La cara es un retrato que dibuja el propio aparato (`CARA_VIVA_V1`, `apps/web/src/lib/cara-viva.ts`): abre la boca con el sonido, parpadea y se mueve un poco. Para cambiarlo, otra foto cuadrada en `apps/web/src/juego/img/` y sus medidas en `apps/web/src/juego/caras.ts`. Los retratos de la familia no se guardan aquí: el repositorio es público.

## Agntia Code (`CODE_JUEGO_V2`)

Es el Agntia Code de gaming y Roblox. Se abre dentro de su app, con los botones de abajo y la barra lateral a la vista. Se le pide hablando o pegando un encargo de Gonzo. Hace juegos de El Mundo, scripts de Roblox y lo que los acompaña: personajes, objetos, música y tráileres. No sirve para otra cosa.

Es de cada persona, no de la familia: sus chats y sus juegos solo los ve ella, tampoco quien dirige. Un juego lo ven los demás si su dueño pulsa «Hacer público»; entonces sale una copia de esa versión en la portada de quien tenga cuenta aquí.

| Pieza | Qué hace |
|---|---|
| `apps/server/src/juego-code.ts` | El portero y las rutas. Antes de construir pasa el cuidado de siempre y luego una pregunta al modelo: ¿es un juego? Si no lo es, o si no se puede comprobar, no pasa y no gasta. Los juegos van en `/api/juego/juegos` |
| `apps/server/src/code/juego/cajas.ts` | El reparto: una caja por persona, con su puente, su carpeta, su terminal y su tope. La persona la dice la app con `x-persona`, nunca el navegador |
| `apps/computer/code-sandbox-juego.sh` | La caja: sin red, sin llaves, sin ver otro juego ni a otra persona |
| `apps/server/src/code/juego/modelo.ts` | La única salida: lleva lo que se pide al modelo con la llave puesta fuera, a los modelos de la lista, y suma lo gastado |
| `apps/server/src/code/juego/carpeta.ts` | Los juegos: un solo `index.html`, con doce versiones guardadas fuera de la caja |
| `/juego-marco` y `apps/web/src/juego/Jugar.tsx` | Donde se juega: un marco sin sesión, sin internet y sin nada de la app |

Los botones: «Probar», «Volver atrás», «Hacer público». Mientras construye se ve en directo lo que ejecuta. Arriba están «Estudio», «Vídeo» y «Terminal» (`apps/web/src/juego/CodeGaming.tsx`), de uno en uno. El terminal es para todos: está en la caja de cada persona, sin red ni llaves. No hay fotos, voz ni elección de modelo.

El Estudio y el vídeo (`JUEGO_ESTUDIO_V1`) son los de Agntia Code, cada persona con los suyos:

- Agntia Code los maneja desde la caja por el mismo enchufe que usa para el modelo. Por ahí solo pasan `/engine-tools/estudio-mcp` y `/engine-tools/video-mcp`, con la llave de esa ejecución.
- Lo de pago con IA está apagado y el navegador del Estudio, también. Los dibujos se piden a Maya.
- El motor de vídeo es otro contenedor, solo de este espacio: nunca el del fundador. Lo usan todas las personas, pero cada puente solo enseña y toca los montajes que ha hecho esa persona (`Propios`, en `video-control.ts`). Lo único común es la marca.
- Se encienden en el contenedor con `ESTUDIO_ENABLED=1`, `CODE_VIDEO_URL` y `CODE_VIDEO_TOKEN`. Sin ellas, los botones no salen.

**Scripts de Roblox (`SCRIPTS_ROBLOX_V1`).** Si el encargo es para Roblox, los escribe en `roblox/server`, `roblox/client` y `roblox/shared` y salen en «Scripts de Roblox», bajo el chat, para copiarlos. No se ejecutan ni se publican. Si uno descarga código, habla con internet, pide Robux o usa módulos ajenos, lo dice antes de copiarlo.

Ante un peligro contesta el servidor con un texto fijo.

Necesita **su propio contenedor**, con la misma imagen que Agntia Code (`apps/computer/Dockerfile.code-service`), otro disco, otra llave y el programa `/usr/local/bin/coder-juego`. Nunca se usa el del fundador como reserva: sin estas dos variables en la app, responde 503, el botón dice «Todavía no conectado» y Gonzo sigue escribiendo los scripts como antes.

| Variable de la app | Qué es |
|---|---|
| `CODE_BRIDGE_URL_JUEGO` | Dirección en esta máquina, `http://127.0.0.1:PUERTO`. Distinta de `CODE_BRIDGE_URL` |
| `CODE_BRIDGE_TOKEN_JUEGO` | Su llave, de 32 letras o más. Distinta de `CODE_BRIDGE_TOKEN` |

| Variable del contenedor | Qué es |
|---|---|
| `CODE_BRIDGE_TOKEN` | La misma que `CODE_BRIDGE_TOKEN_JUEGO` |
| `AGNTIA_CODE` | Una llave de OpenRouter solo para esto, con su límite diario puesto en OpenRouter |
| `CODE_JUEGO_TOPE_USD` | Dólares al día por persona. Si falta, 2 |
| `CODE_OPENROUTER_MODELS` | Los modelos permitidos; se usa el primero. Si falta, los de `coder-juego.sh` |

El disco se monta en `/workspace`. No puede ser el del otro Agntia Code: si lo es, no arranca. El puerto 8789 del contenedor se publica solo en `127.0.0.1`.

Comprobarlo: `apps/computer/code-juego-smoke.mjs` construye un juego con un modelo de mentira y luego intenta escaparse. Corre en cada PR dentro de la imagen. También `tests/juego-code.test.ts`.

## Lo que ve quien dirige

En Drive, «Compartido conmigo», y en las hojas ve lo de quien colabora sin que se lo comparta, y no puede cambiarlo. Al revés, no. Los chats:

Solo quien dirige, y nunca los de otra persona que también dirige: `GET /api/juego/chats` y `GET /api/juego/chats/:persona/:chat`. La otra persona debe saber que se leen.

## Parar

Suspender la empresa `juego` en el panel de empresas corta a todas las personas en la siguiente petición.

Prueba: `tests/juego.test.ts`.

Lo que falta: [Sol World](../pendientes/SOL-WORLD.md).

## Llamada de grupo

- Es un chat normal: se llama con el teléfono de arriba en **Chat**. La portada no la anuncia ni enseña quién está; arriba solo sale el perfil de cada uno.
- Si alguien está ya en la llamada, el chat y la campana llevan un punto, y dentro del chat sale «Toca para entrar».
- La voz usa la sala del juego (`/api/mundos/sala/FAMILIA`): pasa por el servidor sin guardarse y no sale fuera. Código: `apps/web/src/juego/grupo.ts` y `Llamada.tsx`; servidor, `apps/server/src/juego-grupo.ts`.
- No hay cámara. El retrato se mueve en cada aparato con el sonido que llega.
- Maya y Gonzo solo entran si se les trae. Mientras están, lo que dice cada uno se pasa a texto con el oído propio. Sin ellos no se transcribe nada. Contestar gasta modelo.
- El cuidado del menor (`juego-cuidado.ts`) se mira antes de preguntar al modelo y otra vez en la respuesta.
- Si se juega con la llamada abierta, la partida no manda la voz otra vez.
- Los retratos se guardan en la base de datos del espacio, nunca en el repositorio. Un regalo solo lo ven quien lo deja y quien lo recibe, hasta «Conectar».

## Clips de sonido (`CLIPS_V1`)

- Se suben en **Estudio › Clips de sonido** o en la mesa de DJ, en **Música › Mis clips**. Se guardan en el servidor, en la mediateca de quien los sube, y salen en todos sus aparatos.
- A El Mundo solo pasa el clip que el fundador comparte, uno a uno; la mediateca sigue cerrada. Dentro, comparte quien dirige. Quien colabora guarda los suyos y no los reparte.
- «Canción» lo mete en la lista de la mesa: `Canciones.lista()` y `Canciones.abre()` (`apps/web/src/dj/canciones.ts`) lo tratan como una más, con su estilo. Cualquier app que use esa clase lo tiene. El botón redondo lo suelta encima de la mezcla.
- «Limpiar» quita soplo y zumbido grave e iguala el volumen (`apps/server/src/clips-limpia.ts`). Es una copia: el original sigue y se puede volver a él. Necesita `ffmpeg` en el servidor; sin él, el botón no sale. No usa IA ni cuesta dinero.
- Servidor: `apps/server/src/clips.ts`, en `/api/clips`. Para otra app: `apps/web/src/api/clips.ts`. Hasta 60 MB por clip y 300 por persona. Prueba: `tests/clips.test.ts`.

## Música y eco

- El botón de la nota abre el mismo reproductor (`apps/web/src/juego/Musica.tsx`) en el chat con Maya o Gonzo, en las llamadas y en el juego 3D: parar, otra canción, «Movida» o «Tranquila», estilo, volumen y, menos en las llamadas, «Aprender DJ». De entrada, movida y de todos los estilos.
- En el chat y en las llamadas suena `apps/web/src/juego/musica-fondo.ts`: una sola música aunque haya dos botones. La mezcla el DJ de la casa con la misma mesa del juego; empieza al abrir El Mundo, con el primer toque si el navegador no la deja antes, y sigue por todas sus pantallas. Solo calla en el diario, en una llamada sin Maya ni Gonzo, o si se para: entonces sigue parada la próxima vez. El botón está arriba, en la portada y en las demás pantallas de la casa.
- En el juego los mandos mueven la banda sonora de siempre (`apps/web/src/dj/banda.ts`). «Movida» hace que pida canciones con energía en cualquier sitio, menos si se habla con calma. Con el juego abierto, la música de la llamada se calla.
- Los estilos de la casa son House, Pop, Tambores y Ambiente. Los de las canciones propias salen de lo que diga cada una (`apps/web/src/dj/estilos.ts`).
- Con dos canciones del Estudio, o seis propias de cualquier sitio, las de la casa dejan de sonar solas; siguen en la lista. Con menos, se mezclan unas con otras.
- Al preparar una canción se limpia (`packages/domain/src/dj/limpia.ts`): chasquidos, zumbido por debajo de 20 Hz, soplido entre notas, silencios del principio y del final, y volumen igualado sin que sature. No arregla una grabación ya rota.
- El DJ sabe mezclar temas cortos: los de unos 40 segundos suenan casi enteros antes de pasar al siguiente.
- En las llamadas, la voz de Maya y Gonzo lleva un eco de habitación pequeña (`miniEco`, en `apps/web/src/voz-fx/cadena.ts`). Con una cara de Anam o Simli hay música, pero no eco: su voz llega ya montada en el vídeo.

### De dónde salen las canciones

- De **Estudio › Clips de sonido**: suena lo que lleva puesto «Canción» y, para El Mundo, también la bola del mundo. Al subir, las dos cosas se ponen solas si dura 30 segundos o más (la bola, siempre que la casilla siga marcada). De ahí salen la música del chat, la de las llamadas, la del juego 3D y las dos que trae la mesa al abrirse (`SesionDJ.estrena`).
- También cuenta lo que cada persona sube en su aparato. Las de la casa quedan para cuando no hay otra cosa o no baja ninguna.
- Las prácticas del curso usan dos del Estudio si llevan ritmo claro y van casi al mismo paso; si no, dos de la casa, porque con otras el ejercicio no sale.
- El enchufe es `Canciones` (`apps/web/src/dj/canciones.ts`): `lista()` dice qué hay y `abre(id)` trae el sonido. Lo que entre por ahí queda limpio y analizado, y sirve igual para la mesa, el DJ, la música de fondo y el curso.

## Ajedrez

- Se abre con «Ajedrez» desde el menú, el muro o un chat vacío de Maya o Gonzo. Es una ventanita encima de lo que haya (`apps/web/src/juego/Ajedrez.tsx`).
- De entrada enseña Maya y Gonzo juega en contra; se cambia en los ajustes de la ventanita, con el color y el nivel.
- Las reglas (`packages/domain/src/ajedrez/reglas.ts`) y el cálculo (`motor.ts`) son propios, sin librerías. El cálculo corre en el aparato, en un hilo aparte (`ajedrez.worker.ts`).
- `lee.ts` entiende la jugada escrita. `temas.ts` pone nombre a lo que pasa en el tablero y a las aperturas. `tutor.ts` decide cuándo avisar y escribe los textos: ahí se corrigen.
- Un fallo gordo se avisa siempre. Uno mediano, una vez sí y otra no; el que se deja pasar se explica después.
- La pista dice la pieza, luego la idea y luego el lado del tablero, nunca la jugada. A la IA tampoco se le da, y si aun así la dice, el aparato lo cambia por una pista.
- Lo que no es una jugada lo contesta la IA con la partida delante: `POST /api/juego/casa/ajedrez/habla` (`apps/server/src/juego-ajedrez.ts`). No se guarda y pasa por el cuidado del menor.
- En el muro tiene su tarjeta y un carrusel de consejos (`packages/domain/src/muro/ajedrez.ts`), con fotos hechas por el responsable. El destino `ajedrez` abre la ventanita.
- La partida es de cada persona: `GET` y `PUT /api/juego/casa/ajedrez`. El servidor la vuelve a jugar entera antes de guardarla.

## Curso de DJ

- Se abre con «Aprender DJ» desde el menú, el muro, los cursos o el reproductor. No hay pantalla nueva: es la mesa de DJ de siempre (`apps/web/src/dj/MesaDJ.tsx`), pensada para el móvil tumbado; de pie también cabe.
- Gonzo o Maya están en pequeñito, como en una videollamada. Se cambia de profe en la hoja del curso y se le puede decir que se vaya.
- Son 8 partes y 18 clases (`packages/domain/src/dj/curso.ts`): enciende la mesa, contar, velocidad, cuadrar, la frase, graves y filtro, la primera mezcla y tu sesión. Los siete ejercicios que tenía el Coach están dentro.
- Cada clase se cuenta, se enseña y se hace. «Enséñame» mueve los mandos de verdad y los ilumina. «Me toca» deja la mesa preparada, y solo se da por hecha si la mesa mide que ha salido (`apps/web/src/dj/clases.ts` y `coach.ts`).
- Al profe se le habla o se le escribe. Recibe cómo está la mesa y la clase abierta; puede mover mandos solo con órdenes de una lista cerrada (`packages/domain/src/dj/ordenes.ts`), y las hace el aparato. Lo hablado no se guarda y pasa por el cuidado del menor. Contestar gasta modelo.
- El avance es de cada persona: `GET` y `PUT /api/juego/casa/dj`. Hablar: `POST /api/juego/casa/dj/habla` (`apps/server/src/juego-dj.ts`).
- Cada clase puede llevar su foto en `apps/web/src/dj/img/`, con el mismo nombre que la clase (`cue.webp`) y a 720 × 480. Las hizo la persona. Faltan `completa`, `bucle`, `eco` y `sesion`: al dejar el archivo ahí, sale sola.
- El tono es de adolescente: directo, con humor seco y sin diminutivos ni aplausos. El aire de las fotos es ciudad de noche y neón.

## Conócete

- Seis cuestionarios de seis preguntas, en el menú y en el muro (`CONOCETE_V1`). Son un juego: ni notas, ni salud, ni diagnósticos. Se abren en una ventanita (`apps/web/src/juego/Conocete.tsx`).
- El contenido se corrige en `apps/server/src/juego-conocete-datos.ts`. Se guarda solo el último resultado, no las respuestas, y no hay ruta para que lo lea otra persona.
- «Seguir con Maya» lleva al chat una pregunta general. Nunca lo que ha salido, porque ese chat lo puede leer quien dirige.

## Mi diario

- Se cuenta el día hablando o escribiendo y contesta Maya o Gonzo (`DIARIO_JUEGO_V1`, `apps/server/src/juego-diario.ts`). El oído y la voz son los de las llamadas; el sonido no se guarda.
- Es solo de quien lo escribe: no hay ruta ni pantalla para nadie más, tampoco para quien dirige. No llega a los chats ni al correo de la semana. Contestar sí manda esa página al modelo del chat.
- «Quitar de mi diario» la esconde. La fila sigue en la base de datos, con la fecha en que se quitó (tipo `juego-diario`). Es decisión del responsable, y también que la app y Maya no hablen de ello: se habla en casa. No escribir en la app que nadie más puede leerlo ni que se borra para siempre.
- Ante un peligro, la respuesta es fija. Ante algo que duele sin ser un peligro claro, las instrucciones piden tomarlo en serio y proponer un adulto de confianza.

## El correo de la semana

- `INFORME_JUEGO_V1` (`apps/server/src/juego-informe.ts`). Domingos, de seis a diez de la tarde en la hora de quien lo recibe. Uno por semana; si no hay nada nuevo, no sale.
- Lo enciende cada persona que dirige, para sí, en «Los chats de todos»: escribe su correo y el código que le llega. El correo se guarda en la base de datos, nunca en el repositorio.
- Sale de cuentas: pasitos de cursos, lecciones de la Academia, clases de DJ y cuántos cuestionarios. No lee el diario, los chats ni los resultados. El modelo no recibe el nombre.
- La prompt se cambia ahí mismo y se puede ver cómo quedaría sin enviarlo. Las reglas de detrás no se cambian. Si el modelo falla, van las cuentas tal cual.
- Necesita `RESEND_API_KEY` y `EMAIL_FROM`. En la antesala no sale.

Prueba de los tres: `tests/juego-conocete.test.ts`.
