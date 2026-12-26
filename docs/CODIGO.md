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
| [Servidor y rutas](mapa/codigo/servidor.md) | Por dónde entra cada petición: montaje, sesión, base de datos y rutas. | 107 | 22.946 | 25 KB |
| [Motor de trabajo](mapa/codigo/motor.md) | Tareas, procedimientos, planificador, permisos, datos de empresa, modelos y WhatsApp. | 100 | 20.576 | 26 KB |
| [Memoria y mente](mapa/codigo/memoria.md) | Qué recuerda un agente, qué lleva en la cabeza al responder y cómo analiza después. | 76 | 11.178 | 21 KB |
| [Agentes y conversación](mapa/codigo/agentes.md) | Los profesionales, sus sprints, el cambio de interlocutor y la voz. | 65 | 6439 | 19 KB |
| [Capacidades y ejecución](mapa/codigo/capacidades.md) | Lo que se puede hacer, con qué permiso y con qué justificante; paquetes de los repositorios hijos. | 58 | 5638 | 17 KB |
| [Bus y vigilancia](mapa/codigo/bus-y-vigilancia.md) | Avisos de todo lo que pasa, informes, métricas y diagnóstico. | 57 | 6543 | 15 KB |
| [Kernel](mapa/codigo/kernel.md) | Turnos, pensamientos, atención y registro inalterable. | 55 | 6045 | 14 KB |
| [Agntia Code](mapa/codigo/agntia-code.md) | Programar desde la app: puente, Computer, terminales y vídeo. | 80 | 11.745 | 20 KB |
| [Aplicación: base](mapa/codigo/web.md) | Armazón, peticiones al servidor, estado, colores, demostración, portal y piezas de producto. | 193 | 21.164 | 42 KB |
| [Aplicación: chat y componentes](mapa/codigo/web-chat.md) | El chat, la voz, las llamadas, los menús y las piezas que se repiten. | 142 | 19.964 | 32 KB |
| [Aplicación: pantallas](mapa/codigo/web-pantallas.md) | Cada pantalla grande: agenda, cartera, correo, hojas, Gaming… | 223 | 25.512 | 53 KB |
| [Paquetes comunes](mapa/codigo/paquetes.md) | Contratos de datos, clientes de servicios externos y espacios reservados. | 113 | 11.244 | 34 KB |
| [Programas y servidor](mapa/codigo/programas.md) | Computer, navegador, órdenes de consola, publicación y recetas de la empresa. | 182 | 22.292 | 34 KB |
| [Pruebas](mapa/codigo/pruebas.md) | Qué comprueba cada archivo de pruebas. | 732 | 61.801 | 110 KB |

## Las piezas que más se usan

Cambiar una de estas afecta a mucho código.

- [apps/server/src/db.ts](../apps/server/src/db.ts) · lo usan 199 — Base de datos: guarda y lee los registros por tipo, con control de versiones. Todo lo demás pasa por aquí.
- [packages/workspaces/src/contracts/index.ts](../packages/workspaces/src/contracts/index.ts) · lo usan 155 — Entrada de los contratos de espacios.
- [apps/web/src/api/client.ts](../apps/web/src/api/client.ts) · lo usan 117 — Base de todas las peticiones: sesión, empresa activa y errores.
- [apps/server/src/errors.ts](../apps/server/src/errors.ts) · lo usan 99 — Reexporta los errores comunes de `packages/domain`.
- [apps/server/src/tenant-scope.ts](../apps/server/src/tenant-scope.ts) · lo usan 91 — Recuerda en qué empresa está la petición en curso.
- [apps/server/src/engine/cognition/v2/storage.ts](../apps/server/src/engine/cognition/v2/storage.ts) · lo usan 88 — Tablas y consultas de la memoria V2.
- [apps/server/src/db-tenant.ts](../apps/server/src/db-tenant.ts) · lo usan 82 — Envuelve la base de datos para que cada empresa solo vea lo suyo.
- [packages/domain/src/cognition-v2.ts](../packages/domain/src/cognition-v2.ts) · lo usan 68 — Formas de los datos de la memoria V2.
- [packages/domain/src/agent.ts](../packages/domain/src/agent.ts) · lo usan 47 — Forma de una tarea, sus pasos y estados, y del rol de un agente.
- [apps/server/src/log.ts](../apps/server/src/log.ts) · lo usan 42 — Registro técnico con su hilo de seguimiento y los secretos tapados.
- [apps/server/src/config.ts](../apps/server/src/config.ts) · lo usan 41 — Lee y comprueba todas las variables de configuración del servidor.
- [apps/server/src/engine/tenant.ts](../apps/server/src/engine/tenant.ts) · lo usan 39 — El único sitio donde se averigua la empresa.
- [apps/server/src/users.ts](../apps/server/src/users.ts) · lo usan 37 — Usuarios: alta, contraseña, rol y datos de cada persona.
- [packages/domain/src/sop.ts](../packages/domain/src/sop.ts) · lo usan 37 — Forma de un procedimiento y de cada uno de sus pasos. Contrato central.
- [packages/domain/src/capability.ts](../packages/domain/src/capability.ts) · lo usan 33 — Forma de una capacidad: herramienta, skill o procedimiento que se puede ejecutar.

## Carpetas

### Servidor y rutas

