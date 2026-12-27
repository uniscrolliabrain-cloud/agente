# Arqueología profunda — problemas adicionales del chat

**Fecha:** 2026-12-22  
**Repositorio:** uniscrolliabrain-cloud/agente  
**Rama:** audit/chat-issues-2026-12-22  
**Base examinada:** main, HEAD 021048f503058bf491784bbc615dab1a6a49ed7c  
**Alcance estricto:** interfaz, compositor, adjuntos, flujo de mensajes, presentación y pruebas del chat.  
**Relación:** complemento de README.md. Solo añade hallazgos de chat; no incorpora problemas generales de runtime o infraestructura ajenos a esta petición.

## Resumen

Esta pasada estática identifica diez problemas adicionales. Nueve salen de conexiones concretas entre componentes del chat; uno está reproducido por la ejecución de GitHub Actions. No se ha modificado código de producto ni se han ejecutado pruebas locales/E2E en navegador.

## CHAT-DEEP-001 — El borrador y el adjunto sobreviven al cambio de conversación y pueden enviarse al hilo equivocado

- **Prioridad:** P1 — integridad y privacidad entre conversaciones.
- **Archivos:** ChatPanel.tsx, ChatPanelUX.tsx, ChatComposerUX.tsx, useAttachment.ts y también ChatInput.tsx.
- **Evidencia estática:**
  1. ChatPanel.tsx renderiza ChatPanelUX sin una key ligada al threadId; cambiar de hilo no fuerza su desmontaje.
  2. ChatPanelUX mantiene montado ChatComposerUX y solo cambia la prop threadId.
  3. ChatComposerUX guarda el texto en estado local value y el adjunto en useAttachment; no hay efecto de limpieza/reconciliación cuando cambia threadId.
  4. useAttachment invalida la subida solo al limpiar o desmontar; no asocia la generación de subida a un hilo.
  5. ChatInput alternativo también mantiene value y attach locales sin reset por cambio de hilo.
- **Impacto:** texto escrito o archivo seleccionado/subido en la conversación A puede permanecer visible y enviarse accidentalmente a la conversación B. Una subida que termine después del cambio también puede quedar asociada al compositor del nuevo hilo.
- **Estado:** consecuencia directa del ciclo de montaje/estado observado; falta reproducirla en navegador.
- **Corrección propuesta:** scope de borrador y adjunto por threadId + session revision; al cambiar scope, cancelar dictado, invalidar subidas pendientes y limpiar/restaurar el borrador correspondiente. Añadir E2E A→B→enviar y A→B mientras sube un archivo.

## CHAT-DEEP-002 — Los adjuntos enviados no aparecen en la burbuja del usuario

- **Prioridad:** P2 — pérdida de contexto visible en el historial.
- **Archivo:** MessageBubbleUX.tsx.
- **Evidencia estática:**
  - La rama isUser devuelve únicamente el texto de message.content; no renderiza message.attachment.
  - El estado preview se inicializa a null y no existe ningún setter que lo haga no nulo.
  - El bloque AttachmentPreview queda inalcanzable en el componente tal como está.
  - El hook sí construye el mensaje con attachment y el servidor recibe su identificador.
- **Impacto:** tras enviar un archivo, el historial no muestra una tarjeta/nombre/acción de apertura asociada al mensaje. El texto «Adjunto: nombre» puede ser lo único visible; si el mensaje también tenía texto, el archivo queda aún menos evidente.
- **Estado:** confirmado por lectura del render; falta validar el comportamiento visual en navegador.
- **Corrección propuesta:** render de adjunto en la burbuja de usuario con metadatos devueltos por servidor y acción de apertura/descarga autorizada. Pruebas para texto+archivo, solo archivo, varios tipos MIME y archivo revocado/no disponible.

## CHAT-DEEP-003 — El envío puede vaciar el borrador mientras una edición de respuesta está en curso

