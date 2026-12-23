# Lo que quiero construir

Recogido el 23 de diciembre de 2026 a partir de la conversación con el fundador (18 al 23 de diciembre). Es un documento de ideas para construir después. **No es una orden de trabajo** ni sustituye al manual: quien lo lea no debe empezar nada sin que se lo pidan.

Las frases entre comillas son del fundador. Lo marcado como **Propuesta** es una sugerencia que todavía no ha aprobado.

## 1. La idea en una frase

Una app privada, para una sola persona, desde la que se lleva **una empresa entera** hablando con siete profesionales. Las apps buenas que ya existen hacen el trabajo; esta es la ventana donde se ve todo junto y donde viven los agentes.

> «Yo quiero una app que llevo una empresa entera. No quiero 4 mierdas.»

- Un único usuario y una única empresa. No se vende como producto.
- El objetivo es trabajar de verdad con ella, no construirla para siempre.
- El modelo multiempresa se va quitando poco a poco. En el futuro podría volver de forma sencilla: instalación compartida y cada cliente en su caja.

## 2. Los agentes

Laia, Marcos, Pedro, Antonio, Juan, Ana y Carla.

- **Existen cuando se habla con ellos.** «Cuando hablan conmigo, ahí sí existen. Y cuando no están hablando conmigo, no existen.»
- **Su historia se sigue escribiendo** con otro proceso, no con ellos hablando solos.
- **No conversan entre ellos gastando créditos.** Preocupa «que gasten créditos todo el tiempo y que se pongan ahí a hablar tonterías».
- **Un encargo sí continúa sin nadie delante.** «Si yo le digo ahora a Pedro, haz un trabajo en GitHub, yo quiero que lo haga. No tengo que estar yo ahí en el chat delante.»
- **Tienen herramientas de verdad**, sin cortes repartidos por el código. Por ahora, GitHub con lectura, escritura y ramas, para que ayuden a desarrollar la propia app.
- **Cómo se ejecuta el trabajo:** Slow propone, el Kernel valida y autoriza, el Runtime ejecuta y Fast lo cuenta. No hace falta escribir más reglas.
- **No sobrecargar su contexto.** Cada uno recibe lo que necesita.
- Tienen una jornada con sprints cada día: 14 días seguidos desde el 25 de diciembre, fines de semana incluidos.

## 3. Las apps de fuera hacen el trabajo; la mía es la ventana

> «Simplemente en vez de crear las capacidades de un Kanban me uso las de Trello y puede ser bidireccional.»

> «Ya no tengo que complicarme con los interfaces […] en vez de ir a la otra app, lo veo en mi app.»

Regla: **hay una sola copia**. Si se cambia en la app, cambia en la de fuera, y al revés. Todo lo más agéntico posible, y con planes gratis siempre que se pueda.

### Tareas: Trello
- Un tablero por profesional y uno general: ocho, dentro de los diez del plan gratis.
- Al pulsar en el Kanban de un agente salen sus tarjetas. El general es otro.
- Si se mueve una tarjeta en la app, se mueve en Trello.
- Primero, tener la información lista y viva, ligada a los sprints y a lo que pasa en cada empresa. Después se lleva a Trello, y de Trello a la app.
- **Propuesta:** empresas y sprints como etiquetas y fechas en las tarjetas.

### Calendario: Google Calendar
- El fundador **ya está creando un calendario por agente**, con sus sprints, jornadas, tareas y eventos de cada día.
- Al abrir un agente se ve su calendario, y él lo usa para saber qué le toca.

### Documentos y conocimiento: Notion y Google Drive
- Documentos y Conocimiento se alimentan de Notion igual que el Kanban de Trello. Drive, para archivos.
- **Propuesta:** una página por empresa. En el plan gratis de Notion conviene no invitar a otros miembros: con más de uno hay un tope de 1.000 bloques.

### Propuesta: las 20 apps
Pedida por el fundador; falta que elija. Airtable y Buffer las nombró él.

