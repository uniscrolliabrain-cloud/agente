# Auditoría independiente Muse — Coherencia transversal de AgntiaPro

Fecha: 2026-12-28. Auditora: Muse. Alcance autorizado por Alfonso ese día: leer el repo entero y escribir únicamente este informe en la rama `Muse`. Sin cambios de código, sin merge, sin PR, sin tocar main.

## 1. Resumen ejecutivo

Respuesta corta a la pregunta final: **parcialmente**. AgntiaPro tiene piezas de nivel alto — puerta de autoridad del kernel fail-closed, Event Bus con append durable e idempotencia gobernada, memoria Cognition V2 bien tipada, portal de fichas sólido — pero el circuito completo conversación → propuesta → autorización → ejecución → receipt de efecto → evento consumido → memoria profesional → recuperación por otro actor **no está cerrado**. Se interrumpe en cinco puntos verificados:

1. Slow solo puede proponer capabilities, no SOPs (el catálogo se filtra antes de llegar a la puerta).
2. Toda propuesta de Slow exige aprobación humana siempre, y la bandeja de revisión no expone el input: aprobación no informada.
3. El receipt que devuelve la puerta prueba aceptación, no efecto; no hay receipt de efecto confirmado ligado a la decisión que alimente memoria.
4. Casi todos los consumidores del Event Bus son dispatch en vivo sin checkpoint ni replay: si el proceso cae, el evento queda en el log y nadie lo reprocesa. Solo notificaciones cierra el circuito.
5. Hay tres memorias paralelas sin puente completo; qué recuerda Laia depende de qué camino de chat responda.

El riesgo inaceptable no es un endpoint suelto: es que la ausencia de identidad degrade a identidad inventada (`tenantId="default"`, `personaId="agntia-laia"`, actor = owner) en vez de fallar cerrado.

## 2. Commit y rama auditados

Clon local de solo lectura de `uniscrolliabrain-cloud/agente`, main en el momento de la auditoría (HEAD comprobado en la sesión; los documentos `docs/pendientes/COHERENCIA-TRANSVERSAL.md` y `COHERENCIA-TRANSVERSAL-AUDITORIA-2.md` citados en el encargo **no existen** en `docs/pendientes/` del clon: NOT FOUND, búsqueda documentada). Informe publicado en rama `Muse`, ruta `docs/pendientes/COHERENCIA-TRANSVERSAL-AUDITORIA-MUSE.md`.

## 3. Método y límites

Lectura de texto del código en tres zonas en paralelo (circuito conversacional-operativo; Event Bus/persistencia/memoria/grafo; identidad/transversales), con búsqueda global y trazado de productores/consumidores. **No se ejecutó código, tests ni scripts del repo** (NOT RUN: auditoría estática por encargo y por seguridad; flags de producción del ordenador de Alfonso no verificadas). Cada hallazgo lleva ruta, símbolo y estado de confirmación. Las líneas son aproximadas del clon auditado.

## 4. Inventario de arquitectura (lo verificado)

- Fast conversa y nunca invoca la puerta de autoridad (`engine/cognition/v2/runtime.ts`, comentario explícito "Fast never invokes the authority gate").
- Slow delibera y emite drafts con evidencia verificada contra output autorizado; `FABRICATED_EVIDENCE` si inventa evidencia.
- Puerta `AuthorityGate.authorize` (`engine/authority/gate.ts:112`): tenant mismatch antes de tocar estado, principal activo, proposer match, replay idempotente con digest completo y owner binding, target instalado por digest exacto, validación de input contra contrato, política de autoridad, revisión humana siempre si proposer es Slow.
- Ejecución: tarea durable idempotente por hash, `assignedTo=roleId`, evento `task.created`.
- Event Bus: append durable con `seq` bajo lock por tenant en la misma transacción (`engine/events/sinks/store.ts:18-61`), `publicationKey` con receipt y conflicto si cambia el contenido (`bus.ts:259-285`), dedupe durable con CAS, perfil causal-1 con `PERSONA_IS_NOT_AN_ACTOR`.
- Memoria V2 `FiveMemories` (`engine/cognition/v2/memory.ts`): cinco kinds, evidencia obligatoria, `effectConfirmation:"not_established"` desde receipt, hipótesis no promovidas a hecho.
- Hechos de perfil versionados sin sobrescribir histórico (`engine/memory.ts:78-130`).

## 5. Productores y consumidores

