# AGNTIA INTEGRATIONS — Catálogo y guía de implementación

He extraído las aplicaciones de la captura de Freebuff, eliminando las que aparecen repetidas en diferentes categorías. Inventario definitivo: **48 integraciones únicas y 288 pasos específicos**, más Custom MCP.

Cada integración se plantea desde dos perspectivas: infraestructura como metaadministrador de AgntiaPro y capacidades que posteriormente podrán utilizar los clientes. Las seis etapas abarcan desde la creación o configuración de la cuenta hasta la obtención de resultados dentro de AgntiaPro.

Las siguientes miniguías son planes de implementación; no presuponen que todas las operaciones estén disponibles actualmente en cada conector. Composio permite también realizar peticiones autenticadas a endpoints adicionales mediante Proxy Execute, sujeto a cobertura y permisos.

## 0. Infraestructura transversal

1. Crear el proyecto corporativo de AgntiaPro en Composio.
2. Configurar el SDK de Composio, cliente MCP y cliente universal de APIs en `packages/integrations`.
3. Gestionar las credenciales de plataforma mediante tu política GitHub-first y Doppler.
4. Crear el registro de conexiones por tenant, usuario, proveedor, permisos y cuenta externa.
5. Conectar las capacidades al kernel, runtime, bus de eventos y sistema de auditoría.
6. Crear el catálogo visual de integraciones dentro de AgntiaPro, con conexión, desconexión, estado, permisos y consumo.

Esta infraestructura se reutilizará para todas las aplicaciones siguientes. No habrá que reconstruirla 48 veces.

# BLOQUE A — Ingeniería e infraestructura

## 01. GitHub

**Prioridad P0 — Native + MCP + Composio.** Agntia Code e infraestructura de desarrollo.

1. Configurar la organización corporativa de GitHub.
2. Crear una GitHub App con permisos específicos por repositorio.
3. Integrar SDK, API, MCP y conexión Composio.
4. Vincular repositorios, ramas, commits, issues y pull requests.
5. Conectar webhooks al runtime de CODE y al sistema de auditoría.
6. **Resultado:** gestionar repositorios, campañas, cambios de código y certificaciones desde AgntiaPro.

## 02. GitLab

**Composio first**

1. Crear o conectar la organización GitLab.
2. Configurar OAuth o token con permisos limitados.
3. Registrar la conexión en Composio.
4. Importar proyectos, ramas, issues y merge requests.
5. Vincular pipelines CI/CD con CODE.
6. **Resultado:** gestión de proyectos GitLab desde el mismo entorno que GitHub.

## 03. Linear

**Composio first**

1. Crear o conectar el workspace empresarial.
2. Autorizar OAuth mediante Composio.
3. Identificar equipos, proyectos y usuarios.
4. Mapear incidencias, prioridades y estados.
5. Sincronizar tareas con los workspaces de Agntia.
6. **Resultado:** seguimiento y actualización de proyectos desde LAIA y CODE.

## 04. Sentry

**Native + Composio**

1. Configurar la organización y proyectos de Sentry.
2. Instalar los SDK correspondientes en frontend y backend.
3. Autorizar API y Composio para consultas administrativas.
4. Asociar errores, releases y trazas con despliegues.
5. Integrar alertas y diagnóstico con VIVA y el Observer.
6. **Resultado:** detección, explicación y seguimiento de errores dentro de AgntiaPro.

## 05. Supabase

**Native + MCP + Composio**

1. Crear o conectar la organización y los proyectos.
2. Configurar Management API, SDK y credenciales restringidas.
3. Integrar Composio y MCP para operaciones autorizadas.
4. Registrar bases de datos, almacenamiento y servicios disponibles.
5. Aplicar políticas RLS, aislamiento y auditoría.
6. **Resultado:** administración de infraestructura Supabase y consumo seguro de datos.

## 06. Vercel

**Native + MCP + Composio**