| Área | App | Para qué | Quién |
|---|---|---|---|
| Dirección | Trello | Tareas y sprints | Todos |
| | Google Calendar | Jornadas y citas | Todos |
| | Notion | Conocimiento y procesos | Laia |
| | Google Drive | Archivos y hojas | Todos |
| | Airtable | Catálogo de ofertas, precios, proveedores | Laia |
| Ventas | HubSpot | Clientes y oportunidades | Marcos |
| | Tally | Formularios | Marcos |
| | Cal.com | Reservas de reuniones | Marcos |
| | Fathom | Resumen de reuniones | Marcos |
| Clientes | Gmail | Correo | Laia |
| | WhatsApp Business | Mensajes | Laia |
| Marketing | Buffer | Publicar en redes | Carla |
| | Canva | Diseños | Ana |
| | Brevo | Campañas de correo | Ana |
| | Google Analytics | Visitas | Ana |
| | Search Console | Presencia en Google | Ana |
| Dinero y legal | Stripe | Cobros | Antonio |
| | Holded | Facturas y contabilidad | Antonio |
| | Documenso | Firma de contratos | Juan |
| Tecnología | GitHub | Código | Pedro |

Límites consultados el 23 de diciembre de 2026, a comprobar antes de construir:
- **Airtable gratis:** 1.000 fichas por base y 1.000 peticiones al mes. No sirve para datos que cambian todo el día.
- **Buffer gratis:** 3.000 peticiones al mes, con MCP oficial.
- **HubSpot gratis:** 1.000 contactos.
- **Brevo gratis:** 300 correos al día.
- **Documenso gratis:** 5 documentos al mes; su API parece de pago.
- **Holded es de pago.** Stripe cobra comisión.
- **Composio gratis:** unas 10.000 acciones al mes para todo lo que pase por él.

**Propuesta de construcción:**
- Pocas ventanas para muchas apps: tablero, calendario, documentos, mensajes y código. Una app nueva entra en la ventana que le toque; las que no encajen se usan desde el chat.
- Pocas apps por agente, para que no se vuelvan lentos.
- Una copia local para enseñar las pantallas al momento, y preguntar fuera solo cuando haga falta.
- Reutilizar la conexión de Composio que ya usa GitHub.
- Anuncios de Meta y Google más adelante, porque ahí se gasta dinero.

## 4. Muchos chats a la vez

> «Trabajar con los 7 agentes a la vez y con 3 o 4 chats de cada agente funcionando.»

- Meta: 10, 20 o 30 conversaciones a la vez, como en Claude o ChatGPT. «Yo con GPT tengo 15 o 20 chats funcionando a la vez.»
- Dentro de un agente se ven **solo los chats con ese agente**, y lo que se abre ahí funciona con él.

Lo que hoy lo impide (revisado en el código):
- **Al cambiar de chat se corta la respuesta anterior**: `apps/web/src/hooks/useChat.ts` cancela el turno en marcha.
- **Los profesionales contestan como mucho 4 a la vez entre todos, y 1.000 veces al día**: `apps/server/src/engine/cognition/v2/runtime.ts`, `InferenceLane`. Pasado el tope, falla; no espera.

**Propuesta, en este orden:**
1. El trabajo sigue en el servidor aunque se cambie de chat o se cierre la app.
2. Subir el tope a unos 30 y poner cola a lo que sobre.
3. Chats por agente.
4. Una señal en cada chat: trabajando, terminado o te necesita.
5. En código, una rama por chat para que dos agentes no se pisen.

Claves e infraestructura: **una sola clave de OpenRouter basta**; tener más no da más capacidad. Una por agente solo sirve para ver o limitar su gasto. El móvil sirve de pantalla, pero Android puede cerrar Termux: para trabajo largo el motor debería estar en un servidor siempre encendido.

## 5. Gestos: una app casi vacía que responde al dedo

Idea general: en pantalla casi no hay nada y todo aparece al deslizar.