Productores de propuestas: Slow (ruta cognition-v2), humano (ruta authority), sistema/trigger. Consumidor único: `AuthorityGate`. Productores de receipts: puerta (aceptación), job de Slow (runtime-outcome cognitivo), capability-runner (outcome confirmado/desconocido, `retrySafe:false` ante desconocido: buen diseño). Consumidores de eventos: notificaciones con cursor+replay completos (único); kernel thought/turn y subscriber cognitivo solo en vivo. ~73 emisores `.emit(` en server; solo uno usa `publicationKey` (outcome de tarea, `engine/service.ts:3196-3207`).

## 6. Mapa del circuito y dónde se interrumpe

Conversación (Fast, actor aplanado a `"fast"` en el Thought) → deliberación (Slow, catálogo filtrado a capabilities) → propuesta (sin personaId ni conversationId en el contrato; principal = humano dueño, ejecutor = rol) → puerta (sólida; aprobación humana siempre para Slow; bandeja sin input) → tarea durable → efecto (sin receipt de efecto ligado a decisionId trazado) → evento (append durable; consumo en vivo sin checkpoint salvo notificaciones) → memoria (tres sistemas paralelos) → recuperación (depende del camino de chat; recall clásico degrada en silencio).

## 7. Memoria y vida profesional

Tres memorias paralelas sin puente completo (MEM-01): `MemoryService` (memories/private/profile-facts/RAG), Cognition V2 `FiveMemories`, `professional-memories` (solo lectores localizados; productor NOT FOUND en server). `remember()` no puede escribir memoria de rol aunque la búsqueda filtra por rol; el id es hash del texto: el mismo texto de dos actores colapsa y se pierde atribución (MEM-02). Recall clásico: RAG caído → vacío silencioso; sin score devuelve las 3 más recientes como "Hechos recordados"; tope 2000 memorias (MEM-04). La distinción conversación/hecho/tarea/receipt/hipótesis está bien hecha dentro de V2, no entre sistemas.

## 8. Identidad, permisos y multitenancy

- **I-1 Alta CONFIRMED**: fallback silencioso `tenantId="default"` en múltiples rutas (`engine/service.ts:1137,3031,3052,3094`, `files.ts:161`, audit-trail `FALLBACK_TENANT_V1`). Un fallo de resolución se convierte en mezcla de datos, no en error. Convive con rutas que sí lanzan 403 sin empresa: dos políticas opuestas.
- **I-2 Media CONFIRMED**: `personaId="agntia-laia"` por defecto en recuperación y herramientas: atribución falsa de experiencia profesional.
- **I-3 Media PARTIAL**: actor operativo = owner; persona viaja como estado, no como principal; el resolver durable de persona está declarado pendiente en el propio código. Coherente con "actores sin autoridad", pero la atribución conversacional se pierde en el contrato de propuesta.
- **I-4 Alta si sale de monousuario CONFIRMED**: Agntia Code con `tenantId:"code"`, `owner:"founder"` hardcodeados (`code/bridge.ts:98`).
- **I-5/I-6 Media**: resolución de tenant con camino legacy-default; enlaces firmados v1 sin tenant.
- **I-7 Media**: correo atado a un solo tenant por configuración; no es transversal, es monotenant declarado o no.

## 9. Event Bus y recuperación

- **EB-01 Alta CONFIRMED**: entrega en vivo sin ack ni checkpoint en casi todos los consumidores (`subscriber.ts:108-135`; el código lo declara: "This is dispatch, not durable acknowledgement"). Caída entre commit y consumo = índices y cognición atrás del log para siempre, sin señal.
- **EB-02 Alta CONFIRMED**: `entity.updated` no lleva valores antes/después y la escritura no es atómica con el evento (`engine/business/graph.ts:196-209`); si el emit falla, la ficha cambió sin evento y nadie lo comprueba.
- **EB-03 Media**: `publicationKey` casi sin uso; reintento tras outcome desconocido puede duplicar el hecho.
- **EB-04 Media PARTIAL**: replay acotado a 200 sin bucle de paginación verificado.
- **EB-05 Media**: retención purga el log (90-180 días) sin tombstone ni detección de huecos de `seq`; la evidencia a la que apunta la memoria puede desaparecer.

## 10. Capacidades transversales

Conectadas: WhatsApp entrada/salida con aprobación, Drive propio, portal de fichas, Elia como actor sin autoridad, vistas/ViewSpec. Parciales: correo (monotenant), hojas, calendario/agenda, voz/llamadas según proveedor, web, gaming/world, Agntia Code (aislada de identidad). Simulada declarada: suite del launcher (`DEMO_SURFACES`, "nunca como datos de negocio"). Stub/legacy: conectores `stubs/gmb, social, stripe, whatsapp`. NOT FOUND: SMS con proveedor en la zona leída; productor de `professional-memories`; checkpoint/replay para consumidores kernel y cognitivo; campo de programación temporal en la propuesta.

