# Errores hallados leyendo el código

Auditoría de **solo lectura** sobre el código del candidato
`6607b0c48e36403c97cb0ec58c03678291c712ee`. No se ha modificado código,
fixtures, contratos ni configuración: este documento es lo único que se añade.

**Método.** Se ha seguido el código, no la suite de pruebas. Se excluyen por
indicación expresa las **interfaces demo** (`acme-clientes`, `acme-obras`,
`acme-suministros` y sus 21 vistas): lo que ocurra ahí no se cuenta como error.
Los hallazgos de abajo están en el núcleo (autorización, ejecución, tenant,
proyección), no en esas demos.

**Cobertura.** Leídos en profundidad 15 ficheros del núcleo, entre ellos
`execution/capability-runner.ts`, `engine/tenant.ts`, `tenant-principal.ts`,
`engine/worker.ts`, `engine/workspaces/dispatcher.ts`,
`kernel/personas-bootstrap.ts` y `cognition/v2/{projector,context,runtime-outcome}.ts`.
El candidato toca 117 ficheros de código (`apps/` + `packages/`) con
+7.910 / −516 líneas. Esto es un primer pase, no una revisión completa.

## E-01 · Un usuario dado de alta con `setMembership` no entra en modo multiempresa

**Dónde.** `apps/server/src/auth-signup.ts:158-161`,
`apps/server/src/engine/tenant.ts:249-255` y `:210-212`,
`apps/server/src/tenant-principal.ts:105-110` y `:125-126`.

**Qué hace el código.**

- El alta de usuario guarda la empresa con `setMembership`, que escribe una
  fila `tenant-membership/default` con `{id:"default", tenantId}` — **sin
  `userId`** (tenant.ts:249-255). No escribe ninguna fila en `user-tenants`.
- `membershipsFor` solo lista `user-tenants` y, además, filtra por
  `row.userId===userId && row.id===row.tenantId` (tenant.ts:210-212). Esa fila
  queda fuera: para ese usuario la lista de empresas es **vacía**.
- `resolveTenantPrincipal` enruta con `resolve()` (que sí ve la fila antigua:
  devuelve `source:"database"`) y por tanto `source` pasa a `"membership"`
  (tenant-principal.ts:105-110), pero luego comprueba la pertenencia con
  `membershipsFor`. En modo multiempresa (`legacyFallbackAllowed=false`) la
  condición `membership.source==="database" && (!legacyFallbackAllowed || durable) && !member(tenantId)`
  es cierta y devuelve **403 `NO_MEMBERSHIP`** (tenant-principal.ts:125-126).
- Con JWT es simétrico: `jwtTenant` no está en `membershipsFor`, así que la
  respuesta es 403 `TENANT_MISMATCH` (tenant-principal.ts:116-119).

**Por qué es un error.** El usuario existe, tiene empresa y el sistema sabe
enrutarlo, pero la autorización no reconoce esa forma de membership. En un
despliegue con `AUTH_PROVIDER` multitenant, toda alta hecha por el flujo de
signup queda fuera nada más entrar. Las rutas de administración
(`admin-tenants.ts:208`, `company-routes.ts:246`) sí usan `addMembership` y no
caen en esto; el alta pública sí.

**Cómo confirmarlo sin tests.** Crear un usuario por `auth-signup` en un
despliegue con multiempresa y abrir una ruta `/api/*`: el principal devuelve
403 antes de tocar ningún dato.

## E-02 · Una fila de membership inválida bloquea para siempre el alta de esa persona

**Dónde.** `apps/server/src/engine/tenant.ts:226-231`.

**Qué hace el código.** `addMembership` lee la fila existente y, si existe pero
no pasa la validación estricta de `findMembership`, **lanza
`TENANT_MEMBERSHIP_INVALID`** en vez de repararla:

```
if (existing) {
  const valid = await this.findMembership(userId, tenantId);
  if (!valid) throw Error("TENANT_MEMBERSHIP_INVALID");
  return valid;
}
```

**Por qué es un error.** Una fila antigua o escrita a mano (sin `userId`, con
`id` distinto del tenant o con un rol fuera de `owner|admin|member`) hace que
el administrador no pueda volver a dar de alta a esa persona: la operación
falla siempre y no hay ruta de reparación en el código. Lo correcto sería
reemplazar la fila inválida, no abortar. Encaja con E-01: la fila que escribe
`setMembership` no cumple el contrato nuevo.

## E-03 · Regresión: un claim con `claimedAt` corrupto queda "en progreso" para siempre

**Dónde.** `apps/server/src/engine/execution/capability-runner.ts:301-304`
(frente a `8257d669:.../capability-runner.ts:233-236`).

**Qué hace el código.**

