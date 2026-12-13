# AG02 · Traspaso de instalación

> Rama: `campaign/install-ag2-iamotion` · Repo hijo: `agntia-iamotion` · Patrón: [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md)
> Revisado por el supervisor el 2026-12-13 contra `main` `253b17a7`.

## Qué tienes que hacer

1. **Tu rama va 243 commits por detrás de `main`** (partiste de antes de las biopsias). Rehazla
   sobre `main`: crea una rama nueva desde `main` y trae solo tus 13 commits (cherry-pick), no
   un merge del `main` antiguo.
2. Ya tienes `vendor/agntia-motion-0.0.1-alpha.0.tgz` y la dependencia: bien.
3. Mueve `iamotion-package.test.ts` e `iamotion-real.test.ts` de `apps/server/src/engine/capabilities/`
   a `tests/capacidades/` (ahí no se ejecutaban).
4. Sustituye `scripts/install-iamotion.mjs` por el montaje común: añade `installIamotionCapabilityPackage`
   en `iamotion-package.ts` y una entrada en `capability-installations.ts` (cuando AG1 lo integre).
5. Tus tres capacidades son puras (sin efectos): `sideEffects: []`, `requiresApproval: false`.

## Antes de cerrar
Sigue la lista "Hecho cuando" de [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md) §5. Prioriza que la vertical
**llegue al padre y se pueda usar** en las empresas del founder; certificar a fondo viene después.
Anota el resultado en tu informe `docs/repo-hijo/AGxx-*.md` de esta rama y en el chat ≤150 palabras con enlaces.