### La palabra «Chat» en la barra lateral (por construir)
- En la barra lateral solo pone «Chat». «Que no se vea nada, que es súper minimalista.»
- Al pulsar y deslizar a izquierda o derecha se pasa de un agente a otro: Laia, Pedro, Juan… Cambia el nombre y la lista de debajo enseña los chats con ese agente.

### Modo agente (por construir)
- Al trabajar con Pedro, deslizar **desde la derecha hacia la izquierda** enseña los espacios del trabajo que se tiene con Pedro.
- Cada agente tiene, por tanto, sus chats, su tablero, su calendario y su trabajo.
- **A tener en cuenta:** en Android, deslizar desde el borde es «atrás». El gesto tendrá que empezar un poco más adentro.

### El botón de la IA como joystick (ya existe una versión)
- Pulsar: abre el chat encima de lo que se esté viendo.
- Mantener y deslizar arriba: el chat anterior, uno tras otro, «como si fueran reels».
- Mantener y deslizar abajo: chat nuevo en blanco.
- Mantener y deslizar a los lados: cambiar de espacio.
- Más adelante, una inteligencia que entienda lo que se está haciendo y ponga cerca lo que hace falta.

### El cajón de escribir (ya existe)
- Vacío: «más» a la izquierda y micrófono a la derecha. Al escribir, el micrófono pasa junto a la flecha de enviar. Mientras contesta, la flecha es «parar».
- Micrófono, toque corto: nota de voz. Manteniendo pulsado: teléfono, y otra vez: cámara.

## 6. Llamadas con voz y cara

- Cada agente con **su voz** (ElevenLabs) y **su cara** (Anam), sobre los botones de teléfono y cámara del chat.
- En plena llamada se pide otro y cambian a la vez el cerebro, la voz y la cara, tantas veces como se quiera.

Estado: construido en la rama `interfaz-ux`, **sin llevar a `main`**. La voz está comprobada con la cuenta real; la videollamada completa y el uso en el móvil, no. Quedan por elegir las caras y, si se quiere, dos voces españolas para Antonio y Juan, que ahora pueden sonar con acento inglés.

## 7. Estética y lenguaje

- **Limpio como el mejor pop-up de la app:** letra grande y clara (Manrope), una sola tipografía, nada de textos chiquitos.
- Texto ciruela, no negro puro. Morado solo como acento. El degradado, solo en la acción principal. Nada de muchos colores juntos.
- Claro: lila muy suave y tarjetas blancas. Oscuro: grises como Spotify, con cajones más cuadrados. Se cambia con un sol y una luna.
- En el móvil, sin barra arriba: solo los iconos flotando.
- Que todas las pantallas parezcan la misma app.
- Movimiento «etéreo pero lujoso, elegante, minimalista y más cinematográfico»: las cosas llegan en cascada, de borroso a nítido, y se van al revés. Sin rebotes ni caos.
- El texto del chat fluye por palabras, sin tirones, y la pantalla baja sola mientras se lee.
- **Prohibido el lenguaje técnico** en lo que diga la app o los agentes. Con el fundador: jerga de negocio al hablar de negocio y técnica solo al hablar de software.
- Lo que falte se enseña como que falta; no se inventa.

## 8. La inteligencia de debajo

- Los agentes son la cara; el trabajo lo hacen procesos fijos y repetibles: SOPs, combinaciones de SOPs y workers. «Yo quiero compilar código determinista y que sí que se puede hablar con él por lenguaje natural.»
- La información que entra pasa por donde debe, se mide y se enseña donde corresponde: chat, pantallas y componentes dentro del chat, con la misma lógica y sin duplicarla.
- Se reutiliza lo construido (kernel, grafo por capas, bus, Cognition, atención, Slow, Jev, Fast). Nada de sistemas paralelos ni de ideas que se salten el repositorio.
- Orden acordado: sustrato, funciones del software, circulación de la información, procesos de empresa, comportamiento cognitivo y afinado.

