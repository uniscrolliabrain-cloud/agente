# AG05 · Traspaso de instalación

> Rama: `campaign/install-ag5-branding` · Repo hijo: `agntia-branding` · Patrón: [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md)
> Revisado por el supervisor el 2026-12-13 contra `main` `253b17a7`.

## Qué tienes que hacer

1. Rebase sobre `main` (vas +9/−4).
2. **Falta el tarball**: genera el SDK con `npm pack` en `agntia-branding` (tu PR #3 del hijo) y
   vendorízalo en `vendor/` con dependencia `file:` y lockfile. Tu `scripts/branding/verify-artifacts.mjs`
   puede ser el verificador del artefacto (`verifyArtifact`).
3. **No montes en `service.ts`**, aunque allí esté el arranque: usa la entrada en
   `capability-installations.ts` que crea AG1. Es el mismo registro y el mismo runner.
4. Mueve `branding-package.test.ts` y `branding-vertical.test.ts` a `tests/capacidades/`.
5. Branding es la primera vertical que el founder usará en dogfooding: prioriza que funcione.

## Antes de cerrar
Sigue la lista "Hecho cuando" de [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md) §5. Prioriza que la vertical
**llegue al padre y se pueda usar** en las empresas del founder; certificar a fondo viene después.
Anota el resultado en tu informe `docs/repo-hijo/AGxx-*.md` de esta rama y en el chat ≤150 palabras con enlaces.
