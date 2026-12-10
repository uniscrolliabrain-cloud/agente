# Mapa del wiring real (main `de7378c3`, 2026-12-09)

> Estado: evidencia fechada. Contrasta cada flecha del diagrama del README con
> el código. Si el código cambia, actualiza este mapa en el mismo cambio.

## 1. Resumen

El repositorio tiene **casi todas las piezas** del concepto, pero están
conectadas en **dos circuitos distintos** que no se tocan:

- **Circuito cognitivo (construido, sin encender):** conversación → bus → Slow → card →
  proyección → memorias/grafo → atención → Fast. En el chat V2 funciona el tramo final (contexto → Fast); el arranque (turno → Slow) no está encendido.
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
| Bus → Slow | **Construida, sin encender** (corregido 2026-12-09) | `cognition/v2/slow-observation.ts` (`SlowObservationBridge`, nadie lo instancia) → `slow.enqueue` | Slow solo se encola desde `POST /api/cognition-v2/slow`, sin cliente. Ver `docs/inventario/03` |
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

## 5. La cadena del founder: empresa → SOPs → capacidades

Modelo (founder, 2026-12-09): **definir bien qué hace una empresa, quién, cómo
y cuándo** (ontologías, taxonomías, relaciones, eventos, permisos), convertirlo
en **SOPs deterministas** (a veces con pasos LLM) y ejecutarlos con
**capacidades que se desarrollan en los repos hijos y llegan al padre**.
Los 34 workspaces de `packages/workspaces` son espacios de negocio del
producto (contratos de UI/negocio), **no** tienen relación con los repos hijos.

| Eslabón | Qué existe | Dónde | Qué falta |
| --- | --- | --- | --- |
| Definición de la empresa | Perfil comercial (oferta, ICP, precios, pipeline), equipo y personas | `clientes/<tenant>/agency.json`, `team.json`, `personas/` | Un único artefacto con quién/qué/cuándo, eventos y permisos de la empresa |
| Ontología, taxonomías, relaciones | Esquemas y una **publicación de dominio por empresa** (ontología, entidades, relaciones, léxico, bundle de capacidades) | `packages/domain/src/ontology*.ts`, `taxonomy.ts`, `business-*.ts`; `engine/capabilities/domain-publication.ts` | Se publica con scripts offline (`scripts/lib/viva-domain-publication.ts`), no desde el producto |
| Estados y eventos | Máquinas de estado y bus tipado | `engine/state-machines.ts`, `engine/events/` | Eventos de negocio declarados por empresa |
| Permisos | Roles por empresa, PDP | `engine/authz/tenant-permissions.ts`, `policies.ts` | Derivarlos de la definición de la empresa |
| SOPs | Esquema, ejecutor durable con aprobación y recibos, disparadores (manual, API, cron, email), paso `llm_generate` | `packages/domain/src/sop.ts`, `engine/sop-executor.ts`, `engine/sop-triggers.ts`, `clientes/<t>/sops.ts` | **El tipo de paso es una lista cerrada de 17 herramientas**: un SOP no puede usar una capacidad nueva sin cambiar el código. Los SOPs se escriben a mano en TS, no se compilan desde la definición |
| Capacidades | Contrato completo (entradas, salidas, riesgo, efectos, permisos, idempotencia, aprobación), registro, ejecutor con claim+PDP+recibo, selección por empresa (`tenantCapabilityBundle`) | `packages/domain/src/capability.ts`, `engine/capabilities/registry.ts`, `bootstrap.ts`, `engine/execution/capability-runner.ts` | **Registro estático** (`bootstrap.ts`): no hay forma de instalar una capacidad desde un repo hijo (paquete versionado + contrato + ejecutor) |
| Plan de trabajo transitorio | Paquete `@agntia/enterprise-reality` (solo lectura) | repo `agntiapro-tenant`; lector `engine/reality/` | Instalación (credencial del repo privado) |

Integraciones con proveedor real que ya existen: `packages/integrations/src`
(Google, Meta WhatsApp, Resend, Vapi, PDF, Maps).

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

Sí, sin reescribir el motor: runtime durable, aprobaciones con hash, recibos,
bus causal, cognición V2, PDP/PEP, contrato de capacidad, ejecutor de SOPs y
publicación de dominio existen y están probados. Falta unirlos y retirar lo
paralelo:

1. **Borrar el chat V1 entero** (`engine/conversation.ts` y su enrutado en
   `agent.ts`). Todo el chat pasa por Cognition V2; lo que V1 hacía con
   herramientas pasa a ser contexto (lecturas) o propuestas (escrituras).
2. **Contrato de propuesta operativa de Slow** y **fachada de autoridad**
   (`Kernel.authorize`) que delegue en PDP + `ActionService` +
   `CapabilityRunner`. Lo único que Slow puede proponer: lanzar un SOP
   publicado, una capacidad del bundle de la empresa o una acción con
   aprobación.
3. **Definición de empresa como artefacto compilable** (quién, qué, cuándo,
   ontología, taxonomías, relaciones, eventos, permisos) que se publica con
   la publicación de dominio existente, desde el producto y no solo desde
   scripts.
4. **SOPs que referencian capacidades del registro** en vez de la lista
   cerrada de 17 herramientas (las 17 pasan a ser capacidades registradas).
5. **Instalación de capacidades desde repos hijos**: paquete versionado que
   exporta contratos `CapabilityContract` + ejecutores; el padre los registra,
   la empresa los activa en su bundle y el PDP/`CapabilityRunner` los gobierna.
6. **Escrituras de los espacios** y **multiempresa restante** (hilos,
   notificaciones) por el mismo circuito.
