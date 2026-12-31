# Integraciones y conectores

Las integraciones comunican el núcleo con aplicaciones y servicios externos mediante puertos, SDK o APIs. No son una fuente de autoridad: el sistema resuelve la identidad de conexión y los permisos del tenant antes de utilizarlos.

## Dominios

Correo, calendario, documentos, CRM, redes sociales, servicios de modelos, navegador y Computer son dominios previstos o representados por adaptadores existentes. Google dispone de módulos específicos; otros proveedores pueden emplear APIs directas o conectores intermediarios, incluyendo Composio/MCP cuando se integren mediante contratos gobernados. No presuponer soporte de una operación por el nombre del proveedor.

Código de referencia: `packages/integrations`, `packages/workspaces`, `apps/server/src/google-auth.ts`, `workspace.ts`, `computer.ts`, `browser.ts` y las rutas correspondientes.

## Frontera nativa de conexión y extensión

El módulo [GoogleAuth](../../apps/server/src/google-auth.ts) define un registro de conexión con tenant, proveedor, cuenta, scopes, generación, autorizante y fecha de conexión. Distingue consentimiento de lectura y escritura y utiliza una interfaz estrecha de persistencia de credenciales. La configuración de scopes no demuestra que todos los permisos hayan sido consentidos ni que el proveedor esté operativo.

Los conectores pueden exponerse mediante el [contrato C8](../../packages/domain/src/capability-package.ts), cuyo origen admite conectores además de repositorios hijos. El [adaptador común](../../apps/server/src/engine/capabilities/package-tools.ts) permite que sus ejecutores compartan los controles del runner; el contrato de ejecución no transmite credenciales del usuario. La implementación del proveedor debe resolverlas por un mecanismo autorizado y preservar la separación de cuentas y empresas.

Un catálogo de herramientas de un intermediario no es un catálogo efectivo del tenant. La instalación, publicación empresarial, consentimiento externo y decisión de autoridad son fronteras independientes. Composio, MCP y APIs directas son mecanismos de integración, no excepciones a ese modelo. La documentación no acredita que todos ellos estén montados ni probados en un despliegue determinado.

## Ciclo de conexión

Resolver cuenta autorizada → comprobar scopes y vigencia → validar entrada → admitir operación → invocar con límites y cancelación → normalizar resultado → conservar evidencia minimizada. Revocar acceso debe impedir nueva utilización y controlar la exposición de resultados anteriores.

Una lectura autorizada por OAuth no demuestra por sí sola el cumplimiento de una ACL empresarial más restrictiva. Las escrituras externas requieren su política y recibo; timeout o aceptación asíncrona no equivalen a éxito. No repetir efectos inciertos sin reconciliación.

El inventario operativo de un despliegue se obtiene de su configuración y de pruebas de conexión autorizadas. Los tests con dobles, las sondas y el uso real son niveles de evidencia distintos.

## Responsabilidades del adaptador

Un adaptador traduce el contrato interno al contrato del proveedor y normaliza la respuesta. Debe conservar la identidad de operación, respetar cancelación y límites, y clasificar errores sin afirmar efectos que no puede verificar. Los identificadores externos se tratan como referencias, no como permisos.

La conexión, la disponibilidad del contrato y la autorización del actor son condiciones independientes. Las capacidades de lectura, escritura y notificación tienen riesgos diferentes. Un proveedor puede aceptar trabajo asíncrono sin haberlo concluido.

## Correo saliente por Resend

`RESEND_API_KEY` y `EMAIL_FROM` configuran el correo transaccional del alta. El correo empresarial utiliza `email.send` con `data.provider` igual a `resend`. Se revisa y autoriza mediante las acciones existentes. El remitente que se muestra en la revisión procede de `RESEND_BUSINESS_SENDERS`, una lista JSON de concesiones con `tenantId`, `principal` y `from`. Se comprueba `actions.prepare` para el principal y `actions.approve` para el aprobador. La lista se configura solo para actores con membresía activa y remitentes verificados, con una única empresa por dirección. Sin concesión vigente el despacho se deniega.

El recibo conserva el ID de Resend con estado `accepted`. El webhook `POST /api/resend/webhook` verifica la firma Svix con `RESEND_WEBHOOK_SECRET` y registra entregas y rebotes contra el recibo original del tenant. Para responder a hilos de Gmail se mantiene la conexión original. Cloudflare Email Routing y el buzón de destino gestionan el correo entrante.

## GitHub en el chat mediante Composio