- **Prioridad:** P1 funcional — pérdida de entrada del usuario.
- **Archivos:** useChat.ts, ChatComposerUX.tsx.
- **Evidencia estática:**
  - editResponse bloquea nuevas operaciones de edición mediante editFlight.current.
  - send también rechaza el envío si editFlight.current está ocupado, pero lo hace con un return silencioso.
  - sendDisabled no incluye editFlight.current; por tanto, el compositor no recibe ese estado de bloqueo.
  - ChatComposerUX.deliver() llama a onSend(...) y limpia inmediatamente value y el adjunto, sin esperar una confirmación de admisión.
- **Impacto:** si el usuario envía mientras se confirma una edición de respuesta, el hook puede rechazar silenciosamente el envío y el compositor borrar el texto/adjunto.
- **Estado:** ruta de ejecución identificada estáticamente; pendiente de test de interacción concurrente.
- **Corrección propuesta:** incluir el vuelo de edición en sendDisabled o devolver un resultado explícito de admisión desde send; no limpiar el compositor hasta que el envío haya sido aceptado. Test: mantener POST de revisión pendiente y pulsar Enviar.

## CHAT-DEEP-004 — La acción de aclaración repite el mensaje original y no conserva su adjunto

- **Prioridad:** P2 — coherencia del historial y continuidad.
- **Archivo:** useChat.ts, callback clarify.
- **Evidencia estática:** clarify(candidate) obtiene el último mensaje del usuario y llama a send(last.content, undefined, candidate.ref). No pasa last.attachment ni usa el parámetro again que sustituye el mensaje previo al reintentar.
- **Impacto:** la selección de una persona para resolver una ambigüedad añade otra copia del texto del usuario al historial; si el mensaje original llevaba archivo, la repetición no adjunta el archivo. En un mensaje solo de adjunto, puede reenviarse únicamente el texto «Adjunto: nombre».
- **Estado:** consecuencia directa del callback; falta validar el flujo exacto de aclaración en UI.
- **Corrección propuesta:** modelar la selección de aclaración como evento/continuación del turno original, sin duplicar la intervención, y conservar referencias de adjuntos autorizadas. Añadir test de aclaración con texto y con archivo.

## CHAT-DEEP-005 — La prueba de render del Markdown del chat falla en CI

- **Prioridad:** P1 de calidad — suite de chat en rojo.
- **Archivos:** Markdown.tsx, chat-ink.test.ts.
- **Evidencia ejecutada en GitHub Actions:** ejecución 1986, commit 021048f503058bf491784bbc615dab1a6a49ed7c, job de tests web:
  - El subtest «lo que se enseña al final es idéntico a lo recibido, también en escrituras sin espacios» falla.
  - Error: ReferenceError: React is not defined.
  - Stack: InkMarkdown (apps/web/src/components/chat-ux-v2/Markdown.tsx:400:3).
  - En el mismo job, los subtests adyacentes de Markdown pasan; el fallo ocurre cuando el test renderiza InkMarkdown mediante renderToStaticMarkup.
- **Impacto:** CI no certifica el render final de la tinta/Markdown del chat; el test que verifica paridad entre render progresivo y render final queda roto.
- **Estado:** fallo observado en log real de CI, no solo sospecha estática. La causa inmediata es el símbolo React no disponible en el runtime de test; queda por comprobar si la solución correcta es importar React en ese módulo o ajustar la transformación JSX del runner.
- **Corrección propuesta:** corregir la compatibilidad JSX del módulo/runner sin ocultar el test; ejecutar de nuevo el job completo y verificar que el test de equivalencia visual sigue cubriendo escrituras sin espacios y bloques de código.

## Referencias de código

