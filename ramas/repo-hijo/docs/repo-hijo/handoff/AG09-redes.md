# AG09 · Traspaso de instalación

> Rama: `campaign/install-ag9-redes` · Repo hijo: `agntia-redes` · Patrón: [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md)
> Revisado por el supervisor el 2026-12-13 contra `main` `253b17a7`.

## Qué tienes que hacer

1. Tu rama está al día (+17/−0) y ya tienes `vendor/agntia-redes-0.1.0.tgz`: bien.
2. **Quita `redes-bootstrap.ts` y tu cambio en `app.ts`**: convierte el montaje en
   `installRedesCapabilityPackage` en `redes-package.ts` y una entrada en `capability-installations.ts`.
3. Mueve `redes-package.test.ts` a `tests/capacidades/`, y `tests/kernel/ag9-redes-vertical.test.ts`
   también a `tests/capacidades/` (`tests/kernel/` es del kernel).
4. Publicar en redes es efecto externo: `requiresApproval: true`, sin reintento.
5. Cambia la base del PR #76 a `main`.

## Antes de cerrar
Sigue la lista "Hecho cuando" de [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md) §5. Prioriza que la vertical
**llegue al padre y se pueda usar** en las empresas del founder; certificar a fondo viene después.
Anota el resultado en tu informe `docs/repo-hijo/AGxx-*.md` de esta rama y en el chat ≤150 palabras con enlaces.
