# Changelog

Registro de cambios de producto, no de actividad de agentes. La versión declarada se obtiene de `package.json`; una entrada no constituye una publicación ni una certificación.

## Unreleased

### Evaluar, juntar propuestas y permisos por pieza

- Cada repaso (`repasar`) queda guardado con lo que miró, lo que encontró y su nota; se consulta con `evaluaciones` (por proceso o nudo). El vigía, pasadas las horas, también evalúa la wiki y guarda el resultado.
- `reorganizar` y `expediente` aceptan `perspectiva` libre (por ejemplo «director financiero»): la IA agrupa los nudos en apartados con ese punto de vista y descarta direcciones inventadas. También aceptan filtros `clases` y `estados`. En Patrimonio › Mesas y mapas hay un campo «Perspectiva (opcional)».
- `foto` guarda una versión enriquecida: además de lo anterior, `criterios` de aceptación y las evaluaciones guardadas de lo que entra.
- `encargar` puede incluir `mapas` en el plan y usar direcciones existentes (`archivo:`, `pieza:`, `sop:`, `chat:`) en las uniones. La propuesta del encargo lleva su mapa conceptual.
- `consolidar` junta en una propuesta nueva lo elegido de varias versiones de un encargo; si dos traen lo mismo, queda lo de la primera. `comparar_propuestas` pone las notas criterio por criterio, dice quién gana en cada uno y avisa si JEV no ha puntuado. En Sala › Equipo se eligen versiones y se pulsa «Juntar lo elegido».
- `agente_espacio` reúne lo que ha hecho un agente en todos los encargos: rama, enfoque, nota, propuesta, permisos y fallos. Además, cada agente tiene su espacio guardado aparte (`patrimonio-espacios`) con su último objetivo y lo que va terminando.
- `encargar` acepta `enfoques` propios (hasta 8), uno por agente, en vez de los ocho de siempre.
- `programar_encargo` programa un encargo para que se repita solo cada horas (1 a 720); `programaciones` los lista y `parar_programacion` lo para. El reloj del patrimonio lo lanza cuando toca y apunta el siguiente; si no puede, lo avisa y prueba en una hora.
- Permisos por pieza: `permiso_pieza` crea una regla para `patrimonio:<id>` (ver, leer, crear, editar, organizar, papelera, relacionar, borradores, evaluar, publicar). El núcleo exige la operación concreta (`crear`, `editar`, `organizar`, `papelera`) sobre el sitio de esa pieza, además de las comprobaciones que ya había.
- `vista` añade `departamentos` (dónde vive cada pieza: empresa, personal, departamento o personas concretas) y `proyectos` (cada proyecto con lo que cuelga de él). En Explorar hay chips «Departamentos» y «Proyectos».
- `descubrir`, `repasar` y `mesa` marcan como hueco un procedimiento sin pasos. `mesa` devuelve además `propuestas_neo` con lo que Neo propone unir por parecerse o repetirse; en la mesa se ve en «Propuestas de Neo».
- Las uniones que salen de `sacar_conocimiento` guardan `modelo` («modelo de lenguaje») para saber qué las propuso.
- En Sala › Equipo se escriben enfoques propios (uno por línea) y se programa el encargo para repetirlo cada horas; los programados se listan y se pueden parar.
- Probado con pruebas focales y un modelo falso; sin mirar en pantalla, sin JEV ni modelo reales.

### Conversaciones y documentos hechos trozos

- En las opciones de un chat hay «Exportar conversación»: descarga la conversación entera en Markdown. También hay `exportar` para agentes, que saca un chat o una pieza en Markdown o JSON.
- Decirle al chat «convierte esta conversación en un proyecto» o «lleva este trozo a Ventas» usa `chat_a_proyecto`: junta el chat o los mensajes elegidos en un proyecto, saca lo importante con citas (solo de los mensajes elegidos) y lo comparte con un departamento o personas. Si se comparte, se guarda el texto: quien lo recibe no necesita abrir el chat.
- `cuaderno` parte un archivo o PDF en trozos (página, minuto o apartado) y lo guarda como expediente con un apartado por trozo, para verlo como wiki. `exportar` lo saca en Markdown.
- `chat_ver` deja que un agente lea los mensajes de un chat para elegir un trozo.
- Probado con pruebas focales y un modelo falso; sin probar con un PDF real, un modelo real ni en la pantalla.

### Wiki, mapa y grafo sobre un cliente, un líder, un proyecto o un proceso

- `reorganizar` junta lo que hay sobre algo y lo guarda como wiki en apartados y como mapa, sin copiar nada: los dos apuntan a los mismos nudos. Se le puede pedir al chat o hacer desde Patrimonio › Mesas y mapas › «Wiki y mapa». Repetirlo no crea otra cosa: la pone al día con lo nuevo, conserva lo puesto a mano y lo que se quitó no vuelve; en el mapa respeta posiciones, notas y grupos.
- La wiki guarda en su texto qué hay dentro aunque no se pida resumen, así que se encuentra al buscar.
- Compartir con un departamento o la empresa se comprueba antes de crear nada: si no hay permiso, no queda nada a medias.
- Cada wiki o mapa reorganizado por una persona deja un vigía. El reloj del patrimonio mira cada 5 minutos si entró algo nuevo y lo rehace; además lo repasa dos veces al día. Se apaga con `PATRIMONIO_VIGIAS=0` y se regula con `PATRIMONIO_VIGIA_MINUTOS` y `PATRIMONIO_VIGIA_HORAS`.
- En la ficha de una wiki, un cuaderno o un mapa se cambia entre Wiki, Mapa y Grafo, y se exporta en Markdown o como página HTML. `exportar` y `GET /api/threads/:id/export` aceptan `formato=html`.
- En el chat, «Elegir un trozo…» deja marcar mensajes para exportarlos (Markdown, HTML o JSON) o llevarlos a un proyecto. Los mensajes sin identificador usan el mismo número en pantalla y en el servidor.
- En Mesas y mapas se filtra por cliente (departamento).
- Probado con pruebas focales y un modelo falso; sin mirar en pantalla ni probar con PDF, modelo o Neo4j reales.

### El grafo se mantiene al día y ayuda a buscar

- Cuando cambian archivos, fichas, chats o tareas, su copia en Neo4j se actualiza sin ordenarlo; lo que esa persona ya no ve se quita. PostgreSQL manda y sin Neo4j todo sigue igual.
- Buscar y preguntar añaden lo que el grafo une con los mejores resultados, marcado «Por cómo se une», y comprueban cada nudo y cada unión contra lo que esa persona puede ver.
- Sin probar contra un Neo4j real.

### Aviso cuando falta la búsqueda por significado

- Si la empresa no tiene clave de búsqueda por significado, al buscar o preguntar en la Sala se avisa: «Se busca por palabras».

### Papelera de archivos: vaciar de una vez y borrar desde el visor

- «Vaciar la papelera» borra para siempre todo lo que hay en ella, después de preguntar. Lo de otras personas no se toca.
- En la mediateca ya se puede mover a la papelera el archivo abierto en el visor, sin volver a la lista.

### Neo4j: rehacer la copia deja de acumular

- «Volver a hacer la copia» quita de Neo4j lo que ya no está en lo que ves. Lo personal de otra persona no se borra.
- Sigue siendo una copia: sin Neo4j todo funciona y cada camino se comprueba en PostgreSQL. Sin probar contra un Neo4j real.

### Campaña final de El Mundo: cierre (sin probar en móviles reales)

- Guía de El Mundo, listas de pendientes y registro puestos al día con las fotos, Ciencias y Francés en el muro, el aviso de descarga, los botones de las cortinas y los acompañantes del otro jugador.