## 9. También pedido

- **Un buscador bueno, «como Google»**, que recorra con regularidad toda la información y los chats, y encuentre.
- **Una mediateca** en Conocimiento: vídeos, reels, fotos y guía de marca, con subida propia.
- **Un catálogo amplio de ofertas**: qué se vende, a qué precio, qué problema resuelve y qué prueba hay de que compensa. Va antes que salir a vender.
- Publicación regular en redes y material gratuito para clientes.
- Automatizar poco a poco con SOPs y plantillas de trabajo.

## 10. Aparcado

- Estudio, Formación y Efectos.
- Analítica, hasta que haya datos.
- WhatsApp, solo lectura por ahora.
- La campaña de 41 fichas está descartada.
- Agntia Code lo lleva el fundador aparte: no tocarlo.

## 11. Orden propuesto

Sin aprobar:
1. Que los chats no se corten y puedan ir muchos a la vez.
2. Llamadas con voz y cara a `main`.
3. Modo agente: chats por agente, el gesto en «Chat» y el lateral derecho con su trabajo.
4. El calendario de cada agente, que ya se está llenando.
5. Trello, luego Notion y después el resto de apps, una a una.

## 12. Decisiones pendientes del fundador

- ¿Se llevan las llamadas a `main`?
- ¿Se añaden a ElevenLabs dos voces españolas para Antonio y Juan?
- Autorizar Trello y Notion en Composio cuando toque.
- ¿Cuáles de las 20 apps, y en qué orden?
- ¿Dónde vivirá el motor cuando haya trabajo largo: móvil o servidor?

## 13. WSpain: el mundo donde viven los agentes

**La idea.** WSpain es un juego de Roblox y también el sitio donde los agentes tienen su vida privada. De ahí sale lo que les pasa y lo que hacen cada día fuera del trabajo. En el juego vive una versión suya que no conversa con IA. Lucas, 13 años, es el agente que lo diseña con el fundador; los objetivos se trabajan con él, uno a uno.

**La historia no se apaga.** Roblox cierra el juego cuando no hay nadie. El mundo sigue, porque la historia vive en el servidor propio y WSpain es la ventana donde se ve. Se escribe por jornadas, como los primeros días profesionales del equipo.

### Cómo encaja (propuesta)

1. **El fundador escribe la temporada:** qué quiere cada uno, con quién se lleva bien y hacia dónde va su historia, día a día.
2. **El servidor la vive con reglas, sin IA:** horarios, casas, lugares, relaciones y una lista cerrada de sucesos.
3. **WSpain la enseña.** Los personajes se mueven con las herramientas de Roblox. Una IA puede hacer de director y elegir, cada pocos minutos, acciones de una lista.
4. **Los jugadores influyen:** vuelven sucesos de una lista cerrada, como «la fiesta se llenó».
5. **Cada noche, una llamada barata** resume lo ocurrido en un diario corto por agente. Al día siguiente lo recuerdan cuando viene a cuento.

Lo escrito para un día es intención. Lo que quedó registrado en la simulación es lo que pasó.

### Lo que no se mezcla

- Su vida en WSpain nunca es un hecho de la empresa: vender un yate allí no es una venta.
- Al juego no van clientes, cifras ni conversaciones. Del juego no vuelven nombres ni textos de jugadores.
- Dentro del juego nadie habla con IA: usan frases escritas y revisadas antes. Roblox clasifica como Restringido un juego con conversaciones largas con personajes de IA (consultado el 23 de diciembre de 2026; repasar antes de publicar).
- La vida de Lucas es la de un crío.

### Orden propuesto

1. Los ocho del equipo, seis lugares y unos veinte sucesos, solo con texto en el servidor.
2. El diario de cada noche llega a la ficha de cada agente.
3. Una calle de WSpain en Roblox, hecha desde el servidor y probada en el móvil.
4. Conectar la calle con la simulación.