1. Configurar el equipo corporativo de Vercel.
2. Crear credenciales de administración con alcance limitado.
3. Integrar API, SDK y Composio según cobertura.
4. Importar proyectos, dominios, entornos y despliegues.
5. Vincular operaciones de publicación con CODE y aprobaciones.
6. **Resultado:** desplegar y administrar aplicaciones web desde AgntiaPro.

## 07. PostHog

**Native + Composio**

1. Crear organización y proyectos de analítica.
2. Configurar SDK de captura y API de administración.
3. Instrumentar eventos del producto respetando privacidad.
4. Conectar consultas de métricas mediante Composio o API.
5. Mapear embudos, sesiones y funcionalidades utilizadas.
6. **Resultado:** inteligencia sobre cómo utilizan AgntiaPro los clientes.

# BLOQUE B — Comunicación y productividad

## 08. Gmail

**Native existente + Composio**

1. Configurar Google Workspace o conectar una cuenta existente.
2. Utilizar Admin SDK para crear buzones corporativos cuando proceda.
3. Autorizar Gmail API y conexión OAuth.
4. Sincronizar mensajes, hilos, etiquetas y adjuntos.
5. Registrar capacidades de lectura, borradores y envío aprobado.
6. **Resultado:** gestión conversacional del correo empresarial mediante LAIA.

## 09. Google Calendar

**Native existente + Composio**

1. Conectar la organización Google Workspace.
2. Autorizar acceso a los calendarios seleccionados.
3. Registrar cuentas, calendarios y permisos.
4. Sincronizar eventos, horarios y disponibilidad.
5. Incorporar programación, invitaciones y recordatorios al runtime.
6. **Resultado:** LAIA puede organizar agendas, reuniones y planificación empresarial.

## 10. Slack

**Composio first**

1. Crear o conectar el workspace de Slack.
2. Autorizar la aplicación y sus permisos OAuth.
3. Registrar usuarios, canales y espacios autorizados.
4. Importar mensajes y conversaciones relevantes.
5. Configurar eventos, notificaciones y envío de mensajes.
6. **Resultado:** comunicación empresarial sincronizada con AgntiaPro.

## 11. Outlook

**Composio + Microsoft Graph**

1. Crear o conectar la organización Microsoft 365.
2. Configurar Microsoft Entra ID cuando se requiera OAuth propio.
3. Autorizar Outlook mediante Composio o Graph.
4. Sincronizar correo, carpetas, contactos y calendarios autorizados.
5. Incorporar acciones de búsqueda, borradores y envío.
6. **Resultado:** gestionar correo Microsoft desde los mismos workspaces que Gmail.

## 12. Discord

**Composio + Bot API**

1. Crear o conectar un servidor Discord.
2. Registrar una aplicación bot con permisos limitados.
3. Autorizar el bot y conectar Composio cuando sea suficiente.
4. Identificar canales, miembros y roles accesibles.
5. Configurar eventos y publicación de mensajes.
6. **Resultado:** conectar comunidades, soporte y comunicación interna con AgntiaPro.

## 13. Microsoft Teams

**Composio + Microsoft Graph**

1. Configurar la organización Microsoft 365.
2. Registrar la aplicación y obtener consentimiento administrativo cuando proceda.
3. Conectar Teams mediante Composio.
4. Sincronizar equipos, canales, usuarios y reuniones autorizados.
5. Incorporar comunicación y colaboración a los workspaces.
6. **Resultado:** operar con empresas que utilizan Microsoft Teams.

## 14. Zoom

**Composio first + API**

1. Crear o conectar la cuenta empresarial.
2. Configurar OAuth y permisos de reuniones.
3. Conectar Zoom mediante Composio.
4. Importar reuniones, participantes y grabaciones disponibles.
5. Integrar programación y transcripciones cuando exista autorización.
6. **Resultado:** LAIA organiza reuniones y genera documentación posterior.