`COMPOSIO_API_KEY` activa la conexión. Cada persona conecta su cuenta en Ajustes > GitHub. El [servicio](../../apps/server/src/github.ts) guarda en su empresa solo la referencia de la cuenta; Composio custodia el token y recibe un identificador opaco de la persona. El [cliente](../../packages/integrations/src/composio.ts) usa el reenvío directo a la API de GitHub y no importa el catálogo de Composio.

La clave decide la puerta. Una clave de proyecto usa la API de Composio y cada persona autoriza su cuenta. Una clave personal (`ck_`), la de Claude Code o Codex, usa el [cliente personal](../../packages/integrations/src/composio-personal.ts) y la cuenta que su dueño ya tenga conectada; solo puede usarla la cuenta de `AGNTIA_PERSONAL_EMAIL` o, si no hay perfil personal, la de `ADMIN_EMAIL`. Desconectar en la app no retira esa cuenta de Composio.

LAIA y los demás profesionales reciben la misma lista de herramientas: ver repositorios, leer, buscar, ver ramas e historial, crear ramas, guardar archivos y abrir pull requests. Es una decisión del responsable: se ejecutan en la conversación, sin revisión previa en la app, y por eso el servidor no ofrece borrar, fusionar ni escribir en la rama principal. Solo las recibe quien conectó la cuenta y desconectar corta el acceso de inmediato. Si el resultado de una escritura es incierto, no se repite: se lee antes.

## Consultas en el chat

LAIA y los profesionales comparten las mismas [lecturas](../../apps/server/src/engine/reading-tools.ts): correo, huecos del calendario, Drive y páginas web. Los profesionales tienen además trabajos y proyectos (`read_work`) y documentos de la empresa (`search_company`). Es una decisión del responsable: todo profesional publicado y activado para quien habla las recibe, sin roles ni altas por agente. Leen con la cuenta y la empresa de esa persona y no cambian nada. Google solo se ofrece conectado y las páginas web solo si hay navegador configurado. La consulta SQL libre (`query_business`) no se ofrece en el chat.

Al navegador llega qué se está consultando y si falló, nunca los argumentos ni el resultado. Si el modelo de un agente no admite herramientas, contesta sin ellas y se le indica que no puede consultar.

## Llamadas con voz y cara

La voz es propia ([VOZ-PROPIA.md](VOZ-PROPIA.md)); `ELEVENLABS_API_KEY` solo queda de repuesto del dictado; `ANAM_API_KEY` y `SIMLI_API_KEY`, la cara, cada una con las suyas en la misma lista. Una cara elegida sin `provider` es de Anam. Simli ofrece la de muestra y, con `SIMLI_FACE_ID`, una propia; el navegador recibe un pase de sesión, nunca la llave, y le pasa la [misma voz](../../apps/web/src/lib/call-face-simli.ts) a 16 kHz. En Ajustes > Voces y caras cada persona elige la voz y la cara de cada profesional; la elección se guarda en su empresa (`callFaces`). LAIA parte de la voz propia Lola y de la cara `ANAM_AVATAR_ID` (o `ANAM_AVATAR_ID_2`) hasta que se elija otra; los demás profesionales de AgntiaPro parten de una [voz propia](../../apps/server/src/call-voices.ts) y sin cara, salvo LAIA y Marcos, que tienen la suya creada en Anam. Las teclas de teléfono y cámara del chat abren la [llamada](../../apps/web/src/components/LiveCall.tsx).

El cerebro es el chat de siempre: lo dicho se transcribe con el dictado propio (ElevenLabs, de repuesto) y entra en el mismo hilo, y la conversación transversal decide quién contesta. El turno lleva `state.call`, que pide respuestas habladas y, en OpenRouter y Meta, que el modelo razone lo justo (`effort: low`) para no hacer esperar. `state.timeZone` dice la zona horaria del navegador; la hora que recibe el modelo sale del reloj del servidor. El [motor de voz](../../apps/web/src/lib/call-voice.ts) lee por frases en una única cola: un cambio de persona espera a que termine la anterior. La voz nueva empieza ya por el altavoz y su cara entra en el primer silencio, cuando esté lista (`CARA_APARTE_V1`). Anam y Simli reciben la voz ya hecha, sin micrófono ni modelo propios.