### Acompañantes del otro jugador en la sala (sin probar con dos móviles reales)

- En una sala, cada jugador ve también a los acompañantes del otro siguiendo a su jugador. Si los dos eligen a la misma persona, manda el que la lleva en su aparato.
- Prueba `apps/web/tests/sala-acompanantes.test.ts` en verde.

### Botones de las cortinas con su dibujo (visto en página local, no en la app con cuenta)

- Los iconos de los botones de las cortinas ya se ven: el trazo curvo de la cortina pisaba el dibujo de los iconos. Ahora solo cambia los trazos de la propia cortina.

### Francés en el muro (sin ver en un móvil real)

- Seis piezas de Francés con Maya en el muro, con sus 11 fotos revisadas y textos en español, inglés y francés. `frances-calle` y `frances-escribir` quedan en reserva como indica el texto de la campaña.

### Ciencias en el muro (sin ver en un móvil real)

- 21 piezas nuevas de Ciencias con Maya, con sus fotos revisadas y textos en español, inglés y francés. Quedan en reserva las dos que esperan foto: `ciencias-casa` (hielo) y `ciencias-iman` (iman).
- El buscador de Maya reconoce las preguntas nuevas de Ciencias y devuelve sus tarjetas.

### El idioma viaja con la cuenta (sin probar en un móvil real)

- El idioma elegido se guarda en la cuenta y se aplica al entrar desde cualquier aparato. Quien dirige elige el de cada persona en «Mi cuenta»; la persona lo cambia con la bandera de Ajustes.
- Maya y Gonzo contestan siempre en el idioma de esa cuenta, también si es lo primero que se escribe y en las respuestas fijas. Los avisos del servidor en El Mundo salen en francés y en inglés.

### Aviso de descargar al abrir El Mundo (sin ver en un móvil real)

