# 01. Sistema de diseño (v4, a partir de 33 fotos: suficiente para implementar)

Referencia: `referencias/01-code-inicio-movil-REFERENCIA.jpg`, la interfaz de Agntia Code que gusta al responsable.
Contraste: `referencias/02-chat-actual-movil-ANTES.jpg`, el chat normal actual.
Se ampliará con los mockups que lleguen. No hace falta exactitud de píxel y se modera el morado.

## Principios
1. **Calma y aire.** Fondo blanco liso, mucho espacio vacío y un solo foco por pantalla (la identidad de LAIA y el compositor).
2. **Menos cromo.** Fuera la fila de iconos de apps bajo la cabecera, la onda decorativa de fondo y los botones con círculo y borde en la cabecera: allí van iconos sueltos.
3. **Un solo color de marca.** Morado con degradado arena solo en el logo y en el estado activo. Se elimina el dorado/ocre como color de acción (el «+» dorado y el anillo dorado de LAIA).
4. **Jerarquía por tipografía, no por cajas.** Título grande y oscuro, y subtítulo gris cálido.

## Tokens propuestos (aproximados, se ajustarán)
| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#FFFFFF` | fondo de la app |
| `--surface-muted` | `#F6F5F8` | fondos suaves y burbuja del usuario |
| `--border` | `#E6E3EA` | bordes de 1 px (compositor y separadores) |
| `--text` | `#22162E` | títulos (morado casi negro, como «LAIA») |
| `--text-muted` | `#8A8580` | subtítulos, placeholders y etiquetas de navegación (gris cálido) |
| `--brand` | `#7A3FD0` | acento de marca, moderado |
| `--brand-soft` | `#EFE8F8` | fondo del botón Enviar y de los estados activos suaves |
| `--brand-grad` | `#7A3FD0 → #E9C08E` | solo en el logo e ilustraciones |
| `--ok` | `#22C55E` | punto de estado conectado |
| `--radius-pill` | `999px` | compositor, botones redondos y selector de espacio |
| `--radius-card` | `16px` | tarjetas y burbujas |
| `--shadow-soft` | `0 8px 24px rgba(40,20,60,.06)` | compositor y barra inferior |

Tipografía: sans geométrica (la actual sirve). Título de bienvenida de 40–48 px en peso 700 con tracking −1 %; cuerpo de 16–17 px; etiquetas de navegación de 13–14 px.

## Componentes
- **Cabecera:** ☰, el punto de estado con «Agntia Pro ▾», y después 🔔 (badge oscuro con «99+»), + (nuevo chat) y ⚙. Iconos de 24 px sin fondo y altura de unos 56 px.
- **Pantalla vacía del chat:** logo centrado, nombre del interlocutor («LAIA» o el empleado activo) y saludo en gris. «Opciones» va como enlace discreto arriba a la derecha.
- **Compositor:** una sola línea tipo píldora con borde de 1 px y sombra suave, con 📎 y 🎙 a la izquierda y el botón Enviar circular en `--brand-soft` con flecha `--brand`. Crece hacia arriba al escribir varias líneas.
- **Barra inferior:** Inicio · Apps · LAIA (logo en el centro, sin anillo) · Mensajes · Tareas. Activo en `--text` y peso 600; inactivo en `--text-muted`.
- **Burbuja del usuario:** `--surface-muted`, radio de 16 px y sin borde. La respuesta del asistente va sin burbuja, en texto corrido.
- **Errores en el chat:** tarjeta discreta con «Reintentar» y «Ver motivo», nunca como texto suelto que parezca una respuesta (ver la foto 02).

## Qué cambia frente al chat actual (foto 02)
| Actual | Nuevo |
|---|---|
| Cabecera con 4 botones circulares con borde y «+» dorado | Iconos sueltos y «+» neutro |
| Fila de 9 iconos de apps bajo la cabecera | Se retira; las apps se abren desde «Apps» |
| Onda morada de fondo | Fondo liso |
| Compositor de dos filas con el botón gris | Píldora de una fila con el botón de marca suave |
| LAIA con anillo dorado y etiqueta dorada | Logo limpio y etiqueta oscura en peso 600 |
| Error mostrado como si fuera texto del asistente | Tarjeta de error con reintento |

