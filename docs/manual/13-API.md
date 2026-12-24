# API y contratos

El servidor utiliza Hono. La composición de rutas está en `apps/server/src/app.ts`; los esquemas se encuentran en cada módulo y en `packages/domain/src`. Esta guía es una orientación, no una especificación OpenAPI exhaustiva ni una promesa de estabilidad de todos los endpoints.

## Grupos de rutas montados en el código

| Ruta base | Dominio |
|---|---|
| /api/auth | Identidad y sesión |
| /api/operations | Propuestas y decisiones |
| /api/company | Empresa |
| /api/agent-personas | Profesionales y contexto |
| /api/assignments | Asignaciones |
| /api/sops | Procedimientos |
| /api/events | Acontecimientos |
| /api/rag | Recuperación |
| /api/threads | Conversaciones |
| /api/transversal | Entregas de encargos y mensajes entre personas (solo con TRANSVERSAL_V3) |
| /api/documents | Lectura documental |
| /api/computer | Computer |
| /api/views, /api/workspaces | Representación e interacción |

El montaje de algunos grupos es condicional. La autenticación, alcance y permisos se verifican por cada operación.

## Vistas en la conversación

- `GET /api/chat-views?conversacion=` devuelve `views` (lo enseñado, con el mensaje al que respondía y un `ViewEnvelope` con datos de ahora) y `waiting` (lo preparado para la espera: `id`, `version`, `people`, `lead`, `title`, `detail`).
- `GET /api/chat-views/espera/:id?version=` responde `{ vigente }`: si con los registros y permisos de ahora sigue siendo exactamente eso.
- `GET /api/chat-views/espera/:id/vista?version=` devuelve la vista que se abre al tocarla, o 404 si ha cambiado.

Todas son de lectura, usan la empresa y la persona de la sesión, comprueban la pertenencia en cada petición y no se guardan en caché.

## Ejemplo contractual

`POST /api/operations` acepta una propuesta humana con schemaVersion, id, target, input, rationale, evidence, idempotencyKey, executorRoleId y surface. El servidor obtiene tenant y proponente desde sesión; el cuerpo no debe elegirlos. `POST /api/operations/reviews/:reviewId/decide` requiere revision exacta y decision approve o reject. `GET /api/operations/reviews` lista, para quien puede aprobar, las revisiones pendientes y vigentes de su empresa (`limit` hasta 25 y cursor `cursorUpdatedAt` más `cursorId`); una página puede venir vacía y tener `nextCursor`. `GET /api/operations/reviews/:reviewId` devuelve el estado y, mientras siga pendiente, la misma vista en `review`. Ninguna incluye la entrada propuesta: son metadatos, no contenido suficiente para aprobar de forma informada. Consultar `engine/authority/routes.ts` para campos y validación vigentes.

Tratar denegación, revisión pendiente, admisión y efecto como conceptos distintos. No inventar endpoints GET ni deducir una API de un componente visual. Validar payload y respuesta, conservar correlación y respetar paginación y cancelación cuando estén definidos.

## Contrato de decisión operativa

La [implementación HTTP](../../apps/server/src/engine/authority/routes.ts) emplea objetos estrictos. Sin propietario autenticado responde 401; sin contexto de tenant y actor responde 403. El servidor añade tenant, proponente humano, fecha y autoridad none. La versión 2 es necesaria cuando se declara executorRoleId. El objetivo admite un SOP con identificador y versión, o una capacidad con identificador y digest de contrato.

El [contrato C5](../../packages/domain/src/operation-proposal.ts) distingue:

| status | Campos específicos |
|---|---|
| accepted | receiptId y taskId opcional |
| pending_approval | reviewId y revision |
| denied | reason |

Las tres variantes incluyen proposalId. Accepted es admisión, no confirmación del efecto externo. La decisión de revisión recibe un hash hexadecimal de 64 caracteres y approve o reject. No se debe fabricar un hash de revisión ni reutilizarlo para contenido distinto.

## Consumo y compatibilidad

Un cliente debe resolver la sesión vigente, tratar las respuestas como datos validados y cancelar lecturas obsoletas cuando cambia el contexto. Una lista parcial no equivale a un inventario completo. Los cursores y revisiones deben interpretarse según su esquema, sin reconstruirlos por suposición.

La interfaz debe distinguir errores de autenticación, autorización, contrato, concurrencia, disponibilidad y resultado incierto. Los códigos HTTP y estructuras concretas se consultan en el módulo de rutas correspondiente; no todos los grupos comparten exactamente el mismo formato de error.

Las operaciones con efectos no deben repetirse automáticamente al perder una respuesta. La compatibilidad de una versión debe verificarse tanto en el productor como en sus consumidores. Véase [Kernel](07-KERNEL.md) y [Runtime](08-RUNTIME.md).

## Observación administrativa

El módulo `engine/observation/routes.ts` contempla `GET /api/observation/census` (from, until, format json o md), `GET /api/observation/reports`, `POST /api/observation/reports/:id/runs`, `GET /api/observation/reports/runs` y `GET /api/observation/reports/runs/:runId`. La sesión fija la empresa; el middleware exige actor humano con membership y permiso `tenant.admin`. El censo utiliza por defecto un intervalo de treinta días. El listado de ejecuciones está limitado a 100 registros en el código consultado; no debe interpretarse como histórico exhaustivo. La generación puede persistir un informe y proponer una tarjeta; no equivale a una mera lectura. Revisar [Operaciones](14-OPERACIONES.md) para contexto de despliegue.


## Grafo y deliberación

- `POST /api/cognition-v2/graphql` consulta vecinos del grafo con el contexto autenticado del actor. Admite una consulta de raíz por petición, profundidad máxima de tres y campos de lectura acotados.
- `POST /api/cognition-v2/slow/:id/submit` remite borradores persistidos a revisión. Recibe `threadId`, `runId` e `inputEventId`. El servidor obtiene el actor de la sesión, el rol del vínculo configurado y las propuestas del trabajo. La respuesta contiene las decisiones de revisión.