# BLOQUE C — Documentación y proyectos

## 15. Notion

**Composio first**

1. Crear o conectar el workspace de Notion.
2. Autorizar la integración mediante OAuth.
3. Seleccionar las páginas y bases de datos accesibles.
4. Importar documentos, bloques y registros.
5. Sincronizar contenido con memoria, RAG y proyectos.
6. **Resultado:** consultar, actualizar y crear documentación empresarial.

## 16. Google Docs

**Native existente + Composio**

1. Conectar la cuenta de Google Workspace.
2. Autorizar Google Docs y Drive API.
3. Registrar permisos de creación y edición.
4. Incorporar plantillas, estilos y generación documental.
5. Vincular documentos con expedientes y workspaces.
6. **Resultado:** generar contratos, informes, propuestas y documentación colaborativa.

## 17. Google Sheets

**Native existente + Composio**

1. Conectar la cuenta Google autorizada.
2. Configurar Sheets API y OAuth.
3. Registrar hojas, pestañas y permisos.
4. Normalizar tablas, valores y fórmulas.
5. Incorporar generación de informes y actualización de celdas.
6. **Resultado:** crear y mantener hojas financieras, comerciales y operativas.

## 18. Airtable

**Composio first**

1. Crear o conectar la cuenta de Airtable.
2. Autorizar las bases y operaciones necesarias.
3. Registrar la conexión mediante Composio.
4. Importar tablas, campos, relaciones y registros.
5. Mapear estructuras a las ontologías de Agntia.
6. **Resultado:** gestionar bases de datos empresariales visuales desde los workspaces.

## 19. Asana

**Composio first**

1. Crear o conectar la organización Asana.
2. Autorizar OAuth.
3. Identificar proyectos, equipos y responsables.
4. Importar tareas, dependencias y fechas.
5. Configurar sincronización y actualización de estados.
6. **Resultado:** gestionar proyectos existentes sin obligar al cliente a abandonar Asana.

## 20. ClickUp

**Composio first**

1. Crear o conectar el workspace.
2. Autorizar OAuth mediante Composio.
3. Identificar espacios, carpetas y listas.
4. Importar tareas, documentos y objetivos accesibles.
5. Vincular estados y responsables con la organización de Agntia.
6. **Resultado:** planificación empresarial unificada y sincronizada.

# BLOQUE D — Archivos, almacenamiento y diseño

## 21. Google Drive

**Native existente + Composio**

1. Conectar la cuenta o unidad compartida del cliente.
2. Autorizar Google Drive API.
3. Seleccionar carpetas y permisos de sincronización.
4. Construir el índice documental de Agntia.
5. Implementar espejo selectivo, versiones, RAG y trazabilidad.
6. **Resultado:** Agntia Drive conectado con el almacenamiento real de Google.

## 22. Dropbox

**Composio first**

1. Crear o conectar la cuenta empresarial.
2. Autorizar OAuth y permisos sobre archivos.
3. Registrar carpetas disponibles.
4. Indexar metadatos y documentos autorizados.
5. Configurar sincronización y operaciones de archivos.
6. **Resultado:** acceder a Dropbox desde Agntia Drive.

## 23. OneDrive

**Composio + Microsoft Graph**

1. Conectar la organización Microsoft.
2. Autorizar acceso a OneDrive.
3. Registrar unidades, usuarios y permisos.
4. Importar archivos y estructura de carpetas.
5. Sincronizar cambios con Agntia Drive.
6. **Resultado:** almacenamiento Microsoft integrado con la memoria empresarial.

## 24. Box

**Composio first**

1. Crear o conectar la cuenta Box.
2. Configurar OAuth y autorización empresarial.
3. Registrar carpetas y archivos permitidos.
4. Importar documentos, metadatos y versiones.
5. Integrar permisos, búsquedas y sincronización.
6. **Resultado:** gestión documental de empresas que utilizan Box.

