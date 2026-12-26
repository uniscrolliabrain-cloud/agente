# AG03 · Traspaso de instalación

> Rama: `campaign/install-ag3-webstudio` · Repo hijo: `agntia-webstudio` · Patrón: [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md)
> Revisado por el supervisor el 2026-12-13 contra `main` `253b17a7`.

## Qué tienes que hacer

1. Tu rama está al día (+10/−0) y tus tests ya están en `tests/capacidades/`: bien.
2. **Cambia `vendor/webstudio-capabilities/` (ficheros `.mjs` sueltos) por un tarball**:
   `npm pack` en el hijo, `vendor/agntia-webstudio-<versión>.tgz` y dependencia `file:` en el
   `package.json` raíz con lockfile. Así hay `artifactDigest` verificable, como ciberseguridad.
3. Quita tu cambio en `app.ts`: monta con una entrada en `capability-installations.ts` cuando
   AG1 lo integre.
4. Cambia la base de tu PR #74 a `main`.

## Antes de cerrar
Sigue la lista "Hecho cuando" de [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md) §5. Prioriza que la vertical
**llegue al padre y se pueda usar** en las empresas del founder; certificar a fondo viene después.
Anota el resultado en tu informe `docs/repo-hijo/AGxx-*.md` de esta rama y en el chat ≤150 palabras con enlaces.
