# Patrón único de instalación de un repo hijo (patrón ciberseguridad)

> 2026-12-13 · Supervisor · Base `main` `253b17a7` (biopsias B30–B33 integradas, CI verde).
> Objetivo del founder: **cada vertical que nazca en un repo hijo llega al padre y se puede
> usar en las empresas de dogfooding.** Ahora importa instalar y conectar, no certificar.
> Ciberseguridad ya funciona así: es la plantilla. Lee también tu traspaso
> `handoff/AGxx.md`.

## 1. Las cinco piezas (copia de ciberseguridad)

| # | Pieza | Dónde | Ciberseguridad (referencia) |
| --- | --- | --- | --- |
| 1 | **SDK versionado del hijo** (`npm pack`), con CI verde en el hijo | repo hijo | `@agntia/ciberseguridad` 0.1.0-alpha.2 |
| 2 | **Tarball vendorizado + dependencia** | `vendor/<paquete>-<versión>.tgz` y `package.json` raíz `"@agntia/<x>": "file:vendor/…tgz"` + `pnpm-lock.yaml` | `vendor/agntia-ciberseguridad-0.1.0-alpha.2.tgz` |
| 3 | **Puente fino en el padre**: contratos Zod + adaptador del SDK con autorización inyectada | `apps/server/src/engine/<vertical>-v2/` (`contracts.ts`, `sdk-adapter.ts`, `capabilities.ts`) | `engine/security-v2/` |
| 4 | **Paquete C8** `create<X>CapabilityPackage(bridge, resolveIdentity)` + `install<X>CapabilityPackage(target, pin, …, verifyArtifact)` | `apps/server/src/engine/capabilities/<vertical>-package.ts` | `cyber-package.ts` |
| 5 | **Tests** del paquete y de la instalación | `tests/capacidades/<vertical>-package.test.ts` | `tests/capacidades/cyber-package.test.ts` |

Reglas del paquete (igual que ciberseguridad):
- Entrada cerrada con Zod (`strictObject`); nada de texto libre que acabe en shell o HTTP arbitrario.
- La identidad la resuelve el runtime (`resolveIdentity(ctx)`), nunca el modelo; comprobar
  `tenantId` y `actorId` contra el contexto.
- Efectos declarados con honestidad en `sideEffects`; todo `external_write` o `notification`
  lleva `requiresApproval: true` y `retryable: false`.
- El ejecutor devuelve `{ outcome: "confirmed", output, externalRef }` solo si el efecto está
  confirmado; si no, lanza declarando `outcome: "accepted"` o `"unknown"`.
- `manifest`: `packageName`, `version`, `origin` = nombre del repo hijo; `tags: ["<vertical>", "child-repository"]`.

## 2. Montaje: un solo sitio, nadie compite por `app.ts`

1. **AG1 (primero)** convierte su opción `cyberInstallation` de `createApp` en una lista
   genérica:
   `capabilityInstallations?: { packageName: string; install(target: { registry; executors }): Promise<string[]> }[]`,
   que `createApp` ejecuta en el mismo punto donde hoy instala ciberseguridad (después de
   `workspaceCapabilityRegistry` y antes de resolver bundles publicados).
   Y crea `apps/server/src/capability-installations.ts`, que `index.ts` usa para construir
   esa lista en el arranque real a partir de `CAPABILITY_PACKAGE_PINS` (JSON con los pins,
   incluido `artifactDigest`). Sin pin, el paquete no se instala.
2. **Todos los demás** solo añaden **una entrada** en `apps/server/src/capability-installations.ts`
   que llama a su `install<X>CapabilityPackage`. **No tocar `app.ts`, `service.ts` ni
   `index.ts`.**
3. Instalar no es activar: una empresa usa la capacidad cuando su bundle la incluye, el rol
   ejecutor la tiene en `allowedTools` y la política lo permite. Para dogfooding, el founder
   publica el bundle de sus empresas.

## 3. Lo que NO hay que tocar

`package-tools.ts`, `package-loader.ts`, `capability-package.ts`, `engine/authority/*`,
`capability-runner.ts`, `sop-executor.ts`. Si de verdad hace falta cambiar algo ahí, lo hace
**AG7** (ya lo toca) en un commit aparte y se integra **antes** que el resto.

## 4. Orden de integración en `main`

1. AG1 (montaje genérico). 2. AG7 (cambios compartidos). 3. El resto en cualquier orden,
cada uno con rebase sobre `main` justo antes de integrar.

PR **contra `main`** (ya no contra `biopsia-33-convergencia`), sin force-push, CI verde.

## 5. Hecho cuando

- [ ] Rama al día con `main` (rebase), sin commits de otras campañas mezclados.
- [ ] `pnpm install --frozen-lockfile`, `pnpm typecheck` y `pnpm test:capacidades` verdes.
- [ ] Tests en `tests/capacidades/` (los `*.test.ts` dentro de `apps/server/src` **no se ejecutan**).
- [ ] Una sola entrada en `capability-installations.ts`; nada en `app.ts`.
- [ ] `pnpm capability:pins` (o el test) muestra el pin con `manifestDigest` y `artifactDigest`.
- [ ] PR a `main` con CI verde.
- [ ] Prueba de dogfooding: la capacidad aparece en el registro de una empresa con el bundle
      publicado y una ejecución deja recibo. Se anota en `docs/repo-hijo/AGxx-*.md`.
