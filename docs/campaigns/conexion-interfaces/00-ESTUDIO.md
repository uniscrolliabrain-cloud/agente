# Conexión real de las interfaces — estudio previo

Fecha: 2026-12-08. Base: `main` = `ffe920a7`. Solo análisis; no cambia código.
Objetivo: que cada interfaz muestre y opere los datos reales de la empresa activa sin saltarse la arquitectura (Slow propone, Kernel autoriza, Runtime ejecuta, Fast comunica) y con multiempresa estricta, conservando la demo pública del navegador.

## 1. Estado actual comprobado

| Hecho | Dónde | Consecuencia |
|---|---|---|
| Todo build publicado es "sintético": `isSyntheticWorkspace()` devuelve `true` y `apiFetch` desvía las llamadas a `demo/router.ts`. | `apps/web/src/api/client.ts` (`isSyntheticWorkspace`, `apiFetch`) | Una sesión real en cualquiera de tus empresas ve datos de demo. |
| Solo llegan al backend: login (`/api/auth/me`), lectura piloto de WhatsApp y Agntia Code. | `apiFetch` (`authOnly`, `waRead`, `code`) | El resto de espacios no consulta nada real. |
| WhatsApp real está atado al tenant `agntia-demo` **y** al email del fundador. | `App.tsx` (`current === "whatsapp"`) | En tus tres empresas WhatsApp siempre es demo. |
| No hay selector de empresa; nadie llama a `/api/auth/switch-tenant`. | `apps/web/src` | No se puede cambiar de empresa desde la interfaz. |
| `switch-tenant` en `main` exige la "empresa primaria" antigua. Corregido en `campaign/core-02-identidad` (no fusionado). | `auth-routes.ts` | Con varias empresas, el cambio puede fallar o dar 403 en la petición siguiente. |
| La mayoría de espacios no tienen capa de datos: son componentes con los datos escritos dentro. | `workspaces/{tasks-automations-v1,team-v1,analytics-v1,cartera-v1,knowledge-v1,documents-explorer,formation-v4,apps-launcher,business-command-studio,company-v2,observability-v1}` | Conectarlos exige primero separar presentación y datos. |
| Conectados de verdad o casi: Centro de Mando (`/api/company`, `/api/actions/*`), Chat (Cognition V2 y personas), Code, piloto WhatsApp. | — | Son el patrón a imitar. |
| Las correcciones del core (aspectos 01–05) están en ramas apiladas, no en `main`. Fusionan limpio con `main` (1522 tests, solo 8 fallos de entorno). | `campaign/core-0[1-5]-*` | Conectar sobre `main` sin ellas es conectar sobre el core con defectos conocidos. |
| El sistema de aprobaciones (`ActionService`) admite `email.send`, `calendar.*` y `drive.*`. WhatsApp tiene su propio circuito gobernado por empresa: borrador → revisión → envío (`/api/whatsapp/drafts`, `/drafts/:id/send`, `WHATSAPP_OUTBOUND_ENABLED`). | `packages/domain/src/index.ts`, `whatsapp-routes.ts` | Responder por WhatsApp desde la interfaz es conectar ese circuito existente, no crear uno nuevo. |

## 2. Reglas de conexión (no negociables)

1. **El servidor decide la empresa.** La interfaz nunca filtra por tenant ni manda un tenant inventado: usa el de la sesión, el servidor lo valida (membership fresca, empresa activa, usuario activo) y responde solo con datos de esa empresa.
2. **Sesión demo ⇒ datos de demo; sesión real ⇒ nunca datos de demo.** En una empresa real, un espacio aún no conectado muestra un estado honesto («Todavía no conectado»), no ejemplos mezclados con tus datos.
3. **Leer** = proyección autorizada del servidor, sin LLM. Una lista de tareas, una ficha o un KPI salen de rutas convencionales con `tenantAccess`/PDP.
4. **Cambiar datos internos** (crear una tarea, editar una ficha, mover una columna) = servicio nativo existente con autorización, control de concurrencia (CAS/`If-Match`) y auditoría. Nunca escritura directa desde una ruta de pantalla.
5. **Efectos externos** (enviar correo, WhatsApp, crear un evento, mover un fichero de Drive) = propuesta → aprobación humana con su hash → runtime → recibo. La interfaz muestra el estado real: preparada, aprobada, enviada confirmada o resultado incierto. Nunca «enviado» sin recibo.
6. **Trabajo de varios pasos** = SOP o tarea gobernada (`createTask`) que ejecuta el worker; la interfaz muestra estado, espera de dato humano y aprobaciones, y no orquesta pasos por su cuenta.
7. **LAIA y los profesionales proponen, no ejecutan.** Lo que hoy se ve como «LAIA propone» debe venir de una propuesta real (Slow o SOP) y resolverse con los mismos botones de aprobar/revisar que pasan por el Kernel. El chat comunica; no es un atajo de ejecución.
8. **Comandos de un workspace** = puerto gobernado (`executeGovernedCommand`, montado en `campaign/core-01`) con un mapa cerrado comando → capability con ejecutor real. Nunca `module.handle` directo.
9. **Sin datos, no se inventan.** Si el backend no tiene la fuente (por ejemplo, ingresos sin integración contable), el espacio lo dice; no se calcula un KPI ficticio.

