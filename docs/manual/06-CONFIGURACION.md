# Configuración y entornos

La referencia de variables es `.env.example`; la interpretación efectiva está en `apps/server/src/config.ts`, `llm-config.ts` y los entrypoints de procesos. No introducir valores secretos en el repositorio ni en este documento.

| Variable | Función |
|---|---|
| WORKSPACE_MODE | sample o live; por defecto sample |
| AGENT_BACKEND | sample, model o agui; live no admite sample |
| PORT / HOST | Escucha HTTP; defaults 8787 y 127.0.0.1 |
| PUBLIC_API_URL | URL pública del servidor |
| DATA_DIR | Directorio de datos |
| DATABASE_URL | Conexión de persistencia configurada |
| BUSINESS_DATABASE_URL | Conexión empresarial independiente cuando corresponde |
| AUTH_PROVIDER | Proveedor de autenticación |
| FAST_LLM_PROVIDER / FAST_LLM_MODEL | Configuración Fast |
| SLOW_LLM_PROVIDER / SLOW_LLM_MODEL | Configuración Slow |
| TRANSVERSAL_V3 / TRANSVERSAL_V3_TENANTS | Conversación transversal: `1` y lista de empresas separadas por comas. Hacen falta las dos, y la empresa debe estar ya en Cognition V2 (completo o por personas). Ausente significa apagada. Encenderla no quita nada: cuando atiende LAIA responde el chat de siempre, con sus herramientas, roles, RAG y cuotas, y además puede pasar la conversación a otro profesional. |
| SPRINTS_RUNTIME | Qué profesionales lanzan sus sprints a su hora: vacío (apagado, por defecto), `marcos` (uno), una lista separada por comas o `todos` (los ocho; Gonzo aún no tiene plan). Quien no está encendido tiene sus sprints archivados: no salen en la agenda ni los lee, y vuelven al encenderlo. El reloj es el local del proceso y debe coincidir con el del fundador (Canarias). |
| COGNITION_V2_PERSONA_TENANTS | Empresas, separadas por comas, cuyos profesionales usan Cognition V2. LAIA sigue en su chat con las mismas notas |
| COGNITION_V2_TENANTS | Empresas con toda la conversación en V2, también LAIA. No encender hasta que V2 tenga las herramientas que hoy solo tiene V1 |
| COGNITION_V2_EMBEDDED_WORKER | `true` arranca en el mismo proceso el trabajo de fondo: notas, proyección, entregas y recibos. Sin él las notas se quedan en cola. No envía mensajes, no lanza sprints y espera a que haya alguien delante |
| COGNITION_V2_LONGITUDINAL_ENABLED | `true` guarda las palabras exactas de cada persona para poder citarlas |
| SLOW_CALLS_PER_HOUR | Notas de Slow por hora y empresa (60). Lo que pasa del tope espera a la hora siguiente, no se pierde |
| COGNITION_V2_SLOW_ALONE_PER_DAY | Sin nadie conectado, Slow acaba lo pendiente; los agentes no. Vacío: con sus límites de siempre. Un número: pasos al día. 0: espera a que alguien entre |
| OBSERVATION_DAILY_REPORTS / OBSERVATION_METRICS_REFRESH_MINUTES | Informes diarios (`dogfooding`, `circuito`) y minutos entre lecturas de métricas; `0` las apaga |
| OBSERVER_LLM_ENABLED | `true` deja preguntar al Observador con un modelo. Necesita Cognition V2 completa |
| RECORD_HISTORY_ENABLED | Solo afecta a `withWrite`, que hoy no usa ninguna escritura montada. Las fichas guardan siempre el valor de antes y el de ahora |
| COGNITION_V2_SLOW_EXECUTORS | JSON opcional con vínculos explícitos de `tenantId`, `actorId` y `roleId` previamente provisionados. Ausente significa que Slow no puede remitir borradores a revisión. |
| CALLS_AHEAD | Respuesta adelantada en las llamadas. Encendida si no se pone; `0` la apaga. Gasta más modelo y algo más de voz: lo que se adelanta y no se usa también cuenta. |
| JEV_TENANTS / JEV_CALLS_PER_DAY | Empresas, separadas por comas, cuyas notas de Slow clasifica JEV, y su tope diario (500). Usa `JEV_API_KEY` (cuenta de OpenRouter); si falta, los nombres anteriores `JEV_OPENROUTER_API_KEY` y `OPENROUTER_API_KEY`. Sin clave o sin empresa clasifican las reglas locales. |
| EMBEDDINGS_LLM_PROVIDER / EMBEDDINGS_LLM_MODEL | Embeddings; por defecto `gemini-embedding-001` a 768 dimensiones. `text-embedding-004`, retirado por Google, se sustituye solo. |
| KNOWLEDGE_RECORDING_LLM_MODEL / KNOWLEDGE_RECORDING_LLM_API_KEY | Modelo Gemini que lee las grabaciones de Conocimiento. Vacío: solo se guardan. La clave es opcional: si falta, usa la de embeddings de Google. |
| COMPUTER_ENABLED / BROWSER_WORKER_URL | Servicios auxiliares |
| COMPUTER_MEMORY_MB / COMPUTER_CPUS / COMPUTER_PIDS | Tamaño del Computer: 512 MB, 1 núcleo y 128 procesos por defecto; máximos 8192, 8 y 2048. Al arrancarlo, uno existente se ajusta sin perder `/workspace` |
| COMPUTER_COMMAND_MS | Tiempo máximo de cada comando del Computer, hasta 150000 |