```
const ageMs = Date.now() - Date.parse(existing.claimedAt ?? "1970-01-01");
if (!Number.isFinite(ageMs) || ageMs < 5 * 60 * 1000) {
  throw new Error(`idempotent: in progress ${claimId}`);
}
```

En `main` la condición era solo `ageMs < 5 * 60 * 1000`. Con un `claimedAt`
no parseable, `ageMs` es `NaN`, la comparación antigua era falsa y el claim
avanzaba a `outcome_unknown` para reconciliarse. Ahora `!Number.isFinite(ageMs)`
lo clasifica como reciente y lanza "in progress": **ese claim ya no se puede
reconciliar nunca**, porque el estado y la fecha no cambian y cada reintento
vuelve a caer en la misma rama.

**Por qué es un error.** El fencing y la recuperación existen justamente para
los claims viejos o corruptos; esta guarda convierte un dato corrupto en un
bloqueo permanente (efecto potencialmente atascado) en lugar de mandarlo a
conciliación. La intención del cambio (tratar fechas inválidas) es razonable,
pero debía llevar a `outcome_unknown`, no a "in progress".

## E-04 · El contrato validado se descarta: los valores por defecto del schema no llegan a las decisiones

**Dónde.** `apps/server/src/engine/execution/capability-runner.ts:130-133` y
`:156-168`.

**Qué hace el código.**

```
const validated = capabilityContractSchema.parse(capability);
...
const isExternalWrite = capability.sideEffects.some(s => s.kind === "external_write");
const producesEffect = capability.sideEffects.some(s => s.kind !== "read");
```

`capabilityContractSchema` declara `sideEffects: z.array(...).default([])`,
`requiresApproval: z.boolean().default(false)`, `idempotency: ... .default("idempotent")`.
El parseo materializa esos defaults en `validated`, pero el runner **sigue
usando el objeto crudo `capability`** para todas las decisiones; `validated`
solo se usa para el digest. Un contrato de un bundle de tenant al que le falte
`sideEffects` pasa la validación (el schema le pone `[]`) y acto seguido revienta
con `TypeError: Cannot read properties of undefined (reading 'some')` — un 500,
no una denegación gobernada. Lo mismo con `requiresApproval`/`idempotency`:
se leen del objeto sin defaults.

**Por qué es un error.** O se valida para decidir, o no se valida. Aquí se paga
el coste del parseo (además repetido en `assertCapabilityCurrent`, hasta tres
veces por paso) y no se obtiene ninguna de sus garantías.

## E-05 · El `ZodError` del contrato escapa antes de la frontera de autoridad

**Dónde.** `apps/server/src/engine/execution/capability-runner.ts:130`.

**Qué hace el código.** `capabilityContractSchema.parse(capability)` se ejecuta
antes de `authorize()`, de los claims y de `observeKernel`. Un contrato
incompleto en el registro o en el bundle del tenant produce un `ZodError` crudo
que sube tal cual, sin `kernel.denial`, sin código de error estable y sin
distinguir "contrato inválido" de "fallo interno". En `assertCapabilityCurrent`
(:139-155) el mismo parseo se repite y puede lanzar después de haber reservado
un claim, dejando el paso en el camino de error genérico.

**Por qué es un error.** El resto del runner usa códigos propios
(`GOVERNED_CAS_REQUIRED`, `CAPABILITY_CHANGED`, `CLAIM_FENCE_LOST`…) y observa
las denegaciones; este punto rompe ese contrato y hace que un dato malo del
registro parezca una caída del servidor.

## Lo que el código dice de los recuentos anteriores

Estos números vienen de la suite; aquí solo se explican, no se recuentan:

- **D-01 (51 fallos de `trans01*`)**: el código del runner valida el contrato
  completo antes de ejecutar. Los fallos son contratos incompletos construidos
  por los propios fixtures (`name`, `kind`, `sideEffects[0].target` ausentes),
  no una ruta de producción rota. El defecto real de esa zona es E-04/E-05.
- **D-02, D-05 y D-07 (39 fallos de ACME, vistas y personas de demo)**: caen en
  las interfaces que el usuario ha declarado demos; fuera de este inventario.
- **D-10 (Chromium)**: es entorno, no producto.
- **Lote E (4 fallos)**: dependen de PostgreSQL real y no se han reproducido;
  no se afirman como defecto de código.

## Límites

- Lectura de código, sin ejecución: ningún hallazgo se ha reproducido en
  caliente. E-01 y E-02 dependen de los datos existentes (filas escritas por
  versiones anteriores); E-03, E-04 y E-05 se leen directamente del código.
- Quedan sin revisar en profundidad unos 100 ficheros del diff del candidato
  (`apps/server/src/engine/service.ts`, `sop-executor.ts`, `routes/views.ts`,
  `packages/domain/src/actors/*`, `observer/*`).
- Este documento es un inventario de errores, **no** un dictamen de
  certificación.