El [servidor](../../apps/server/src/calls.ts) no entrega las llaves: devuelve audio, texto o un pase temporal de Anam. Sin voz elegida se avisa y se lee el texto; nunca se usa la de otro. Sin cara, o si se corta, sigue la voz. El audio de la persona se transcribe en este servidor, o en ElevenLabs si falla, y no se guarda. Un sonido mientras habla el profesional solo le baja el volumen: se calla en cuanto se entienden unas palabras que no son su propio eco ni un «vale», sin esperar al final de la frase. El siguiente turno lleva `state.cut`, lo último que llegó a oír la persona (`CORTE_V1`). La cara se pide en vertical (`cara-4`, 768×1152) y se muestra entera. La llamada se cuelga tras tres minutos en silencio o treinta en total.

**Escuchar mientras se habla.** El navegador abre [Scribe en tiempo real](../../apps/web/src/lib/call-listen.ts) con un pase de un solo uso (`POST /api/calls/ear`) y enseña las palabras según se entienden. El micrófono decide cuándo acaba la frase: espera 0,4 segundos de silencio si lo entendido está cerrado, 1 si se queda a medias y 0,7 si no se sabe. La voz arranca con el primer trozo que se sostiene solo. Si esa vía falla, llega vacía o tarda más de 1,5 segundos, la frase entera va por `/hear`.

**No hacer esperar.** Si la respuesta tarda 2,5 segundos, dice «Un momento.»; si la respuesta llega antes de que suene, no lo dice. Si el modelo no empieza en 1,5 segundos se le [pide otra vez](../../apps/server/src/engine/cognition/v2/open-stream.ts) y vale la primera que abra; por escrito se esperan 4.

**Medir la espera.** Con «Ver cuánto tarda cada respuesta», en Ajustes > Voces y caras, la llamada enseña los [segundos de cada tramo](../../apps/web/src/lib/call-timing.ts) desde que la persona se calla hasta que oye la respuesta. El último informe se guarda en ese navegador y se puede copiar. Al colgar se guardan los de cada persona ([call-history.ts](../../apps/server/src/call-history.ts), 300 respuestas) y el resumen, con lo normal, el peor 5 % y cuánto se aprovecha la respuesta adelantada, sale al copiarlos. Solo hay tiempos, nunca lo dicho. `/hear` y `/speech` informan con `Server-Timing`, y el chat envía el evento `agntia.call.timing` solo en las llamadas. El comienzo del sonido es una estimación, sobre todo con cara.

**Fichas de la empresa.** Clientes, compras, gastos, inventario, contratos y personal no necesitan ningún proveedor. Ver [Fichas](FICHAS.md).

**Voz y dictado propios.** Con los servicios de este servidor encendidos, las voces y el dictado pueden no pasar por ElevenLabs, que queda de repuesto. Ver [Voz propia](VOZ-PROPIA.md).

**Voces en directo (prueba).** `VOZ_DIRECTA_V1`. Ajustes › Probar voces en directo abre una ventana flotante con GPT-Live 1.2, Muse Realtime y Gemini Duplex; se cambia de una a otra sin colgar. No sustituye a las llamadas. Cada persona puede gastar 5 $ al día (`VOZ_DIRECTA_TOPE`); se cuenta en memoria y vuelve a cero al publicar.

- Solo el fundador. Usa la llave de OpenRouter de los modelos, que no sale del servidor y necesita acceso a su API Realtime (en alfa). `VOZ_DIRECTA=0` la apaga.
- La voz conversa, pero no tiene permisos ni herramientas. Si pide un dato o una acción, el navegador manda al chat de siempre las palabras de la persona y le devuelve la respuesta.
- Recibe el contexto al descolgar y apuntes nuevos mientras se habla, también lo que deja Slow. Gemini no los admite en plena llamada: le llegan con la siguiente respuesta.
- Se cuelga sola a la media hora o a los tres minutos sin que nadie hable. Lo hablado sale hacia el proveedor de esa voz; aquí solo se guarda lo que pasa por el chat.
- El coste que enseña es minutos por tarifa, aproximado.

**Podcast.** `PODCAST_V1`. Nuance Labs pone la cara que entrevista. Qué se envía, qué se guarda y los topes, en [PODCAST](PODCAST.md).

Es independiente de las sesiones duraderas de `engine/voice-v2`, que siguen sin conectarse a ninguna ruta, y de las llamadas telefónicas de Vapi.

## Comprobaciones

Antes de declarar un recorrido operativo, comprobar cuenta y tenant, scopes, errores de autenticación, revocación, timeout, límites, resultado y recuperación. Utilizar fixtures para regresiones repetibles y una cuenta de prueba autorizada para validar el contrato externo.

Véase [Capacidades](11-CAPACIDADES.md), [Configuración](06-CONFIGURACION.md) y [Runtime](08-RUNTIME.md).