## 11. Hallazgos detallados (tabla)

| ID | Título | Severidad | Estado | Evidencia principal |
|---|---|---|---|---|
| C-01 | Slow no ve SOPs, solo capabilities | Alta | CONFIRMED | `app.ts:603-613` filtro de catálogo |
| C-02 | Aprobación humana siempre + bandeja sin input | Alta | CONFIRMED/PARTIAL | `gate.ts:~196`; `payloadAvailable:false` |
| C-03 | Receipt de aceptación ≠ efecto; sin cierre cognitivo del resultado | Media | CONFIRMED | `accepted.receiptId=decisionId` al encolar |
| C-04 | Atribución conversacional perdida en el contrato | Media | CONFIRMED | sin personaId/conversationId en `OperationProposal`; FastAuthor actor `"fast"` |
| C-05 | Binding `slowExecutorRole` opaco por entorno | Media | CONFIRMED | `SLOW_AUTHORITY_PORT_UNAVAILABLE` sin binding |
| EB-01 | Consumidores sin checkpoint/replay | Alta | CONFIRMED | `subscriber.ts:108-135` |
| EB-02 | `entity.updated` sin valores ni atomicidad | Alta | CONFIRMED | `business/graph.ts:196-209` |
| EB-03 | `publicationKey` casi sin uso | Media | CONFIRMED | 1 de ~73 emisores |
| EB-04 | Replay 200 sin paginación verificada | Media | PARTIAL | `bus.ts:407-460` |
| EB-05 | Purga sin tombstone ni detección de huecos | Media | CONFIRMED | `retention.ts:17-40` |
| MEM-01 | Tres memorias paralelas sin puente | Alta | CONFIRMED | memory.ts / FiveMemories / professional-memories |
| MEM-02 | `remember()` sin rol; colapso por hash de texto | Media | CONFIRMED | `memory.ts:407-430` |
| MEM-03 | `professional-memories` sin productor visible | Media | PARTIAL | solo lectores localizados |
| MEM-04 | Recall degrada en silencio | Media | CONFIRMED | `memory.ts:201-233,331-334` |
| GR-01 | Dos grafos, puente sin valores | Media | PARTIAL | business/graph vs kernel/graph |
| I-1 | Fallback tenant `"default"` | Alta | CONFIRMED | service.ts, files.ts, audit-trail |
| I-2 | Persona por defecto Laia | Media | CONFIRMED | runtime.ts, fichas.ts, gift.ts |
| I-3 | Resolver durable de persona pendiente | Media | PARTIAL | comentario en conversation.ts |
| I-4 | Code con identidad fija | Alta* | CONFIRMED | `code/bridge.ts:98` (*si sale de monousuario) |
| I-5/I-6 | Legacy-default y enlaces v1 sin tenant | Media | CONFIRMED | tenant-principal.ts, auth.ts |
| I-7 | Correo monotenant | Media | CONFIRMED | `app.ts:822-823` |

Criterio de aceptación común: cada hallazgo se cierra con test que falle antes y pase después sobre la ruta real citada, no sobre un mock del contrato.

## 12. Falsos positivos y riesgos descartados

- "Slow ejecuta sin humano": falso, la puerta exige revisión humana siempre para Slow.
- "El correo entrante dispara respuesta automática": falso, recepción sin modelo y envío solo humano, declarado en código.
- "La persona es un actor con autoridad": el bus lo prohíbe explícitamente (`PERSONA_IS_NOT_AN_ACTOR`); el problema es el contrario, la atribución se pierde.
- "El portal de fichas filtra notas/autor": falso, expone solo campos públicos, secreto hasheado, llave en POST, rate-limit, noindex/no-store. Revocación explícita distinta de rotar enlace: PARTIAL.
- Idempotencia de la puerta y del append: punto fuerte real, no hallazgo.

## 13. Escenarios end-to-end