## 25. SharePoint

**Composio + Microsoft Graph**

1. Conectar el tenant Microsoft 365.
2. Registrar permisos sobre sitios específicos.
3. Autorizar SharePoint mediante Composio o Graph.
4. Importar bibliotecas, listas y documentos.
5. Mapear información a departamentos, proyectos y expedientes.
6. **Resultado:** integración de intranets y documentación corporativa.

## 26. Canva

**Composio + API + IAMOTION**

1. Crear o conectar la cuenta corporativa Canva.
2. Autorizar los permisos disponibles mediante OAuth.
3. Registrar diseños, carpetas y activos accesibles.
4. Integrar generación, exportación y plantillas cuando la API lo permita.
5. Vincular activos con IAMOTION y los workspaces de marketing.
6. **Resultado:** producción de materiales visuales desde AgntiaPro.

# BLOQUE E — Ventas y atención al cliente

## 27. HubSpot

**Composio first**

1. Crear o conectar el portal HubSpot.
2. Autorizar OAuth y permisos CRM.
3. Importar contactos, empresas y oportunidades.
4. Mapear etapas, propiedades y responsables.
5. Sincronizar leads y acciones comerciales.
6. **Resultado:** Marcos puede comunicar y gestionar el seguimiento comercial desde AgntiaPro.

## 28. Salesforce

**Composio + API nativa**

1. Conectar la organización Salesforce.
2. Configurar la aplicación OAuth.
3. Registrar objetos y permisos disponibles.
4. Importar cuentas, contactos, leads y oportunidades.
5. Sincronizar objetos personalizados y procesos autorizados.
6. **Resultado:** integración con departamentos comerciales de empresas complejas.

## 29. Attio

**Composio first**

1. Crear o conectar el workspace Attio.
2. Autorizar OAuth o credenciales admitidas.
3. Registrar objetos, listas y atributos.
4. Importar contactos, empresas y notas.
5. Vincular registros con el grafo comercial de Agntia.
6. **Resultado:** CRM flexible integrado con prospección y relaciones empresariales.

## 30. Pipedrive

**Composio first, sujeto a cobertura**

1. Crear o conectar la cuenta empresarial.
2. Configurar OAuth y permisos comerciales.
3. Identificar embudos, etapas y vendedores.
4. Importar negocios, contactos y actividades.
5. Sincronizar oportunidades y seguimientos.
6. **Resultado:** gestión del pipeline comercial desde AgntiaPro.

## 31. Zendesk

**Composio first**

1. Crear o conectar la instancia Zendesk.
2. Configurar OAuth y permisos de soporte.
3. Registrar grupos, usuarios y canales.
4. Importar tickets y conversaciones autorizadas.
5. Conectar clasificación, respuesta y escalado al runtime.
6. **Resultado:** centro de atención al cliente integrado con LAIA.

## 32. Intercom

**Composio first**

1. Crear o conectar el workspace Intercom.
2. Autorizar la aplicación mediante OAuth.
3. Importar contactos y conversaciones.
4. Mapear estados, incidencias y responsables.
5. Incorporar respuestas, seguimiento y escalado.
6. **Resultado:** atención comercial y soporte sincronizados con AgntiaPro.

# BLOQUE F — Finanzas, contabilidad y pagos

## 33. Stripe

**Native + Stripe Connect + Composio**

1. Crear la cuenta corporativa de AgntiaPro en Stripe.
2. Configurar Stripe Connect si vas a incorporar cuentas de clientes.
3. Integrar SDK, webhooks y Composio para consultas.
4. Sincronizar clientes, facturas, suscripciones y transacciones.
5. Implementar conciliación, aprobaciones e idempotencia.
6. **Resultado:** cobros, facturación recurrente y control financiero desde Antonio.

## 34. Square

**Composio + API nativa**