- Al entrar en El Mundo desde el navegador sale arriba «Descargar la app» («Télécharger l'application» en francés), reutilizando el aviso de instalar y llevando a `/descargar`. Se cierra con una X, ocupa su sitio y no tapa nada, y no sale dentro de la app instalada.
### Campaña final de El Mundo: fotos colocadas

- 49 fotos ya preparadas en su carpeta: 28 de Ciencias, 11 de Francés, 7 portadas de la Academia de francés (fr0 a fr6) y 3 del taller de manga (mercado, estadio y faro).

### Música al abrir El Mundo (sin probar en un móvil real)

- La música del DJ empieza al abrir la app, con el primer toque si el navegador no la deja antes. La nota de arriba abre el volumen, parar y otra canción.

### Mi Empresa, voces, biblioteca, centro de mando y Observabilidad en español, inglés y francés

- Las 64 guías de Mi Empresa, los mandos de la voz, las voces en directo, la biblioteca y la filmoteca salen en el idioma elegido. Los libros siguen en español, y se avisa.
- El centro de mando editorial y los paneles de Observabilidad, también.
- Siguen en español los textos legales, el portal público, los datos de ejemplo de la demostración y los avisos que escribe el servidor.

### Escuela de francés, mesa de DJ y ajedrez en español, inglés y francés (sin probar con la IA real ni en un móvil real)

- La escuela de francés se explica en español, en inglés o en francés. En francés se convierte en un repaso de ortografía y gramática para quien ya lo habla.
- El curso de DJ, el Coach y los mandos de la mesa salen en el idioma elegido. Fuera del español, Gonzo y Maya dan la clase con la voz del aparato.
- En el ajedrez, los tutores hablan el idioma elegido y entienden «knight to f3», «Nf3», «cavalier en f3» o «Cf3».

### Agntia Code y su Estudio en español, inglés y francés (sin probar con el motor real ni en un móvil real)

- Chat, terminal, editor de vídeo, permisos y las doce herramientas del Estudio salen en el idioma elegido.
- Licencias, tipos de plano y lo que se guarda en los proyectos siguen en español por dentro. Los avisos que manda el servidor y el plan de agntia-gaming salen en español.

### El Mundo abre solo con tu perfil (sin probar en un móvil real)

- Fuera de la portada las caras con corona, el cartel de la llamada y las frases de «todos juntos». Arriba queda el perfil de cada uno.
- La llamada se hace desde el chat, con el botón del teléfono, como en cualquier chat. Si alguien ya está dentro, sale un punto en el chat y «Toca para entrar».

### Menos cortes al publicar

- La app se para al momento. Antes esperaba 10 segundos en cuanto había una pestaña abierta, y mientras tanto Cloudflare daba error.
- Si aun así no contesta, quien ya la ha usado en ese aparato ve «Ahora volvemos» y se abre sola. Lo que está leyendo la app se reintenta solo; lo que se envía no se repite.
- Un fallo suelto en una tarea de fondo ya no apaga la app entera.

### Los juegos, en un carrusel y con el móvil tumbado (sin probar en un móvil real)

- La portada de El Mundo enseña los juegos en un carrusel: el Lago del Bosque, Nácar y Aérea, el ajedrez y los hechos aquí. Se pulsa uno y se entra.
- Jugar y construir solo van con el móvil tumbado. De pie sale un aviso para girarlo; al tumbarlo se sigue donde se estaba. En ordenador no cambia nada.
- Nácar y Aérea: el mando vuelve a mover al personaje, cada uno entra con el suyo de El Mundo y los habitantes tienen cuerpo y cara de persona.

### Fotos del móvil en El Mundo (sin probar en un móvil real)

- En los chats de Maya y de Gonzo hay un botón para subir una foto directamente del aparato. El de la galería sigue al lado, con su propio icono.
- En la galería, todos pueden subir sus fotos desde cualquier pestaña. Lo de quien no dirige entra siempre en «Mías».
- Salir del selector sin elegir ya no cierra la galería, y la app no se recarga sola al volver de elegir una foto.

### Agntia Code de El Mundo, dentro de su app y para gaming (sin probar con la IA real ni en un móvil real)

- Ya no tapa la app: los botones de abajo y la barra lateral siguen ahí.
- Tiene Estudio, vídeo y terminal. Cada persona ve solo lo suyo, y nada de eso gasta.
- Empieza con Roblox, El Mundo, personaje, objeto 3D, música y tráiler. Agntia Code también maneja el Estudio y el vídeo.

### Enlace corto /descargar para El Mundo (sin probar en un móvil real ni con el APK publicado)

- `/descargar` manda al APK firmado de Android si hay una versión publicada en GitHub; si no, explica cómo instalarla desde el navegador. En iPhone enseña los dos pasos de «Añadir a pantalla de inicio»; en ordenador, la instalación del navegador.
- Al abrir la app o El Mundo desde ese enlace, quien tiene cuenta de El Mundo entra directo; si no ha entrado nunca, ve la portada de El Mundo con su login y la sesión queda guardada.
- La página no lleva cuentas, nombres ni contraseñas.

### Vercel deja de construir en cada subida

- `vercel.json` y `apps/ui-lab/vercel.json` apagan las construcciones automáticas del proyecto viejo `agentiapro-ui-lab`. La app no usa Vercel.

### Los modelos leen y escriben en GitHub (sin probar con un modelo de pago)

- En las apps de Modelos IA, dentro del «+», el botón Coding (apagado de fábrica) deja al modelo leer los repositorios de quien conectó su GitHub, guardar en ramas con su nombre y abrir pull requests.
- No pueden escribir en la rama principal, fusionar, borrar ni cambiar `.github`. Al final se ve lo que GitHub ha confirmado.

### El Mundo en español, inglés y francés (sin probar con la IA real ni en un móvil real)

- Botones, misiones, diálogos, consejos, vida de la ciudad, piezas para construir, personajes y campus salen en el idioma elegido.
- Lo que se guarda sigue en español por dentro: un mundo hecho en un idioma se abre igual en otro.

### La app reconoce tu idioma y Maya y Gonzo hablan tres (sin probar con la IA real ni en un móvil real)

- La primera vez, la app sale en el idioma del móvil u ordenador. Si no es español, inglés ni francés, mira el país.
- En Ajustes hay una bandera al lado del sol y la luna: se toca o se desliza para cambiar de idioma. Sustituye a la fila «Idioma».
- Maya, Gonzo y los personajes de El Mundo contestan en el idioma en que se les escribe.
- El cuidado de menores entiende también el inglés, y contesta en el idioma de quien escribe con los teléfonos de ayuda de cada país.
- El dictado escucha en el idioma elegido. En inglés y francés, el diario y los personajes de El Mundo hablan con la voz del aparato.

### Galería de imágenes en el espacio de juegos (sin probar en un móvil real ni con la IA de verdad)

- Una ventanita con las imágenes de todos y las de cada persona. Cada uno ve lo suyo; lo demás, solo si su dueño lo pone para todos.
- Una imagen se lleva al chat de Maya o de Gonzo, a una historia o al taller de manga, se descarga y se comparte. El cortometraje sale como «Próximamente».
- Maya y Gonzo dibujan a partir de una imagen, dentro de los ocho dibujos al día.
- Quien dirige puede hacer un enlace privado para que Claude vea las imágenes de todos, y cortarlo cuando quiera.

### Portada propia en elmundodesol.agntiapro.com (falta dar de alta el subdominio)

- Otra entrada a la misma app: portada de noche con viñetas y la entrada con la cuenta de siempre, que lleva directo a El Mundo. Usa fotos que ya estaban.
- La entrada por app.agntiapro.com sigue igual. Para verla sin el subdominio: `https://app.agntiapro.com/?portada=sol`.
- El servidor acepta ese origen exacto; cualquier otro se rechaza como antes.

### La música sale de los clips del Estudio (sin probar en un móvil real)

- Con dos canciones o más en Estudio › Clips de sonido, son las que suenan en el chat y las llamadas de Maya y Gonzo, en el juego y al abrir la mesa de DJ. Las de la casa quedan de reserva.
- Su estilo se puede elegir desde el principio, sin esperar a que hayan sonado. Si una no se abre, el DJ prueba con otra.

### Blender en una máquina con GPU, manejado por Agntia Code (sin probar con una GPU de verdad)

- En Render 3D › «Dónde se hacen», el fundador saca una orden, la pega en Kaggle o en una máquina alquilada, y Agntia Code maneja Blender en ella con MCP for Blender.
- La máquina llama a la app: no se abre ningún puerto y no recibe ninguna llave. Lo que hace se guarda en el Drive.
- Avisa si la máquina lleva media hora encendida sin usarse.

### Cursos, Academia, muro, «Conócete» y taller de manga en inglés y francés (sin probar en un móvil real)

- Los 27 cursos, las lecciones de Luau Academy, el muro con el Modo Emperador, los seis cuestionarios y los ocho prompts del taller de manga salen en el idioma elegido. En español no cambia nada.
- Las respuestas de la Academia se corrigen igual en los tres idiomas. El prompt de manga se monta en el idioma de quien lo usa.
- Siguen en español los tutores de ajedrez, la escuela de Francés y la mesa de DJ por dentro.

### El espacio de juegos ya no manda avisos a quien dirige

- Se quitan los avisos por lo que alguien escribe a Maya, a Gonzo, a los personajes, en el diario o en Agntia Code, y su sitio en la campana y en «Los chats de todos».
- Maya, Gonzo y los personajes siguen contestando igual.

### Maya, maestra de ciencias en El Mundo (sin probar con la IA real)

- En el muro hay siete entradas de física con fotos de manga. Dos son «Encuentra el fallo»: la foto tiene un error de física y hay que pillarlo.
- Tiene 30 tarjetas de ciencias, sobre todo de física, que le llegan según lo que se le pregunta. Con los problemas va paso a paso, sin dar la solución.

### Modo Emperador en el muro del espacio de juegos (sin probar en un móvil real)

- Memes propios de valores y habilidades para la vida, con Marco Aurelio, Maya y Gonzo. Al tocarlos se abre una historia corta con un reto, una pregunta y un botón para hablarlo con Maya.
- Salen nueve, uno por tema. Otros nueve están hechos y guardados.
- Maya tiene apuntes de esos nueve temas y los usa cuando se habla de ellos.

### Francés con Maya en El Mundo (sin probar con la IA real ni en un móvil real)

- La Academia tiene pestañas: Luau Academy, con Gonzo, y Francés con Maya. Cada una con su avance.
- Francés: 8 mundos, 32 lecciones y 8 retos. Cuatro abiertos ya y uno más cada semana de enero.
- Maya es maestra de francés: 123 tarjetas de conocimiento que le llegan según lo que se le pregunta o el fallo que se escribe, y una forma de corregir que deja pensar.
- Al escribir, si solo fallan los acentos, lo dice; hay botones con las letras acentuadas.

### Taller de manga con Maya en El Mundo (sin probar en un móvil real ni con la IA real)

- «Crear manga», en el menú, en el muro y en los cursos: ocho prompts seguidos para elegir sitio, personajes, historia, página y estilo. Siempre se puede escribir «La mía».
- En cada uno hay un duelo de prompts, una lámina en cuatro pasos como reto, casi siempre otra más fácil para calentar, y un cuaderno para dibujar con el dedo. Las quince se pueden poner también en «Tu cuaderno».
- «Tu página»: cuatro plantillas de viñetas con dibujos, bocadillos y sonidos. Se descarga o se guarda en Drive.
- Maya sigue la historia en su chat. Los dibujos con IA gastan los ocho al día que ya había; no se abre ningún gasto nuevo.

### Conócete, Mi diario y el correo de la semana en El Mundo (sin probar en un móvil real ni con la IA y la voz reales)

- «Conócete»: seis cuestionarios con humor, en el menú y en el muro. Se guarda solo el resultado, para quien lo hace.
- «Mi diario»: contar el día hablando o escribiendo. Contesta Maya o Gonzo. Solo lo ve su dueño; una página quitada se conserva en la base de datos.
- Un correo a la semana para quien dirige y lo pida, con lo que han hecho y nada de lo que cuentan. Su prompt se cambia en la app.

### Materias en el muro del espacio de juegos

- El muro admite otras materias, además de los juegos: carruseles de consejos y entradas cortas que se abren en una ventanita, con una pregunta para comprobar. Se turnan solas.
- Puede haber contenido hecho y guardado que todavía no sale.
- Primera materia: manga, con tres carruseles de trucos y dos entradas cortas con pregunta.

### Ajedrez con Maya y Gonzo en El Mundo (sin probar en un móvil real ni con la IA real)

- «Ajedrez», en el menú, en el muro y en el chat de Maya y Gonzo: una ventanita con el tablero y la charla. Uno enseña y el otro juega en contra.
- Se mueve tocando o diciéndolo: «caballo a f3», «voy a mover la e2 a la e4», «me enroco». Si no se puede, se dice por qué.
- Antes de una jugada mala avisa y da una pista sin decir la jugada. A veces deja fallar y después lo explica con su nombre, y se puede volver atrás.
- Los avisos, las pistas y el rival salen de un cálculo en el propio aparato, sin IA. Solo gasta modelo lo que se pregunte.
- Tres niveles, blancas o negras, y la partida se guarda en la cuenta de cada persona.
- En el muro, portada propia y un carrusel de cuatro consejos, con fotos hechas por el responsable.

### Clips de sonido y scripts de Roblox (sin probar en un móvil real)

- Clips de sonido guardados en el servidor, desde el Estudio o la mesa de DJ. Se oyen, se lanzan encima de la mezcla, van a un plato y se comparten con El Mundo uno a uno.
- «Limpiar» quita el soplo e iguala el volumen sin tocar el original. Necesita `ffmpeg` en el servidor.
- Agntia Code de El Mundo escribe también scripts de Roblox y se copian desde la app. Avisa si uno descarga código, habla con internet o pide Robux.

### Curso de DJ y música mezclada en El Mundo (sin probar en un móvil real ni con la voz real)

- «Aprender DJ», en el menú, en el muro, en los cursos y en el reproductor de música: 8 partes y 18 clases, desde cero.
- Gonzo o Maya acompañan en pequeñito encima de la mesa, lo cuentan, lo enseñan moviendo los mandos y contestan si se les habla.
- El Coach pasa a ser el Curso: sus siete ejercicios siguen dentro. El avance se guarda en la cuenta.
- La música del chat y de las llamadas la mezcla el DJ de la casa. Se puede elegir estilo.
- Las canciones propias se limpian, se igualan de volumen y, a partir de seis, sustituyen a las de la casa.
- Los temas cortos, de unos 40 segundos, suenan casi enteros.
- Catorce clases llevan su foto, con aire de ciudad de noche, y los textos del curso suenan más mayores.

### Render 3D con palabras o con una foto (sin probar en un móvil real)

- «Con palabras» y «Con una foto» hacen una pieza 3D entera sin montarla. Las hacen dos modelos instalados en el servidor, sin gastar en IA, de una en una.
- El fondo de la foto se quita en el móvil: se ve el resultado antes de mandarla y se toca lo que sobre para borrarlo.
- Avisa al acabar, y si no sale dice por qué.

### Recibos en el chat (sin probar con el modelo real ni en un móvil real)

- Cada cosa que hace un agente deja debajo de su respuesta un recibo: qué, en qué aplicación y cómo quedó. Lo escribe el programa, no el agente.
- Si dice que lo ha hecho y no consta, sale «Sin recibo: en esta respuesta no se ha hecho ni cambiado nada».
- Repetir la misma orden en el mismo mensaje ya no crea dos veces lo mismo. Si se repite más tarde, el recibo lo avisa.
- El lápiz deja escrito en el chat de qué se habla, para corregirlo.
- Todas las tarjetas del chat pasan a ser blancas y con relieve, como el resto de la app.

### Render 3D, dentro del Estudio

- Se montan piezas en 3D con formas, letras, materiales y luces, desde la pantalla o pidiéndoselo a un agente. Todo se puede deshacer.
- «Hacer la pieza» la hace Blender en el propio servidor, sin gastar en IA. El archivo 3D, el de Blender, una foto y su recibo quedan en Drive, y la aprueba una persona.
- Un agente no entra si su persona no le da permiso con la llave de Render 3D. Quien dirige decide qué personas de la empresa entran.
- Kaggle y Colab salen como «En preparación»: aún no están conectados.

### Luau Academy y consejos en el muro del espacio de juegos (sin probar en un móvil real)

- «Academia», en el menú y en la portada: mapa de 14 mundos. Ya se juegan todos, con 72 microlecciones y 14 retos: de «El código no es magia» a «Proyecto final».
- Una pregunta por pantalla: elegir, verdadero/falso, parejas, huecos, ordenar piezas o líneas, predecir y escribir código. Corrige el servidor; no ejecuta código.
- XP, racha sin castigo, insignias, dominio por competencia y repaso de lo que más ha costado. Cada persona lleva su propio avance.
- Gonzo recibe en el chat la clase abierta para explicar sin resolver el ejercicio. Abrir un curso cierra la clase de la Academia, y al revés.
- Cada mundo tiene su portada, en el mapa y en el muro.
- El muro mezcla los mundos de la Academia con los cursos y lo demás. Tocar un mundo abre el mapa por él.
- Seis carruseles de consejos para crear juegos, usar la IA y crear en Roblox: los dicen los personajes de las portadas, encima de su foto.

### Proyectos nuevos, con tablero y todo lo suyo dentro (sin probar en un móvil real)

- Cada proyecto tiene sus tareas en un tablero, sus documentos, sus decisiones, sus aplicaciones a mano y sus páginas de El libro.
- «Nuevo proyecto» lo crea vacío o a partir de una lista pegada, con su carpeta de Drive.
- Todo se puede pedir hablando a cualquier agente, y deshacer y rehacer. Darlo por hecho es de la persona.
- Si un agente quiere terminar un proyecto, cambiar quién lo ve o sacar algo de Hecho, lo pide y espera tu sí.
- Arreglado: un agente podía poner algo en Hecho cambiando el proyecto por otro camino.
- AgntiaPro viene escrito como primer proyecto: se pone con un toque.
- Los proyectos de la versión anterior no se pierden: se traen uno a uno.

### Agntia Code en El Mundo, solo para juegos (sin instalar en el servidor y sin probar con el modelo real)

- Se piensa con Gonzo, él entrega el encargo listo para copiar, se pega en «Código» y Agntia Code hace el juego. Si se le pide otra cosa, no la hace.
- El juego se prueba allí mismo, se puede volver a la versión de antes y hacerlo público para quien tenga cuenta en El Mundo.
- Cada persona tiene lo suyo: nadie ve los chats ni los juegos de otra, y cada una tiene un tope de gasto al día.
- Hasta que se ponga su caja en el servidor, el botón sigue diciendo «Todavía no conectado» y Gonzo trabaja como antes.

### Música en El Mundo: en el chat, en las llamadas y jugando (sin probar en un móvil real)

- Un botón con una nota abre el mismo reproductor pequeño al hablar con Maya o Gonzo, por escrito o en llamada, y dentro del juego: parar, otra canción, «Movida» o «Tranquila» y volumen. De entrada suena la movida, y baja sola cuando alguien habla.
- Tres canciones nuevas de la casa que entran con todo desde el principio. También se ponen las que se hayan subido en ese aparato.
- En el juego, «Otra canción» entra enseguida.
- Las voces de Maya y Gonzo en las llamadas llevan un eco muy pequeño, como de habitación. Las de las personas no cambian.

### Espacio de juegos: la portada baja como un muro

- Al bajar salen los 27 cursos con su portada en grande, el mundo de Nácar y Aérea y una lista de lo que hay dentro del juego. Tocar un curso lo abre. Al volver, sigues por donde ibas.
- El menú lateral tiene su botón en la portada y no se va al bajar.

### Espacio de juegos: copiar conversaciones y guardar dibujos

- En los chats con Maya y Gonzo se copia cada mensaje, y al final la conversación entera con quién dice cada cosa. Quien dirige también la copia al leer los chats de todos.
- Se pueden pegar textos de hasta 30.000 letras (antes se cortaban en 4.000). Si no cabe todo, avisa.
- Cada dibujo se copia, se descarga o se guarda en Drive, en la carpeta «Descargas».
- Gonzo también hace dibujos. Comparte con Maya el filtro para menores y los ocho por persona y día.

### Drive: una foto pequeña en cada archivo

- Las fotos, los vídeos y los PDF enseñan la suya en lugar del icono, también los que ya estaban.
- Documentos, Word, hojas y sonidos enseñan una foto de su tema, con su tipo en la esquina.

### Drive: versiones de archivos seguras (sin probar en el servidor de producción)

- «Versiones guardadas» tiene botón para subir una versión nueva. Hasta 100 MB por archivo; antes, 8.
- Si Damask no contesta, la versión espera en Drive y se guarda sola después. Dejar de guardar versiones ya no esconde las de antes.
- «Borrar para siempre» borra también la copia de Damask.

### Cursos de Gonzo en el espacio de juegos (sin probar con el modelo real)

- «Cursos», en el menú y en la portada: 27 juegos para construir, con su portada y su camino de módulos y pasitos.
- Gonzo sigue el pasito de quien le habla. «Logrado», encima del chat, abre el siguiente. Cada persona lleva su propio camino.

### Seguridad del espacio de juegos, también en francés

- Si alguien le dice en francés a Maya, a Gonzo o a un personaje que está en peligro, sale la misma respuesta fija que en español y a quien dirige le llega el aviso. En español todo sigue igual.

### Espacio de juegos: llamada de la familia (sin probar con móviles ni voces reales)

- Llamada de grupo desde Mundo o Chat. Cada uno mueve su retrato con su propia voz. En pequeño sigue abierta mientras se juega.
- Se puede traer a Maya y a Gonzo: contestan cuando se dice su nombre.
- «Mi cara»: se sube un dibujo y se tocan seis sitios. Quien dirige puede dejar una de regalo, que se estrena con «Conectar».

### Llamar a Maya y a Gonzo en el espacio de juegos (sin probar con un móvil ni con la voz real)

- El chat de cada uno tiene llamada y videollamada. Su retrato habla: mueve la boca con la voz, parpadea y se mueve.
- No usa voces ni caras de pago, y la voz de quien llama no sale de nuestro servidor. Lo hablado queda en el mismo chat, con los mismos límites.

### Estudio: por qué están apagados los muñecos con IA

- La pantalla distingue tres casos: la app no ve la llave, es el espacio de juegos, o el motor del Estudio está sin poner al día. Antes siempre decía que faltaba la llave.
- La llave vale como `NANOGPT_API_KEY` o `NANO_GPT_API_KEY`.

### Agntia Code: terminal «Servidor» y navegador del Estudio

- El terminal «Servidor» corre en su propio proceso, con su usuario, su carpeta y su llave. En la app se ve igual. Hace falta reconstruir la imagen del puente y crear la llave nueva.
- En el Estudio, si conduces tú el navegador, la IA no puede leer la página, guardarle una foto ni recuperar el mando deshaciendo.

### Llamadas que contestan antes (sin probar con llamadas ni voces reales)

- La voz ya no espera a la cara: habla enseguida y la cara entra en el primer silencio.
- Se quita el silencio con el que empieza cada voz, entre 0,1 y 1 segundo según cuál.
- Si el modelo no arranca en segundo y medio, se le pide otra vez. Puede gastar algo más en esas respuestas.
- Se calla antes al interrumpirle y sabe hasta dónde le oíste. Si tarda, dice «Un momento.», y no lo dice si la respuesta ya ha llegado.
- Las llamadas pasan delante del juego y del Estudio al usar la voz, y ya no se acumulan los intentos cuando está llena.
- Ajustes › Voces y caras: voces de pago para elegir, con tope de 1 $ al día y la gratuita de repuesto. Las voces en directo, 5 $ al día.
- «Copiar los tiempos» incluye el resumen de tus últimas llamadas.

### Agntia Code: cualquier modelo, y el servidor entero en el terminal

- En la rueda de Agntia Code se elige entre todos los modelos de OpenRouter que saben usar herramientas, con buscador, filtros (gratis, baratos, ven fotos) y lo que cuesta cada uno.
- Se puede cambiar de modelo a mitad de un chat: vale desde el siguiente mensaje y no se pierde lo hablado. Ethical Hacker sigue siempre con su experto.
- En el terminal «Servidor» el modelo puede leer, pero no escribir: ahí solo escribe el fundador.

### Gaming: vida, dinero de juego y una ciudad

- Cada jugador tiene su ficha: siete necesidades que bajan solo mientras juega, forma física, créditos del juego, corazón (se gana ayudando y no se compra), mochila, clubs y un sueño por pasos. Nadie muere: si no te cuidas, vas más lento.
- Trabajos, deporte, cocina, huerto, reciclaje, arreglar y segunda mano. Al acabar, cada cosa enseña algo.
- El servidor decide precios, saldos y tiempos y lo apunta todo en un libro de cuentas. Son créditos del juego: no se compran ni se retiran.
- Los trece habitantes cobran, gastan y ahorran por cálculo, sin modelo de IA y sin trabajar mientras nadie juega.
- Una ciudad al noroeste del campus: nueve locales, pisos, parque, La Mesa Común, autobús y cinco vecinos a los que acompañar.

### Más de dos en el espacio de juegos (la voz con tres móviles reales, sin probar)

- Quien dirige puede añadir a mamá, papá, una hija o un hijo desde **Mi cuenta**, con un enlace para que cada persona elija su contraseña. No se pierde nada de lo que había.
- Quienes dirigen ven los dos lo del menor y reciben los avisos. Entre ellos no se ven los chats ni los archivos, ni se cambian la contraseña.
- La portada, el chat y la sala del juego valen para tres o más.

### El juego con cortinas de cristal (sin probar en un móvil real)

- El mundo va en un marco y a cada lado hay una cortina curva de cristal. Se abre lo que quieras, del 0 al 100 %, y se queda donde la sueltas.
- Los botones de siempre van en el borde curvo: tocar usa, mantener o deslizar cambia, y de arriba abajo gira la rueda.
- La pantalla del juego no encoge: las cortinas pasan por encima y los mandos se apartan.
- Dos micros abajo a la derecha: uno para el juego y otro, morado, para los agentes de tu empresa. Un toque lo deja escuchando; mantenerlo saca el teclado.
- Pulsa un botón y sube un poco el dedo: sale su nombre. Quédate arriba y sale para qué sirve.
- A la derecha, todas las aplicaciones del juego con buscador. A la izquierda, la charla.
- Lo que dicen los personajes ya no sale sobre su cabeza: salen globos a la izquierda, y al tocarlos se abre la conversación.
- Gonzo está en todos los mundos, contesta con su IA y habla con su voz.
- Mapa, criaturas, misiones, sonido, juntos, personajes, rodaje, biblioteca y Construir llevan el mismo estilo, en claro y en oscuro.
- Escribir un espacio o usar las flechas en un cuadro de texto ya no mueve al muñeco.

### Borrar en la mediateca y en los archivos

- Ya se puede borrar en la mediateca, en los archivos de la empresa y, desde Patrimonio, lo que viene de la mediateca.
- Lo borrado va a una papelera: se recupera o se borra para siempre. Mientras está ahí, tus agentes no lo leen.

### Mesa de DJ dentro del juego (sin probar en un móvil real)

- Botón «Mesa de DJ» en Gaming y en su menú: dos platos con scratch, tres bandas, filtro, efectos, SYNC, puntos, bucles, cascos y grabación de la sesión.
- Al subir una canción, la mesa le saca velocidad, tono, energía, partes y ondas. Todo se puede corregir a mano y se guarda en ese aparato, no en el servidor.
- El Coach enseña siete ejercicios midiendo lo que haces, y el DJ de código mezcla solo con los mismos mandos.
- La música sigue sonando al cerrar la mesa y baja cuando habla un personaje o hablas tú.
- Los pasos y el aterrizaje suenan menos de la mitad.

### Banda sonora, fiesta y canciones con IA (primera versión)

- **Banda sonora**: el DJ de la casa pone música todo el rato según el sitio, la hora, la misión, si vuelas y de qué se habla, y mezcla al cambiar. Se apaga en **Sonido**. Trae nueve canciones propias; las que subas van por delante.
- **Fiesta** en el Anfiteatro del campus: Marea pincha, la gente baila al golpe de la canción que suena y hay un chill out. Junto a ella, «Pinchar con Marea» abre la mesa.
- **Crear con IA** en la música de la mesa: canciones de 1 a 4 minutos con Lyria 4, a 10 céntimos de dólar. Solo el fundador, con `ESTUDIO_IA=1` y dentro del tope diario del Estudio. Sin probar con la IA real.

### Biblioteca y filmoteca (primera versión)

- Cinco libros enteros de dominio público, con marca de por dónde vas, y tres películas mudas servidas por Wikimedia Commons. Se entra por el menú o en la puerta de la Biblioteca y del Auditorio. Las películas, sin probar con conexión.

### Un botón para todo, chats limpios y siempre una salida

- Un solo botón redondo flota en cada pantalla: al deslizarlo pasa por crear, editar, borrar y enviar.
- «Enviar» abre una ventana para mandarlo a un agente (queda escrito en su chat, sin mandar), a una red social o a una zona de la mediateca.
- «Nuevo chat» abre siempre uno limpio y vuelve a verse en el móvil. Lo hablado antes queda plegado. Si no se puede abrir, se dice y se puede probar otra vez.
- El botón «Atrás» del móvil cierra lo que haya delante o vuelve a la pantalla anterior, en vez de salir de la app.
- El buscador se cierra con su cruz o tocando fuera, y las hojas largas no pierden la suya al bajar. Una ficha sin tocar se cierra sin preguntar.
- En el menú, «Chat» y «Equipo» se deslizan por los nombres de tus agentes: tocar abre su chat.
- «Mi perfil» se abre en tu perfil, con tu muro debajo.

### Ajustes: Espacio de juegos se desliza

- En el móvil ya se llega a todos los campos y al botón. Antes la ventana cortaba lo que no cabía.

### Patrimonio: la Sala (sin probar con IA real)

- Nueva «Sala» en Patrimonio: preguntar, explorar lo unido, aceptar ideas y decisiones con su prueba, hacer mapas, mesas y expedientes, leer carpetas enteras, repasar y guardar versiones de todo.
- Una frase pone a trabajar a varios agentes, cada uno en su rama y con nota, y la persona elige.
- Los agentes y diez SOP nuevos pueden hacer lo mismo, con los mismos permisos. Aceptar y borrar para siempre es de la persona.
- Drive enseña las versiones guardadas de un archivo cuando Damask está conectado.

- Slow ya no se para cuando no hay nadie: acaba las notas pendientes con sus topes de siempre. Los agentes siguen dormidos hasta que alguien les hable o suene una alarma.
- Lo que Slow propone llega solo al Kernel y espera el «sí» de la persona. Hace falta configurar qué rol lo ejecuta.

### Todos los personajes del juego están vivos

- La gente del campus, los de la orilla, los vecinos del bosque y de las raíces, las criaturas y los animales contestan con IA cuando les hablas. Acercarse no gasta: saludan con una frase escrita.
- Cada uno tiene su historia, su conflicto, lo que quiere y su voz. Se cambia todo, también su prompt, en **Personajes**, y se guarda con el mundo.
- Todos hablan con las voces propias del servidor, que no cuestan. Se reparten las 22 y cada animal tiene la suya, también al saludar.
- Tus agentes trabajan contigo sin salir del juego: contestan con su chat de siempre y queda en su historial. Si uno te pasa con otro, viene hacia ti.
- Contesta quien nombras, con quien venías hablando o quien tienes más cerca. La gente del campus también te sigue, te espera y te lleva.

### Traducción

- Base para poner la app en otros idiomas, con su comprobación. `main.tsx` carga el idioma antes de pintar, con `App` y `LegalV1` en diferido; los textos siguen igual, en español. El trabajo por hacer está en el [relevo](docs/pendientes/TRADUCCION-RELEVO.md).
- El menú y la Agenda entera salen en inglés con `?idioma=en` (y el botón redondo de acciones que comparten); en español no cambia nada. El piloto se revisa antes de seguir con el resto.
- Ajustes, avisos, aprobaciones, saber, equipo y las piezas comunes de `lib` salen en inglés con `?idioma=en`; en español no cambia nada.
- El chat, las llamadas y el asistente salen en inglés con `?idioma=en` (los textos visibles; las palabras que reconoce la voz no cambian); en español no cambia nada.
- El correo, WhatsApp, el teléfono y las comunicaciones salen en inglés con `?idioma=en`; en español no cambia nada.
- Drive, las hojas de cálculo y el explorador de archivos salen en inglés con `?idioma=en`; en español no cambia nada.
- Las fichas y la cartera salen en inglés con `?idioma=en`; los estados guardados se traducen solo al mostrarlos y en español no cambia nada.
- El patrimonio, el perfil, los permisos, el libro (los botones, no el texto del libro), Elia, los modelos y el escritorio salen en inglés con `?idioma=en`; en español no cambia nada.
- Conocimiento, tareas, equipo, analítica y Centro de mando salen en inglés con `?idioma=en`; los datos guardados se traducen solo al mostrarlos y en español no cambia nada.
- La entrada, el regalo y los errores que manda el servidor salen en inglés con `?idioma=en`; las frases de error con variables se quedan en español de momento, y en español no cambia nada.
- Ajustes tiene una fila discreta «Idioma» que cambia entre español e inglés y lo recuerda en este navegador.
- Repaso del inglés: en español vuelve a salir igual que antes, los mensajes para clientes van siempre en español y la app del hijo también se puede traducir, con su propia voz.
- **Francés** entero, con voz de empresa en la app y voz de niños en la del hijo. El botón «Idioma» de Ajustes pasa por español, inglés y francés. El inglés incluye también lo nuevo: menú de abajo, Proyectos, Academia, Render 3D y Formación.

### El juego abre siempre tu mundo

- Si el servidor falla un momento al entrar, por ejemplo al publicar, el juego espera y vuelve a probar. Antes aparecía el estudio antiguo y se quedaba hasta recargar.
- Si el servidor no vuelve, se dice y hay un botón para reintentar. No se crea ni se guarda nada mientras tanto.
- Hay un solo juego: el gran mundo, que se juega con el móvil tumbado. Se ha quitado el estudio antiguo, la plaza pequeña, con su motor aparte.
- Con varios mundos se entra en el último que abriste. Antes ese dato ya no se apuntaba.
- Maya, Gonzo y los personajes contestan con un texto fijo ante un peligro o algo sexual, sin llamar al modelo. Si es a Maya o a Gonzo, a quien dirige le llega un aviso.

### Avisos en Sol World, coche volador y robot

- La campana de Sol World se enciende también con los avisos de Maya, Gonzo y los personajes del juego, y lleva a ellos. Al tocar uno se abre su chat y se da por leído. Solo los ve quien dirige.
- Lo delicado dicho a un personaje del juego también avisa, sin copiar lo dicho. Lo que contesta el modelo de los personajes se revisa antes de enseñarlo.
- Maya dibuja cuando se lo piden, con filtro para menores y ocho dibujos por persona y día. Quien dirige los ve al leer el chat.
- Coche volador: se conduce como los demás, se eleva al coger velocidad y se posa al parar. No se queda en el agua ni en un tejado.
- El robot se puede elegir como personaje, en Cuerpo › Figura.
- En la moto, las manos del muñeco normal llegan al manillar.

### Espacio de juegos

- Una empresa aparte, en la misma instalación, con un dueño y un colaborador. Solo abre Maya, Gonzo, el juego, Agntia Code y Mi espacio, con su propia portada oscura y su menú; lo demás está cerrado en el servidor.
- Allí Maya programa y Gonzo inventa juegos de Roblox con código Luau, sin Roblox Studio. Quien dirige cambia cómo son. El Gonzo y la Elia de Agntia no cambian.
- Quien dirige puede leer los chats y los archivos de la otra persona. Publicar en Roblox todavía no está. [Guía](docs/manual/ESPACIO-JUEGOS.md).

### Patrimonio

- Pantalla nueva con los archivos de Drive y de Conocimiento juntos: por tipo, en lista o cuadrícula, en un grafo o por fechas. La propuesta de cambio está dibujada y espera al servidor. [Guía](docs/manual/PATRIMONIO.md).
- Siete versiones de un documento: una por agente, con nota; se comparan, se montan por párrafos y se llevan a propuesta. El flujo elige nota mínima y SOP. Falta el servidor.
- Permisos de los agentes, uno a uno: qué puede ver, leer, recordar, cambiar, mover o tirar cada agente, en un archivo, una carpeta o en todo. «Pregunta» le hace esperar tu sí.
- Ficha de cada archivo, a mano o con IA: de qué trata, quién sale, datos y preguntas que responde. Se convierte en tarjetas que los agentes encuentran.
- Neo: viajar de un archivo a otro por las personas, empresas y temas que comparten, y preguntar con las fuentes a la vista.

### Repaso de pantallas

- Tareas, Proyectos, Equipo, Analítica y Archivos pasan al mismo diseño que Clientes, Drive y Agenda, en claro y en oscuro.
- Estudio y Conocimiento ya se abren en la empresa de verdad. Estudio enseña las herramientas y lo último hecho; Conocimiento, lo que sabe el equipo, las fotos y vídeos y el buscador.
- Conocimiento cuenta cada recuerdo en una frase y no enseña las notas internas de análisis.
- En Proyectos se puede cambiar cómo está un proyecto. Las oportunidades tienen su propia pestaña.
- Observar usa los colores de la casa, tiene modo oscuro y nada se sale en el móvil.

### Terminar todo

- El libro de Agntia: una wiki dentro de la app con una página por cada aplicación, orden, receta, ruta y archivo. Se busca, se le pregunta a LAIA y se descarga como ebook. [Guía](docs/manual/LIBRO.md).
- El juego gana el bosque de las dos orillas y un mundo nuevo, Nácar y Aérea, en su menú.
- En el mapa del juego, tocar cualquier punto te teletransporta con una explosión de aura. Hay dos mapas: todo el mundo y el campus.
- Las hojas de cálculo se hacen, se miran y se cambian desde el chat, y el agente recuerda que lo hizo.
- Un chat por agente, con sus conversaciones cosidas en una línea del tiempo: título, fecha y dos líneas.
- Sin empresa conocida no se hace nada. Una llamada no se marca dos veces y se aprueba justo lo que se ve.
- «Hecha a medias» y «Sin hacer»: un trabajo ya no dice que está hecho si no lo está.
- El agente recuerda lo que hizo, con su nombre y lo que salió, también en Drive, la agenda y las alarmas.
- Cualquier agente puede poner en marcha un procedimiento suyo mientras habla, y llevar la agenda.
- «Borrar y olvidar», correo semanal de chats (apagado) y registros sin direcciones de correo.
- Tope de uso al día para el chat, las notas y las alarmas.

### Modelos IA

- Una aplicación por cada casa de modelos, con sus chats, proyectos y ajustes. Se habla con el modelo tal como sale de fábrica. [Guía](docs/manual/MODELOS-CHAT.md).

### Voz y juego

- Juego: los personajes hacen caso con el cuerpo. «Sígueme», «espérame», «llévame a…» y «vuelve a tu sitio» se cumplen al momento.
- Juego: pantalla «Personajes» para diseñar a cada uno: su voz con mandos, efectos y autotune oyéndolo en directo, su historia, sus pistas, sus etapas y una pestaña para probarlo. Tu voz también se puede cambiar en la sala de dos.
- Juego: se puede construir y pisar por dentro una oficina y una sala de la academia, y hay figuras nuevas: barba y traje, Sol y Laia.
- Juego: dos motos que se conducen, una grande y otra pequeña turquesa; se te ve montado y agarrado al manillar.
- Juego: una historia de más de 1.500 letras ya no deja mudo al personaje, y «Instrucciones del sistema» por fin le llega.
- Prueba de voces en directo (GPT-Live 1.2, Muse Realtime y Gemini Duplex) en una ventana que no tapa la app. Solo para el fundador. Sin probar todavía con OpenRouter de verdad.
- Dictado propio con Parakeet v3 en lugar de Nemotron. Con las mismas frases de prueba, los fallos bajan del 7 % al 2 % en limpio y del 61 % al 36 % con mucho ruido.
- Juego: los botones vuelven a ser los de siempre, se abre tumbado y la charla sale con el botón de escribir. Bocadillos que se escriben mientras se habla, eco en las voces y Elia que sigue y lleva a los sitios.
- Las voces de los personajes ya no se cortan cuando la red parte el audio. La voz de la sala pasa por el servidor si los móviles no se alcanzan.
- [Normas de diseño](docs/manual/ux-estilo/05-NORMAS.md): los botones y las pantallas no se cambian sin permiso.
- Elia piensa por defecto con el modelo gratis de NVIDIA. El botón central del móvil vuelve a llevar el emblema dibujado.

### Campaña de cierre

- Copia lógica de PostgreSQL y restauración en un destino vacío y separado. La restauración del servidor sigue el procedimiento de la campaña. [Estado y evidencias](docs/pendientes/campana/HANDOFF.md).
- Se preservaron el plan de quince días y el laboratorio de interfaces en Git. La ejecución activa del plan se retiró. [Piezas guardadas](docs/pendientes/GUARDADO.md).
- Marca por empresa, instalación desde el navegador, funcionamiento de la pantalla offline y compilación para Android. Los avisos requieren configuración en la instalación y la prueba en el teléfono sigue pendiente. [Guía Android](docs/manual/APLICACION-ANDROID.md).

**Added**

- Alarmas en la Agenda: despiertan a un agente a su hora, con un tiempo máximo, y se vuelve a apagar. Sin probar con agentes y GitHub reales.

### Del 19 al 26 de diciembre de 2026

Unido a `antesala`; todo salvo #244 está también en `main`. Que esté unido no significa que esté encendido o probado con proveedores reales: el estado de cada parte está en el [mapa](docs/mapa/MAPA.md).

**Added**

- Antesala: una copia publicada para revisar cada cambio antes de producción ([#181](https://github.com/uniscrolliabrain-cloud/agente/pull/181), [#190](https://github.com/uniscrolliabrain-cloud/agente/pull/190)).
- Memoria de los agentes: ver, corregir, fijar y olvidar; correcciones que no pisan lo anterior; documentos buscados por significado y origen de cada respuesta ([#215](https://github.com/uniscrolliabrain-cloud/agente/pull/215), [#217](https://github.com/uniscrolliabrain-cloud/agente/pull/217), [#218](https://github.com/uniscrolliabrain-cloud/agente/pull/218), [#220](https://github.com/uniscrolliabrain-cloud/agente/pull/220), [#221](https://github.com/uniscrolliabrain-cloud/agente/pull/221), [#222](https://github.com/uniscrolliabrain-cloud/agente/pull/222)).
- Equipo: directorio de quién hace qué, reacciones que proponen el siguiente paso y valoraciones que se recuerdan ([#226](https://github.com/uniscrolliabrain-cloud/agente/pull/226), [#228](https://github.com/uniscrolliabrain-cloud/agente/pull/228), [#230](https://github.com/uniscrolliabrain-cloud/agente/pull/230)).
- Aplicaciones: correo, hojas de cálculo, espacio con documentos y PDF, escritorio de aplicaciones y fichas propias de clientes, compras, gastos, inventario, contratos y personal ([#193](https://github.com/uniscrolliabrain-cloud/agente/pull/193), [#194](https://github.com/uniscrolliabrain-cloud/agente/pull/194), [#195](https://github.com/uniscrolliabrain-cloud/agente/pull/195), [#197](https://github.com/uniscrolliabrain-cloud/agente/pull/197), [#202](https://github.com/uniscrolliabrain-cloud/agente/pull/202), [#204](https://github.com/uniscrolliabrain-cloud/agente/pull/204), [#208](https://github.com/uniscrolliabrain-cloud/agente/pull/208), [#209](https://github.com/uniscrolliabrain-cloud/agente/pull/209), [#211](https://github.com/uniscrolliabrain-cloud/agente/pull/211), [#212](https://github.com/uniscrolliabrain-cloud/agente/pull/212)).
- Voz: dictado y voz propios, activación por nombre y respuesta que se prepara mientras se habla ([#198](https://github.com/uniscrolliabrain-cloud/agente/pull/198), [#206](https://github.com/uniscrolliabrain-cloud/agente/pull/206), [#219](https://github.com/uniscrolliabrain-cloud/agente/pull/219), [#237](https://github.com/uniscrolliabrain-cloud/agente/pull/237)).
- Agntia Code: terminal, panel y editor de vídeo, y Blender ([#180](https://github.com/uniscrolliabrain-cloud/agente/pull/180), [#187](https://github.com/uniscrolliabrain-cloud/agente/pull/187), [#200](https://github.com/uniscrolliabrain-cloud/agente/pull/200), [#216](https://github.com/uniscrolliabrain-cloud/agente/pull/216), [#229](https://github.com/uniscrolliabrain-cloud/agente/pull/229), [#238](https://github.com/uniscrolliabrain-cloud/agente/pull/238)).
- Captura de vídeo como conocimiento del equipo ([#177](https://github.com/uniscrolliabrain-cloud/agente/pull/177), [#239](https://github.com/uniscrolliabrain-cloud/agente/pull/239)).
- Gaming en 3D y gran mundo ([#188](https://github.com/uniscrolliabrain-cloud/agente/pull/188), [#205](https://github.com/uniscrolliabrain-cloud/agente/pull/205), [#207](https://github.com/uniscrolliabrain-cloud/agente/pull/207)); espacio familiar y regalo ([#182](https://github.com/uniscrolliabrain-cloud/agente/pull/182), [#183](https://github.com/uniscrolliabrain-cloud/agente/pull/183), [#185](https://github.com/uniscrolliabrain-cloud/agente/pull/185)).
- Web comercial servida desde el propio servidor ([#203](https://github.com/uniscrolliabrain-cloud/agente/pull/203)).
- Observabilidad: auditoría y pantalla en sesión real ([#184](https://github.com/uniscrolliabrain-cloud/agente/pull/184), [#201](https://github.com/uniscrolliabrain-cloud/agente/pull/201)).
- Los agentes ven las fotos que se adjuntan en el chat; si su modelo no admite fotos, lo dicen. Sin probar todavía con proveedores reales.
- Agenda del equipo, con las ideas del fundador ([#244](https://github.com/uniscrolliabrain-cloud/agente/pull/244)).

**Changed**

- Nueva imagen de marca en la aplicación, mini aplicaciones integradas y modo oscuro ([#170](https://github.com/uniscrolliabrain-cloud/agente/pull/170), [#171](https://github.com/uniscrolliabrain-cloud/agente/pull/171)).
- Despliegue en servidor propio, con publicación automática desde la rama y vuelta atrás si falla.
- Sprints del runtime: apagados si `SPRINTS_RUNTIME` está vacío; los que nadie ejecuta se archivan ([#236](https://github.com/uniscrolliabrain-cloud/agente/pull/236)).
- El trabajo de fondo no gasta modelos sin nadie delante.

**Fixed**

- Chat y contexto: notas de Slow que se perdían, fuentes sin coincidencia de fecha, reintento de respuestas en cola, hora local y capacidades sin dueño ([#223](https://github.com/uniscrolliabrain-cloud/agente/pull/223), [#224](https://github.com/uniscrolliabrain-cloud/agente/pull/224), [#225](https://github.com/uniscrolliabrain-cloud/agente/pull/225), [#231](https://github.com/uniscrolliabrain-cloud/agente/pull/231), [#232](https://github.com/uniscrolliabrain-cloud/agente/pull/232), [#233](https://github.com/uniscrolliabrain-cloud/agente/pull/233), [#234](https://github.com/uniscrolliabrain-cloud/agente/pull/234)).
- Gonzo y Gaming ([#196](https://github.com/uniscrolliabrain-cloud/agente/pull/196), [#199](https://github.com/uniscrolliabrain-cloud/agente/pull/199), [#210](https://github.com/uniscrolliabrain-cloud/agente/pull/210), [#213](https://github.com/uniscrolliabrain-cloud/agente/pull/213)); recortes de vídeo ([#189](https://github.com/uniscrolliabrain-cloud/agente/pull/189)).

**Removed**

- Configuraciones y empresas antiguas ([#176](https://github.com/uniscrolliabrain-cloud/agente/pull/176), [#240](https://github.com/uniscrolliabrain-cloud/agente/pull/240)) y 14 piezas del servidor que nadie usaba ([#244](https://github.com/uniscrolliabrain-cloud/agente/pull/244)).

### Antes

- Consolidación del manual canónico y archivo histórico sin cambios intencionales en el código funcional.
- Contratos de autoridad, runtime durable, paquetes de capacidades y contexto cognitivo en desarrollo. Ver los documentos temáticos para las garantías y límites de cada subsistema.


### El Mundo se ve bien en el navegador del móvil (sin probar en un móvil real)

- La franja vacía de arriba y la de abajo salen del hueco de zona segura: ahora solo se reserva dentro de la app instalada. En el navegador el menú de abajo queda pegado al borde.
- En el móvil estrecho la primera tarjeta del carrusel de juegos cabe con su nombre entero al abrir.
- La mancha de la foto del Lago está en la imagen; la tarjeta encuadra la parte limpia.

## 0.2.0-beta.1

Versión declarada en el manifiesto del monorepo al redactar esta edición. No se asigna retrospectivamente una fecha de release ni se afirma que todas las superficies estén disponibles. El historial anterior se conserva en [legacy/CHANGELOG.md](docs/legacy/CHANGELOG.md) y en los commits/tags de Git.

## Alcance de las entradas

Registrar por separado cambios de contratos, comportamiento, dependencias, configuración y documentación. Para una versión publicada, enlazar el tag o commit correspondiente cuando exista y distinguir requisitos nuevos de recomendaciones. No convertir una revisión de documentación en una nueva versión de software.

## Convención

En adelante, agrupar cambios publicados en Added, Changed, Fixed, Security, Deprecated y Removed. Indicar incompatibilidades, migraciones y requisitos operativos. Mantener separado el trabajo sin publicar. Una corrección de seguridad se documenta sin divulgar datos o detalles sensibles innecesarios.

## Política de mantenimiento

Cada entrada de una versión publicada debe corresponder a un cambio verificable e identificar las incompatibilidades relevantes. Los cambios experimentales y los planes se mantienen separados de las versiones publicadas. Una corrección de documentación no implica que haya cambiado el comportamiento del runtime.

El historial conservado en legacy puede contener estados superados: no se incorpora automáticamente al registro de releases. Para conocer las capacidades y requisitos de una versión, consultar su código, manifiesto, documentación y pruebas correspondientes.
