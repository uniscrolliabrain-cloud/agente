<!-- Lo escribe scripts/mapa-codigo.ts. No se edita a mano: los resúmenes se corrigen en docs/mapa/codigo/resumenes.json. -->
# Mapa del código

Un punto medio entre leer el repositorio entero y ver un árbol de nombres. Se lee por niveles:

1. Aquí está cada carpeta con lo que hace.
2. El enlace de cada zona abre la lista de sus archivos: qué hace cada uno, tamaño, quién lo usa, pruebas y nombres principales.
3. Desde ahí se abre el archivo.

En las listas, «ningún archivo lo importa» o «solo lo usan pruebas» señala una pieza suelta: terminada o a medias, pero sin conectar a la aplicación. No significa que se pueda borrar.

Si trabajas con el código, lee esta página y solo la zona que te toque. El resumen orienta; manda el código. Lo que no funciona de verdad está en el [mapa de capacidades](MAPA.md).

## Zonas

| Zona | Qué hay | Archivos | Líneas | Leerla |
|---|---|---:|---:|---:|
| [Servidor y rutas](codigo/servidor.md) | Por dónde entra cada petición: montaje, sesión, base de datos y rutas. | 235 | 37.532 | 59 KB |
| [Motor de trabajo](codigo/motor.md) | Tareas, procedimientos, planificador, permisos, datos de empresa, modelos y WhatsApp. | 107 | 21.328 | 29 KB |
| [Memoria y mente](codigo/memoria.md) | Qué recuerda un agente, qué lleva en la cabeza al responder y cómo analiza después. | 78 | 11.447 | 22 KB |
| [Agentes y conversación](codigo/agentes.md) | Los profesionales, sus sprints, el cambio de interlocutor y la voz. | 58 | 5588 | 16 KB |
| [Capacidades y ejecución](codigo/capacidades.md) | Lo que se puede hacer, con qué permiso y con qué justificante; paquetes de los repositorios hijos. | 64 | 7238 | 19 KB |
| [Bus y vigilancia](codigo/bus-y-vigilancia.md) | Avisos de todo lo que pasa, informes, métricas y diagnóstico. | 57 | 6686 | 15 KB |
| [Kernel](codigo/kernel.md) | Turnos, pensamientos, atención y registro inalterable. | 55 | 6047 | 14 KB |
| [Agntia Code](codigo/agntia-code.md) | Programar desde la app: puente, Computer, terminales y vídeo. | 128 | 15.390 | 31 KB |
| [Aplicación: base](codigo/web.md) | Armazón, peticiones al servidor, estado, colores, demostración, portal y piezas de producto. | 325 | 29.209 | 73 KB |
| [Aplicación: chat y componentes](codigo/web-chat.md) | El chat, la voz, las llamadas, los menús y las piezas que se repiten. | 167 | 21.820 | 37 KB |
| [Aplicación: pantallas](codigo/web-pantallas.md) | Cada pantalla grande: agenda, cartera, correo, hojas, Gaming… | 366 | 38.959 | 90 KB |
| [Paquetes comunes](codigo/paquetes.md) | Contratos de datos, clientes de servicios externos y espacios reservados. | 164 | 14.933 | 48 KB |
| [Programas y servidor](codigo/programas.md) | Computer, navegador, órdenes de consola, publicación y recetas de la empresa. | 213 | 23.721 | 39 KB |
| [Pruebas](codigo/pruebas.md) | Qué comprueba cada archivo de pruebas. | 873 | 71.143 | 130 KB |

## Las piezas que más se usan

Cambiar una de estas afecta a mucho código.

- [apps/web/src/i18n/index.ts](../../apps/web/src/i18n/index.ts) · lo usan 521 — Los textos de la app en el idioma de la persona. El español del código es la clave: si falta la traducción, se ve el español.
- [apps/server/src/db.ts](../../apps/server/src/db.ts) · lo usan 216 — Base de datos: guarda y lee los registros por tipo, con control de versiones. Todo lo demás pasa por aquí.
- [apps/server/src/errors.ts](../../apps/server/src/errors.ts) · lo usan 163 — Reexporta los errores comunes de `packages/domain`.
- [packages/workspaces/src/contracts/index.ts](../../packages/workspaces/src/contracts/index.ts) · lo usan 155 — Entrada de los contratos de espacios.
- [apps/web/src/api/client.ts](../../apps/web/src/api/client.ts) · lo usan 151 — Base de todas las peticiones: sesión, empresa activa y errores.
- [apps/server/src/tenant-scope.ts](../../apps/server/src/tenant-scope.ts) · lo usan 119 — Recuerda en qué empresa está la petición en curso.
- [apps/server/src/db-tenant.ts](../../apps/server/src/db-tenant.ts) · lo usan 116 — Envuelve la base de datos para que cada empresa solo vea lo suyo.
- [apps/server/src/engine/cognition/v2/storage.ts](../../apps/server/src/engine/cognition/v2/storage.ts) · lo usan 95 — Tablas y consultas de la memoria V2.
- [apps/server/src/log.ts](../../apps/server/src/log.ts) · lo usan 68 — Registro técnico con su hilo de seguimiento y los secretos tapados.
- [packages/domain/src/cognition-v2.ts](../../packages/domain/src/cognition-v2.ts) · lo usan 68 — Formas de los datos de la memoria V2.
- [apps/web/src/workspaces/piel-v1/Piel.tsx](../../apps/web/src/workspaces/piel-v1/Piel.tsx) · lo usan 56 — Piezas comunes de las pantallas con la piel de la marca: ola, cabecera, foto y hoja inferior.
- [packages/domain/src/agent.ts](../../packages/domain/src/agent.ts) · lo usan 52 — Forma de una tarea, sus pasos y estados, y del rol de un agente.
- [packages/domain/src/sop.ts](../../packages/domain/src/sop.ts) · lo usan 44 — Forma de un procedimiento y de cada uno de sus pasos. Contrato central.
- [apps/server/src/engine/agents/personas/professional-brief.ts](../../apps/server/src/engine/agents/personas/professional-brief.ts) · lo usan 42 — Lo que un profesional sabe de sí mismo: su historia validada, su día, sus procedimientos y su trabajo registrado.
- [apps/server/src/config.ts](../../apps/server/src/config.ts) · lo usan 41 — Lee y comprueba todas las variables de configuración del servidor.

## Carpetas

### Servidor y rutas