## Pendiente
- Recibir el resto de mockups y fijar la paleta definitiva (el morado, moderado).
- Escritorio: la barra lateral y el panel transversal todavía no tienen referencia.
- Siguiente informe: `02-INVENTARIO.md` (dónde viven hoy estos estilos en `apps/web`).

---
## v1: ampliación con las fotos 03–07 y la de verificación

La foto de verificación por código no se guarda en el repo porque muestra un correo personal; se describe aquí.

### Correcciones a v0
- **Fondo:** no es liso del todo. Lleva una **onda lavanda muy suave solo en la zona inferior**, detrás del compositor y de la barra (fotos 03, 05 y 07). La onda grande del chat actual (foto 02) sobra porque está demasiado arriba y demasiado saturada.
- **El dorado se mantiene como segundo acento, no como color de cada botón.** Va en el CTA principal de los modales («Continuar»), en el borde del elemento activo del menú lateral, en el punto de «empresa» y en la etiqueta «LAIA» del encabezado del menú. El morado queda para la marca, los enlaces y los estados de proceso.

### Tokens añadidos
| Token | Valor aprox. | Uso |
|---|---|---|
| `--accent-gold` | `#C9A13A → #B8862A` (degradado) | CTA principal y borde activo |
| `--brand-text` | `#8B5CF6` aprox., atenuado | «Pensando ···», enlaces y «Enviar» |
| `--glass` | `rgba(255,255,255,.72)` + `backdrop-filter: blur(16px)` | cabecera en píldora y notificaciones |
| `--lavender-wave` | `#F1ECF9 → transparente` | onda inferior |
| `--radius-modal` | `24px` | modales y hojas |
| `--mono` | monoespaciada, color `--brand-text` atenuado | rutas, ramas y código en línea |

### Componentes nuevos
- **Cabecera de conversación (03 y 05):** botón redondo «←» y una píldora de cristal con el logo, el separador y el título «1.codex · ☁ Cloud» (con subtítulo en una segunda línea, «Default · Cloud»). Después, los botones redondos ✎ (nuevo chat) y ⋮. Todo flota sobre el contenido, con sombra suave.
- **Mensaje del usuario como tarjeta:** fondo lavanda muy claro, borde de 1 px lavanda y radio de 16 px. Admite contenido estructurado (etiqueta en negrita, separador y valor en mono).
- **Pasos de herramienta (03):** lista compacta con icono pequeño de 16 px en lavanda y el texto en gris «Completado: …» truncado con «›» para expandir. El texto subordinado va sangrado y en gris más claro.
- **Estado «Pensando ···»:** texto `--brand-text` con puntos animados. Mientras hay respuesta en curso, el botón del compositor se convierte en «detener» (cuadrado), con el círculo en el degradado morado-arena.
- **Compositor (03 y 05):** píldora con «+» a la izquierda, el placeholder «Trabaja en Agntia» (en el chat normal: «Escribe a LAIA…»), 🎙 y el botón circular con degradado morado-arena (voz, enviar o detener según el estado).
- **Barra inferior (03 y 05):** solo iconos; el activo va dentro de una **píldora lavanda**. Para el chat normal se mantienen las etiquetas de texto (foto 01), con el activo resaltado igual.
- **Respuesta larga (05):**
  - Texto de 17 px con interlineado de 1,5.
  - Citas con barra izquierda lavanda de 3 px y sangría.
  - Código en línea en mono lavanda, sin fondo.
  - Enlaces en morado con subrayado punteado y «↗» si son externos.
  - Botón de copiar como icono suelto bajo el mensaje.