1. Conectar la cuenta comercial del establecimiento.
2. Configurar OAuth y permisos.
3. Registrar ubicaciones, catálogos y servicios disponibles.
4. Importar ventas, pedidos, pagos e inventario.
5. Integrar conciliación y reporting financiero.
6. **Resultado:** control de establecimientos físicos y operaciones comerciales.

## 35. QuickBooks

**Composio first + API contable**

1. Crear o conectar la empresa en QuickBooks.
2. Autorizar OAuth y registrar su identificador contable.
3. Importar cuentas, clientes, proveedores y facturas.
4. Mapear datos a la ontología financiera de Agntia.
5. Configurar conciliación y operaciones contables autorizadas.
6. **Resultado:** Antonio puede explicar y gestionar la información contable disponible.

Para clientes españoles, habrá que comprobar su adecuación fiscal y complementar esta integración con proveedores de contabilidad locales.

## 36. Brex

**API nativa + Composio si existe cobertura**

1. Verificar elegibilidad territorial y empresarial del cliente.
2. Crear o conectar la cuenta financiera correspondiente.
3. Autorizar API con permisos específicos.
4. Importar tarjetas, gastos y transacciones accesibles.
5. Mapear políticas de gasto y aprobaciones.
6. **Resultado:** control empresarial de gastos y tarjetas.

No asumiría que Brex está disponible para cualquier pyme española.

## 37. Gumroad

**Composio first**

1. Crear o conectar una cuenta de vendedor.
2. Autorizar la integración.
3. Registrar productos y datos comerciales.
4. Importar ventas, clientes e ingresos.
5. Sincronizar resultados con finanzas y marketing.
6. **Resultado:** seguimiento de negocios de productos digitales.

# BLOQUE G — Marketing y analítica

## 38. Google Analytics

**Native + Composio**

1. Crear o conectar propiedades GA4.
2. Configurar medición web y consentimiento.
3. Autorizar Analytics Data API y Admin API.
4. Importar tráfico, fuentes, eventos y conversiones.
5. Generar indicadores y comparativas por periodos.
6. **Resultado:** paneles de inteligencia comercial y rendimiento digital.

## 39. Mixpanel

**SDK + API + Composio**

1. Crear o conectar la organización y proyecto.
2. Instalar el SDK de captura de eventos.
3. Configurar credenciales de consulta.
4. Importar métricas, embudos y retención.
5. Normalizar resultados con los indicadores de producto.
6. **Resultado:** análisis del comportamiento de clientes y usuarios.

## 40. Amplitude

**SDK + API + Composio**

1. Crear o conectar el proyecto de Amplitude.
2. Configurar instrumentación y credenciales.
3. Registrar los eventos empresariales relevantes.
4. Importar métricas, cohortes y recorridos.
5. Vincular resultados con objetivos de producto.
6. **Resultado:** inteligencia sobre adopción, conversión y retención.

## 41. Google Ads

**Native + Composio**

1. Crear una cuenta administradora Google Ads para AgntiaPro.
2. Vincular cuentas publicitarias autorizadas de clientes.
3. Configurar OAuth, developer token y accesos necesarios.
4. Importar campañas, anuncios, presupuestos y conversiones.
5. Incorporar optimización y cambios bajo aprobación.
6. **Resultado:** gestión y análisis de publicidad en Google.

## 42. Meta Ads

**Native + Composio**

1. Configurar el portfolio empresarial de AgntiaPro en Meta.
2. Registrar la aplicación y vincular activos publicitarios autorizados.
3. Obtener permisos y superar las revisiones necesarias.
4. Importar campañas, anuncios, audiencias y métricas permitidas.
5. Conectar generación creativa, optimización y aprobaciones.
6. **Resultado:** gestión de publicidad Facebook e Instagram desde AgntiaPro.

# BLOQUE H — Inteligencia artificial e investigación

Estos proveedores son especialmente importantes para ti como metaadministrador, porque alimentan directamente las capacidades internas del runtime. Los integraría fundamentalmente mediante API nativa.

