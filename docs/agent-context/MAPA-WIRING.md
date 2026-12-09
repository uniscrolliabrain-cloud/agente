# Mapa del wiring real (main `de7378c3`, 2026-12-09)

> Estado: evidencia fechada. Contrasta cada flecha del diagrama del README con
> el código. Si el código cambia, actualiza este mapa en el mismo cambio.

## 1. Resumen

El repositorio tiene **casi todas las piezas** del concepto, pero están
conectadas en **dos circuitos distintos** que no se tocan:

- **Circuito cognitivo (conectado):** conversación → bus → Slow → card →
  proyección → memorias/grafo → atención → Fast. Funciona en el chat V2.
- **Circuito operativo (conectado, pero por otra puerta):** herramientas del
  chat V1, SOPs y tareas del runtime → `ActionService` (propuesta, aprobación
  humana con hash) → `CapabilityRunner` → recibo → bus.

La flecha que une ambos, **"Slow propone → Kernel autoriza → Runtime
ejecuta"**, **no existe**: Slow solo sabe producir cards, y quien hoy propone
operaciones es el LLM del chat V1 o el del worker, con herramientas.

## 2. Flecha por flecha

| Flecha del README | Estado | Dónde | Cómo |
| --- | --- | --- | --- |
| Humano ↔ Fast | Conectada, **doble** | `agent.ts` `makeRuntime`; `/api/copilotkit/*` en `app.ts` | Si la empresa/persona está en Cognition V2 → `CognitionV2ChatAgent`; si no → `ConversationAgent` (V1) |
| Fast → Bus (interacción registrada) | Conectada en V2 | `cognition/v2/runtime.ts` `chat()`, `human-turns.ts` | Turnos y eventos `cognition.v2.*` en `cognition_v2_events` |
| Bus → Slow | Conectada en V2 | `cognition/v2/slow-observation.ts` → `slow.enqueue` | Cola durable de inferencias (`workers.ts`) |
| Slow ↔ JEV | Conectada | `jev-classifier.ts`, `jev-composition.ts` | Clasificación semántica; sin autoridad |
| **Slow → Kernel (propuestas operativas)** | **No existe** | `packages/domain/src/cognition-v2.ts` `slowOutputSchema` | La salida de Slow es `{title, body, epistemic, evidence, ontology}`: una card. No hay campo de operación |
| Slow → validación → cards/memorias | Conectada | `slow.ts` (`cognition.v2.record.proposed`), `projector.ts`, `memory.ts` | Card propuesta → proyección validada |
| Memorias/grafo → Atención → Fast | Conectada en V2 | `attention.ts`, `context.ts` `prepared()` | Fast recibe contexto preparado |
| Kernel → Runtime | Conectada **sin Slow** | `actions.ts` (`ActionService.propose/decide/dispatch`), `engine/execution/capability-runner.ts` | Quien propone: herramientas V1 (`prepare_*`), `sop-executor.ts`, `tool-executors.ts`, `workspace.ts` |
| Runtime → Bus (recibos) | Conectada | `CapabilityRunner`, `kernel-receipts.ts`, `runtime-outcome.ts` | Recibos y outcomes proyectados a cognición |
| Runtime → capacidades y adaptadores | Parcial | `packages/integrations/src` (Google, Meta WhatsApp, Resend, Vapi, PDF, Maps); `packages/workspaces/*` | Ver §5 |

## 3. Qué es "el kernel" en el código

- La clase `Kernel` (`apps/server/src/kernel/kernel.ts`) es un **registro de
  turnos y pensamientos** (openTurn, thoughtsOf, closeTurn…). No autoriza
  efectos.
- La **autoridad real** está repartida: PEP (`engine/authz/pep.ts`, toda
  petición `/api/*`), PDP + FieldFilter (`engine/authz/`), `ActionService`
  (aprobación humana con hash de revisión), `CapabilityRunner` (claim, PDP,
  recibo) y el puerto de comandos gobernado de workspaces
  (`engine/workspaces/governed-command-*`, mapa cerrado).
- No hay una fachada única "Kernel.authorize(propuesta)". Para el concepto
  final conviene que exista, delegando en esas piezas (no reescribiéndolas).