## 3. Arquitectura en el frontend

- **Decisión por sesión, no global.** Sustituir `isSyntheticWorkspace()` por: sesión demo → `demo/router`; sesión real → API real. Mantener la demo pública intacta.
- **Registro de espacios conectados** (`connectedSpaces`): un espacio pasa a real cuando su capa de datos está terminada y probada. En sesión real, un espacio fuera del registro muestra el estado «no conectado».
- **Una capa de datos por espacio** (`useTareasData`, `useEquipoData`…) con la misma forma que hoy consumen los componentes. Los datos escritos dentro de cada componente se mueven a fixtures de la demo; el componente solo pinta lo que le da la capa.
- **Selector de empresa** en la cabecera: lista tus memberships (`/api/auth/me` o `/api/company`), llama a `switch-tenant`, guarda el token nuevo y limpia todas las cachés de la sesión anterior (la revisión de sesión de `client.ts` ya lo permite).
- **WhatsApp por empresa**: el piloto deja de depender de `agntia-demo` + email; pasa a la conexión de WhatsApp de la empresa activa (`/api/whatsapp/connection` por tenant).
- **Estados comunes**: cargando, vacío, sin conectar, sin permiso (403), servicio no disponible (503), resultado incierto. Un solo juego de componentes para todos los espacios.

## 4. Mapa espacio por espacio

Leyenda de backend: **existe** = rutas y servicio reales; **parcial** = hay base pero falta proyección o flujo; **falta** = hay que construirlo.

