# MT07 — Interfaces, chat transversal, contexto situacional y multimodalidad

**Base inspeccionada:** `main`, commit [0ce7b12e](https://github.com/uniscrolliabrain-cloud/agente/commit/0ce7b12e993649201ec151008286ae35d038cafd).

## 1. El chat transversal ya tiene un controlador compartido

En `apps/web/src/App.tsx` existe una única instancia de `useChat()` para la aplicación principal.

El botón flotante, el panel conversacional y el estado de navegación están gestionados desde la misma aplicación.

Los componentes que debemos aprovechar son:

| Componente | Responsabilidad existente |
|---|---|
| `App.tsx` | Coordinación global |
| `useChat.ts` | Estado y comunicación conversacional |
| `ChatPanel.tsx` | Superficie principal |
| `ChatPanelUX.tsx` | Experiencia conversacional V2 |
| `ChatComposerUX.tsx` | Composición de mensajes |
| `ContextualPanel.tsx` | Panel contextual |
| `WorkspaceShell.tsx` | Contenedor de workspaces |
| `useViewResolver.ts` | Resolución de vistas |
| `PersonaSelector.tsx` | Selección profesional |

No necesitamos construir otro chat transversal. Hay que completar las conexiones entre estos componentes y el backend existente.

## 2. He localizado una discontinuidad real entre navegación y conversación

En [`App.tsx`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/web/src/App.tsx#L194), el chat ya dispone de una función para comunicar la intención del usuario al sistema de resolución de vistas.

```typescript
handleResolveView(intent, messageId, threadId)
```

Esta función utiliza `useViewResolver()`.

Sin embargo, la comunicación funciona principalmente en esta dirección:

**Conversación → resolución de interfaz.**

No he encontrado el recorrido inverso completo:

**Interfaz actual → contexto autorizado → conversación.**

En [`api/chat.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/web/src/api/chat.ts), la petición del chat todavía contiene:

```typescript
context: [],
tools: [],
```

Y el estado transmite el rol y la persona seleccionada, pero no la vista activa ni la entidad que está examinando el usuario.

Esto explica por qué Ana podría desconocer que tienes abierta una campaña concreta, una ficha de cliente o un documento, aunque toda esa información exista en el backend.

No significa que debamos enviar indiscriminadamente el contenido de la pantalla al modelo. Ya existen contratos y lectores autorizados de workspaces que debemos aprovechar.

## 3. El sistema ya dispone de resolución contextual gobernada de interfaces

[`routes/views.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/routes/views.ts) admite los siguientes identificadores:

| Identificador existente | Función |
|---|---|
| `workspaceId` | Workspace |
| `viewId` | Vista concreta |
| `entityId` | Entidad |
| `messageId` | Mensaje relacionado |
| `threadId` | Conversación |
| `intent` | Intención expresada |

Cuando recibe un workspace, utiliza `WorkspaceDispatcher` para ejecutar la consulta correspondiente con un `WorkspaceContext`.

Por tanto, ya existe un recorrido autorizado para resolver los datos que ve el usuario.

Otro hallazgo: `handleResolveView()` envía la intención y las referencias conversacionales, pero no el workspace activo. La ruta actual rechaza utilizar el resolver legacy como fuente acreditada de datos sin ese ámbito.

Tenemos aquí otra conexión que investigar y completar utilizando contratos existentes.

## 4. Voz: ya existe un coordinador que reutiliza Fast

He encontrado una implementación más avanzada de lo que mostraba inicialmente el frontend.

En `engine/voice-v2/` existen:

| Componente | Responsabilidad |
|---|---|
| `coordinator.ts` | Sesiones y turnos de voz |
| `contracts.ts` | Contratos de comunicación |
| `fast-adapter.ts` | Adaptación al Fast existente |
| `media-lifecycle.ts` | Ciclo de vida multimedia |

El coordinador dispone de consentimiento, caducidad, interrupciones, renovación de contexto, cierre de sesión y recibos durables.

Y `CognitionFastVoiceAdapter` invoca directamente:

```typescript
this.runtime.chat(...)
```

Vinculando la conversación de voz al `contextSnapshotId` autorizado.

**No hay que construir una inteligencia conversacional distinta para la voz. Ya existe el adaptador para compartir Fast.**

Sin embargo, las referencias cruzadas de `VoiceTurnCoordinator`, `installVoiceV2` y `CognitionFastVoiceAdapter` conducen fundamentalmente a sus implementaciones y pruebas. Todavía no he acreditado su montaje efectivo en la aplicación principal.

Fuentes: [coordinator.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/voice-v2/coordinator.ts), [fast-adapter.ts](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/voice-v2/fast-adapter.ts).

## 5. Dictado y captura de audio ya existen en el frontend

He encontrado:

| Archivo | Funcionalidad |
|---|---|
| `FloatingDictation.tsx` | Dictado flotante |
| `MobileVoiceButton.tsx` | Captura móvil de audio |
| `speech-recognition.ts` | Reconocimiento de voz |
| `ChatInput.tsx` | Entrada de voz en el chat |
| `ChatComposerUX.tsx` | Dictado en el compositor V2 |

Tenemos, por tanto, componentes de captura en frontend y coordinación de sesiones de voz en backend.

Debemos investigar sus conexiones reales antes de ampliar ninguno de ellos.

## 6. Ya existe un contrato para representar exactamente lo que está viendo el usuario

En [`packages/domain/src/view-envelope.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/packages/domain/src/view-envelope.ts) tenemos `ViewEnvelope`.

Contiene:

| Campo | Información |
|---|---|
| `id` | Identificador de la vista |
| `tenantId` | Empresa |
| `workspaceId` | Workspace |
| `spec` | Representación de la interfaz |
| `provenance` | Procedencia de los datos |
| `freshness` | Vigencia de la información |
| `permissions` | Permisos de visualización y acción |
| `source` | Proveedor y entidad representada |
| `generatedAt` | Momento de generación |

Además, comprueba la coherencia entre origen, workspace, permisos y vigencia.

Este contrato merece conservarse y estudiarse como fuente del contexto situacional. No necesitamos inventar otra representación de las interfaces.

## 7. El lector compartido de información empresarial ya está gobernado

En [`shared-projection.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/workspaces/shared-projection.ts) existe `createWorkspaceSharedProjectionReader()`.

Actualmente permite recuperar campos autorizados de:

- Proyectos.
- Tareas.
- Artefactos.
- Acciones.
- Notificaciones.
- Archivos.

Comprueba la identidad del usuario, su tenant, el workspace, la consulta autorizada y los permisos sobre cada registro y cada campo.

Excluye credenciales, rutas internas de archivos, prompts privados y mensajes sin autorización.

Es una implementación directamente reutilizable para que Fast pueda conocer información empresarial relacionada con la actividad actual del usuario.

## 8. Multimodalidad y archivos adjuntos

He encontrado dos hooks compartidos:

| Hook | Función |
|---|---|
| `useAttachment()` | Gestionar un archivo adjunto |
| `useAttachments()` | Gestionar hasta cinco archivos |

Ambos contemplan estados de carga, disponibilidad, error y cancelación de resultados obsoletos.

Sin embargo, el recorrido del chat convencional transforma el adjunto en una referencia textual antes de transmitirlo.

Todavía no he acreditado que Fast reciba el contenido visual de una imagen adjunta, ni que pueda mostrar automáticamente una imagen generada por el runtime mediante el mismo contrato.

Aquí debemos investigar los mecanismos existentes de almacenamiento, transferencia y representación de artefactos, especialmente los desarrollados para Agntia Code y los workspaces audiovisuales.

## 9. Selección de representaciones

Existe también `RepresentationSelection`, que permite seleccionar representaciones autorizadas de capacidades y actores.

Para un profesional digital verifica:

- `personaId`.
- Identidad publicada.
- Digest del perfil.
- Digest de publicación.
- Revisión de activación.
- Recibo de activación.
- Digest del conocimiento profesional.

La selección puede quedar vinculada a un recibo.

Esto constituye infraestructura existente para presentar correctamente a Ana, LAIA y los demás profesionales según el contexto y la superficie utilizada.

## 10. Pruebas recuperadas

| Prueba | Área |
|---|---|
| `view-resolver.test.ts` | Resolución de interfaces |
| `views-route.test.ts` | Rutas de vistas |
| `workspaces-tenant.test.ts` | Aislamiento |
| `convergence-workspace-shared-read.test.ts` | Lecturas compartidas |
| `convergence-workspace-projection.test.ts` | Proyecciones |
| `cognition-v2-voice.test.ts` | Coordinación de voz |
| `trans03-voice-binding.test.ts` | Vinculación voz-Fast |
| `voice-v2-media-lifecycle.test.ts` | Ciclo multimedia |
| `viva-representation-selection.test.ts` | Selección de representaciones |
| `viva-representation-publication.test.ts` | Publicación |
| `core-09/representation-port.test.ts` | Puerto de representación |
| `mobile-sheet-playwright.mjs` | Chat transversal móvil |

## 11. Balance de MT07

| Infraestructura | Estado encontrado |
|---|---|
| Botón transversal de chat | Implementado |
| Controlador conversacional compartido | Implementado |
| Panel contextual | Implementado |
| Resolución de vistas | Implementada |
| Contrato de contexto de workspace | Implementado |
| ViewEnvelope | Implementado |
| Lectura empresarial autorizada | Implementada |
| Conversación → interfaz | Cableado parcialmente |
| Interfaz → contexto de Fast | Recorrido no localizado |
| Dictado | Implementado |
| Captura de audio | Implementada |
| Coordinador de voz durable | Implementado |
| Adaptador voz-Fast | Implementado |
| Montaje operativo de voz V2 | No acreditado |
| Gestión de adjuntos | Implementada |
| Comprensión visual de adjuntos en Fast | No acreditada |
| Selección de representaciones | Implementada |
| Entrega multimedia dentro del chat | Recorrido no acreditado |

---

**7/9 — Investigación acumulada.**

**MT07 terminado.** Sin cambios de código ni nuevos contratos. No he ejecutado pruebas ni certificado el funcionamiento en producción.

Quedan MT08, investigación de capacidades instaladas, repositorios hijos y conectores; y MT09, reconciliación integral de todos los hallazgos antes de diseñar la campaña en MT10.