## 43. Perplexity AI

**API nativa + Composio opcional**

1. Crear una cuenta de API empresarial.
2. Configurar credenciales, facturación y límites.
3. Desarrollar el adaptador de investigación.
4. Normalizar respuestas, referencias y citas.
5. Integrar resultados con Slow, memoria y verificación.
6. **Resultado:** investigación empresarial con fuentes externas trazables.

## 44. Exa

**API nativa + MCP**

1. Crear una cuenta de desarrollador.
2. Generar la API key y configurar cuotas.
3. Integrar búsqueda semántica y recuperación documental.
4. Normalizar fuentes, resultados y metadatos.
5. Vincular con prospección, investigación y RAG.
6. **Resultado:** descubrimiento inteligente de empresas, contenidos y fuentes.

## 45. Tavily

**API nativa + MCP**

1. Crear una cuenta y generar la API key.
2. Configurar presupuesto y límites.
3. Integrar capacidades de búsqueda y extracción.
4. Normalizar resultados y referencias.
5. Conectar con el runtime de investigación.
6. **Resultado:** acceso a información web para los procesos cognitivos de Agntia.

## 46. Firecrawl

**API nativa + MCP**

1. Crear una cuenta o evaluar su instalación autogestionada.
2. Configurar credenciales y límites de extracción.
3. Integrar scraping, crawling y recuperación estructurada.
4. Normalizar textos, enlaces y metadatos.
5. Incorporar deduplicación, indexación y políticas de acceso.
6. **Resultado:** adquisición documental para RAG, prospección y análisis web.

## 47. ElevenLabs

**SDK + API nativa**

1. Crear o configurar la cuenta corporativa.
2. Registrar voces autorizadas de los personajes profesionales.
3. Integrar generación de voz y streaming.
4. Asociar voces, idiomas y estilos con las identidades FRACTAL.
5. Conectar audio con Fast, IAMOTION y la interfaz conversacional.
6. **Resultado:** LAIA, Antonio, Marcos y los demás personajes pueden comunicar mediante sus propias voces.

## 48. OpenAI

**SDK + API nativa**

1. Configurar organización, proyectos y credenciales de servicio.
2. Establecer presupuestos, límites y permisos por entorno.
3. Integrar modelos mediante el adaptador canónico de proveedores LLM.
4. Incorporar capacidades de razonamiento, embeddings, imágenes y audio.
5. Conectar consumo, evaluación, routing y observabilidad al runtime.
6. **Resultado:** capacidades cognitivas y generativas disponibles transversalmente en AgntiaPro.

# BLOQUE I — Custom MCP

## 49. Servidores MCP personalizados

Esta es la conexión adicional que aparece arriba a la derecha de tu captura.

1. Implementar un cliente MCP universal en el repositorio `agente`.
2. Admitir los transportes compatibles, autenticación y configuración de servidores.
3. Crear un registro de servidores autorizados por plataforma y tenant.
4. Descubrir herramientas y convertir sus esquemas a contratos canónicos.
5. Someter cada ejecución a permisos, validación, límites y auditoría.
6. **Resultado:** conectar nuevos proveedores MCP sin reconstruir el runtime.

Aquí también puedes conectar las capacidades que desarrolles en tus propios repositorios hijos, aunque MCP sería una de las posibles interfaces, no un requisito obligatorio para comunicar repositorios.

# Orden de ejecución de la campaña

Yo no implementaría las 48 integraciones de manera secuencial. Construiría primero la infraestructura horizontal y después activaría paquetes funcionales.

