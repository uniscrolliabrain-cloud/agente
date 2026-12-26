# Piezas sueltas del servidor

Revisión del 26-12-2026: 39 archivos de `apps/server/src` que ningún otro importa (aparte de los que arrancan solos en Agntia Code). No se ha borrado nada: retirar necesita el sí del responsable.

## 1. Ya tienen sustituta en marcha: se pueden retirar

| Pieza | Quién lo hace hoy |
|---|---|
| `verification/disagreement` | `events/consumers/verification-disagreement` |
| `engine/notifications-stream` | `notifications-stream` de la raíz, con el usuario comprobado |
| `context/meta-hints-prompt` | `engine/conversation` |
| `events/replay`, `events/snapshot` | `events-routes` (`/replay`) y el observatorio |
| `events/operational-facts` | «¿Qué ha pasado hoy?» en `fichas-contexto` |
| `context/entity-reference` | `todo_de` y las fichas |
| `policy/expression` | `when` de `sop-executor` |
| `actors/professional-profile` | `espacio/perfil` |
| `authz/with-read`, `cognition/v2/business-read` | Las rutas y el runner comprueban el permiso |
| `agents/personas/agenda` | `agenda-routes` |
| `log-reexport`, `middleware/user-header`, `events/exporters/kafka`, `provenance` | Vacías o sin uso |

## 2. A medias y con valor: terminar

| Pieza | Para qué serviría |
|---|---|
| `execution/pattern-drafts`, `execution/pattern-publication` | Lo que se repite se convierte en un procedimiento propuesto. `learning/observer` ya lo apunta; nadie lo enseña |
| `execution/response-edit` y sus cuatro acompañantes | Señalar un trozo de una respuesta y pedir que lo cambie |
| `transversal/briefing/round-plan` | Una ronda con varios profesionales en un mismo turno |
| `cognition/v2/longitudinal/narrative-extraction` | Sacar la historia de una persona o empresa de sus documentos |

## 3. De los paquetes y repositorios hijos: decidir con ellos

`capabilities/{branding-source,branding-vertical,child-bindings,professional-sops,professional-templates,vm-skill-package}`, `skills/professional-skills`, `agents/personas/organization-instances`, `security-v2/{cognition-adapter,event-relay}`, `voice-v2/{fast-adapter,media-lifecycle}`, `reality/reader`, `audit-trail/service`, `whatsapp-pilot-provision`.

## Datos que se leían y nadie escribía

| Dato | Estado |
|---|---|
| `agent-roles`, `authority-rules`, `triggers` | Ya los escribe el propietario al encender la captura de conocimiento (PR #239) |
| `reaction-rules`, `ontology-approval-revocations`, `domain-publications` | Vacío es correcto: valen las reglas de fábrica, no hay nada revocado y solo se usa en modo gobernado |
| `procedures` | Falta. Lo necesita Slow para proponer un procedimiento. Depende de cargar las recetas en producción |
| `runtime-checkpoints` | Al revés: se escribe y nadie lo lee |
| `human-professional-profiles` | Se va con su pieza (grupo 1) |