- [apps/server/src](codigo/servidor.md#appsserversrc) · 182 archivos — Entrada del servidor: montaje, configuración, base de datos, usuarios y las rutas que usa la app.
- [apps/server/src/demo](codigo/servidor.md#appsserversrcdemo) · 2 archivos — Demostración sin llaves reales.
- [apps/server/src/espacio](codigo/servidor.md#appsserversrcespacio) · 14 archivos — Mi espacio: Drive, documentos, PDF, perfil y cuenta.
- [apps/server/src/mail](codigo/servidor.md#appsserversrcmail) · 5 archivos — Correo propio: buzones, conversaciones, borradores y envío.
- [apps/server/src/middleware](codigo/servidor.md#appsserversrcmiddleware) · 1 archivo — Lo que pasa antes de cada petición.
- [apps/server/src/patrimonio](codigo/servidor.md#appsserversrcpatrimonio) · 19 archivos — Patrimonio: ideas, uniones, pruebas, ramas, búsqueda, notas, equipos, lectura de carpetas y repasos.
- [apps/server/src/render](codigo/servidor.md#appsserversrcrender) · 3 archivos — Render 3D: proyectos, permisos, herramientas de los agentes y piezas que hace Blender, guardadas en Drive.
- [apps/server/src/routes](codigo/servidor.md#appsserversrcroutes) · 5 archivos — Rutas de analítica, vistas, espacios y Observer.
- [apps/server/src/skills](codigo/servidor.md#appsserversrcskills) · 4 archivos — Rutas de skills y procedimientos.

### Motor de trabajo

- [apps/server/src/engine](codigo/motor.md#appsserversrcengine) · 47 archivos — Motor: tareas, procedimientos, memoria clásica, modelos y WhatsApp.
- [apps/server/src/engine/auth](codigo/motor.md#appsserversrcengineauth) · 3 archivos — Quién es la persona y en qué empresa está.
- [apps/server/src/engine/authority](codigo/motor.md#appsserversrcengineauthority) · 12 archivos — Quién puede autorizar qué, y el justificante.
- [apps/server/src/engine/authz](codigo/motor.md#appsserversrcengineauthz) · 7 archivos — Permisos de lectura y escritura, dato a dato.
- [apps/server/src/engine/business](codigo/motor.md#appsserversrcenginebusiness) · 5 archivos — Grafo de la empresa: entidades, relaciones y qué dato vale.
- [apps/server/src/engine/guardrails](codigo/motor.md#appsserversrcengineguardrails) · 2 archivos — Límites de seguridad antes de actuar.
- [apps/server/src/engine/orchestrator](codigo/motor.md#appsserversrcengineorchestrator) · 1 archivo — Encadena plan, ejecución y verificación.
- [apps/server/src/engine/planner](codigo/motor.md#appsserversrcengineplanner) · 3 archivos — Planificador: divide un encargo en pasos y rehace el plan si falla.
- [apps/server/src/engine/policy](codigo/motor.md#appsserversrcenginepolicy) · 2 archivos — Permisos por rol y máquinas de estados.
- [apps/server/src/engine/reactions](codigo/motor.md#appsserversrcenginereactions) · 3 archivos — Cuando pasa algo, proponer el siguiente paso.
- [apps/server/src/engine/search](codigo/motor.md#appsserversrcenginesearch) · 3 archivos — Buscador general.
- [apps/server/src/engine/verification](codigo/motor.md#appsserversrcengineverification) · 3 archivos — Comprobar si un trabajo está bien hecho.
- [apps/server/src/engine/views](codigo/motor.md#appsserversrcengineviews) · 6 archivos — Pantallas que un agente puede servir en el chat.
- [apps/server/src/engine/workspace](codigo/motor.md#appsserversrcengineworkspace) · 2 archivos — Pantalla inicial de cada rol.
- [apps/server/src/engine/workspaces](codigo/motor.md#appsserversrcengineworkspaces) · 8 archivos — Los espacios: órdenes, consultas y permisos.

### Memoria y mente

- [apps/server/src/engine](codigo/memoria.md#appsserversrcengine) · 3 archivos — Motor: tareas, procedimientos, memoria clásica, modelos y WhatsApp.
- [apps/server/src/engine/cognition/chromatic](codigo/memoria.md#appsserversrcenginecognitionchromatic) · 2 archivos — Clasificación por colores de lo que merece atención.
- [apps/server/src/engine/cognition/v2](codigo/memoria.md#appsserversrcenginecognitionv2) · 56 archivos — La mente V2: escuchar, preparar contexto, responder, analizar y recordar.
- [apps/server/src/engine/cognition/v2/longitudinal](codigo/memoria.md#appsserversrcenginecognitionv2longitudinal) · 6 archivos — Historia larga: comprender a personas y empresas con el tiempo.
- [apps/server/src/engine/context](codigo/memoria.md#appsserversrcenginecontext) · 6 archivos — Contexto del chat clásico y tarjetas.
- [apps/server/src/engine/feedback](codigo/memoria.md#appsserversrcenginefeedback) · 3 archivos — Valoraciones y pistas para mejorar la siguiente respuesta.
- [apps/server/src/engine/learning](codigo/memoria.md#appsserversrcenginelearning) · 2 archivos — Aprender de cada ejecución.

### Agentes y conversación

- [apps/server/src/engine/actors](codigo/agentes.md#appsserversrcengineactors) · 1 archivo — Personas y profesionales como actores de la empresa.
- [apps/server/src/engine/agents](codigo/agentes.md#appsserversrcengineagents) · 2 archivos — Ejecución y gobierno de los agentes.
- [apps/server/src/engine/agents/personas](codigo/agentes.md#appsserversrcengineagentspersonas) · 21 archivos — Los profesionales: ficha, historia, recuerdos, activación y sprints.
- [apps/server/src/engine/assignments](codigo/agentes.md#appsserversrcengineassignments) · 3 archivos — Encargos: una forma común para tareas, aprobaciones, objetivos y monitores.
- [apps/server/src/engine/assignments/adapters](codigo/agentes.md#appsserversrcengineassignmentsadapters) · 5 archivos — Cada tipo de encargo, llevado a la forma común.
- [apps/server/src/engine/handoff](codigo/agentes.md#appsserversrcenginehandoff) · 1 archivo — Pasar un trabajo de un agente a otro.
- [apps/server/src/engine/transversal](codigo/agentes.md#appsserversrcenginetransversal) · 3 archivos — Conversar con varias personas y profesionales en un mismo hilo.
- [apps/server/src/engine/transversal/authority](codigo/agentes.md#appsserversrcenginetransversalauthority) · 3 archivos — Autorizar el cambio de interlocutor.
- [apps/server/src/engine/transversal/bridge](codigo/agentes.md#appsserversrcenginetransversalbridge) · 3 archivos — Qué se le cuenta a quien recibe la conversación.
- [apps/server/src/engine/transversal/briefing](codigo/agentes.md#appsserversrcenginetransversalbriefing) · 1 archivo — Ronda con varios profesionales, sin conectar.
- [apps/server/src/engine/transversal/deliveries](codigo/agentes.md#appsserversrcenginetransversaldeliveries) · 1 archivo — Entregas pendientes para cada persona.
- [apps/server/src/engine/transversal/directory](codigo/agentes.md#appsserversrcenginetransversaldirectory) · 2 archivos — A quién se refiere un nombre.
- [apps/server/src/engine/transversal/errands](codigo/agentes.md#appsserversrcenginetransversalerrands) · 2 archivos — Recados entre personas y profesionales.
- [apps/server/src/engine/transversal/humans](codigo/agentes.md#appsserversrcenginetransversalhumans) · 1 archivo — Mensajes entre personas.
- [apps/server/src/engine/transversal/intent](codigo/agentes.md#appsserversrcenginetransversalintent) · 1 archivo — Detectar que se pide hablar con otra persona.
- [apps/server/src/engine/transversal/orchestrator](codigo/agentes.md#appsserversrcenginetransversalorchestrator) · 1 archivo — Coordina el cambio de interlocutor.
- [apps/server/src/engine/transversal/presenter](codigo/agentes.md#appsserversrcenginetransversalpresenter) · 1 archivo — Cómo se cuenta el cambio.
- [apps/server/src/engine/transversal/thread](codigo/agentes.md#appsserversrcenginetransversalthread) · 1 archivo — Quién atiende cada hilo.
- [apps/server/src/engine/voice-v2](codigo/agentes.md#appsserversrcenginevoice-v2) · 5 archivos — Voz: sesión, audio y conexión con la mente.

### Capacidades y ejecución

- [apps/server/src/engine/capabilities](codigo/capacidades.md#appsserversrcenginecapabilities) · 37 archivos — Capacidades: lo que los agentes saben hacer, y los paquetes de los repositorios hijos.
- [apps/server/src/engine/execution](codigo/capacidades.md#appsserversrcengineexecution) · 13 archivos — Ejecución de capacidades, con permiso y justificante, y recetas aprendidas.
- [apps/server/src/engine/iamotion-v2](codigo/capacidades.md#appsserversrcengineiamotion-v2) · 3 archivos — Conexión con el motor de animaciones.
- [apps/server/src/engine/marketing-v2](codigo/capacidades.md#appsserversrcenginemarketing-v2) · 1 archivo — Conexión con el paquete de marketing.
- [apps/server/src/engine/reality](codigo/capacidades.md#appsserversrcenginereality) · 2 archivos — Planes y conocimiento del repositorio privado de la empresa.
- [apps/server/src/engine/security-v2](codigo/capacidades.md#appsserversrcenginesecurity-v2) · 5 archivos — Conexión con el servicio de seguridad informática.
- [apps/server/src/engine/skills](codigo/capacidades.md#appsserversrcengineskills) · 1 archivo — Catálogo de skills.
- [apps/server/src/engine/video-v2](codigo/capacidades.md#appsserversrcenginevideo-v2) · 2 archivos — Conexión con el motor de vídeo.

### Bus y vigilancia

- [apps/server/src/alerts](codigo/bus-y-vigilancia.md#appsserversrcalerts) · 2 archivos — Alertas de la empresa y cuándo saltan.
- [apps/server/src/engine/audit-trail](codigo/bus-y-vigilancia.md#appsserversrcengineaudit-trail) · 1 archivo — Registro de quién hizo qué.
- [apps/server/src/engine/events](codigo/bus-y-vigilancia.md#appsserversrcengineevents) · 11 archivos — Bus de avisos.
- [apps/server/src/engine/events/audits](codigo/bus-y-vigilancia.md#appsserversrcengineeventsaudits) · 1 archivo — Comprobaciones de estilo sobre el código.
- [apps/server/src/engine/events/consumers](codigo/bus-y-vigilancia.md#appsserversrcengineeventsconsumers) · 7 archivos — Quién escucha el bus y qué hace.
- [apps/server/src/engine/events/exporters](codigo/bus-y-vigilancia.md#appsserversrcengineeventsexporters) · 2 archivos — Envío de avisos a sistemas externos.
- [apps/server/src/engine/events/sinks](codigo/bus-y-vigilancia.md#appsserversrcengineeventssinks) · 1 archivo — Dónde se guardan los avisos.
- [apps/server/src/engine/metrics](codigo/bus-y-vigilancia.md#appsserversrcenginemetrics) · 1 archivo — Cifras por empresa.
- [apps/server/src/engine/observability](codigo/bus-y-vigilancia.md#appsserversrcengineobservability) · 3 archivos — Telemetría de los procesos.
- [apps/server/src/engine/observation](codigo/bus-y-vigilancia.md#appsserversrcengineobservation) · 19 archivos — Informes, censo, consumo y auditorías que se ven en Observabilidad.
- [apps/server/src/engine/observer](codigo/bus-y-vigilancia.md#appsserversrcengineobserver) · 8 archivos — Observer: diagnóstico de un turno con un modelo, con consentimiento.
- [apps/server/src/metrics](codigo/bus-y-vigilancia.md#appsserversrcmetrics) · 1 archivo — Contadores del servidor.

### Kernel

- [apps/server/src/kernel](codigo/kernel.md#appsserversrckernel) · 5 archivos — Kernel: turnos, pensamientos, autoría y registro inalterable.
- [apps/server/src/kernel/audit](codigo/kernel.md#appsserversrckernelaudit) · 4 archivos — Registro inalterable.
- [apps/server/src/kernel/authors](codigo/kernel.md#appsserversrckernelauthors) · 4 archivos — Quién escribe pensamientos: Fast, Slow y los demás.
- [apps/server/src/kernel/cognition](codigo/kernel.md#appsserversrckernelcognition) · 4 archivos — Paso de los pensamientos a tarjetas.
- [apps/server/src/kernel/config](codigo/kernel.md#appsserversrckernelconfig) · 4 archivos — Configuración de modelos por empresa.
- [apps/server/src/kernel/context](codigo/kernel.md#appsserversrckernelcontext) · 1 archivo — Identidad de cada operación.
- [apps/server/src/kernel/cromos](codigo/kernel.md#appsserversrckernelcromos) · 1 archivo — Cromos: recuerdos visuales de la mente.
- [apps/server/src/kernel/cromos/logic](codigo/kernel.md#appsserversrckernelcromoslogic) · 1 archivo — Reglas de los cromos.
- [apps/server/src/kernel/cromos/physics](codigo/kernel.md#appsserversrckernelcromosphysics) · 1 archivo — Movimiento de los cromos.
- [apps/server/src/kernel/graph](codigo/kernel.md#appsserversrckernelgraph) · 12 archivos — Grafo de pensamientos de cada turno.
- [apps/server/src/kernel/observers](codigo/kernel.md#appsserversrckernelobservers) · 3 archivos — Vigilancia y presentación de un turno.
- [apps/server/src/kernel/subscribers](codigo/kernel.md#appsserversrckernelsubscribers) · 11 archivos — Quién escucha al kernel.
- [apps/server/src/kernel/tenancy](codigo/kernel.md#appsserversrckerneltenancy) · 4 archivos — Separación por empresa dentro del kernel.

### Agntia Code

- [apps/server/src/code](codigo/agntia-code.md#appsserversrccode) · 35 archivos — Agntia Code: el puente entre la app y el Computer donde se programa.
- [apps/server/src/code/cognition](codigo/agntia-code.md#appsserversrccodecognition) · 6 archivos — Contexto y diario propios de Agntia Code.
- [apps/server/src/code/estudio](codigo/agntia-code.md#appsserversrccodeestudio) · 8 archivos — Proyectos guardados como archivos, con versiones, y la mediateca. Todo en el disco del motor.
- [apps/server/src/code/estudio/taller](codigo/agntia-code.md#appsserversrccodeestudiotaller) · 4 archivos — Prepara para el juego un muñeco hecho por una IA: tamaño, mirada al frente, huesos con nuestros nombres, brazos a 45 grados, malla ligera, texturas pequeñas y boca que habla.
- [apps/server/src/code/juego](codigo/agntia-code.md#appsserversrccodejuego) · 4 archivos — Agntia Code de El Mundo: una caja por persona, sus juegos, su salida al modelo y su tope.
- [apps/server/src/code/juego/plantilla](codigo/agntia-code.md#appsserversrccodejuegoplantilla) · 1 archivo — undefined
- [apps/web/src/components/code-work](codigo/agntia-code.md#appswebsrccomponentscode-work) · 4 archivos — Encargos de código desde el chat.
- [apps/web/src/workspaces/code-v1](codigo/agntia-code.md#appswebsrcworkspacescode-v1) · 3 archivos — Agntia Code en la app.
- [apps/web/src/workspaces/code-v1/adapters](codigo/agntia-code.md#appswebsrcworkspacescode-v1adapters) · 8 archivos — Comunicación con el puente, terminales, voz y vídeo.
- [apps/web/src/workspaces/code-v1/components](codigo/agntia-code.md#appswebsrcworkspacescode-v1components) · 19 archivos — Pantallas y piezas de Agntia Code.
- [apps/web/src/workspaces/code-v1/estudio](codigo/agntia-code.md#appswebsrcworkspacescode-v1estudio) · 10 archivos — El control de la fábrica: qué toca, el plan, las piezas, lo que falta, las recetas y quién hace qué.
- [apps/web/src/workspaces/code-v1/estudio/mesas](codigo/agntia-code.md#appswebsrcworkspacescode-v1estudiomesas) · 13 archivos — Visor 3D: piezas, luces y cámara en pantalla, y la foto buena con Blender.
- [apps/web/src/workspaces/code-v1/hooks](codigo/agntia-code.md#appswebsrcworkspacescode-v1hooks) · 6 archivos — Estado en vivo de Agntia Code.
- [apps/web/src/workspaces/code-v1/styles](codigo/agntia-code.md#appswebsrcworkspacescode-v1styles) · 7 archivos — Estilos de Agntia Code.

### Aplicación: base

- [apps/web](codigo/web.md#appsweb) · 9 archivos — Configuración y páginas de entrada de la web.
- [apps/web/public](codigo/web.md#appswebpublic) · 3 archivos — undefined
- [apps/web/public/gpu](codigo/web.md#appswebpublicgpu) · 1 archivo — Prepara Blender en una máquina con GPU (alquilada, Kaggle o Colab) y la conecta con Agntia Code.
- [apps/web/scripts](codigo/web.md#appswebscripts) · 2 archivos — Comprueba el navegador contra la web compilada de AgntiaPro.
- [apps/web/sitio](codigo/web.md#appswebsitio) · 1 archivo — Entrada de la web comercial.
- [apps/web/src](codigo/web.md#appswebsrc) · 3 archivos — Armazón de la aplicación y arranque.
- [apps/web/src/api](codigo/web.md#appswebsrcapi) · 56 archivos — Peticiones al servidor, una por tema.
- [apps/web/src/config](codigo/web.md#appswebsrcconfig) · 2 archivos — Direcciones públicas y versión visual.
- [apps/web/src/cultura](codigo/web.md#appswebsrccultura) · 3 archivos — La Biblioteca y la Filmoteca del juego: eliges, lees por donde ibas o ves una película.
- [apps/web/src/demo](codigo/web.md#appswebsrcdemo) · 21 archivos — Datos inventados de la demostración.
- [apps/web/src/design-system](codigo/web.md#appswebsrcdesign-system) · 12 archivos — Colores, letras y movimiento de la marca.
- [apps/web/src/dj](codigo/web.md#appswebsrcdj) · 22 archivos — Tu música: subirla, ver su ficha, corregirla y ponerla en un plato.
- [apps/web/src/gift](codigo/web.md#appswebsrcgift) · 6 archivos — Espacio de regalo y familia.
- [apps/web/src/hooks](codigo/web.md#appswebsrchooks) · 19 archivos — Datos y estado que comparten las pantallas.
- [apps/web/src/i18n](codigo/web.md#appswebsrci18n) · 1 archivo — Los textos de la app en el idioma de la persona. El español del código es la clave: si falta la traducción, se ve el español.
- [apps/web/src/juego](codigo/web.md#appswebsrcjuego) · 43 archivos — La Academia: las escuelas (Luau con Gonzo, las materias con Maya), el mapa de mundos, la clase con ejercicios y el resumen de fin.
- [apps/web/src/juego/manga](codigo/web.md#appswebsrcjuegomanga) · 7 archivos — El cuaderno del taller de manga: se dibuja con el dedo o el lápiz, con la lámina debajo para calcar si se quiere.
- [apps/web/src/landing](codigo/web.md#appswebsrclanding) · 4 archivos — Portada comercial.
- [apps/web/src/lib](codigo/web.md#appswebsrclib) · 43 archivos — Utilidades: llamadas, voz, fotos, nombres y formato.
- [apps/web/src/observer](codigo/web.md#appswebsrcobserver) · 2 archivos — Pantalla del Observer.
- [apps/web/src/portada-sol](codigo/web.md#appswebsrcportada-sol) · 3 archivos — La portada de elmundodesol.agntiapro.com: una página de manga de noche con la entrada a El Mundo.
- [apps/web/src/portal](codigo/web.md#appswebsrcportal) · 2 archivos — Portal para personas de fuera.
- [apps/web/src/product/base](codigo/web.md#appswebsrcproductbase) · 3 archivos — Bases comunes de las pantallas de producto.
- [apps/web/src/product/code](codigo/web.md#appswebsrcproductcode) · 1 archivo — Trabajos de código.
- [apps/web/src/product/communications](codigo/web.md#appswebsrcproductcommunications) · 1 archivo — Conversaciones y borradores.
- [apps/web/src/product/company](codigo/web.md#appswebsrcproductcompany) · 2 archivos — Directorio de la empresa.
- [apps/web/src/product/composition](codigo/web.md#appswebsrcproductcomposition) · 6 archivos — Vistas enviadas por el servidor.
- [apps/web/src/product/decisions](codigo/web.md#appswebsrcproductdecisions) · 6 archivos — Aprobar, rechazar y ver el justificante.
- [apps/web/src/product/documents](codigo/web.md#appswebsrcproductdocuments) · 3 archivos — Documentos.
- [apps/web/src/product/editor](codigo/web.md#appswebsrcproducteditor) · 3 archivos — Editor de bloques y borradores.
- [apps/web/src/product/knowledge](codigo/web.md#appswebsrcproductknowledge) · 2 archivos — Biblioteca de conocimiento.
- [apps/web/src/product/learning](codigo/web.md#appswebsrcproductlearning) · 2 archivos — Cursos.
- [apps/web/src/product/metrics](codigo/web.md#appswebsrcproductmetrics) · 3 archivos — Cifras.
- [apps/web/src/product/navigation](codigo/web.md#appswebsrcproductnavigation) · 4 archivos — Búsqueda de pantallas y accesos rápidos.
- [apps/web/src/product/observation](codigo/web.md#appswebsrcproductobservation) · 1 archivo — Comprobación de los datos de observabilidad.
- [apps/web/src/product/procedures](codigo/web.md#appswebsrcproductprocedures) · 2 archivos — Procedimientos.
- [apps/web/src/product/work](codigo/web.md#appswebsrcproductwork) · 5 archivos — Tareas, proyectos y horario.
- [apps/web/src/templates](codigo/web.md#appswebsrctemplates) · 3 archivos — Plantillas de pantalla para las vistas que sirve un agente.
- [apps/web/src/templates/board](codigo/web.md#appswebsrctemplatesboard) · 1 archivo — Tablero.
- [apps/web/src/templates/dashboard](codigo/web.md#appswebsrctemplatesdashboard) · 1 archivo — Panel de cifras.
- [apps/web/src/templates/detail](codigo/web.md#appswebsrctemplatesdetail) · 1 archivo — Ficha.
- [apps/web/src/templates/form](codigo/web.md#appswebsrctemplatesform) · 1 archivo — Formulario.
- [apps/web/src/templates/inbox](codigo/web.md#appswebsrctemplatesinbox) · 1 archivo — Bandeja.
- [apps/web/src/templates/queue](codigo/web.md#appswebsrctemplatesqueue) · 1 archivo — Cola.
- [apps/web/src/templates/table](codigo/web.md#appswebsrctemplatestable) · 1 archivo — Tabla.
- [apps/web/src/types](codigo/web.md#appswebsrctypes) · 1 archivo — Formas de los datos del servidor.
- [apps/web/src/view](codigo/web.md#appswebsrcview) · 1 archivo — Pinta una vista servida por un agente.
- [apps/web/src/voz-fx](codigo/web.md#appswebsrcvoz-fx) · 4 archivos — Cambiar una voz en directo: tono, autotune y efectos.

### Aplicación: chat y componentes

- [apps/web/src/asistente](codigo/web-chat.md#appswebsrcasistente) · 10 archivos — Asistente de voz: «hey Laia» y reconocer solo tu voz.
- [apps/web/src/chat-flow](codigo/web-chat.md#appswebsrcchat-flow) · 4 archivos — Cómo aparece el texto del chat, a ritmo de lectura.
- [apps/web/src/components](codigo/web-chat.md#appswebsrccomponents) · 73 archivos — Piezas de la app: chat, menús, barras, ajustes y móvil.
- [apps/web/src/components/chat](codigo/web-chat.md#appswebsrccomponentschat) · 12 archivos — Piezas de un mensaje: editar, copiar, versiones y espera.
- [apps/web/src/components/chat-ux-v2](codigo/web-chat.md#appswebsrccomponentschat-ux-v2) · 12 archivos — El chat actual.
- [apps/web/src/components/command-center](codigo/web-chat.md#appswebsrccomponentscommand-center) · 9 archivos — Piezas del Centro de mando.
- [apps/web/src/components/command-center-editorial-legacy](codigo/web-chat.md#appswebsrccomponentscommand-center-editorial-legacy) · 3 archivos — Centro de mando anterior.
- [apps/web/src/components/command-center-editorial-legacy/components](codigo/web-chat.md#appswebsrccomponentscommand-center-editorial-legacycomponents) · 11 archivos — Bloques del Centro de mando anterior.
- [apps/web/src/components/legal](codigo/web-chat.md#appswebsrccomponentslegal) · 3 archivos — Página legal.
- [apps/web/src/components/login-v3](codigo/web-chat.md#appswebsrccomponentslogin-v3) · 4 archivos — Pantalla de acceso.
- [apps/web/src/components/team](codigo/web-chat.md#appswebsrccomponentsteam) · 2 archivos — Alta de personas del equipo.
- [apps/web/src/shared/attachments](codigo/web-chat.md#appswebsrcsharedattachments) · 2 archivos — Adjuntos del chat.
- [apps/web/src/shared/drafts](codigo/web-chat.md#appswebsrcshareddrafts) · 4 archivos — Borradores del chat.
- [apps/web/src/transversal](codigo/web-chat.md#appswebsrctransversal) · 6 archivos — Cambio de interlocutor en el chat.
- [apps/web/src/ux](codigo/web-chat.md#appswebsrcux) · 7 archivos — Gestos: ordenar, dividir pantalla, deslizar y dictar.
- [apps/web/src/voces](codigo/web-chat.md#appswebsrcvoces) · 5 archivos — Ventanita flotante para hablar en directo con tres voces y cambiar de una a otra sin colgar ni dejar de usar la app.

### Aplicación: pantallas

- [apps/web/src/workspaces](codigo/web-pantallas.md#appswebsrcworkspaces) · 1 archivo — Registro de las pantallas grandes de la app.
- [apps/web/src/workspaces/agenda-v1](codigo/web-pantallas.md#appswebsrcworkspacesagenda-v1) · 9 archivos — Agenda del equipo, tablero del fundador y tarjetas de sprints.
- [apps/web/src/workspaces/agentes-v1](codigo/web-pantallas.md#appswebsrcworkspacesagentes-v1) · 2 archivos — El perfil de un agente en el móvil: su cara, su muro con lo que ha hecho de verdad y su ficha.
- [apps/web/src/workspaces/analytics-v1](codigo/web-pantallas.md#appswebsrcworkspacesanalytics-v1) · 4 archivos — Analítica.
- [apps/web/src/workspaces/apps-launcher](codigo/web-pantallas.md#appswebsrcworkspacesapps-launcher) · 15 archivos — Escritorio de aplicaciones de demostración.
- [apps/web/src/workspaces/apps-launcher/workspaces](codigo/web-pantallas.md#appswebsrcworkspacesapps-launcherworkspaces) · 5 archivos — Contenido de esas demostraciones.
- [apps/web/src/workspaces/bloques-v1](codigo/web-pantallas.md#appswebsrcworkspacesbloques-v1) · 3 archivos — La cortina que sale de abajo al 60%: enseña un bloque entero y deja pasar al siguiente sin cerrarla.
- [apps/web/src/workspaces/business-command-studio](codigo/web-pantallas.md#appswebsrcworkspacesbusiness-command-studio) · 8 archivos — Estudio de operaciones.
- [apps/web/src/workspaces/cartera-v1](codigo/web-pantallas.md#appswebsrcworkspacescartera-v1) · 2 archivos — Oportunidades, y cómo se leen los proyectos de la versión anterior.
- [apps/web/src/workspaces/chat-transversal-v3](codigo/web-pantallas.md#appswebsrcworkspaceschat-transversal-v3) · 3 archivos — Chat que acompaña en todas las pantallas.
- [apps/web/src/workspaces/command-center-editorial](codigo/web-pantallas.md#appswebsrcworkspacescommand-center-editorial) · 13 archivos — Centro de mando actual.
- [apps/web/src/workspaces/command-center-editorial/components](codigo/web-pantallas.md#appswebsrcworkspacescommand-center-editorialcomponents) · 12 archivos — Bloques del Centro de mando.
- [apps/web/src/workspaces/command-center-spatial](codigo/web-pantallas.md#appswebsrcworkspacescommand-center-spatial) · 4 archivos — Centro de mando en vista espacial.
- [apps/web/src/workspaces/company-v2](codigo/web-pantallas.md#appswebsrcworkspacescompany-v2) · 8 archivos — Mi Empresa: cuaderno, datos y equipo.
- [apps/web/src/workspaces/comunicacion-v1](codigo/web-pantallas.md#appswebsrcworkspacescomunicacion-v1) · 8 archivos — Comunicación: correo, WhatsApp y teléfono.
- [apps/web/src/workspaces/comunicaciones](codigo/web-pantallas.md#appswebsrcworkspacescomunicaciones) · 4 archivos — Comunicaciones anterior y bandeja real de WhatsApp.
- [apps/web/src/workspaces/comunicaciones/telefono](codigo/web-pantallas.md#appswebsrcworkspacescomunicacionestelefono) · 2 archivos — Teléfono de demostración.
- [apps/web/src/workspaces/correo-v1](codigo/web-pantallas.md#appswebsrcworkspacescorreo-v1) · 3 archivos — Correo propio.
- [apps/web/src/workspaces/documents-explorer](codigo/web-pantallas.md#appswebsrcworkspacesdocuments-explorer) · 8 archivos — Explorador de documentos.
- [apps/web/src/workspaces/drive-v1](codigo/web-pantallas.md#appswebsrcworkspacesdrive-v1) · 13 archivos — Drive propio.
- [apps/web/src/workspaces/elia-v1](codigo/web-pantallas.md#appswebsrcworkspaceselia-v1) · 2 archivos — La charla con Elia, que vive en Agntia World. Lo que recuerda de ti se ve y se borra aquí.
- [apps/web/src/workspaces/escritorio-v1](codigo/web-pantallas.md#appswebsrcworkspacesescritorio-v1) · 4 archivos — Escritorio de aplicaciones actual.
- [apps/web/src/workspaces/estudio-v1](codigo/web-pantallas.md#appswebsrcworkspacesestudio-v1) · 1 archivo — La puerta del Estudio Creativo: sus herramientas y lo último hecho. Se trabaja dentro de Agntia Code.
- [apps/web/src/workspaces/estudio-v1/render](codigo/web-pantallas.md#appswebsrcworkspacesestudio-v1render) · 6 archivos — La pantalla de Render 3D dentro del Estudio: visor, objetos, piezas y permisos.
- [apps/web/src/workspaces/fichas-v1](codigo/web-pantallas.md#appswebsrcworkspacesfichas-v1) · 10 archivos — Clientes, compras, gastos, inventario, contratos y personal.
- [apps/web/src/workspaces/formation](codigo/web-pantallas.md#appswebsrcworkspacesformation) · 1 archivo — Lista de cursos.
- [apps/web/src/workspaces/formation-v4](codigo/web-pantallas.md#appswebsrcworkspacesformation-v4) · 2 archivos — Pantalla de Formación.
- [apps/web/src/workspaces/hojas-v1](codigo/web-pantallas.md#appswebsrcworkspaceshojas-v1) · 2 archivos — Hojas de cálculo.
- [apps/web/src/workspaces/knowledge-v1](codigo/web-pantallas.md#appswebsrcworkspacesknowledge-v1) · 12 archivos — Conocimiento: biblioteca, mediateca, memoria y buscador.
- [apps/web/src/workspaces/libro-v1](codigo/web-pantallas.md#appswebsrcworkspaceslibro-v1) · 3 archivos — El libro de Agntia: se busca, se navega por enlaces, se ve el código y se pregunta a LAIA.
- [apps/web/src/workspaces/modelos-v1](codigo/web-pantallas.md#appswebsrcworkspacesmodelos-v1) · 3 archivos — La lista de chats y proyectos de un modelo, y la ventana de sus ajustes.
- [apps/web/src/workspaces/observability-v1](codigo/web-pantallas.md#appswebsrcworkspacesobservability-v1) · 16 archivos — Observabilidad.
- [apps/web/src/workspaces/patrimonio-v1](codigo/web-pantallas.md#appswebsrcworkspacespatrimonio-v1) · 25 archivos — Patrimonio: archivos juntos, grafo, Neo, Sala, fichas, historial, siete versiones de un documento y propuestas de cambio.
- [apps/web/src/workspaces/perfil-v1](codigo/web-pantallas.md#appswebsrcworkspacesperfil-v1) · 3 archivos — Perfil y cuenta.
- [apps/web/src/workspaces/permisos-v1](codigo/web-pantallas.md#appswebsrcworkspacespermisos-v1) · 2 archivos — La ventana de permisos: qué puede hacer cada agente con cada archivo.
- [apps/web/src/workspaces/piel-v1](codigo/web-pantallas.md#appswebsrcworkspacespiel-v1) · 11 archivos — Aspecto común de los espacios propios.
- [apps/web/src/workspaces/proyectos-v1](codigo/web-pantallas.md#appswebsrcworkspacesproyectos-v1) · 4 archivos — Proyectos: su tablero, lo que guardan y sus aplicaciones.
- [apps/web/src/workspaces/smart-ux](codigo/web-pantallas.md#appswebsrcworkspacessmart-ux) · 6 archivos — Accesos rápidos y lista de chats con gestos.
- [apps/web/src/workspaces/tasks-automations-v1](codigo/web-pantallas.md#appswebsrcworkspacestasks-automations-v1) · 8 archivos — Tareas y automatizaciones.
- [apps/web/src/workspaces/team-v1](codigo/web-pantallas.md#appswebsrcworkspacesteam-v1) · 4 archivos — Equipo.
- [apps/web/src/workspaces/world-studio-v1](codigo/web-pantallas.md#appswebsrcworkspacesworld-studio-v1) · 20 archivos — Gaming: crear mundos y personajes.
- [apps/web/src/workspaces/world-studio-v1/live](codigo/web-pantallas.md#appswebsrcworkspacesworld-studio-v1live) · 57 archivos — El mundo en 3D en marcha.
- [apps/web/src/workspaces/world-studio-v1/live/campus](codigo/web-pantallas.md#appswebsrcworkspacesworld-studio-v1livecampus) · 37 archivos — Criaturas en pantalla: la lista (ir, llamar, quién la lleva) y los botones de subir, bajar y gesto mientras montas.

### Paquetes comunes

- [packages/backends/src](codigo/paquetes.md#packagesbackendssrc) · 1 archivo — Conexión con otros motores de agentes.
- [packages/domain/src](codigo/paquetes.md#packagesdomainsrc) · 88 archivos — Contratos: la forma exacta de los datos que comparten servidor y web.
- [packages/domain/src/actors](codigo/paquetes.md#packagesdomainsrcactors) · 12 archivos — Contratos de los profesionales y la organización.
- [packages/domain/src/ajedrez](codigo/paquetes.md#packagesdomainsrcajedrez) · 6 archivos — En qué idioma hablan los tutores de ajedrez. Sin tocar nada hablan español; la web puede darles las frases en otro.
- [packages/domain/src/assignments](codigo/paquetes.md#packagesdomainsrcassignments) · 5 archivos — Contratos de los encargos.
- [packages/domain/src/dj](codigo/paquetes.md#packagesdomainsrcdj) · 5 archivos — Escucha una canción y saca su ficha: velocidad, dónde cae cada golpe, tono, energía, partes y ondas.
- [packages/domain/src/estudio](codigo/paquetes.md#packagesdomainsrcestudio) · 8 archivos — Música y mezcla hechas con cuentas: suena igual en el móvil que en el archivo final.
- [packages/domain/src/manga](codigo/paquetes.md#packagesdomainsrcmanga) · 1 archivo — El taller de manga de Maya: ocho prompts seguidos, lo que se elige en cada uno, los duelos de prompts y las láminas para dibujar a mano.
- [packages/domain/src/muro](codigo/paquetes.md#packagesdomainsrcmuro) · 6 archivos — Ajedrez en el muro: consejos cortos para no regalar piezas. El botón abre la ventanita de ajedrez.
- [packages/domain/src/patrimonio](codigo/paquetes.md#packagesdomainsrcpatrimonio) · 9 archivos — Las reglas del patrimonio: relaciones, historia, mapas, vistas y notas.
- [packages/integrations/src](codigo/paquetes.md#packagesintegrationssrc) · 9 archivos — Clientes de servicios externos.
- [packages/integrations/src/stubs](codigo/paquetes.md#packagesintegrationssrcstubs) · 4 archivos — Conexiones que aún son maquetas.
- [packages/workspaces/src](codigo/paquetes.md#packagesworkspacessrc) · 1 archivo — Registro de los 34 espacios reservados.
- [packages/workspaces/src/contracts](codigo/paquetes.md#packagesworkspacessrccontracts) · 8 archivos — Contratos de un espacio.
- [packages/workspaces/src/runtime](codigo/paquetes.md#packagesworkspacessrcruntime) · 1 archivo — Puesta en marcha de un espacio.
- [packages/workspaces](codigo/paquetes.md#espacios-reservados) · 37 espacios — Espacios reservados, uno por carpeta y todos con la misma forma.

### Programas y servidor

- [apps/computer](codigo/programas.md#appscomputer) · 15 archivos — Computer: máquina aislada donde los agentes y Agntia Code ejecutan cosas.
- [apps/computer/workspace-template/skills/alta-cliente](codigo/programas.md#appscomputerworkspace-templateskillsalta-cliente) · 1 archivo — Skill: alta de un cliente.
- [apps/computer/workspace-template/skills/audit-web](codigo/programas.md#appscomputerworkspace-templateskillsaudit-web) · 1 archivo — Skill: revisión de una web.
- [apps/computer/workspace-template/skills/business-intel](codigo/programas.md#appscomputerworkspace-templateskillsbusiness-intel) · 1 archivo — Skill: cifras básicas del negocio.
- [apps/computer/workspace-template/skills/factura](codigo/programas.md#appscomputerworkspace-templateskillsfactura) · 1 archivo — Skill: factura.
- [apps/computer/workspace-template/skills/facturacion](codigo/programas.md#appscomputerworkspace-templateskillsfacturacion) · 1 archivo — Skill: resumen de facturación.
- [apps/computer/workspace-template/skills/gmb-post-prepare](codigo/programas.md#appscomputerworkspace-templateskillsgmb-post-prepare) · 1 archivo — Skill: preparar una publicación de Google Business.
- [apps/computer/workspace-template/skills/propuesta](codigo/programas.md#appscomputerworkspace-templateskillspropuesta) · 1 archivo — Skill: propuesta comercial.
- [apps/computer/workspace-template/skills/social-post-prepare](codigo/programas.md#appscomputerworkspace-templateskillssocial-post-prepare) · 1 archivo — Skill: preparar publicaciones de redes.
- [apps/computer/workspace-template/skills/whatsapp-reply-prepare](codigo/programas.md#appscomputerworkspace-templateskillswhatsapp-reply-prepare) · 1 archivo — Skill: preparar una respuesta de WhatsApp.
- [apps/site](codigo/programas.md#appssite) · 9 archivos — Páginas estáticas y legales.
- [apps/worker](codigo/programas.md#appsworker) · 2 archivos — Navegador aislado: arranque y pruebas.
- [apps/worker/src](codigo/programas.md#appsworkersrc) · 8 archivos — Servicio de navegador.
- [clientes/_academia](codigo/programas.md#clientes_academia) · 1 archivo — Empresa de ejemplo tipo academia, solo para pruebas.
- [clientes/agntia](codigo/programas.md#clientesagntia) · 1 archivo — Procedimientos de la empresa Agntia.
- [clientes/agntia/sops](codigo/programas.md#clientesagntiasops) · 11 archivos — Recetas de la empresa por área.
- [infra/correo](codigo/programas.md#infracorreo) · 1 archivo — Entrada del correo desde Cloudflare.
- [infra/servidor](codigo/programas.md#infraservidor) · 1 archivo — Publicación automática en el servidor.
- [infra/servidor/antesala](codigo/programas.md#infraservidorantesala) · 1 archivo — Enciende o apaga SOLO la antesala según lo elegido en Ajustes. No toca la app real ni borra datos.
- [infra/servidor/voz](codigo/programas.md#infraservidorvoz) · 4 archivos — Voz y dictado propios.
- [scripts](codigo/programas.md#scripts) · 64 archivos — Órdenes de consola: preparar empresas, copias, pruebas, migraciones y Termux.
- [scripts/actors](codigo/programas.md#scriptsactors) · 1 archivo — Preparar fichas de profesionales.
- [scripts/antesala](codigo/programas.md#scriptsantesala) · 2 archivos — Informe de la antesala.
- [scripts/audits](codigo/programas.md#scriptsaudits) · 12 archivos — Auditorías automáticas del código.
- [scripts/branding](codigo/programas.md#scriptsbranding) · 1 archivo — Comprobación de paquetes de marca.
- [scripts/ci](codigo/programas.md#scriptsci) · 2 archivos — Comprobaciones de la CI.
- [scripts/juego](codigo/programas.md#scriptsjuego) · 7 archivos — Preparar los modelos 3D del juego y sacar capturas.
- [scripts/lib](codigo/programas.md#scriptslib) · 14 archivos — Piezas comunes de las órdenes.
- [scripts/libro](codigo/programas.md#scriptslibro) · 1 archivo — Hace el libro leyendo el programa: una página por aplicación, agente, orden, receta, documento, ruta, aviso, interruptor, caja de datos, prueba y archivo.
- [scripts/observe](codigo/programas.md#scriptsobserve) · 24 archivos — Informes del observatorio.
- [scripts/observe/lib](codigo/programas.md#scriptsobservelib) · 5 archivos — Piezas comunes de esos informes.
- [scripts/search](codigo/programas.md#scriptssearch) · 3 archivos — Índice y prueba del buscador del patrimonio.
- [scripts/traduccion](codigo/programas.md#scriptstraduccion) · 2 archivos — Comprueba las traducciones: que no falte ni sobre ninguna, que lleven las mismas variables y que tengan sus plurales.
- [scripts/transversal](codigo/programas.md#scriptstransversal) · 1 archivo — Control de quién toca qué en trabajos en paralelo.
- [scripts/transversal/ag12](codigo/programas.md#scriptstransversalag12) · 1 archivo — Prueba del cambio de interlocutor.
- [scripts/voz-medir/pruebas](codigo/programas.md#scriptsvoz-medirpruebas) · 8 archivos — Micrófono simulado - SpeechGate + LiveEar + patience + CallAhead reales - oido.py real, a ritmo real.
- [tools/image-pipeline](codigo/programas.md#toolsimage-pipeline) · 2 archivos — Generación de imágenes.

## Lo demás del repositorio

- [apps/ui-lab](../../apps/ui-lab) · 1 archivo — Laboratorio de diseño: maquetas y pruebas de pantallas. La aplicación no lo usa. Es lo que más ocupa del repositorio.
- [docs](../../docs) · 5648 archivos — Documentación viva. Lo antiguo está en `docs/legacy`.
- [vendor](../../vendor) · 27 archivos — Paquetes de los repositorios hijos, con su versión fijada.
- [clientes](../../clientes) · 330 archivos — Lo que define cada empresa: profesionales, procedimientos y plantillas. Los datos reales viven en la base de datos, no aquí.
- [.github](../../.github) · 20 archivos — Comprobaciones y publicaciones automáticas de GitHub.
- [ops](../../ops) · 2 archivos — Reglas de alerta e indicadores de observabilidad.
- [tests](../../tests) · 795 archivos — Pruebas automáticas. Lista en [pruebas](codigo/pruebas.md).
- [infra](../../infra) · 32 archivos — Servidor propio: publicación automática, correo, voz y métricas.

## Cómo se pone al día

Cuando algo llega a `main`, GitHub lo rehace automáticamente y lo deja en la [rama `mapa`](https://github.com/uniscrolliabrain-cloud/agente/blob/mapa/docs/mapa/CODIGO.md), con la lista de [resúmenes por repasar](https://github.com/uniscrolliabrain-cloud/agente/blob/mapa/docs/mapa/codigo/repasar.md). A mano:

```sh
pnpm exec tsx scripts/mapa-codigo.ts            # lo rehace entero
pnpm exec tsx scripts/mapa-codigo.ts --revisar  # dice si está al día y qué no tiene resumen
```

Tamaños, usos y enlaces se calculan automáticamente. El resumen sale del comentario inicial de cada archivo; si no lo tiene o no se entiende, de [resumenes.json](codigo/resumenes.json).