- https://github.com/uniscrolliabrain-cloud/agente/blob/021048f503058bf491784bbc615dab1a6a49ed7c/apps/web/src/components/ChatPanel.tsx
- https://github.com/uniscrolliabrain-cloud/agente/blob/021048f503058bf491784bbc615dab1a6a49ed7c/apps/web/src/components/chat-ux-v2/ChatPanelUX.tsx
- https://github.com/uniscrolliabrain-cloud/agente/blob/021048f503058bf491784bbc615dab1a6a49ed7c/apps/web/src/components/chat-ux-v2/ChatComposerUX.tsx
- https://github.com/uniscrolliabrain-cloud/agente/blob/021048f503058bf491784bbc615dab1a6a49ed7c/apps/web/src/hooks/useChat.ts
- https://github.com/uniscrolliabrain-cloud/agente/blob/021048f503058bf491784bbc615dab1a6a49ed7c/apps/web/src/shared/attachments/useAttachment.ts
- https://github.com/uniscrolliabrain-cloud/agente/blob/021048f503058bf491784bbc615dab1a6a49ed7c/apps/web/src/components/chat-ux-v2/MessageBubbleUX.tsx
- https://github.com/uniscrolliabrain-cloud/agente/blob/021048f503058bf491784bbc615dab1a6a49ed7c/apps/web/src/components/chat-ux-v2/Markdown.tsx
- https://github.com/uniscrolliabrain-cloud/agente/blob/021048f503058bf491784bbc615dab1a6a49ed7c/apps/web/tests/chat-ink.test.ts

## Qué queda fuera

No se incluyen aquí hallazgos generales de workers, leases, tenancy, idempotencia, ejecución de herramientas o runtime empresarial salvo cuando afectan directamente al flujo visible del chat. Tampoco se presentan como confirmados los riesgos que solo aparecen en auditorías históricas sin contraste actual.

## Siguiente verificación

1. Reproducir el cambio de hilo con borrador y upload pendiente.
2. Probar envío concurrente con revisión de respuesta pendiente.
3. Probar la aclaración con y sin adjunto.
4. Verificar representación y descarga de adjuntos desde el historial.
5. Corregir el fallo del test de Markdown y volver a consultar el estado del CI.
6. Ejecutar E2E del chat principal, lateral y móvil con dos hilos y dos sesiones/tenants.


## CHAT-DEEP-006 — El historial completo acaba bloqueando turnos largos aunque el runtime solo despacha los últimos 20 mensajes

- **Prioridad:** P2 — degradación progresiva de conversaciones largas.
- **Archivos:** `apps/web/src/hooks/useChat.ts`, `apps/server/src/engine/cognition/v2/runtime.ts`, `apps/server/src/engine/cognition/v2/prompts.ts`.
- **Evidencia estática contrastada en la misma rama:**
  1. En `useChat.send`, el cliente construye `messages` con todo `history`; el `.slice(personaId ? -16 : 0)` deja el historial completo cuando no hay `personaId`.
  2. En `runtime.ts`, cuando el turno no entra por la rama `routed`, el runtime comprueba antes de cargar su historial canónico que el cuerpo recibido no supere 100 mensajes ni 24.000 bytes; si lo supera, lanza `CHAT_INPUT_BUDGET`.
  3. Más adelante el runtime construye `dispatched` con los últimos 20 mensajes, pero esa selección ocurre después del límite de entrada. Por tanto, el usuario puede superar el presupuesto por el tamaño acumulado del historial aunque los últimos 20 mensajes que realmente se enviarían al proveedor quepan.
  4. La ruta `routed` reduce primero el input a la intervención actual; por eso el hallazgo se limita a los caminos no routed de Cognition V2 y no se generaliza a todos los tenants/configuraciones.
- **Impacto:** una conversación suficientemente larga puede dejar de aceptar nuevos mensajes con un error de presupuesto. El fallo depende del tamaño serializado y de la ruta de runtime, no de un número fijo de turnos.
- **Estado:** evidencia estática de extremo a extremo; no se ha reproducido con una conversación real ni verificado qué configuración de producción activa cada ruta.
- **Corrección propuesta:** no enviar el historial completo desde el cliente si el runtime reconstruye historial canónico; enviar solo el turno actual y derivar contexto previo de la fuente durable. Alternativamente, recortar antes del límite de admisión con una política explícita y preservación de continuidad. Añadir tests de conversación que exceda 24 KB con últimos 20 mensajes por debajo del presupuesto, tanto routed como no routed.
- **Referencias de código:**
  - https://github.com/uniscrolliabrain-cloud/agente/blob/audit/chat-issues-2026-12-22/apps/web/src/hooks/useChat.ts
  - https://github.com/uniscrolliabrain-cloud/agente/blob/audit/chat-issues-2026-12-22/apps/server/src/engine/cognition/v2/runtime.ts
  - https://github.com/uniscrolliabrain-cloud/agente/blob/audit/chat-issues-2026-12-22/apps/server/src/engine/cognition/v2/prompts.ts