| Fase | Nombre | Integraciones | Alcance |
|---|---|---:|---|
| 01 | Integration Foundation | — | Composio, SDK, APIs, MCP, OAuth, conexiones, registro y seguridad. |
| 02 | Infraestructura de metaadministración | 4 | GitHub, Vercel, Supabase y Sentry. |
| 03 | Google y productividad empresarial | 5 | Gmail, Calendar, Drive, Docs y Sheets. |
| 04 | Cognición e investigación | 6 | OpenAI, ElevenLabs, Firecrawl, Tavily, Exa y Perplexity. |
| 05 | Finanzas y comercio | 5 | Stripe, Square, QuickBooks, Brex y Gumroad. |
| 06 | Marketing y analítica | 6 | Google Ads, Meta Ads, Analytics, PostHog, Mixpanel y Amplitude. |
| 07 | CRM y atención al cliente | 6 | HubSpot, Salesforce, Attio, Pipedrive, Zendesk e Intercom. |
| 08 | Comunicación, proyectos e ingeniería | 11 | Slack, Outlook, Discord, Teams, Zoom, Linear, GitLab, Notion, Asana, ClickUp y Airtable. |
| 09 | Archivos y diseño | 5 | OneDrive, Dropbox, Box, SharePoint y Canva. |
| 10 | Certificación transversal | — | Pruebas end-to-end, dogfooding, seguridad, revocación y evidencias. |

# Checklist de las 48 integraciones

Este inventario puede servir como control inicial de la campaña. Marca cada proveedor cuando haya superado sus seis pasos, no simplemente cuando tengas una API key.

## Ingeniería

- [ ] GitHub
- [ ] GitLab
- [ ] Linear
- [ ] Sentry
- [ ] Supabase
- [ ] Vercel
- [ ] PostHog

## Comunicación

- [ ] Gmail
- [ ] Google Calendar
- [ ] Slack
- [ ] Outlook
- [ ] Discord
- [ ] Microsoft Teams
- [ ] Zoom

## Documentación

- [ ] Notion
- [ ] Google Docs
- [ ] Google Sheets
- [ ] Airtable
- [ ] Asana
- [ ] ClickUp

## Archivos y diseño

- [ ] Google Drive
- [ ] Dropbox
- [ ] OneDrive
- [ ] Box
- [ ] SharePoint
- [ ] Canva

## Ventas y soporte

- [ ] HubSpot
- [ ] Salesforce
- [ ] Attio
- [ ] Pipedrive
- [ ] Zendesk
- [ ] Intercom

## Finanzas

- [ ] Stripe
- [ ] Square
- [ ] QuickBooks
- [ ] Brex
- [ ] Gumroad

## Marketing

- [ ] Google Analytics
- [ ] Mixpanel
- [ ] Amplitude
- [ ] Google Ads
- [ ] Meta Ads

## Inteligencia artificial

- [ ] Perplexity AI
- [ ] Exa
- [ ] Tavily
- [ ] Firecrawl
- [ ] ElevenLabs
- [ ] OpenAI

# Criterio de certificación GO/NO_GO

Una integración no estará terminada simplemente porque el proveedor figure como conectado.

| Gate | Condición de aceptación |
|---|---|
| G01 | Autenticación funcional |
| G02 | Identificación inequívoca de tenant y cuenta |
| G03 | Capacidades registradas en el kernel |
| G04 | Lectura real de datos autorizados |
| G05 | Escritura y ejecución cuando procedan |
| G06 | Ingesta de datos en ontologías canónicas |
| G07 | Eventos, sincronización y actualización |
| G08 | Auditoría y recibos de ejecución |
| G09 | Revocación, expiración y reconexión |
| G10 | Límites, costes y reintentos |
| G11 | Representación en los workspaces correspondientes |
| G12 | Prueba end-to-end con una empresa real |

# Cómo encaja con tus campañas actuales

| Campaña | Responsabilidad |
|---|---|
| AGNTES | Identidades, responsabilidades y capacidades profesionales |
| VIVA | Observabilidad, evidencias y expediente cognitivo |
| CODE | Ingeniería, repositorios, despliegues y automatización técnica |
| DOGFOODING | Validación empresarial de los procesos reales |
| TRAINING | Memoria, conocimiento y evolución profesional |
| INTEGRATIONS | Conectividad, cuentas, proveedores, datos y capacidades externas |