- **Hoja «Compartir en» (04):**
  - Asa superior y título centrado, con la previsualización de la conversación en miniatura.
  - Lista de empleados con avatar circular en degradado morado-arena (inicial en serif blanca), nombre, rol en gris y la acción «Enviar» como texto morado.
  - Fila inferior de acciones redondas sobre la onda lavanda.
- **Modal de verificación:**
  - Tarjeta blanca de radio 24 sobre un fondo velado, con el logo grande y el título en ciruela oscuro.
  - Texto en gris con el dato destacado en ciruela.
  - 6 casillas OTP de radio 10 con borde lavanda y la validación «✓ Correcto» en verde.
  - Enlace morado y CTA dorado a todo el ancho, con spinner.
- **Notificación del sistema (06):** tarjeta de cristal translúcido con el logo, «Finalizada: 1.codex» y «Lista para revisar». Es el modelo para las notificaciones de las tareas y los chats terminados.
- **Menú lateral (07):**
  - Encabezado con «×» redondo, el logo y «AgntiaPro», con «LAIA» en versalitas doradas.
  - Tarjeta de empresa: «Empresa · AGNTIA», «Sesión verificada» y el punto dorado.
  - Navegación con iconos de línea de 24 px; el activo va con fondo blanco, borde dorado y radio de 16 px.
  - Sección «CHATS» con búsqueda y la lista de conversaciones; **aquí van «Nuevo chat» y los chats en curso**.
  - Pie con el avatar, el usuario, el punto verde y «Admin», y ⚙ en un círculo dorado suave.

### Reglas de intensidad («a veces se pasan de morado»)
- El morado saturado solo en el logo, en los avatares y en el botón circular del compositor.
- Los fondos lavanda siempre por debajo del 8 % de saturación percibida.
- El texto largo siempre en `--text` (ciruela casi negro), nunca en morado.

---
## v2: patrones de producto (fotos 08–13)

Los datos de los mockups (vuelos, facturas, hotel, leads, cifras) son ficticios: se toma el **patrón**, no el contenido. El bloque «Patrocinado · Instalar» de la foto 08 no forma parte del producto.

### Patrones nuevos
1. **Solicitud de permiso (08 y 09).** Es el núcleo del producto: el agente propone y la persona aprueba.
   - Arriba: el avatar del agente en un círculo blanco con anillo dorado fino y la píldora «🔒 LAIA · esperando permiso».
   - Tarjeta: icono en un círculo lavanda, el título «LAIA quiere …» en ciruela de 22–24 px y la explicación en gris de 14 px (qué pasa al aprobar).
   - **Ficha del objeto**: cabecera de banda dorada con el identificador («Factura F2026-0142 · VERI*FACTU», «Nuevo vuelo»), filas clave–valor con separadores y la fila total en lavanda con el importe en negrita.
   - **Lista de verificación** con ✓ verde para lo hecho, ⏱ ámbar para lo que ocurre al aprobar y, opcionalmente, una evidencia lateral (QR).
   - Acciones: «Denegar» como secundario lavanda y «Permitir …» como CTA dorado, a la misma anchura.
   - Debajo, «Hablar con:» y la lista de empleados en píldoras (inicial, nombre en negrita y rol); la sugerida va con borde dorado.
   - **Encaje con el sistema:** esta pantalla debe consumir las propuestas o aprobaciones reales del kernel, con su recibo. El botón «Permitir» nunca da por hecho el efecto: muestra el estado real devuelto, según los invariantes de `AGENTS.md`.
2. **Actividad en directo (10).**
   - Avatar con ondas concéntricas, el título «LAIA atendiendo» y la píldora de estado (● verde, tipo y cronómetro).
   - Tarjeta «● EN DIRECTO» (versalitas doradas) con la transcripción: el rótulo del hablante en gris, o en morado si es LAIA, y la burbuja lavanda.
   - Tarjeta de resultado con ✓ y el canal de confirmación.
   - Controles redondos blancos, con «Colgar» en rojo coral como única excepción cromática.