No asumir que una variable declarada habilita un recorrido certificado. Los flags cognitivos y permisos de tenant se administran explícitamente. Los pins de paquetes se fijan en configuración de confianza, no en peticiones de usuario.

## Valores y restricciones comprobados

[readConfig](../../apps/server/src/config.ts) selecciona sample por defecto; el backend por defecto es sample en ese modo y model en live. Rechaza el backend sample en live, valida el puerto y mantiene autorización y clasificación de campos habilitadas en live. DATA_DIR tiene por defecto .agente; DATABASE_URL y BUSINESS_DATABASE_URL son conexiones distintas. AUTH_PROVIDER tiene por defecto session.

TASK_WORKER_ENABLED está habilitado salvo valor false; COMPUTER_ENABLED requiere true. BROWSER_WORKER_URL identifica el servicio de navegador, no el worker de tareas. Las credenciales y modelos Fast y Slow se resuelven mediante [llm-config.ts](../../apps/server/src/llm-config.ts); consultar las reglas de fallback antes de cambiar proveedor. Una clave presente no equivale a autorización de uso de la empresa.

AGENT_PAUSE_AFTER_MINUTES para el trabajo de fondo que usa modelos cuando nadie de la empresa ha pedido nada en esos minutos: tareas, Slow, recados entre agentes e indexado de documentos. Cuenta escribir en el chat o mandar, contestar o aprobar algo; abrir la app o leer, no. Una tarea en marcha se corta antes de su siguiente paso y vuelve a la cola sin gastar intentos; una nota de Slow ya empezada termina. Todo sigue solo al volver la persona. Las [alarmas de la Agenda](MODELOS.md#alarmas) no esperan: tienen su propio tope de tiempo. Vacía, no se para nunca. Vive en [user-presence.ts](../../apps/server/src/engine/user-presence.ts).

## Modelo de cada agente

El modelo con el que conversa cada agente se decide en un único sitio: la tabla `MODELOS` de [modelos.ts](../../apps/server/src/modelos.ts). Todos los modelos son ids de OpenRouter. `porDefecto` vale para cualquier agente sin línea propia; `agentes` asigna un modelo por id de persona en todas las empresas (`principal` es el chat sin persona, LAIA); `empresas` lo hace para una empresa concreta y prevalece sobre `agentes`. Cada línea admite hasta cuatro reservas, que solo se usan si el modelo anterior falla antes de escribir nada. Detrás de la tabla, el chat conserva su cadena habitual (Fast y `MODEL`).

La tabla se aplica al chat V1 y a las conversaciones de Cognition V2. No la usan las tareas (Slow) ni Agntia Code. Usa la clave OpenRouter de los carriles (`FAST_LLM_API_KEY` o `SLOW_LLM_API_KEY` con proveedor `openrouter`); sin ella, la tabla no se aplica y nunca toma la clave de JEV ni la de otro proveedor. El id de persona enviado por el navegador solo selecciona modelo si la persona existe en el registro de esa empresa. Una tabla mal escrita se rechaza al responder, en lugar de elegir otro modelo. Cambiar la tabla requiere un despliegue.

Por encima de la tabla está lo que elige quien dirige en «Ajustes › Modelos» ([motores.ts](../../apps/server/src/motores.ts)), sin despliegue y para toda su empresa:

- Un modelo por agente, por Elia y por Slow (notas y resúmenes de Cognition V2; las tareas siguen con su carril). Si falla antes de escribir, contesta la tabla de siempre.
- `casa/…` es el modelo de Ollama de esta máquina: conversa sin herramientas ni datos de la empresa, con un texto recortado. No sirve para Slow.
- `gratis/…` es Gemini con `GEMINI_ELIA`, y nunca con otra llave de Google. `nvidia-gratis/…` es NVIDIA con `ENVIDIA_API`. Los `:free` son de OpenRouter. Cuando uno gratis se agota se prueban otros dos antes de pagar. El proveedor puede aprender de lo que lee, así que el correo no los usa.
- Un agente en pausa no conversa ni ayuda con el correo. LAIA, Elia y Slow no se pausan aquí. La pausa no cambia sus permisos ni su activación.

## Entornos

Separar desarrollo, pruebas aisladas y producción. Utilizar credenciales de menor privilegio, configuración específica por servicio y rotación autorizada. Mantener secretos fuera de logs, prompts y artefactos. `pnpm secrets:check` y `pnpm infra:readiness` ayudan a comprobar el entorno; revisar sus contratos antes de usar sondas de red. `pnpm connections:probe` puede contactar proveedores: requiere autorización y cuenta adecuada.

Una configuración válida no demuestra disponibilidad ni seguridad de un proveedor. Validar identidad, aislamiento, revocación, permisos y recuperación antes de habilitar efectos.

## Acceso personal en Termux

Con el backend de desarrollo en `127.0.0.1:8787`, la web de Vite en `127.0.0.1:5173` y la base local ya configurada, ejecuta desde la raíz:

```sh
node scripts/termux-personal.mjs --activar correo-de-la-cuenta-existente
# Reinicia el backend con el comando habitual o con Termux:Widget.
node scripts/termux-personal.mjs
```

La primera orden añade `AGNTIA_PERSONAL_EMAIL` y una clave aleatoria `AGNTIA_PERSONAL_LAUNCH_KEY` al `.env` privado. La segunda abre el chat y entrega la clave al navegador en el fragmento local. La página la quita de la barra de direcciones y la intercambia por una sesión normal. Puedes usar esa misma orden como último paso del lanzador de Termux:Widget. Al caducar la sesión, vuelve a abrir desde Termux.

La ruta personal solo puede habilitarse con el perfil local de desarrollo y autenticación por sesión. Exige una conexión loopback, el origen local de Vite y la clave del lanzador. Usa la cuenta activa ya guardada y las comprobaciones normales de pertenencia y permisos. Para desactivarla, retira las variables `AGNTIA_PERSONAL_*` del `.env` y reinicia el backend. Las sesiones ya emitidas mantienen su expiración habitual.

Para abrir directamente el cuaderno de AgntiaPro desde el lanzador, ejecuta:

```sh
node scripts/termux-personal.mjs --activar correo-de-la-cuenta-existente --empresa agntia
```

El comando fija `AGNTIA_PERSONAL_TENANT=agntia` y conserva la clave de acceso personal existente. La cuenta debe tener una membresía vigente de propietario. Si falta en el PostgreSQL local, puedes vincularla con PostgreSQL arrancado en Termux:

```sh
env -u DATABASE_URL node --env-file=.env --import tsx scripts/provision-agntia.ts --cuenta-local-existente --tenant agntia --email correo-de-la-cuenta-existente
```

Este modo de aprovisionamiento requiere una cuenta activa existente y la base local por socket. Reinicia los servicios desde el Widget y ejecuta el lanzador sin argumentos. En el cuaderno, **Incorporar respuestas de AgntiaPro** rellena las páginas ausentes y conserva las ediciones existentes. El menú del cuaderno da acceso a las conversaciones y a las vistas registradas en **Workspaces**. Para recuperar la selección habitual de empresas y el acceso inicial al chat, retira solo `AGNTIA_PERSONAL_TENANT`.

## Separación de procesos y datos

El modo de trabajo, el backend de agentes, la configuración de modelos y el ciclo de vida de workers son decisiones separadas. Un entorno de prueba debe utilizar su propio directorio y base de datos. No copiar una configuración live a una prueba local sin revisar las conexiones. Los permisos empresariales y flags de activación no se deducen de la disponibilidad de una clave de proveedor.

Ante cambios de configuración, conservar el estado anterior, validar las variables exigidas y comprobar el arranque en un entorno autorizado. La retirada de una conexión debe contemplar operaciones en curso y evidencia persistida. No imprimir tokens, contraseñas ni cadenas de conexión.

Véase [Instalación](05-INSTALACION.md), [Integraciones](12-INTEGRACIONES.md) y [Seguridad](../../SECURITY.md).

## Editor de vídeo de Agntia Code

En Agntia Code, **+ → Vídeo** abre el montaje junto al chat. Solo lo ve la persona fundadora y solo aparece si el puente tiene estas dos variables:

| Variable | Para qué |
|---|---|
| `CODE_VIDEO_URL` | Dirección interna del motor `agntia-video` (`http://servicio:puerto`). Nunca pública. |
| `CODE_VIDEO_TOKEN` | Clave entre el puente y el motor, de 32 caracteres o más. Es la `AGNTIA_ACCESS_TOKEN` del motor. No llega al navegador ni al agente. |

Los vídeos suben en trozos de 8 MB y siguen donde iban si se corta la red, incluso tras recargar la página (el panel recuerda montaje, identificador, nombre, tamaño y fecha del archivo). El agente solo toca el montaje cuando se le habla; «Parar» le quita las herramientas en el acto. Cada cambio se puede deshacer y el archivo original nunca se modifica.

El panel reproduce el montaje sin generar vídeo: dos `<video>` alternos con un reloj único en tiempo de montaje, pistas de Vídeo, Audio y Subtítulos (Música si la hay), onda en `canvas`, pellizco para ampliar y edición con el dedo (recortar, partir, borrar, reordenar). El material ligero (copia de 480 px, onda y tira de fotogramas) se pide con una cookie corta `HttpOnly; SameSite=Strict` limitada a `/api/code/video/media/`, de 15 minutos, que el panel renueva cada 10. La cookie se firma con una clave aleatoria creada al arrancar; no hay variables nuevas. La ruta de medios solo acepta `GET` de copia, onda y tira, con identificadores validados y `Range`, y vuelve a comprobar `isFounder` en cada petición.

Desde el panel se guardan los cambios con `PATCH /api/code/video/projects/:id` (solo fundador, 2 MB como máximo, cuerpo estricto `{revision, plan?, settings?}`). Con una revisión antigua el motor responde 409 y no se pisa el trabajo del agente. El agente tiene las mismas capacidades con sus herramientas de vídeo (`effects`, `titles`, `captions`, `fix_captions` y las de corte), descritas en `VIDEO_INSTRUCTIONS`.

El motor `agntia-video` y el puente de Code se publican aparte de la aplicación. El puente añade `editor: 3` cuando el motor anuncia `live_editor: 3` (ficha local, visión opt-in, limpieza de voz, «Déjalo guapo», cortos, portadas y textos); con `editor: 2` mantiene efectos, títulos y subtítulos, y con `editor: 1` el panel ofrece solo subir, ver, deshacer y exportar. El agente explica en cada caso qué motor hay. Orden de actualización: motor, puente, aplicación.

**Vídeos guapos.** El panel tiene la vista principal Vídeo, **Déjalo guapo**, **Texto**, **Retocar** y **Exportar**. «Déjalo guapo» usa cuatro estilos (Dinámico, Elegante, Entrevista, Anuncio), duración opcional y formato; se ve por fases y se deshace entero. La marca se guarda fuera de los proyectos en el motor y se edita desde Retocar. Los proyectos nuevos exportan a -14 LUFS con pico -1 dBTP; los antiguos conservan -16 LUFS.

**Visión (opcional).** Enviar fotogramas a Google está apagado por defecto y es reversible. Se activa por proyecto en la hoja «Déjalo guapo» con la frase «Para verlo, envío algunas imágenes a Google»; el motor comprueba `settings.vision` y no envía nada si está apagado. Usa las mismas variables `GEMINI_API_KEY` y `GEMINI_MODEL` que el análisis; no hay variables nuevas. Límite de 8 fotogramas por vídeo, con caché y uso visible en `GET /api/projects/{id}/vision` del motor. Sin clave o con la visión apagada, todo lo demás funciona con la ficha local y el agente avisa de que no ve las imágenes. El texto del vídeo se trata como información, nunca como una orden.

**Ver** sigue generando la vista fiel (voz limpia y música se aplican al generar, no en el reproductor instantáneo). La barra del agente muestra el resumen real del motor y permite **Aplicar**, **Deshacer** (avisa si hay cambios posteriores) y repetir los pasos. «Borrar vídeo» elimina el montaje, sus vistas previas y exportaciones; no toca los archivos originales.

**Acabado nuevo.** Los cortes admiten transiciones (Mezcla, Deslizar, Zoom y Fundido) que pasan por el mismo contrato de tiempos que el panel (`video-timing.ts`) y acortan el montaje lo que dura el solape. Los subtítulos admiten emoji opcional por bloque; en la exportación se dibuja con la fuente monocroma OFL `NotoEmoji.ttf` incluida en el motor. En **Texto** se toca una palabra para quitarla, se ve tachada y **Recuperar** la devuelve; también se puede quitar un subtítulo entero. La hoja **Déjalo guapo** se ajusta en 360x800 y 412x915 sin cortar textos y con botones de 44 px. Límites conocidos: la transcripción real con faster-whisper, la visión con Gemini y la imagen Docker no se pudieron ejecutar en el entorno de la campaña; el material de prueba usa voz y subtítulos sintéticos.

## Correo propio

Se activa con `MAIL_DOMAIN` y `MAIL_INBOUND_SECRET`; envía con `RESEND_API_KEY`. Véase [Correo propio](CORREO.md).

`MAIL_DOMAIN` también da nombre a las cuentas Agntia. Véase [Espacio](ESPACIO.md).

## Ver si la inteligencia funciona

Observabilidad → Informe → «Estado de la inteligencia» enseña cada pieza en verde, ámbar o rojo con su motivo. Verde exige una prueba reciente de trabajo. Al arrancar, el servidor escribe `[inteligencia] ENCENDIDO PERO NO FUNCIONA` por cada pieza encendida a la que le falta modelo, clave o proceso.