Propuesta original de rama futura: `campaign/integrations-foundation`.

Y la dividiría en dos planos:

**AGNTIA META INTEGRATIONS**

Tu infraestructura administrativa, aprovisionamiento de cuentas, gestión de servicios, proveedores, costes, SDK, APIs, MCP y credenciales corporativas.

**AGNTIA TENANT INTEGRATIONS**

Las conexiones que cada empresa activa desde su espacio, utilizando Composio preferentemente y ampliando mediante integraciones nativas cuando sea necesario.

No se ha certificado individualmente la cobertura de permisos y endpoints de las 48 aplicaciones ni qué porcentaje de estos pasos está implementado en código.

En definitiva, no se trata de copiar el catálogo de Freebuff. Se trata de convertir esas 48 aplicaciones en **48 fuentes de datos y capacidades empresariales que alimenten transversalmente todo AgntiaPro**, manteniendo la autoridad en tu kernel y la ejecución en tu runtime.

---

## Anexo de ubicación y relación con DOGFOODING (2026-12-02)

Este catálogo conserva las 49 miniguías completas de la conversación, el orden propuesto, checklist y gates. Se convierte la presentación interactiva a Markdown estático. Es un anexo de preparación, no una nueva campaña aprobada, ni una condición de lanzar las 48 integraciones antes del primer cliente. No autoriza ejecución, contratación, cambios de código, merge ni deploy.

Fuentes de la rama DOGFOODING:
- [Aplicaciones empresariales](Aplicaciones%20empresariales.md): selección por utilidad inmediata, coste, facilidad de prueba, exportabilidad y permisos; conserva Stripe, Composio, Airtable, Buffer, Slack, Notion, Google y Meta como inventario inicial.
- [Infraestructura y costes](Infraestructura%20y%20costes.md): GitHub, Fly.io, Cloudflare, Vercel, Neon y Doppler; presupuesto piloto, crédito GCP pendiente de comprobar y coste por empresa examinada y auditoría útil.
- [Crear nuestros productos](../Construir%20nuestra%20empresa/Crear%20nuestros%20productos.md): auditoría personalizada gratuita, intervención de entrada, upsell e implantación integral; referencia de onboarding 1500 EUR y suscripción desde 1000 EUR/mes.
- [Encontrar oportunidades](../Lanzar%20nuestra%20empresa/Encontrar%20oportunidades.md): nichos, empresas con web o bot mejorables, GBP y redes; Maps/Places y modelos gratuitos cuando disponibles.
- [Crear auditorías personalizadas](../Lanzar%20nuestra%20empresa/Crear%20auditor%C3%ADas%20personalizadas.md): evidencia pública, auditoría útil, página individual y revisión de veracidad.
- [Preparar campañas comerciales](../Lanzar%20nuestra%20empresa/Preparar%20campa%C3%B1as%20comerciales.md): email/WhatsApp, freebie, segmentación, copy, cumplimiento, revisión y medición.
- [Conseguir primeros clientes](../Lanzar%20nuestra%20empresa/Conseguir%20primeros%20clientes.md): objetivo 10 clientes; vender primero intervención y después AgntiaPro.
- [Preparar canal de colaboradores](../Lanzar%20nuestra%20empresa/Preparar%20canal%20de%20colaboradores.md): evaluar digitalizadores Red.es tras pruebas y objetivo de participantes Android, cifras pendientes de verificar.

La prioridad de lanzamiento se decidirá por los recorridos reales anteriores, no por el número de proveedores conectados. V1 y V2 son perspectivas de los mismos datos. Slow propone → Kernel valida → Runtime ejecuta → Fast comunica. Los profesionales representan el trabajo, no ejecutan por sí mismos. No duplicar registros ni fingir estados de conexión.
