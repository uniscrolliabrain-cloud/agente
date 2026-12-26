# Aspecto 02 — Identidad, multitenancy y aislamiento

Rama `campaign/core-02-identidad`, base `campaign/core-01-kernel-autoridad` @ `63c79417` (incluye el PEP montado tras el principal y las rutas del kernel con scope).
Fuente: [informe 02](https://github.com/uniscrolliabrain-cloud/agente/blob/4a902d45cc6f58dd5fecdc34c3a7902a66cb1bfe/docs/audit-product-completion-20/02.md).
Estado: **4 patchsets aplicados (P0 A parcial, B, C, D).** P0 E (RLS completo) y P1 F/G quedan pendientes. No fusionado en `main`.

## Método

El mismo que el aspecto 01 (ver [README](README.md)): se verifica cada hallazgo en el código; el test se escribe antes y se comprueba que falla con el código anterior; el cambio reutiliza los mecanismos existentes; después, regresión. Un hallazgo que no se reproduce se queda como test de regresión, sin tocar el código.

## Patchsets

| PS | Hallazgos | Verificación previa (test en rojo) | Cambio | Commit |
|---|---|---|---|---|
| PS-01 | T03 baja de empresa · T18 formato de ID · T06 borrado de miembro | **Confirmados T03 y T18.** Tras `DELETE /api/admin/tenants/:id`, un miembro residual seguía con 200; un ID de 65 caracteres se aceptaba con 201. **T06 no se reproduce:** el alta del miembro ya deja el marcador `tenant-membership-mode` | La baja deja una lápida suspendida (`deleted: true`) y conserva datos y memberships, que ya no dan acceso. `resume`, `suspend` y alta del mismo ID responden 409. `TenantState.deleted`. Un único `TENANT_ID` de 1 a 64 caracteres (alta, mínimo 2) | `f59ec2f8` |
| PS-02 | T05 cambio de empresa · T06 sesiones de usuario desactivado | **Confirmados.** Sin principal heredada: 403. La principal revocada contaba como permitida. Empresa suspendida: token emitido y siguiente petición en 403. Un usuario con varias memberships y sin principal no llegaba al endpoint ("Selecciona una empresa autorizada"). Usuario desactivado: su sesión seguía con 200 | `switch-tenant` ejecuta `resolveTenantPrincipal` con la empresa destino como elección de sesión (`previewTenantSwitch`). Se alcanza solo con identidad, y el PEP lo trata como ruta sin principal. Errores del store: 503. `USER_ACTIVE_GUARD_V1`: toda petición humana autenticada comprueba `active` (403 `USER_INACTIVE`, 503 si el store falla) | `d1cafe7b` |
| PS-03 | T04 enlaces firmados | **Confirmado.** Un enlace emitido en la empresa B se resolvía en la principal A (404). Cambiar la empresa del enlace no se detectaba | Enlaces v2: `tenant` dentro de la firma (`v2\nowner\ntenant\npath\nexpires`). El middleware usa esa empresa como elección de sesión y como empresa pedida, y el resolver exige membership vigente y empresa activa. Los enlaces v1 sin empresa solo valen en el modo legacy single-tenant (401 `SIGNED_LINK_TENANT_REQUIRED`) | `618f3590` |
| PS-04 | T08 SSE de notificaciones · T07 chat Fast sin persona | **T08 confirmado:** el stream seguía abierto tras revocar la membership. **T07 no se reproduce:** el monitor de 500 ms del runtime ya aborta a través de `readSnapshot` → `assertAuthorized` (identidad fresca y `policyRevision`), sin texto posterior ni recibo `completed` | Cada tick del SSE vuelve a ejecutar el resolver (membership, estado de empresa, usuario activo); si falla o el store cae, emite `revoked` y cierra | `afea61e4` |

Cada commit lleva `Campaign core-20 aspect 02, PS-XX`.

## Pruebas nuevas

| Fichero | Casos |
|---|---|
| `tests/core-02/tenant-lifecycle.test.ts` | 3 (T03, T18, regresión T06) |
| `tests/core-02/tenant-switch.test.ts` | 4 (T05 ×3, T06) |
| `tests/core-02/signed-links.test.ts` | 3 (T04) |
| `tests/core-02/revocation-streams.test.ts` | 2 (T08, regresión T07) |

Todas, salvo las dos de regresión, fallaban con el código anterior; la salida en rojo queda en la conversación de la campaña. Regresiones dirigidas: 30/30 (empresas y estado), 200/201 con 1 skip previo (autenticación, principal y multiempresa) y 207/207 (enlaces, ficheros y navegador). Typecheck: 0 errores.

## Evidencia (local, PGlite, Node 22.23, rama en `afea61e4`)

| Comprobación | Resultado |
|---|---|
| `tsc --noEmit -p tsconfig.json` | 0 errores |
| Suite completa (`tsx --test "tests/**/*.test.ts"`, la misma del script `test`) | 1481 tests · 1451 pass · **0 fail** (el resto son skips/todo previos) |
| Aspecto 01 en la misma rama | incluido en la suite (la base es core-01) |

## Decisiones y residuales

- **Lápida y no borrado físico:** se conservan datos y memberships por retención y auditoría; el borrado de datos es un proceso de operador aparte (pendiente, aspecto 12/19). Recrear un ID dado de baja requiere una decisión explícita (409 hoy).
- **Usuario sin registro:** `USER_ACTIVE_GUARD_V1` solo deniega cuentas existentes con `active: false`. Denegar identidades ausentes en composición gobernada es el residual R01 del aspecto 01 (frontera de efecto), no se mezcla aquí.
- **Literal `laia` como supervisora** (`notifications-stream.ts`, `service.ts`): es una decisión de diseño con tests que la afirman. No es alcanzable por sesiones humanas (los IDs de usuario son UUID). Revisarla en los aspectos 07/13; no se ha tocado.
- **Enlaces v1:** los de navegador y ficheros se regeneran en cada listado y caducan en 15 minutos, así que no hace falta migrarlos; en multiempresa se pide refrescar.
- **Pendiente del informe:**
  - P0 E: RLS real en `records` con `tenant_id`, backfill, roles separados y `SET LOCAL` en todas las tablas. Es una decisión de producto frente al despliegue aislado por cliente.
  - P1 F: descubrimiento de tenants del worker con cursor y reparto justo (T10). Va con el aspecto 03.
  - P1 G: habilitación cognitiva por instalación. Va con los aspectos 12 y 15.
  - T09: inventario de `rawQuery`/`select` privilegiados.
  - T14: suspensión durante el refresh de Google.
  - T16: aislamiento de volúmenes entre réplicas.
  - T17: inventario de cachés de RAG, navegador y ordenador.
- **No ejecutado:** PostgreSQL real con rol restringido, browser E2E y CI remoto.

## Dependencias

01 (R01, identidad ausente en el efecto) · 03 (worker multiempresa, T10) · 12/15 (habilitación cognitiva, P1 G) · 13 (roles y asignaciones) · 16 (Google y proveedores, T14) · 17/18 (cachés y artefactos de UI y Code) · 19 (RLS compartido, despliegue aislado, volúmenes).
