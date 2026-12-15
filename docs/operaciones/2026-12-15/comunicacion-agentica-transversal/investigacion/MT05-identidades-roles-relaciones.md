# MT05 — Identidades, roles, relaciones y transferencias

**Base inspeccionada:** `main`, commit [0ce7b12e](https://github.com/uniscrolliabrain-cloud/agente/commit/0ce7b12e993649201ec151008286ae35d038cafd).

## 1. Tu concepto de los agntes como skins ya está explícitamente implementado

He encontrado este comentario en [`personas/resolver.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/agents/personas/resolver.ts):

> Un AgentSkin es dinámico: se compone al abrir un turno y se descarta al cerrarlo.

Y efectivamente existe `resolveSkin()`, que compone:

```typescript
{
  personaId,
  persona,
  stats,
  state,
  nodeId
}
```

Por tanto, el sistema ya distingue entre la definición persistente del profesional y su representación durante una interacción.

También permite recuperar estadísticas de tareas, estado, foco y lanes activas.

No necesitamos convertir a Ana en un proceso autónomo independiente. Su representación puede seguir componiéndose sobre el runtime común.

## 2. El dominio ya separa las identidades necesarias

En [`packages/domain/src/actor.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/packages/domain/src/actor.ts) existen las siguientes distinciones:

| Identificador | Significado |
|---|---|
| `userId` | Usuario humano |
| `actorId` | Identidad del actor |
| `tenantId` | Empresa |
| `roleId` | Rol ejecutor |
| `personaId` | Representación profesional |
| `runtimeId` | Instancia de ejecución |
| `identityId` | Identidad profesional publicada |

Existe además `humanProfessionalProfileSchema`, que contempla perfiles profesionales humanos.

Esto nos proporciona buena parte del vocabulario necesario para la comunicación entre humanos y profesionales digitales sin confundir representación, identidad y autoridad.

## 3. Resolución de identidad humana

[`ActorService`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/actors/service.ts) ya reconstruye la identidad humana mediante:

- JWT verificado.
- Usuario activo.
- Empresa seleccionada.
- Membresía.
- Rol.
- Perfil profesional.

No confía en la identidad que declare el cliente.

La infraestructura de comunicación debe consumir esta resolución existente, no introducir su propio sistema de usuarios y permisos.

## 4. Ya existe un compilador de organizaciones mixtas

He localizado [`mixed-organization.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/packages/domain/src/actors/mixed-organization.ts) y sus consumidores.

El sistema contempla organizaciones compuestas por humanos y profesionales digitales, con posiciones, perfiles y ocupantes.

También existe `readOrganizationInstances()`, que comprueba las instancias profesionales registradas frente a sus publicaciones y activaciones efectivas.

Esto es aprovechable para resolver interlocutores dentro de una empresa.

Sin embargo, la búsqueda de consumidores de `readOrganizationInstances()` solamente ha devuelto su implementación y sus pruebas. Todavía no he acreditado su integración con el directorio conversacional.

## 5. Handoff: he localizado sus consumidores efectivos

El [`HandoffService`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/handoff/service.ts) contiene cuatro operaciones:

| Método | Función |
|---|---|
| `create()` | Registrar una transferencia |
| `accept()` | Aceptarla |
| `messages()` | Recuperar mensajes dirigidos a un rol |
| `listForRole()` | Recuperar transferencias pendientes |

Al crear un handoff también se escribe un `AgentMessage`, reutilizando el contrato de mensajería existente.

He buscado sus consumidores:

- `create()` se utiliza desde `reactions/executor.ts`.
- No he localizado consumidores de `accept()`.
- No he localizado consumidores externos de `listForRole()`.
- Los registros `agent-messages` se gestionan desde el propio servicio.

Esto indica que existe una infraestructura de transferencia de trabajo entre roles cuya explotación es todavía limitada.

La transferencia conversacional debe estudiarse sobre esta base, sin asumir todavía que el handoff de trabajo y el cambio de interlocutor tienen que convertirse en la misma operación.

## 6. Las asignaciones profesionales también están implementadas

He encontrado [`professional-assignments.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/capabilities/professional-assignments.ts).

`compileProfessionalAssignments()` relaciona:

- Posiciones del organigrama.
- Ocupantes humanos y digitales.
- Capacidades declaradas.
- Identificadores nativos de las capacidades.
- Digests de contratos.
- Estado de disponibilidad.
- Inventario de capacidades de la empresa.

El resultado es descriptivo y no concede autoridad por sí mismo.

Por tanto, ya existe un mecanismo para representar qué competencias corresponden a Ana, Marcos o cualquier empleado humano. No debemos confundir esas competencias profesionales con los permisos efectivos del runtime.

## 7. El selector existente está autorizado por el backend

[`PersonaSelector.tsx`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/web/src/components/PersonaSelector.tsx) consulta:

```text
GET /api/agent-personas
```

Y solamente presenta profesionales que el servidor identifica mediante:

```typescript
chatSelectable === true
```

También comprueba la vigencia de la sesión y cancela las consultas anteriores cuando cambia.

La selección manual que quieres conservar ya dispone, por tanto, de una base funcional.

Lo que todavía no he localizado es un recorrido equivalente iniciado mediante lenguaje natural desde el propio chat.

## 8. Activación y revocación profesional

He inspeccionado `activation.ts`, `registry.ts` y `personas-bootstrap.ts`.

Ya existen comprobaciones de:

| Comprobación | Implementación |
|---|---|
| Profesional publicado | Sí |
| Activación aprobada | Sí |
| Usuario autorizado para conversar | Sí |
| Membresía vigente | Sí |
| Empresa activa | Sí |
| SOP asignado | Sí |
| Revisión de identidad | Sí |
| Integridad de la publicación | Sí |
| Reconciliación del registro en memoria | Sí |
| Desactivación y retirada del registro | Sí |

La activación profesional no necesita reconstruirse.

El registro ya contiene `owners`, `enabled` y `sopIds`, y el runtime vuelve a comprobar la identidad profesional durante el turno.

## 9. Relaciones entre actores

En [`actors/projections.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/packages/domain/src/actors/projections.ts) existe una proyección de relaciones profesionales:

```typescript
graphProposal: {
  node: { kind: "synthetic-identity", identityId },
  edges: [...]
}
```

También existen referencias para representación:

```typescript
representation: {
  displayName,
  portrait,
  avatarRef,
  voiceRef,
  motionRef,
  presence,
  providerConnected
}
```

Esto es patrimonio directamente aprovechable para la experiencia visual que describiste: fotografía, voz, identidad, relaciones y presencia.

No obstante, la proyección inicial establece `presence: "unknown"` y `providerConnected: false`. No acredita una conexión efectiva con un proveedor.

Tampoco he localizado todavía un consumidor operativo de `graphProposal` fuera de sus pruebas.

## 10. Otro hallazgo: contexto profesional humano

En [`professional-profile.ts`](https://github.com/uniscrolliabrain-cloud/agente/blob/main/apps/server/src/engine/actors/professional-profile.ts) ya existen:

- `readOwnProfessionalProfile()`.
- `persistReviewedProfessionalProfile()`.

Permiten recuperar y actualizar perfiles humanos versionados, con autorización, control de concurrencia y comprobación de membresía.

Actualmente, la lectura está restringida al propio usuario autenticado.

Esto resulta relevante para que Fast conozca con quién está hablando, sus funciones profesionales y su posición en la empresa, utilizando los datos autorizados del backend.

Todavía no he acreditado su incorporación al prompt conversacional.

## 11. Inventario acumulado de este macroturno

| Componente | Evidencia |
|---|---|
| Identidades humanas | Implementado |
| Identidades profesionales digitales | Implementado |
| Separación entre skin y ejecución | Implementado |
| Composición dinámica de skins | Implementado |
| Organizaciones mixtas | Implementado como compilación descriptiva |
| Perfiles profesionales humanos | Implementado |
| Asignaciones profesionales | Implementado |
| Publicación y activación | Implementado |
| Selector autorizado de profesionales | Implementado |
| Handoff de trabajo | Implementado |
| Bandeja de mensajes por rol | Implementado |
| Relaciones profesionales | Proyección implementada |
| Retratos, voz y movimiento | Referencias implementadas |
| Transferencia conversacional | Recorrido completo no localizado |
| Contexto profesional humano en Fast | Consumidor no acreditado |
| Directorio conversacional mixto | Integración no acreditada |

### Pruebas recuperadas

| Suite existente | Área |
|---|---|
| `mixed-organization.test.ts` | Organizaciones mixtas |
| `human-professional-profile.test.ts` | Perfiles humanos |
| `agntes-persona-instance.test.ts` | Instancias profesionales |
| `agntes-organization-instances.test.ts` | Composición organizativa |
| `viva-persona-reconciliation.test.ts` | Reconciliación |
| `vertical-slice-personas.test.ts` | Profesionales instalados |
| `roadmap/b04-identity-separation.test.ts` | Separación de identidades |
| `viva-actor-knowledge.test.ts` | Conocimiento profesional |
| `actors/projections.test.ts` | Relaciones y representaciones |
| `laia-automation-chat.test.ts` | Conversación vinculada a automatizaciones |

---

**5/9 — Investigación acumulada.**

**MT05 terminado.** Sin modificaciones de código. Pruebas localizadas, no ejecutadas.

Siguiente: **MT06 — Conversaciones, mensajería, eventos, presencia, concurrencia, notificaciones y entregas asíncronas.**
