# AG08 · Traspaso de instalación

> Rama: `campaign/install-ag8-marketing` · Repo hijo: `agntia-marketing` · Patrón: [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md)
> Revisado por el supervisor el 2026-12-13 contra `main` `253b17a7`.

## Qué tienes que hacer

1. Tu rama está al día (+7/−0).
2. **Falta el tarball**: SDK con `npm pack` en el hijo, `vendor/` + dependencia `file:` + lockfile.
3. Mueve `marketing-package.test.ts` a `tests/capacidades/`; `tests/ag8-marketing-governed.test.ts`
   también a `tests/capacidades/` para que corra con la suite de capacidades.
4. Campañas y contenido: preparar es una lectura o un borrador interno; publicar o enviar lleva
   `requiresApproval: true`.
5. Monta con una entrada en `capability-installations.ts`. Abre PR a `main`.

## Antes de cerrar
Sigue la lista "Hecho cuando" de [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md) §5. Prioriza que la vertical
**llegue al padre y se pueda usar** en las empresas del founder; certificar a fondo viene después.
Anota el resultado en tu informe `docs/repo-hijo/AGxx-*.md` de esta rama y en el chat ≤150 palabras con enlaces.