| Espacio | Funcionalidades visibles hoy | Backend disponible | Qué falta |
|---|---|---|---|
| **Centro de Mando** | briefing, KPIs, prioridades, aprobaciones, abrir tarea, añadir persona/agente | **existe**: `/api/company`, `/api/actions/*`, `/api/company/members`, personas | «Ver qué hizo» con evidencia real (journal/receipts); briefing desde cognición en vez de plantilla |
| **Tareas** | kanban, timeline, calendario, mi trabajo, crear tarea, aprobar/revisar, automatizaciones (lienzo de nodos: webhook, horario, evento, agente, SOP, condición, API, aprobación, espera, evidencia) | **parcial**: tareas (`/api/agent/tasks`, control, input, reasignar, escalar), aprobaciones, SOPs (`/api/sops`, triggers) | proyección de tareas por columnas y responsable; calendario desde agenda real; **lienzo de automatizaciones = Pattern Factory** (borrador → revisión → publicación → activación, aspecto 05 P0 B): es el mayor bloque a construir |
| **WhatsApp / Comunicaciones** | bandeja, filtros (LAIA/humanos), aprobar borrador, reglas, pausar LAIA, contexto del cliente; pestañas Llamadas/SMS y Slack | **parcial**: webhook entrante real, bandeja, borradores; conexión hoy atada a `agntia-demo` | conexión por empresa (hecho en `conexion/base`); **conectar en la interfaz el circuito de borradores y envío existente**; reglas y pausa de LAIA como configuración real; Llamadas/SMS y Slack **faltan** |
| **Documentos** | árbol Empresa/Equipo/Agentes/Proyectos/Clientes/SOPs, subir, buscar, recientes, favoritos, compartidos, papelera | **parcial**: `/api/files`, `/api/drive/*`, `/api/rag/*` | modelo de carpetas por empresa, favoritos, compartidos y papelera; indexado RAG con el flujo corregido del aspecto 11 |
| **Conocimiento** | páginas y cuadernos tipo Notion, mapa, actividad, áreas, preguntar a LAIA | **parcial**: memorias, RAG, cards de Cognition V2 | editor de páginas y cuadernos con persistencia y revisiones; mapa desde el grafo cognitivo; distinguir canon, memoria y documento (aspecto 09) |
| **Cartera** | buscador, filtros cliente/proyecto/lead/campaña/propuesta/factura/contrato/soporte, destacado, mi lista | **parcial**: grafo de negocio (`/api/business/entities`, relaciones), proyectos, leads | proyección unificada de cartera por empresa; facturas y contratos dependen de integraciones; «Mi lista» por usuario |
| **Equipo** | miembros humanos y agentes, filtros, añadir miembro | **existe/parcial**: miembros de empresa, personas instaladas, activación de actores | departamento/rol/estado reales; las seis vistas profesionales (aspecto 13); no presentar métricas inventadas (`uptime`) |
| **Analítica** | visión general, finanzas, comercial, marketing, clientes, operaciones, equipo, agentes IA, dirección | **parcial**: `/api/analytics/overview`, métricas internas | KPIs de negocio necesitan fuentes (contabilidad, CRM); hasta entonces solo métricas operativas propias (tareas, aprobaciones, agentes) |
| **Chat** | conversación, profesionales, adjuntar, voz, SOPs de Mi empresa | **existe**: Cognition V2, personas por empresa | botón «SOPs de Mi empresa» sin conectar; paso de petición a trabajo gobernado (aspecto 07) |
| **Estudio · Demo** | kanban, grafo, digital twin, empresa 360°, timeline, Game Master | **parcial**: grafo de negocio y tareas | Game Master y «reiniciar escenario» son de demo por naturaleza; la vista real reutiliza Tareas y Cartera |
| **Apps** | lanzador de espacios | **existe**: `/api/workspaces` | mostrar solo los espacios instalados y activos en la empresa |
| **Formación** | lecciones, biblioteca, guardar | **falta** (contenido) | decidir si es contenido curado común (puede ser estático legítimo) o por empresa; «guardar en mi biblioteca» necesita persistencia por usuario |
| **Mi Empresa** | estudio de compilación de la empresa | **parcial**: provisión, publicación y activación (aspecto 12) | conectar con el compilador real; es el otro gran bloque |
| **Observabilidad** | salud, métricas, incidentes | **parcial**: health, métricas, observer | proyección por empresa y sin datos simulados |
| **Code** | chat de código | **existe** | — |

## 5. Orden propuesto

1. ~~Fusionar en `main` las campañas del core 01–05~~ — hecho (`15521cdf`).
2. **Base de conexión** — hecho en la rama `conexion/base` (`fda5c1d1`), pendiente de fusionar: decisión por sesión, registro de espacios conectados, estados comunes, selector de empresa, WhatsApp por empresa. Gate: con tu cuenta, cambiar entre `agntia-demo` y las tres empresas muestra en cada espacio conectado solo sus datos; los no conectados dicen «no conectado»; la demo pública sigue igual.
3. **Espacios con backend existente**, uno por rama: Centro de Mando (completar), Equipo, Apps, Chat (SOPs).
4. **Espacios con backend parcial**: Tareas (sin lienzo), Documentos, Cartera, WhatsApp con `whatsapp.send` gobernado, Analítica operativa, Observabilidad.
5. **Grandes construcciones**: lienzo de automatizaciones sobre Pattern Factory, editor de Conocimiento, Mi Empresa sobre el compilador, Llamadas/SMS y Slack.

Cada espacio se cierra con: capa de datos real, demo intacta, pruebas con dos empresas con IDs coincidentes (sin fugas), estado de error visible, y ninguna acción con efecto fuera del circuito propuesta → aprobación → recibo.

## 6. Decisiones del fundador (2026-12-08)

1. **Core 01–05 en `main`: sí.** Fusionado en `15521cdf` (typecheck servidor y web, 1522 tests con solo los 8 fallos de entorno, Cognition V2 66/66, build web). core-06 a core-09 quedan para verificar aparte.
2. **Formación: contenido común por ahora**; más adelante, por empresa. La capa de datos debe aceptar después un origen por tenant sin rehacer la interfaz.
3. **Llamadas/SMS y Slack: «en construcción»** en sesión real, sin datos de ejemplo.
4. **Analítica: solo métricas operativas propias** (tareas, aprobaciones, agentes, actividad) hasta conectar contabilidad y CRM; los paneles de negocio sin fuente muestran que falta la integración.