3. **Aviso de conectividad (11).** Tarjeta flotante sobre el compositor con un icono ⚠ en un círculo ámbar suave, el título y «Intentaremos reconectarnos…». Es el modelo para «sin conexión» y «servidor lento» en el chat. Sustituye al error mostrado como respuesta (foto 02).
4. **Panel de campaña (12).**
   - Cabecera con «‹» y el logo, el título de 28 px y el subtítulo.
   - **Tarjeta de KPIs**: 3 cifras grandes de 40 px en ciruela con el rótulo gris y divisores verticales, más una **banda dorada suave** con el resultado económico («€ … recuperados»).
   - Lista de personas: avatar con inicial serif en lavanda, nombre y contexto en gris, y un **chip de estado** a la derecha: verde para cerrado, ámbar para pendiente, lavanda para en curso y gris para sin respuesta.
   - Tarjeta de garantía con un escudo dorado («Solo contactos con permiso…»).
   - Par de acciones: secundaria lavanda y CTA dorado.
5. **Inicio como briefing (13).**
   - Fecha y 🔔 arriba, saludo de 40 px («Buenos días, …») y la frase de contexto en gris.
   - La misma tarjeta de KPIs con la banda dorada.
   - **Feed de eventos**: icono en un círculo de color semántico (luna ámbar para la noche, WhatsApp lavanda, factura lavanda, ⚠ ámbar para lo que requiere decisión) y el texto con el actor en negrita.
   - «Tu equipo hoy»: tarjeta lavanda con los empleados y lo que hace cada uno.
   - Acciones: «▷ Escuchar briefing» (secundaria) y «Ver mi día →» (CTA dorado).

### Tokens añadidos
| Token | Valor aprox. | Uso |
|---|---|---|
| `--gold-soft` | `#FBF0C9` | banda de resultado económico y fondos de aviso suaves |
| `--chip-ok` / `--chip-warn` / `--chip-info` / `--chip-off` | verde `#E7F6EC`, ámbar `#FCF1CF`, lavanda `#EFE8F8`, gris `#EEEEEE` (con su punto de color) | chips de estado |
| `--danger` | `#F06A5F` | solo «Colgar» y acciones destructivas irreversibles |
| `--num-xl` | 40 px, peso 700, cifras tabulares | KPIs |
| `--title-xl` | 40 px, peso 700, ciruela | saludos y títulos de pantalla |

### Jerarquía de botones (definitiva)
1. **Primario:** dorado degradado y texto blanco en peso 600, radio pill, altura de 52 px.
2. **Secundario:** lavanda `--brand-soft` y texto ciruela.
3. **Terciario:** texto morado sin fondo.
4. **Destructivo:** coral, solo para acciones irreversibles.

### Lectura para la implementación
Estas pantallas muestran que el estilo no es solo un cambio de tema: hay **4 superficies nuevas** (permiso, actividad en directo, panel de campaña e inicio-briefing). Primero se aplican los tokens y los componentes base (botones, tarjeta, KPI, chip, ficha y feed). Las superficies nuevas solo se conectan a datos reales que ya existen; si no hay datos, el estado vacío es honesto, nunca cifras de ejemplo.

---
## v3: fotos 14–21, el lenguaje se confirma

Las fotos 12 y 13 llegaron repetidas. Las fotos 14–20 confirman que **todas las pantallas de app siguen una sola plantilla**. La 21 es de otra app y aporta un patrón de navegación, no un estilo.

### Plantilla de pantalla de app (14–20)
```
[‹]  [logo]  Título 28px ciruela
             Actor · área · momento (gris)        [⋮]
── onda lavanda suave en la cabecera ──
┌ Tarjeta principal (radio 24) ──────────────┐
│ Banda superior dorada suave: estado/objeto │  ← «Presupuesto aceptado», «Lucía está enferma», «Sara M. · Recepción»
│ Filas clave–valor o línea de tiempo        │
│ Fila total (opcional) en 40px              │
└────────────────────────────────────────────┘
Línea de tiempo vertical: ✓ verde (hecho) unido por un trazo lavanda · ⏱ ámbar (pendiente)
Tarjeta-nota lavanda: lo que hizo el agente («LAIA hizo el seguimiento…», «Ana le ha enviado…»)
[Secundario lavanda]  [CTA dorado con icono]
Barra inferior: Inicio · Apps · LAIA · Mensajes · Tareas
```

