# J10 · Workspaces: decidir y simplificar

> Campaña de jardinería · Depende de: J00 · Rama: `jardineria/j10-workspaces` · Informe: `docs/plano/jardineria/informes/J10.md`

## Antes de empezar (obligatorio)

1. Lee [01-CONTEXTO-TRANSVERSAL.md](../../01-CONTEXTO-TRANSVERSAL.md) y [01-CONTEXTO-JARDINERIA.md](../01-CONTEXTO-JARDINERIA.md).
2. Lee [00-CAMPANA.md](../00-CAMPANA.md) y el informe de J00 (candidatos).
3. **Audita primero**: verifica cada candidato contra el código actual; lo que no se confirme, no se toca.
4. `pnpm test:capacidades` verde antes y después de cada patchset.

## Objetivo

Resolver los 34 módulos de packages/workspaces y las carpetas de la web.

## Qué revisar

- packages/workspaces/01..34, acme-*, MANIFEST.yaml
- apps/web/src/workspaces/NN-* (31 con un index.ts vacío)
- engine/workspaces/governed-command-map.ts (vacío)

## Patchsets

- PS1: tabla para el founder: módulo → vista de negocio sobre datos nativos, adaptador a proveedor real (vía capacidad), o retirar.
- PS2: una sola fuente de estado (quitar la contradicción MANIFEST/contract).
- PS3: borrar carpetas web vacías y módulos marcados.

## Aceptación

- Cada módulo restante tiene función clara.
- Suite verde.

## Prohibido

- Retirar el catálogo que usa Apps sin sustituto.
- Todo lo de §7 del contexto transversal; borrar sin confirmación del founder.

## Al terminar

Informe `docs/plano/jardineria/informes/J10.md`: métricas antes/después, commits, salida de tests y de `pnpm test:capacidades`, pendientes y decisiones para el founder.