## CHAT-DEEP-007 — El dictado puede reescribir el borrador después de encargarlo al agente de código

- **Prioridad:** P2 — contaminación del borrador y pérdida de claridad del estado del compositor.
- **Archivo:** `apps/web/src/components/chat-ux-v2/ChatComposerUX.tsx`.
- **Evidencia estática:**
  1. El botón de encargo al agente de código se habilita con `!streaming && !delegating && !attach && value.trim()`; no se deshabilita cuando `listening === true`.
  2. `delegate()` envía `value.trim()` y, al resolverse correctamente, ejecuta `setValue("")`.
  3. A diferencia de `submit()`, `delegate()` no llama a `endVoice()`.
  4. El callback `recognition.onresult` sigue activo mientras `recognitionRef.current === recognition` y continúa ejecutando `setValue(...)`.
- **Impacto:** si el usuario dicta y pulsa «Encargar al agente de código», el encargo puede salir con el texto capturado hasta ese momento, pero el reconocimiento continúa. Al llegar más voz, el compositor vuelve a llenarse después de que la interfaz haya limpiado el borrador; el usuario puede confundir ese texto residual con un encargo no enviado o enviarlo después al chat.
- **Estado:** carrera demostrable por lectura estática de los callbacks; falta reproducción en navegador con SpeechRecognition real o simulado.
- **Corrección propuesta:** llamar a `endVoice()` antes de iniciar el encargo, o deshabilitar la acción mientras `listening`; test con dictado activo, encargo resuelto y evento de reconocimiento tardío.
- **Referencia:** https://github.com/uniscrolliabrain-cloud/agente/blob/audit/chat-issues-2026-12-22/apps/web/src/components/chat-ux-v2/ChatComposerUX.tsx

## CHAT-DEEP-008 — El compositor pone en cola envíos incluso cuando el historial está bloqueado de forma persistente

- **Prioridad:** P3 — estado de interfaz engañoso y espera inútil.
- **Archivos:** `apps/web/src/hooks/useChat.ts`, `apps/web/src/components/chat-ux-v2/ChatComposerUX.tsx`, `apps/web/src/components/ComposerKeys.tsx`.
- **Evidencia estática:**
  1. `useChat` incorpora `historyBlocked` a `sendDisabled`.
  2. `ChatComposerUX.submit()` interpreta cualquier `sendDisabled` como una conversación que todavía no está lista y llama a `waiting.queue()`.
  3. `useQueuedSend` espera hasta diez segundos a que `ready` sea true; al vencer el plazo limpia la cola y muestra «La conversación aún no está lista. Tu texto sigue aquí».
  4. Tras un fallo de persistencia, `useChat` fija `historyBlocked=true` y `threadVersion.current=null`; ese estado no se resuelve por el mero paso de diez segundos. El propio flujo bloquea el envío hasta que se recargue/reconcilie el hilo.
- **Impacto:** el usuario recibe una señal de espera/carga cuando la causa real es un bloqueo de persistencia que exige recuperación. No se pierde el borrador, pero se añade una espera de diez segundos y se comunica un diagnóstico equivocado.
- **Estado:** evidencia estática completa del estado y del mensaje mostrado; falta prueba visual de la secuencia.
- **Corrección propuesta:** separar «todavía cargando» de «bloqueado por historial». Solo permitir cola para el primer estado; para el segundo mostrar acción de recarga/reconciliación y conservar el borrador sin simular una espera.
- **Referencias:**
  - https://github.com/uniscrolliabrain-cloud/agente/blob/audit/chat-issues-2026-12-22/apps/web/src/hooks/useChat.ts
  - https://github.com/uniscrolliabrain-cloud/agente/blob/audit/chat-issues-2026-12-22/apps/web/src/components/chat-ux-v2/ChatComposerUX.tsx
  - https://github.com/uniscrolliabrain-cloud/agente/blob/audit/chat-issues-2026-12-22/apps/web/src/components/ComposerKeys.tsx