### Componentes confirmados o nuevos
- **Banda de estado** en la cabecera de la tarjeta: dorado suave con un icono en un círculo blanco (✓ verde, ♥ dorado o monograma). Con un **chip de referencia** («P-2026-087») a la derecha, en blanco translúcido.
- **Línea de tiempo** (14, 18 y 19): es el componente estrella. Lleva hora opcional encima en gris de 13 px, texto de 17 px y un conector vertical lavanda de 2 px. Se usa para recibos, tareas y efectos: es la forma visual de mostrar **evidencias**, alineada con los recibos del kernel.
- **Hallazgos numerados** (15): tarjeta con un número en círculo dorado, el título de 22 px, la explicación gris y una acción en chip lavanda «Acción →». Cierra con una tarjeta «💡 Recomendación».
- **Ficha de empleado** (16): tarjeta con un avatar grande (logo para Laia, inicial para el resto), nombre, rol y una **línea de estado con un punto de color**: verde «En línea · qué hace», ámbar «Revisando…», lavanda o gris «Fuera de turno». Abajo, una tarjeta-nota con icono de luna.
- **Sello de certificación** (17): medalla dorada grande con un escudo ✓, el título y un subrayado corto dorado bajo los títulos de sección, más la «Cadena de garantías» con ✓ pequeños.
- **Cita destacada** (20): tarjeta lavanda con comilla dorada y texto centrado.
- **Valores negativos** en las filas de importe: en morado atenuado (−142,30 €), sin usar rojo.

### Patrón de navegación de la foto 21 (otra app; no se copia su estilo)
El menú lateral separa **«PESTAÑAS»** (secciones fijas, reordenables con pulsación larga), **«MÁS»** (conectores y espacios) y **«CHATS PARALELOS»** (lista de conversaciones simultáneas), con un pie fijo de ⚙ · 🔍 Buscar · ✎ Nuevo chat.
→ **Se adopta para AgntiaPro**: menú lateral con Secciones · Más · Chats (varios a la vez, con indicador de «generando»), y el pie con Ajustes, Buscar y Nuevo chat siempre visibles. Resuelve en el diseño el problema del chat que reportó el responsable: sin botón de nuevo chat y sin varios chats a la vez. La parte técnica está en la lista de trabajo del chat robusto (servidor dueño del turno y store por hilo).

### Advertencias de producto (no de estilo)
- **17 (VERI*FACTU):** es una declaración legal. La pantalla solo puede mostrarse si existe la declaración real firmada y el sistema cumple de verdad; mientras tanto, el estado debe ser honesto («no disponible»).
- **20 (nómina de empleada digital) y 16 («En su vida»):** es narrativa de producto. El componente (filas de importe y estados) sirve, pero el contenido debe venir de datos reales, nunca de cifras de ejemplo.
- En todas las pantallas: las cifras, los estados ✓ y «enviado a la AEAT» deben salir de recibos verificados. Sin recibo no hay ✓ (`AGENTS.md`: no convertir una propuesta o un resultado incierto en éxito).

---
## v4: fotos 22–32 (cierre de la recogida de referencias)

### Confirmado
- **Menú lateral definitivo (22 y 23):**
  - Logo y «AgntiaPro», y después «PESTAÑAS» (reordenables): Chat principal · Centro de mando · Equipo · Objetivos · Biblioteca.
  - «MÁS»: Conectores · Clientes y presupuestos · Crear un espacio.
  - **«CHATS PARALELOS»**: el activo en ciruela y el resto en gris.
  - Pie: ⚙ · 🔍 Buscar · ✎ (nuevo chat, botón dorado).
  - El elemento activo va con fondo lavanda y radio de 16 px. **Esto sustituye al menú lateral actual.**
