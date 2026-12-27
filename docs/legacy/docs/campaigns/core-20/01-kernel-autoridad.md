# Aspecto 01 — Kernel, invariantes, autoridad y gobierno

Rama `campaign/core-01-kernel-autoridad`, base `main` = `6d2bb09f68293108e7ab8cef8fc7299931b7d676` (6 dic 2026).
Fuente: [informe 01 y propuesta de patchsets](https://github.com/uniscrolliabrain-cloud/agente/blob/4a902d45cc6f58dd5fecdc34c3a7902a66cb1bfe/docs/audit-product-completion-20/01.md).
Estado: **terminado**. Los 10 patchsets implementados, probados y verificados. No fusionado en `main`.

## Objetivo

Que ningún canal (chat, interfaz, webhook o tarea programada) eluda autoridad, aprobación o trazabilidad: las reglas significan lo que dicen, la evidencia se escribe con la mutación, la aprobación describe lo aprobado y la autoridad se comprueba en el momento del efecto.

## Patchsets

| PS | Hallazgo | Verificación previa | Cambio | Commit |
|---|---|---|---|---|
| — | `main` no compilaba | `tsc` falla en `code/chat-history.ts:87` (paréntesis de más de `43b7e014`) | Sintaxis + tipo de retorno de `saveChatTurn` | `2194aa37` |
| — | Test desfasado tras #44 | `code-proxy.test.ts:76` esperaba el health sin flags de adjuntos | Expectativa actualizada | `4ecb8ec8` |
| PS-01 | K01 PDP invierte reglas condicionales | Confirmado: `decide()` devolvía el efecto opuesto con condición falsa | Condición falsa ⇒ `notApplicable`; deny-overrides y defecto fail-closed intactos | `2f9e2d76` |
| PS-02 | K13 PEP montado antes del principal | Confirmado: `authzMiddleware` antes de `c.set("ctx")`; `ctx` siempre `null`; ningún consumidor | PEP tras el middleware de principal; ruta protegida sin principal ⇒ 503 `AUTHZ_CONTEXT_UNAVAILABLE`; rutas públicas de auth con un predicado común; import muerto retirado | `08d21013` |
| PS-03 | K07 mutación y audit sin transacción común | Confirmado en `openTurn`, `openChildTurn`, `appendThought`, `closeTurn`, `captureAsyncResult` | `KernelDeps.transaction` reentrante (`db.transaction`, compartido por store y audit); hooks tras commit | `50ec5971` |
| PS-10 | K14 turno idempotente sin reserva | Confirmado: listar y abrir en pasos separados | Transacción + bloqueo por (owner, persona, trigger) | `833a3d33` |
| PS-04 | K02 snapshot roto | Confirmado: export sin `actorId` (ZodError siempre), filtro por owner ficticio, import solo de thoughts | Snapshot v2: tenant completo por store, orden canónico, `contentHash`, `truncated`; `StoreTurnStore.importSnapshot` idempotente y transaccional; rutas con el tenant de la petición | `2b53f104` |
| PS-05 | K05/K06 aprobación y autoridad en el efecto | Confirmado: `edit` no validaba ni movía `revision`; `run`/`dispatchScheduled` no releían autoridad | `edit` valida y recalcula la revisión (JSON canónico, `revisionVersion: 2`); `decide` rechaza v2 cuyo contenido no coincide; `authorizeEffect` antes de cada llamada al proveedor, directa o diferida | `7bc0012f` |
| PS-07 | K03 health ignora la cadena de audit | Confirmado: verificaba el tenant vacío `"health"` y no usaba el resultado | Verifica los tenants configurados; cadena rota ⇒ `degraded`, `writeReady: false` | `0832b3be` |
| PS-08 | K09 lectura del kernel fuera de alcance | Confirmado: 9 rutas resolvían el tenant por owner; `/turns/:turnId` sin comprobar owner | Tenant de la petición en todas; `/turns/:turnId` solo turnos propios salvo admin | `5c662660` |
| PS-09 | K10 config por tenant declarativa | Confirmado: ambas ramas devolvían el resolver de entorno | Resolver de entorno explícito; `kernelConfigSource: "env"` en `/api/health-deep` | `cc7d3be9` |
| PS-06 | K04 comandos de workspace sin puerto | Confirmado: `executeGovernedCommand` nunca inyectado | Puerto montado con mapa cerrado vacío; comandos rechazados `WORKSPACE_COMMAND_NOT_GOVERNED` y auditados; nunca `module.handle` | `8ebc59c5` |
| — | Refactor | biome en ficheros nuevos | Formato, orden de imports, aserciones explícitas | `df97e23e` |

## Comportamiento antes / después

- **PDP**: un humano leyendo `task.outcome` no secreto obtenía `allow` por la regla de *denegación* secreta. Ahora esa regla no aplica y el resultado es el defecto (`deny`); `FieldFilter` redacta igual que antes. Un `allow` condicionado que no aplica ya no anula un `allow` válido.
- **Kernel**: si la auditoría falla, el turno o thought se revierte y no se anuncia por bus. Dos mensajes simultáneos en el mismo trigger comparten turno.
- **Snapshot**: exportar funcionaba en cero casos; ahora exporta, verifica su hash y restaura turnos abiertos y cerrados sin reejecutar efectos.
- **Aprobaciones**: editar un correo cambia la revisión revisada; manipular el contenido almacenado bloquea la aprobación; revocar al aprobador entre decisión y envío diferido impide el envío (`failed`, sin llamada al proveedor).
- **Kernel HTTP**: un usuario con dos empresas lee la auditoría de la empresa de la petición, no la de su empresa primaria; un empleado no lee turnos de otro por id.

## Pruebas

Nuevas (todas fallan con el código anterior salvo las de regresión, comprobado revirtiendo cada cambio):

| Fichero | Casos |
|---|---|
| `tests/authz/pdp-conditional-table.test.ts` | 6 |
| `tests/authz/pep-order.test.ts` | 4 |
| `tests/kernel/evidence-atomicity.test.ts` | 5 |
| `tests/kernel/snapshot-roundtrip.test.ts` | 3 |
| `tests/kernel/lifecycle-audit.test.ts` | 3 |
| `tests/actions/approval-integrity.test.ts` | 5 |
| `tests/workspaces/governed-command.test.ts` | 4 |
| `tests/trans01-kernel-route-scope.test.ts` | +2 |

Resultados en la rama (local, PGlite, Node 22.23):

| Comprobación | `main` | Rama |
|---|---|---|
| `tsc --noEmit` | falla | pasa |
| `pnpm test` | 1432 tests · 1393 pass · 9 fail | 1469 tests · 1431 pass · 8 fail |
| Cognition V2 (`tests/cognition-v2-*`) | — | 66 pass · 0 fail |

Los 8 fallos restantes son los VIVA/FRACTAL de entorno descritos en el [README](README.md). No ejecutado: PostgreSQL real con rol restringido, browser E2E, CI remoto.

## Residuales y decisiones

- **PDP para humanos**: el PDP sigue cargando solo `defaultPolicies()`; los humanos se autorizan con `tenantAccess`. Un mapa rol→política humano es decisión de producto (aspectos 02/17).
- **`withRead`/`withWrite`** no se convierten en guardián de rutas humanas; el CAS con `expected={}` de `withWrite` (A30 del audit del 5-dic) queda para el aspecto 13, donde `AssignmentService` es su único consumidor.
- **Caché de turnos** de `StoreTurnStore` (TTL 1 s) puede servir un turno abierto revertido durante ese segundo; impacto acotado, no corregido.
- **Snapshot**: tope de 200 turnos con `truncated: true`; paginación por cursor pendiente (aspecto 19). `/snapshot-by-tenant/:tenantId` queda limitado al tenant de la petición; ampliar a lectura cross-tenant requiere decisión del fundador.
- **Health**: verifica los tenants de `COGNITION_V2_TENANTS`; sin bloqueo de escrituras por `writeReady` (decisión de producto).
- **Comandos de workspace**: el mapa cerrado está vacío y el ejecutor inyectado responde `WORKSPACE_COMMAND_RUNTIME_ADAPTER_PENDING`; poblarlo requiere capabilities con ejecutor real (aspectos 04 y 12).
- **Settlement de `ActionService`** (K15, `put` final sin CAS frente al reconciler) se aborda en el aspecto 03.
- **Hallazgo inexacto detectado en otro informe**: 14-O02 afirma que `createGoal` no pasa `title`/`description`; sí los pasa. Lo vacío son `desiredState` y `successCriteria`.

## Dependencias hacia otros aspectos

02 (mapa de roles humano, tenant en rutas antiguas), 03 (settlement y outbox), 04/12 (bindings de comandos y capabilities con ejecutor), 13 (`withWrite` y asignaciones), 19 (paginación de snapshot, readiness de escritura).