- **A. Laia pide que Juan llame mañana e informe: PARTIAL.** Propuesta y autorización sólidas si hay capability de llamada y binding; Juan no existe en el contrato (ejecuta un rol), "mañana" no tiene representación en la propuesta, y no hay receipt de efecto que alimente memoria de Juan ni recuperación por Laia.
- **B. Juan actualiza ficha, Laia responde días después: PARTIAL.** Dato actual sí (versionado con provenance); histórico no (la entidad sobrescribe; el evento no lleva valores); si el subscriber cognitivo estaba caído, nadie aprende del cambio; atribución "lo cambió Juan" depende de campo declarado por el llamador.
- **C. Correo importante sin actor conversando: parcial conectada, por diseño.** Recepción idempotente, evento `email.received` con dedupe, aviso solo si importante, sin modelo ni respuesta automática. Huecos: evento sin remitente/resumen; aviso fire-and-forget sin reintento durable visible.
- **D. Alarma con reinicio durante ejecución: reserva sólida, cierre débil.** Reserva durable `itemId:dia` antes de despertar (no suena dos veces), ventana de gracia 60 min; pero si muere trabajando nadie reconcilia al arrancar, la conversación se guarda solo al final, efectos externos sin receipt en esa zona, estado final "desconocido" presentado solo al mirar. Decisión declarada: "Un fallo no se repite solo".
- **E. Ficha compartida con enlace: conectada.** De lo más sólido auditado; revocación implícita PARTIAL.

## 14. Tests existentes y resultados

NOT RUN. No se ejecutó ningún test por encargo de auditoría estática y para no tocar datos ni servicios. Existe suite amplia en el repo (contratos de prompt, cognition v2, transversal), pero su garantía real no se verificó en ejecución en esta auditoría.

## 15. Experimentos no ejecutados

Examen de memoria entre actores (Laia recupera experiencia de Juan sin repetirla), caída entre commit y consumo del bus, reinicio durante alarma con efecto externo, duplicado por reintento sin publicationKey, y aislamiento entre tenants con fallback default. Todos requieren entorno local controlado; ninguno se ejecutó.

## 16. Mapa de capacidades

Conectadas: puerta/kernel, append del bus, notificaciones, WhatsApp, Drive propio, portal, Elia actor, vistas. Aisladas/parciales: SOPs desde conversación, memoria profesional, correo transversal, Code identidad, gaming/world, voz. Simuladas: suite launcher. Stub/legacy: conectores stub. Inexistentes/NOT FOUND: receipt de efecto ligado a decisión, checkpoint cognitivo, productor professional-memories, programación temporal en propuesta, SMS proveedor.

## 17. Matriz de dependencias (orden técnico)

Identidad fail-closed (I-1, I-2, I-3) → atribución en contrato (C-04) → catálogo SOP para Slow (C-01) y aprobación informada (C-02) → receipt de efecto (C-03) → checkpoint/replay de consumidores (EB-01) y evento de entidad con valores atómico (EB-02) → puente de memorias (MEM-01) → recuperación conversacional verificada → transversales (I-4, I-7) → observabilidad de huecos (EB-05).

## 18. Riesgos críticos

Mezcla silenciosa por fallback de tenant; cognición atrás del log sin señal; aprobación humana no informada como único control de Slow; memoria profesional que no se alimenta o no se recupera según el camino; histórico de fichas irrecuperable.

## 19. Orden recomendado de convergencia

1. Eliminar fallbacks de identidad: fallar cerrado (tenant, persona).
2. Resolver durable de persona y atribución conversacional en la propuesta.
3. Aprobación informada: bandeja con input o resumen verificable.
4. Catálogo de Slow con SOPs/procedures por digest, o declarar capabilities como único camino.
5. Receipt de efecto confirmado ligado a decisionId, proyectado a memoria.
6. Checkpoint+replay para consumidores kernel y cognitivo, como notificaciones.
7. `entity.*` atómico con valores antes/después o referencia versionada recuperable.
8. Puente único de memorias: una escritura, proyecciones de lectura; productor o retirada de `professional-memories`.
9. Identidad real en Agntia Code; correo multitenant o declarado monotenant; retirar stubs.
10. Observabilidad: huecos de seq, atraso de consumidores, outcome desconocido reconciliable.

## 20. Criterios de aceptación

Circuito cerrado demostrable con los cinco escenarios en entorno local: identidad sin fallback, propuesta atribuida, aprobación informada, efecto con receipt, evento consumido tras caída simulada, memoria recuperada por otro actor sin repetir, histórico de ficha consultable, alarma reconciliada tras reinicio, enlace revocable. Cada criterio con test que pueda fallar.

## 21. Anexos

Rutas y símbolos citados en cada hallazgo. Zonas auditadas por lectura de texto; sin ejecución. Documentos de coherencia citados en el encargo no encontrados en el clon (NOT FOUND). Limitación principal: estado en ejecución y flags del ordenador de Alfonso no verificados.