- **Ajustes con radio (24):** tarjeta de opciones con título ciruela, descripción gris y radio dorado, más un único botón «Guardar» dorado a todo el ancho.
- **Inicio tipo buscador (25):**
  - Logo grande y una caja «Pregunta a tu empresa…» (con +, 🎙 y cámara).
  - Píldoras «Modo equipo» y «Modo privado».
  - Accesos rápidos en círculos lavanda, la tarjeta «Continuar donde ibas» y la tarjeta editorial.
  - Es una **alternativa** al inicio-briefing (13): decidir uno o combinarlos (buscador arriba y briefing debajo).
- **Contenidos (26–29):** News, Reels, Cursos y Formación comparten:
  - Chips de filtro (el activo en dorado y el resto en blanco con borde lavanda).
  - Tarjeta héroe con ilustración de ondas morado-dorado.
  - Listas con miniatura de radio 16, la etiqueta de sección en versalitas dentro de un chip y la duración en una píldora oscura.
  - Barras de progreso dorado sobre lavanda y un reproductor mini fijo.
  - **Ilustración de marca:** ondas fluidas morado-dorado sobre fondo lavanda. Es el único recurso gráfico decorativo permitido.
- **Control del agente (30):**
  - Grafo de nodos (Kernel en el centro con medalla dorada, y los canales en círculos blancos).
  - Barras Energía (dorado), Cómputo (morado) y Memoria (lavanda).
  - Fila de 6 modos numerados, con el activo de borde dorado, y la tarjeta «Misión actual» con su progreso.
  - Tres acciones: Pausar (lavanda), Hablar (dorado) y Permiso (contorno dorado).
- **Perfil de empleado (31) y videollamada (32):** cabecera con nombre grande, el rol y una insignia dorada de nivel, una foto en arco, métricas y la rejilla de habilidades. La videollamada lleva una barra flotante de controles en cristal.

### Advertencias (producto y ética, no de estilo)
- **Rostros fotorrealistas para los empleados digitales (31 y 32):**
  - Deben ser imágenes **generadas o con licencia y consentimiento**, nunca la foto de una persona real sin permiso.
  - La interfaz debe indicar siempre que es un **agente de IA**, con un distintivo visible «IA» o «Empleada digital», sobre todo en la videollamada y en las llamadas con clientes, para que nadie crea hablar con una persona.
- **Métricas de juego (31: nivel, energía; 30: energía, cómputo, memoria):** solo con datos reales. «Cómputo» y «Memoria» pueden salir del presupuesto computacional real; «Energía» y «Clientes felices» necesitan una definición medible o no se muestran.
- **«Su vida», «bosque y lago», «salario» (20 y 31):** son narrativa. Decisión de producto pendiente; el estilo no depende de ello.

### Estado
Hay referencias suficientes para el estilo móvil completo. Falta solo **escritorio** (sin referencia): se derivará adaptando el menú lateral fijo y las tarjetas en dos columnas. Siguiente informe: `02-INVENTARIO.md`.

---
## Corrección de contexto (aclaración del responsable)

AgntiaPro es una herramienta **privada**: funciona solo en el móvil del responsable (Termux con PostgreSQL, frontend y backend) y no está publicada en internet. En consecuencia:

- **Se retiran** las advertencias de cara a terceros:
  - La declaración VERI\*FACTU como reclamación pública.
  - El distintivo «IA» en la interfaz y la procedencia de las fotos de los empleados digitales. Son decisión personal del responsable.
- **Se mantiene un solo punto**, por utilidad y no por cumplimiento: las cifras y los ✓ deben salir de datos reales, para que el panel no engañe al propio responsable al decidir.
- **Única excepción futura:** si un empleado digital llama o escribe por WhatsApp a clientes reales, quien recibe el mensaje sí debe saber que habla con una IA. Eso ya no es estilo de la app.