- [apps/server/src](mapa/codigo/servidor.md#appsserversrc) · 84 archivos — Entrada del servidor: montaje, configuración, base de datos, usuarios y las rutas que usa la app.
- [apps/server/src/demo](mapa/codigo/servidor.md#appsserversrcdemo) · 2 archivos — Demostración sin llaves reales.
- [apps/server/src/espacio](mapa/codigo/servidor.md#appsserversrcespacio) · 7 archivos — Mi espacio: Drive, documentos, PDF, perfil y cuenta.
- [apps/server/src/mail](mapa/codigo/servidor.md#appsserversrcmail) · 5 archivos — Correo propio: buzones, conversaciones, borradores y envío.
- [apps/server/src/middleware](mapa/codigo/servidor.md#appsserversrcmiddleware) · 1 archivo — Lo que pasa antes de cada petición.
- [apps/server/src/routes](mapa/codigo/servidor.md#appsserversrcroutes) · 5 archivos — Rutas de analítica, vistas, espacios y Observer.
- [apps/server/src/skills](mapa/codigo/servidor.md#appsserversrcskills) · 3 archivos — Rutas de skills y procedimientos.

### Motor de trabajo

- [apps/server/src/engine](mapa/codigo/motor.md#appsserversrcengine) · 44 archivos — Motor: tareas, procedimientos, memoria clásica, modelos y WhatsApp.
- [apps/server/src/engine/auth](mapa/codigo/motor.md#appsserversrcengineauth) · 3 archivos — Quién es la persona y en qué empresa está.
- [apps/server/src/engine/authority](mapa/codigo/motor.md#appsserversrcengineauthority) · 10 archivos — Quién puede autorizar qué, y el justificante.
- [apps/server/src/engine/authz](mapa/codigo/motor.md#appsserversrcengineauthz) · 7 archivos — Permisos de lectura y escritura, dato a dato.
- [apps/server/src/engine/business](mapa/codigo/motor.md#appsserversrcenginebusiness) · 5 archivos — Grafo de la empresa: entidades, relaciones y qué dato vale.
- [apps/server/src/engine/guardrails](mapa/codigo/motor.md#appsserversrcengineguardrails) · 1 archivo — Límites de seguridad antes de actuar.
- [apps/server/src/engine/orchestrator](mapa/codigo/motor.md#appsserversrcengineorchestrator) · 1 archivo — Encadena plan, ejecución y verificación.
- [apps/server/src/engine/planner](mapa/codigo/motor.md#appsserversrcengineplanner) · 3 archivos — Planificador: divide un encargo en pasos y rehace el plan si falla.
- [apps/server/src/engine/policy](mapa/codigo/motor.md#appsserversrcenginepolicy) · 2 archivos — Permisos por rol y máquinas de estados.
- [apps/server/src/engine/reactions](mapa/codigo/motor.md#appsserversrcenginereactions) · 3 archivos — Cuando pasa algo, proponer el siguiente paso.
- [apps/server/src/engine/search](mapa/codigo/motor.md#appsserversrcenginesearch) · 3 archivos — Buscador general.
- [apps/server/src/engine/verification](mapa/codigo/motor.md#appsserversrcengineverification) · 2 archivos — Comprobar si un trabajo está bien hecho.
- [apps/server/src/engine/views](mapa/codigo/motor.md#appsserversrcengineviews) · 6 archivos — Pantallas que un agente puede servir en el chat.
- [apps/server/src/engine/workspace](mapa/codigo/motor.md#appsserversrcengineworkspace) · 2 archivos — Pantalla inicial de cada rol.
- [apps/server/src/engine/workspaces](mapa/codigo/motor.md#appsserversrcengineworkspaces) · 8 archivos — Los espacios: órdenes, consultas y permisos.

### Memoria y mente

- [apps/server/src/engine](mapa/codigo/memoria.md#appsserversrcengine) · 3 archivos — Motor: tareas, procedimientos, memoria clásica, modelos y WhatsApp.
- [apps/server/src/engine/cognition/chromatic](mapa/codigo/memoria.md#appsserversrcenginecognitionchromatic) · 2 archivos — Clasificación por colores de lo que merece atención.
- [apps/server/src/engine/cognition/v2](mapa/codigo/memoria.md#appsserversrcenginecognitionv2) · 55 archivos — La mente V2: escuchar, preparar contexto, responder, analizar y recordar.
- [apps/server/src/engine/cognition/v2/longitudinal](mapa/codigo/memoria.md#appsserversrcenginecognitionv2longitudinal) · 6 archivos — Historia larga: comprender a personas y empresas con el tiempo.
- [apps/server/src/engine/context](mapa/codigo/memoria.md#appsserversrcenginecontext) · 5 archivos — Contexto del chat clásico y tarjetas.
- [apps/server/src/engine/feedback](mapa/codigo/memoria.md#appsserversrcenginefeedback) · 3 archivos — Valoraciones y pistas para mejorar la siguiente respuesta.
- [apps/server/src/engine/learning](mapa/codigo/memoria.md#appsserversrcenginelearning) · 2 archivos — Aprender de cada ejecución.

### Agentes y conversación

- [apps/server/src/engine/actors](mapa/codigo/agentes.md#appsserversrcengineactors) · 1 archivo — Personas y profesionales como actores de la empresa.
- [apps/server/src/engine/agents](mapa/codigo/agentes.md#appsserversrcengineagents) · 2 archivos — Ejecución y gobierno de los agentes.
- [apps/server/src/engine/agents/personas](mapa/codigo/agentes.md#appsserversrcengineagentspersonas) · 28 archivos — Los profesionales: ficha, historia, recuerdos, activación y sprints.
- [apps/server/src/engine/assignments](mapa/codigo/agentes.md#appsserversrcengineassignments) · 3 archivos — Encargos: una forma común para tareas, aprobaciones, objetivos y monitores.
- [apps/server/src/engine/assignments/adapters](mapa/codigo/agentes.md#appsserversrcengineassignmentsadapters) · 5 archivos — Cada tipo de encargo, llevado a la forma común.
- [apps/server/src/engine/handoff](mapa/codigo/agentes.md#appsserversrcenginehandoff) · 1 archivo — Pasar un trabajo de un agente a otro.
- [apps/server/src/engine/transversal](mapa/codigo/agentes.md#appsserversrcenginetransversal) · 3 archivos — Conversar con varias personas y profesionales en un mismo hilo.
- [apps/server/src/engine/transversal/authority](mapa/codigo/agentes.md#appsserversrcenginetransversalauthority) · 3 archivos — Autorizar el cambio de interlocutor.
- [apps/server/src/engine/transversal/bridge](mapa/codigo/agentes.md#appsserversrcenginetransversalbridge) · 3 archivos — Qué se le cuenta a quien recibe la conversación.
- [apps/server/src/engine/transversal/briefing](mapa/codigo/agentes.md#appsserversrcenginetransversalbriefing) · 1 archivo — Ronda con varios profesionales, sin conectar.
- [apps/server/src/engine/transversal/deliveries](mapa/codigo/agentes.md#appsserversrcenginetransversaldeliveries) · 1 archivo — Entregas pendientes para cada persona.
- [apps/server/src/engine/transversal/directory](mapa/codigo/agentes.md#appsserversrcenginetransversaldirectory) · 2 archivos — A quién se refiere un nombre.
- [apps/server/src/engine/transversal/errands](mapa/codigo/agentes.md#appsserversrcenginetransversalerrands) · 2 archivos — Recados entre personas y profesionales.
- [apps/server/src/engine/transversal/humans](mapa/codigo/agentes.md#appsserversrcenginetransversalhumans) · 1 archivo — Mensajes entre personas.
- [apps/server/src/engine/transversal/intent](mapa/codigo/agentes.md#appsserversrcenginetransversalintent) · 1 archivo — Detectar que se pide hablar con otra persona.
- [apps/server/src/engine/transversal/orchestrator](mapa/codigo/agentes.md#appsserversrcenginetransversalorchestrator) · 1 archivo — Coordina el cambio de interlocutor.
- [apps/server/src/engine/transversal/presenter](mapa/codigo/agentes.md#appsserversrcenginetransversalpresenter) · 1 archivo — Cómo se cuenta el cambio.
- [apps/server/src/engine/transversal/thread](mapa/codigo/agentes.md#appsserversrcenginetransversalthread) · 1 archivo — Quién atiende cada hilo.
- [apps/server/src/engine/voice-v2](mapa/codigo/agentes.md#appsserversrcenginevoice-v2) · 5 archivos — Voz: sesión, audio y conexión con la mente.

### Capacidades y ejecución

- [apps/server/src/engine/capabilities](mapa/codigo/capacidades.md#appsserversrcenginecapabilities) · 31 archivos — Capacidades: lo que los agentes saben hacer, y los paquetes de los repositorios hijos.
- [apps/server/src/engine/execution](mapa/codigo/capacidades.md#appsserversrcengineexecution) · 13 archivos — Ejecución de capacidades, con permiso y justificante, y recetas aprendidas.
- [apps/server/src/engine/iamotion-v2](mapa/codigo/capacidades.md#appsserversrcengineiamotion-v2) · 3 archivos — Conexión con el motor de animaciones.
- [apps/server/src/engine/marketing-v2](mapa/codigo/capacidades.md#appsserversrcenginemarketing-v2) · 1 archivo — Conexión con el paquete de marketing.
- [apps/server/src/engine/reality](mapa/codigo/capacidades.md#appsserversrcenginereality) · 2 archivos — Planes y conocimiento del repositorio privado de la empresa.
- [apps/server/src/engine/security-v2](mapa/codigo/capacidades.md#appsserversrcenginesecurity-v2) · 5 archivos — Conexión con el servicio de seguridad informática.
- [apps/server/src/engine/skills](mapa/codigo/capacidades.md#appsserversrcengineskills) · 1 archivo — Catálogo de skills.
- [apps/server/src/engine/video-v2](mapa/codigo/capacidades.md#appsserversrcenginevideo-v2) · 2 archivos — Conexión con el motor de vídeo.

### Bus y vigilancia

- [apps/server/src/alerts](mapa/codigo/bus-y-vigilancia.md#appsserversrcalerts) · 2 archivos — Alertas de la empresa y cuándo saltan.
- [apps/server/src/engine/audit-trail](mapa/codigo/bus-y-vigilancia.md#appsserversrcengineaudit-trail) · 1 archivo — Registro de quién hizo qué.
- [apps/server/src/engine/events](mapa/codigo/bus-y-vigilancia.md#appsserversrcengineevents) · 11 archivos — Bus de avisos.
- [apps/server/src/engine/events/audits](mapa/codigo/bus-y-vigilancia.md#appsserversrcengineeventsaudits) · 1 archivo — Comprobaciones de estilo sobre el código.
- [apps/server/src/engine/events/consumers](mapa/codigo/bus-y-vigilancia.md#appsserversrcengineeventsconsumers) · 7 archivos — Quién escucha el bus y qué hace.
- [apps/server/src/engine/events/exporters](mapa/codigo/bus-y-vigilancia.md#appsserversrcengineeventsexporters) · 2 archivos — Envío de avisos a sistemas externos.
- [apps/server/src/engine/events/sinks](mapa/codigo/bus-y-vigilancia.md#appsserversrcengineeventssinks) · 1 archivo — Dónde se guardan los avisos.
- [apps/server/src/engine/metrics](mapa/codigo/bus-y-vigilancia.md#appsserversrcenginemetrics) · 1 archivo — Cifras por empresa.
- [apps/server/src/engine/observability](mapa/codigo/bus-y-vigilancia.md#appsserversrcengineobservability) · 3 archivos — Telemetría de los procesos.
- [apps/server/src/engine/observation](mapa/codigo/bus-y-vigilancia.md#appsserversrcengineobservation) · 19 archivos — Informes, censo, consumo y auditorías que se ven en Observabilidad.
- [apps/server/src/engine/observer](mapa/codigo/bus-y-vigilancia.md#appsserversrcengineobserver) · 8 archivos — Observer: diagnóstico de un turno con un modelo, con consentimiento.
- [apps/server/src/metrics](mapa/codigo/bus-y-vigilancia.md#appsserversrcmetrics) · 1 archivo — Contadores del servidor.

### Kernel

- [apps/server/src/kernel](mapa/codigo/kernel.md#appsserversrckernel) · 5 archivos — Kernel: turnos, pensamientos, autoría y registro inalterable.
- [apps/server/src/kernel/audit](mapa/codigo/kernel.md#appsserversrckernelaudit) · 4 archivos — Registro inalterable.
- [apps/server/src/kernel/authors](mapa/codigo/kernel.md#appsserversrckernelauthors) · 4 archivos — Quién escribe pensamientos: Fast, Slow y los demás.
- [apps/server/src/kernel/cognition](mapa/codigo/kernel.md#appsserversrckernelcognition) · 4 archivos — Paso de los pensamientos a tarjetas.
- [apps/server/src/kernel/config](mapa/codigo/kernel.md#appsserversrckernelconfig) · 4 archivos — Configuración de modelos por empresa.
- [apps/server/src/kernel/context](mapa/codigo/kernel.md#appsserversrckernelcontext) · 1 archivo — Identidad de cada operación.
- [apps/server/src/kernel/cromos](mapa/codigo/kernel.md#appsserversrckernelcromos) · 1 archivo — Cromos: recuerdos visuales de la mente.
- [apps/server/src/kernel/cromos/logic](mapa/codigo/kernel.md#appsserversrckernelcromoslogic) · 1 archivo — Reglas de los cromos.
- [apps/server/src/kernel/cromos/physics](mapa/codigo/kernel.md#appsserversrckernelcromosphysics) · 1 archivo — Movimiento de los cromos.
- [apps/server/src/kernel/graph](mapa/codigo/kernel.md#appsserversrckernelgraph) · 12 archivos — Grafo de pensamientos de cada turno.
- [apps/server/src/kernel/observers](mapa/codigo/kernel.md#appsserversrckernelobservers) · 3 archivos — Vigilancia y presentación de un turno.
- [apps/server/src/kernel/subscribers](mapa/codigo/kernel.md#appsserversrckernelsubscribers) · 11 archivos — Quién escucha al kernel.
- [apps/server/src/kernel/tenancy](mapa/codigo/kernel.md#appsserversrckerneltenancy) · 4 archivos — Separación por empresa dentro del kernel.

### Agntia Code

- [apps/server/src/code](mapa/codigo/agntia-code.md#appsserversrccode) · 32 archivos — Agntia Code: el puente entre la app y el Computer donde se programa.
- [apps/server/src/code/cognition](mapa/codigo/agntia-code.md#appsserversrccodecognition) · 6 archivos — Contexto y diario propios de Agntia Code.
- [apps/web/src/components/code-work](mapa/codigo/agntia-code.md#appswebsrccomponentscode-work) · 4 archivos — Encargos de código desde el chat.
- [apps/web/src/workspaces/code-v1](mapa/codigo/agntia-code.md#appswebsrcworkspacescode-v1) · 3 archivos — Agntia Code en la app.
- [apps/web/src/workspaces/code-v1/adapters](mapa/codigo/agntia-code.md#appswebsrcworkspacescode-v1adapters) · 7 archivos — Comunicación con el puente, terminales, voz y vídeo.
- [apps/web/src/workspaces/code-v1/components](mapa/codigo/agntia-code.md#appswebsrcworkspacescode-v1components) · 18 archivos — Pantallas y piezas de Agntia Code.
- [apps/web/src/workspaces/code-v1/hooks](mapa/codigo/agntia-code.md#appswebsrcworkspacescode-v1hooks) · 6 archivos — Estado en vivo de Agntia Code.
- [apps/web/src/workspaces/code-v1/styles](mapa/codigo/agntia-code.md#appswebsrcworkspacescode-v1styles) · 4 archivos — Estilos de Agntia Code.

### Aplicación: base

- [apps/web](mapa/codigo/web.md#appsweb) · 8 archivos — Configuración y páginas de entrada de la web.
- [apps/web/sitio](mapa/codigo/web.md#appswebsitio) · 1 archivo — Entrada de la web comercial.
- [apps/web/src](mapa/codigo/web.md#appswebsrc) · 3 archivos — Armazón de la aplicación y arranque.
- [apps/web/src/api](mapa/codigo/web.md#appswebsrcapi) · 41 archivos — Peticiones al servidor, una por tema.
- [apps/web/src/config](mapa/codigo/web.md#appswebsrcconfig) · 2 archivos — Direcciones públicas y versión visual.
- [apps/web/src/demo](mapa/codigo/web.md#appswebsrcdemo) · 13 archivos — Datos inventados de la demostración.
- [apps/web/src/design-system](mapa/codigo/web.md#appswebsrcdesign-system) · 11 archivos — Colores, letras y movimiento de la marca.
- [apps/web/src/gift](mapa/codigo/web.md#appswebsrcgift) · 6 archivos — Espacio de regalo y familia.
- [apps/web/src/hooks](mapa/codigo/web.md#appswebsrchooks) · 16 archivos — Datos y estado que comparten las pantallas.
- [apps/web/src/landing](mapa/codigo/web.md#appswebsrclanding) · 4 archivos — Portada comercial.
- [apps/web/src/lib](mapa/codigo/web.md#appswebsrclib) · 23 archivos — Utilidades: llamadas, voz, fotos, nombres y formato.
- [apps/web/src/observer](mapa/codigo/web.md#appswebsrcobserver) · 2 archivos — Pantalla del Observer.
- [apps/web/src/portal](mapa/codigo/web.md#appswebsrcportal) · 2 archivos — Portal para personas de fuera.
- [apps/web/src/product/base](mapa/codigo/web.md#appswebsrcproductbase) · 3 archivos — Bases comunes de las pantallas de producto.
- [apps/web/src/product/code](mapa/codigo/web.md#appswebsrcproductcode) · 1 archivo — Trabajos de código.
- [apps/web/src/product/communications](mapa/codigo/web.md#appswebsrcproductcommunications) · 1 archivo — Conversaciones y borradores.
- [apps/web/src/product/company](mapa/codigo/web.md#appswebsrcproductcompany) · 2 archivos — Directorio de la empresa.
- [apps/web/src/product/composition](mapa/codigo/web.md#appswebsrcproductcomposition) · 5 archivos — Vistas enviadas por el servidor.
- [apps/web/src/product/decisions](mapa/codigo/web.md#appswebsrcproductdecisions) · 6 archivos — Aprobar, rechazar y ver el justificante.
- [apps/web/src/product/documents](mapa/codigo/web.md#appswebsrcproductdocuments) · 4 archivos — Documentos.
- [apps/web/src/product/editor](mapa/codigo/web.md#appswebsrcproducteditor) · 3 archivos — Editor de bloques y borradores.
- [apps/web/src/product/knowledge](mapa/codigo/web.md#appswebsrcproductknowledge) · 3 archivos — Biblioteca de conocimiento.
- [apps/web/src/product/learning](mapa/codigo/web.md#appswebsrcproductlearning) · 2 archivos — Cursos.
- [apps/web/src/product/metrics](mapa/codigo/web.md#appswebsrcproductmetrics) · 4 archivos — Cifras.
- [apps/web/src/product/navigation](mapa/codigo/web.md#appswebsrcproductnavigation) · 4 archivos — Búsqueda de pantallas y accesos rápidos.
- [apps/web/src/product/observation](mapa/codigo/web.md#appswebsrcproductobservation) · 1 archivo — Comprobación de los datos de observabilidad.
- [apps/web/src/product/procedures](mapa/codigo/web.md#appswebsrcproductprocedures) · 2 archivos — Procedimientos.
- [apps/web/src/product/work](mapa/codigo/web.md#appswebsrcproductwork) · 8 archivos — Tareas, proyectos y horario.
- [apps/web/src/templates](mapa/codigo/web.md#appswebsrctemplates) · 3 archivos — Plantillas de pantalla para las vistas que sirve un agente.
- [apps/web/src/templates/board](mapa/codigo/web.md#appswebsrctemplatesboard) · 1 archivo — Tablero.
- [apps/web/src/templates/dashboard](mapa/codigo/web.md#appswebsrctemplatesdashboard) · 1 archivo — Panel de cifras.
- [apps/web/src/templates/detail](mapa/codigo/web.md#appswebsrctemplatesdetail) · 1 archivo — Ficha.
- [apps/web/src/templates/form](mapa/codigo/web.md#appswebsrctemplatesform) · 1 archivo — Formulario.
- [apps/web/src/templates/inbox](mapa/codigo/web.md#appswebsrctemplatesinbox) · 1 archivo — Bandeja.
- [apps/web/src/templates/queue](mapa/codigo/web.md#appswebsrctemplatesqueue) · 1 archivo — Cola.
- [apps/web/src/templates/table](mapa/codigo/web.md#appswebsrctemplatestable) · 1 archivo — Tabla.
- [apps/web/src/types](mapa/codigo/web.md#appswebsrctypes) · 1 archivo — Formas de los datos del servidor.
- [apps/web/src/view](mapa/codigo/web.md#appswebsrcview) · 1 archivo — Pinta una vista servida por un agente.

### Aplicación: chat y componentes

- [apps/web/src/asistente](mapa/codigo/web-chat.md#appswebsrcasistente) · 10 archivos — Asistente de voz: «hey Laia» y reconocer solo tu voz.
- [apps/web/src/chat-flow](mapa/codigo/web-chat.md#appswebsrcchat-flow) · 4 archivos — Cómo aparece el texto del chat, a ritmo de lectura.
- [apps/web/src/components](mapa/codigo/web-chat.md#appswebsrccomponents) · 55 archivos — Piezas de la app: chat, menús, barras, ajustes y móvil.
- [apps/web/src/components/chat](mapa/codigo/web-chat.md#appswebsrccomponentschat) · 10 archivos — Piezas de un mensaje: editar, copiar, versiones y espera.
- [apps/web/src/components/chat-ux-v2](mapa/codigo/web-chat.md#appswebsrccomponentschat-ux-v2) · 12 archivos — El chat actual.
- [apps/web/src/components/command-center](mapa/codigo/web-chat.md#appswebsrccomponentscommand-center) · 9 archivos — Piezas del Centro de mando.
- [apps/web/src/components/command-center-editorial-legacy](mapa/codigo/web-chat.md#appswebsrccomponentscommand-center-editorial-legacy) · 3 archivos — Centro de mando anterior.
- [apps/web/src/components/command-center-editorial-legacy/components](mapa/codigo/web-chat.md#appswebsrccomponentscommand-center-editorial-legacycomponents) · 11 archivos — Bloques del Centro de mando anterior.
- [apps/web/src/components/legal](mapa/codigo/web-chat.md#appswebsrccomponentslegal) · 3 archivos — Página legal.
- [apps/web/src/components/login-v3](mapa/codigo/web-chat.md#appswebsrccomponentslogin-v3) · 4 archivos — Pantalla de acceso.
- [apps/web/src/components/team](mapa/codigo/web-chat.md#appswebsrccomponentsteam) · 2 archivos — Alta de personas del equipo.
- [apps/web/src/shared/attachments](mapa/codigo/web-chat.md#appswebsrcsharedattachments) · 2 archivos — Adjuntos del chat.
- [apps/web/src/shared/drafts](mapa/codigo/web-chat.md#appswebsrcshareddrafts) · 4 archivos — Borradores del chat.
- [apps/web/src/transversal](mapa/codigo/web-chat.md#appswebsrctransversal) · 6 archivos — Cambio de interlocutor en el chat.
- [apps/web/src/ux](mapa/codigo/web-chat.md#appswebsrcux) · 7 archivos — Gestos: ordenar, dividir pantalla, deslizar y dictar.

### Aplicación: pantallas

- [apps/web/src/workspaces](mapa/codigo/web-pantallas.md#appswebsrcworkspaces) · 1 archivo — Registro de las pantallas grandes de la app.
- [apps/web/src/workspaces/agenda-v1](mapa/codigo/web-pantallas.md#appswebsrcworkspacesagenda-v1) · 10 archivos — Agenda del equipo, tablero del fundador y tarjetas de sprints.
- [apps/web/src/workspaces/analytics-v1](mapa/codigo/web-pantallas.md#appswebsrcworkspacesanalytics-v1) · 4 archivos — Analítica.
- [apps/web/src/workspaces/apps-launcher](mapa/codigo/web-pantallas.md#appswebsrcworkspacesapps-launcher) · 15 archivos — Escritorio de aplicaciones de demostración.
- [apps/web/src/workspaces/apps-launcher/workspaces](mapa/codigo/web-pantallas.md#appswebsrcworkspacesapps-launcherworkspaces) · 5 archivos — Contenido de esas demostraciones.
- [apps/web/src/workspaces/business-command-studio](mapa/codigo/web-pantallas.md#appswebsrcworkspacesbusiness-command-studio) · 9 archivos — Estudio de operaciones.
- [apps/web/src/workspaces/cartera-v1](mapa/codigo/web-pantallas.md#appswebsrcworkspacescartera-v1) · 10 archivos — Cartera: contactos, clientes y proyectos.
- [apps/web/src/workspaces/chat-transversal-v3](mapa/codigo/web-pantallas.md#appswebsrcworkspaceschat-transversal-v3) · 3 archivos — Chat que acompaña en todas las pantallas.
- [apps/web/src/workspaces/command-center-editorial](mapa/codigo/web-pantallas.md#appswebsrcworkspacescommand-center-editorial) · 13 archivos — Centro de mando actual.
- [apps/web/src/workspaces/command-center-editorial/components](mapa/codigo/web-pantallas.md#appswebsrcworkspacescommand-center-editorialcomponents) · 12 archivos — Bloques del Centro de mando.
- [apps/web/src/workspaces/command-center-spatial](mapa/codigo/web-pantallas.md#appswebsrcworkspacescommand-center-spatial) · 3 archivos — Centro de mando en vista espacial.
- [apps/web/src/workspaces/company-v2](mapa/codigo/web-pantallas.md#appswebsrcworkspacescompany-v2) · 8 archivos — Mi Empresa: cuaderno, datos y equipo.
- [apps/web/src/workspaces/comunicacion-v1](mapa/codigo/web-pantallas.md#appswebsrcworkspacescomunicacion-v1) · 7 archivos — Comunicación: correo, WhatsApp y teléfono.
- [apps/web/src/workspaces/comunicaciones](mapa/codigo/web-pantallas.md#appswebsrcworkspacescomunicaciones) · 4 archivos — Comunicaciones anterior y bandeja real de WhatsApp.
- [apps/web/src/workspaces/comunicaciones/telefono](mapa/codigo/web-pantallas.md#appswebsrcworkspacescomunicacionestelefono) · 2 archivos — Teléfono de demostración.
- [apps/web/src/workspaces/correo-v1](mapa/codigo/web-pantallas.md#appswebsrcworkspacescorreo-v1) · 3 archivos — Correo propio.
- [apps/web/src/workspaces/documents-explorer](mapa/codigo/web-pantallas.md#appswebsrcworkspacesdocuments-explorer) · 8 archivos — Explorador de documentos.
- [apps/web/src/workspaces/drive-v1](mapa/codigo/web-pantallas.md#appswebsrcworkspacesdrive-v1) · 7 archivos — Drive propio.
- [apps/web/src/workspaces/escritorio-v1](mapa/codigo/web-pantallas.md#appswebsrcworkspacesescritorio-v1) · 4 archivos — Escritorio de aplicaciones actual.
- [apps/web/src/workspaces/fichas-v1](mapa/codigo/web-pantallas.md#appswebsrcworkspacesfichas-v1) · 4 archivos — Clientes, compras, gastos, inventario, contratos y personal.
- [apps/web/src/workspaces/formation](mapa/codigo/web-pantallas.md#appswebsrcworkspacesformation) · 1 archivo — Lista de cursos.
- [apps/web/src/workspaces/formation-v4](mapa/codigo/web-pantallas.md#appswebsrcworkspacesformation-v4) · 2 archivos — Pantalla de Formación.
- [apps/web/src/workspaces/hojas-v1](mapa/codigo/web-pantallas.md#appswebsrcworkspaceshojas-v1) · 2 archivos — Hojas de cálculo.
- [apps/web/src/workspaces/knowledge-v1](mapa/codigo/web-pantallas.md#appswebsrcworkspacesknowledge-v1) · 12 archivos — Conocimiento: biblioteca, mediateca, memoria y buscador.
- [apps/web/src/workspaces/observability-v1](mapa/codigo/web-pantallas.md#appswebsrcworkspacesobservability-v1) · 16 archivos — Observabilidad.
- [apps/web/src/workspaces/perfil-v1](mapa/codigo/web-pantallas.md#appswebsrcworkspacesperfil-v1) · 3 archivos — Perfil y cuenta.
- [apps/web/src/workspaces/piel-v1](mapa/codigo/web-pantallas.md#appswebsrcworkspacespiel-v1) · 4 archivos — Aspecto común de los espacios propios.
- [apps/web/src/workspaces/smart-ux](mapa/codigo/web-pantallas.md#appswebsrcworkspacessmart-ux) · 6 archivos — Accesos rápidos y lista de chats con gestos.
- [apps/web/src/workspaces/tasks-automations-v1](mapa/codigo/web-pantallas.md#appswebsrcworkspacestasks-automations-v1) · 8 archivos — Tareas y automatizaciones.
- [apps/web/src/workspaces/team-v1](mapa/codigo/web-pantallas.md#appswebsrcworkspacesteam-v1) · 4 archivos — Equipo.
- [apps/web/src/workspaces/world-studio-v1](mapa/codigo/web-pantallas.md#appswebsrcworkspacesworld-studio-v1) · 19 archivos — Gaming: crear mundos y personajes.
- [apps/web/src/workspaces/world-studio-v1/live](mapa/codigo/web-pantallas.md#appswebsrcworkspacesworld-studio-v1live) · 14 archivos — El mundo en 3D en marcha.

### Paquetes comunes

- [packages/backends/src](mapa/codigo/paquetes.md#packagesbackendssrc) · 1 archivo — Conexión con otros motores de agentes.
- [packages/domain/src](mapa/codigo/paquetes.md#packagesdomainsrc) · 72 archivos — Contratos: la forma exacta de los datos que comparten servidor y web.
- [packages/domain/src/actors](mapa/codigo/paquetes.md#packagesdomainsrcactors) · 12 archivos — Contratos de los profesionales y la organización.
- [packages/domain/src/assignments](mapa/codigo/paquetes.md#packagesdomainsrcassignments) · 5 archivos — Contratos de los encargos.
- [packages/integrations/src](mapa/codigo/paquetes.md#packagesintegrationssrc) · 9 archivos — Clientes de servicios externos.
- [packages/integrations/src/stubs](mapa/codigo/paquetes.md#packagesintegrationssrcstubs) · 4 archivos — Conexiones que aún son maquetas.
- [packages/workspaces/src](mapa/codigo/paquetes.md#packagesworkspacessrc) · 1 archivo — Registro de los 34 espacios reservados.
- [packages/workspaces/src/contracts](mapa/codigo/paquetes.md#packagesworkspacessrccontracts) · 8 archivos — Contratos de un espacio.
- [packages/workspaces/src/runtime](mapa/codigo/paquetes.md#packagesworkspacessrcruntime) · 1 archivo — Puesta en marcha de un espacio.
- [packages/workspaces](mapa/codigo/paquetes.md#espacios-reservados) · 37 espacios — Espacios reservados, uno por carpeta y todos con la misma forma.

### Programas y servidor

- [apps/computer](mapa/codigo/programas.md#appscomputer) · 9 archivos — Computer: máquina aislada donde los agentes y Agntia Code ejecutan cosas.
- [apps/computer/workspace-template/skills/alta-cliente](mapa/codigo/programas.md#appscomputerworkspace-templateskillsalta-cliente) · 1 archivo — Skill: alta de un cliente.
- [apps/computer/workspace-template/skills/audit-web](mapa/codigo/programas.md#appscomputerworkspace-templateskillsaudit-web) · 1 archivo — Skill: revisión de una web.
- [apps/computer/workspace-template/skills/business-intel](mapa/codigo/programas.md#appscomputerworkspace-templateskillsbusiness-intel) · 1 archivo — Skill: cifras básicas del negocio.
- [apps/computer/workspace-template/skills/factura](mapa/codigo/programas.md#appscomputerworkspace-templateskillsfactura) · 1 archivo — Skill: factura.
- [apps/computer/workspace-template/skills/facturacion](mapa/codigo/programas.md#appscomputerworkspace-templateskillsfacturacion) · 1 archivo — Skill: resumen de facturación.
- [apps/computer/workspace-template/skills/gmb-post-prepare](mapa/codigo/programas.md#appscomputerworkspace-templateskillsgmb-post-prepare) · 1 archivo — Skill: preparar una publicación de Google Business.
- [apps/computer/workspace-template/skills/propuesta](mapa/codigo/programas.md#appscomputerworkspace-templateskillspropuesta) · 1 archivo — Skill: propuesta comercial.
- [apps/computer/workspace-template/skills/social-post-prepare](mapa/codigo/programas.md#appscomputerworkspace-templateskillssocial-post-prepare) · 1 archivo — Skill: preparar publicaciones de redes.
- [apps/computer/workspace-template/skills/whatsapp-reply-prepare](mapa/codigo/programas.md#appscomputerworkspace-templateskillswhatsapp-reply-prepare) · 1 archivo — Skill: preparar una respuesta de WhatsApp.
- [apps/site](mapa/codigo/programas.md#appssite) · 9 archivos — Páginas estáticas y legales.
- [apps/worker](mapa/codigo/programas.md#appsworker) · 2 archivos — Navegador aislado: arranque y pruebas.
- [apps/worker/src](mapa/codigo/programas.md#appsworkersrc) · 8 archivos — Servicio de navegador.
- [clientes/_academia](mapa/codigo/programas.md#clientes_academia) · 1 archivo — Empresa de ejemplo tipo academia, solo para pruebas.
- [clientes/agntia](mapa/codigo/programas.md#clientesagntia) · 1 archivo — Procedimientos de la empresa Agntia.
- [clientes/agntia/sops](mapa/codigo/programas.md#clientesagntiasops) · 8 archivos — Recetas de la empresa por área.
- [infra/correo](mapa/codigo/programas.md#infracorreo) · 1 archivo — Entrada del correo desde Cloudflare.
- [infra/servidor](mapa/codigo/programas.md#infraservidor) · 1 archivo — Publicación automática en el servidor.
- [infra/servidor/voz](mapa/codigo/programas.md#infraservidorvoz) · 4 archivos — Voz y dictado propios.
- [scripts](mapa/codigo/programas.md#scripts) · 64 archivos — Órdenes de consola: preparar empresas, copias, pruebas, migraciones y Termux.
- [scripts/actors](mapa/codigo/programas.md#scriptsactors) · 1 archivo — Preparar fichas de profesionales.
- [scripts/antesala](mapa/codigo/programas.md#scriptsantesala) · 1 archivo — Informe de la antesala.
- [scripts/audits](mapa/codigo/programas.md#scriptsaudits) · 12 archivos — Auditorías automáticas del código.
- [scripts/branding](mapa/codigo/programas.md#scriptsbranding) · 1 archivo — Comprobación de paquetes de marca.
- [scripts/ci](mapa/codigo/programas.md#scriptsci) · 1 archivo — Comprobaciones de la CI.
- [scripts/lib](mapa/codigo/programas.md#scriptslib) · 13 archivos — Piezas comunes de las órdenes.
- [scripts/observe](mapa/codigo/programas.md#scriptsobserve) · 24 archivos — Informes del observatorio.
- [scripts/observe/lib](mapa/codigo/programas.md#scriptsobservelib) · 5 archivos — Piezas comunes de esos informes.
- [scripts/search](mapa/codigo/programas.md#scriptssearch) · 3 archivos — Índice y prueba del buscador del patrimonio.
- [scripts/transversal](mapa/codigo/programas.md#scriptstransversal) · 1 archivo — Control de quién toca qué en trabajos en paralelo.
- [scripts/transversal/ag12](mapa/codigo/programas.md#scriptstransversalag12) · 1 archivo — Prueba del cambio de interlocutor.
- [tools/image-pipeline](mapa/codigo/programas.md#toolsimage-pipeline) · 2 archivos — Generación de imágenes.

## Lo demás del repositorio

- [apps/ui-lab](../apps/ui-lab) · 1362 archivos — Laboratorio de diseño: maquetas y pruebas de pantallas. La aplicación no lo usa. Es lo que más ocupa del repositorio.
- [docs](../docs) · 5021 archivos — Documentación viva. Lo antiguo está en `docs/legacy`.
- [vendor](../vendor) · 27 archivos — Paquetes de los repositorios hijos, con su versión fijada.
- [clientes](../clientes) · 326 archivos — Lo que define cada empresa: profesionales, procedimientos y plantillas. Los datos reales viven en la base de datos, no aquí.
- [.github](../.github) · 30 archivos — Comprobaciones y publicaciones automáticas de GitHub.
- [ops](../ops) · 2 archivos — Reglas de alerta e indicadores de observabilidad.
- [tests](../tests) · 708 archivos — Pruebas automáticas. Lista en [pruebas](mapa/codigo/pruebas.md).
- [infra](../infra) · 29 archivos — Servidor propio: publicación automática, correo, voz y métricas.

## Cómo se pone al día

```sh
pnpm exec tsx scripts/mapa-codigo.ts            # lo rehace entero
pnpm exec tsx scripts/mapa-codigo.ts --revisar  # dice si está al día y qué no tiene resumen
```

Tamaños, usos y enlaces se calculan automáticamente. El resumen sale del comentario inicial de cada archivo; si no lo tiene o no se entiende, de [resumenes.json](mapa/codigo/resumenes.json).