## CHAT-DEEP-009 — El chat mantiene un bucle de animación activo cuando la respuesta ya terminó

- **Prioridad:** P3 — consumo innecesario de CPU/batería en sesiones abiertas.
- **Archivo:** `apps/web/src/components/chat-ux-v2/MessageListUX.tsx`.
- **Evidencia estática:**
  1. Al aparecer una respuesta nueva, `liveKeys.current.set(last.id, ...)` registra su ID.
  2. `following` se calcula como `streaming || Boolean(last && liveKeys.current.has(last.id))`.
  3. El efecto asociado a `following` inicia un ciclo con `requestAnimationFrame(roll)`; la función vuelve a solicitar otro frame al final de cada ejecución.
  4. No se elimina de `liveKeys.current` la clave de la última respuesta cuando `LiveInk` termina de pintarla. Por tanto, si el último mensaje sigue siendo esa respuesta, `following` permanece en true aunque `streaming` ya sea false.
  5. El ciclo sigue leyendo la posición/altura del contenedor y evaluando el seguimiento en cada frame, incluso cuando no hay texto nuevo ni desplazamiento pendiente.
- **Impacto:** una conversación abierta después de recibir una respuesta puede mantener trabajo de animación continuo en primer plano. En móviles, varias sesiones o paneles abiertos pueden aumentar consumo de CPU y batería sin aportar una animación visible.
- **Estado:** consecuencia directa del estado derivado y del ciclo RAF; no se ha medido consumo real en navegador.
- **Corrección propuesta:** separar «respuesta recién cerrándose» de «respuesta ya asentada» y detener el RAF al recibir el callback de finalización de `LiveInk` (o retirar la clave live al asentarse). Mantener el bucle solo mientras haya streaming o una animación de cierre activa. Añadir test que compruebe que el ciclo se detiene tras completar una respuesta y vuelve a arrancar al comenzar la siguiente.
- **Referencia:** https://github.com/uniscrolliabrain-cloud/agente/blob/audit/chat-issues-2026-12-22/apps/web/src/components/chat-ux-v2/MessageListUX.tsx


## CHAT-DEEP-010 — Abrir una conversación en el panel dividido mientras ya estás en Chat duplica la misma conversación

- **Prioridad:** P2 — duplicación visible de interfaz y acciones para un mismo hilo.
- **Archivo:** `apps/web/src/App.tsx`.
- **Evidencia estática:**
  1. `openSplit({ kind: "thread", id })` ejecuta `threads.select(id)` y `setSplit("chat")`, pero no cambia `view` ni comprueba si `view === "chat"`.
  2. Cuando `split` existe, el render crea dos paneles: el principal llama a `renderViewContent(view)` y el dividido a `renderViewContent(split)`.
  3. Si la vista principal ya es `chat`, ambas llamadas resuelven a `<ChatPanel chat={chat} ... />`. El hook `useChat` se instancia una sola vez en `App`, por lo que ambos paneles reciben exactamente el mismo hilo, mensajes, streaming y callbacks.
  4. El efecto que cierra presentaciones alternativas al entrar en Chat solo cierra `chatDock` y `mobileChat`; no elimina el split duplicado.
- **Impacto:** el mismo historial aparece dos veces y se ofrecen dos compositores/controles de envío para una única conversación. La segunda superficie no es otro hilo ni una vista independiente. También duplica regiones accesibles y trabajo de render.
- **Condición:** reproducible por la ruta de arrastrar una conversación desde `chatsPanel` al panel dividido estando ya en la vista Chat. La ruta estática está confirmada; falta reproducción visual en navegador.
- **Corrección propuesta:** al soltar una conversación, si `view === "chat"`, convertir el panel principal en otra vista o impedir la operación; alternativamente representar el hilo seleccionado en el panel principal y reservar el split para una vista distinta. Añadir prueba para `view="chat"` + `onSplitDrop({kind:"thread"})` que afirme que existe una sola instancia de ChatPanel.
- **Referencias:**
  - https://github.com/uniscrolliabrain-cloud/agente/blob/audit/chat-issues-2026-12-22/apps/web/src/App.tsx
