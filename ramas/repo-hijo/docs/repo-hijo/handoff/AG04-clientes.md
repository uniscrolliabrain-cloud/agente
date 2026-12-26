# AG04 · Traspaso de instalación

> Rama: `campaign/install-ag4-clientes` · Repo hijo: `agntia-clientes` · Patrón: [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md)
> Revisado por el supervisor el 2026-12-13 contra `main` `253b17a7`.

## Qué tienes que hacer

1. **Tu rama va 243 commits por detrás de `main`.** Rehazla desde `main` trayendo solo tus 6
   commits (cherry-pick). Cambia la base del PR #77 a `main`.
2. `agntia-clientes` es un **servicio** (CRM con su base de datos), no una librería: el SDK del
   hijo debe ser un **cliente** (HTTP firmado por empresa, como el `governed.mjs` de gestoría),
   empaquetado con `npm pack` y vendorizado en `vendor/`. El padre no importa el servidor.
3. Mueve `clientes-package.test.ts` a `tests/capacidades/`. (En `main` también hay un
   `ag4-mt03-package.test.ts` dentro de `apps/server/src`: muévelo igualmente.)
4. Leads, consentimiento y oferta: lecturas sin aprobación; cualquier envío o cambio externo con
   `requiresApproval: true`. El hijo no envía nada por sí mismo (`effect: "none"`).
5. Monta con una entrada en `capability-installations.ts`.

## Antes de cerrar
Sigue la lista "Hecho cuando" de [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md) §5. Prioriza que la vertical
**llegue al padre y se pueda usar** en las empresas del founder; certificar a fondo viene después.
Anota el resultado en tu informe `docs/repo-hijo/AGxx-*.md` de esta rama y en el chat ≤150 palabras con enlaces.