## 4. Desviaciones respecto al principio "Fast comunica"

- **Chat V1** (`engine/conversation.ts`): ~20 herramientas que el LLM llama
  directamente. Las que tocan el exterior proponen (`prepare_email`,
  `prepare_event`, `prepare_whatsapp` → `ActionService`, con aprobación).
  Pero otras **escriben estado interno sin aprobación**: `delegate_task`
  (crea tarea), `create_goal`, `watch_page` (monitor), `remember_fact`
  (memoria), `create_briefing` (artefacto + memoria).
- **Worker de tareas** (`engine/model.ts` `executeModelTask`): ejecuta un LLM
  con herramientas dentro de la tarea; sus efectos externos también pasan por
  `ActionService`.
- El chat V2 no tiene herramientas: es el camino correcto.

## 5. Capacidades, workspaces y repos hijos

- `packages/workspaces/01..34`: contratos completos (manifest, queries,
  commands, views, events, capabilities) pero **guardan su estado en registros
  propios** (`ws-linear-workitems`…); **no llaman al software real**
  (Linear, Holded…). Son mini-aplicaciones internas, no adaptadores.
- Registro **estático** (`engine/workspaces/registry.ts` importa el barrel del
  paquete): no hay mecanismo para **instalar** un módulo externo (repo hijo).
- Integraciones reales con proveedor: `packages/integrations/src`.
- Los ~20 repos hijos y `@agntia/enterprise-reality` **no están instalados**.
  El lector RC9 (`engine/reality/`) está listo e inerte.
- Vistas dinámicas: existe el resolver (`/api/views/resolve`,
  `RuntimeViewSpec`) y cada módulo declara vistas; es la base de las
  "interfaces servidas dinámicamente".

## 6. Multiempresa

- Store por empresa (`tdb`): skills, SOPs, proyectos, documentos, cartera,
  catálogo de SOPs, tareas del agente, analítica.
- **Store crudo, por usuario**: `/api/threads` (historial de chat) y
  `/api/notifications`, entre otros. El historial de conversaciones de una
  empresa aparece en todas las empresas del mismo usuario (mismo fallo que
  tenía `/api/projects`, corregido en `PROJECTS_TENANT_STORE_V1`).

## 7. Espacios de la web (sesión real)

Conectados con lectura certificada: Centro de mando, Chat, WhatsApp,
Formación, Tareas, Cartera, Documentos, Apps, Analítica y Mi Empresa.
Piloto: Conocimiento y Observabilidad (dependen de Cognition V2 por empresa).
Sin conectar: Equipo, Estudio, Usuarios, Operaciones, Centro de control.
**Ningún espacio escribe**: falta el circuito gobernado de cada escritura.

## 8. ¿Se puede llegar al concepto desde aquí?

Sí, sin reescribir: las piezas difíciles (runtime durable, aprobaciones con
hash, recibos, bus causal, cognición V2, PDP/PEP, contratos de workspace,
resolver de vistas) existen y están probadas. Lo que falta es **unir** y
**retirar caminos paralelos**, en este orden:

1. **Contrato de propuesta operativa de Slow**: ampliar la salida de Slow con
   una propuesta tipada que solo pueda mapear a puertas existentes
   (`ActionService.propose`, comando gobernado de workspace, tarea durable).
2. **Fachada de autoridad** (`Kernel.authorize`) que reciba esa propuesta y
   delegue en PDP + `ActionService` + `CapabilityRunner`. Sin motor nuevo.
3. **Retirar el chat V1** por fases: sus lecturas pasan a contexto preparado;
   sus escrituras (tareas, objetivos, memorias, monitores, briefings) pasan a
   propuestas de Slow.
4. **Escrituras de los espacios** por el mismo circuito (crear tarea,
   proyecto, subir documento, publicar SOP).
5. **Instalación de módulos externos**: registro dinámico de `WorkspaceModule`
   desde paquetes versionados (repos hijos), con puerto de proveedor real en
   lugar del store interno.
6. **Multiempresa restante**: hilos, notificaciones y demás rutas crudas.
