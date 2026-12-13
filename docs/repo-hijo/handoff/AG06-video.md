# AG06 · Traspaso de instalación

> Rama: `campaign/install-ag6-video` · Repo hijo: `agntia-video` · Patrón: [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md)
> Revisado por el supervisor el 2026-12-13 contra `main` `253b17a7`.

## Qué tienes que hacer

1. Rebase sobre `main` (vas +6/−4).
2. Tu SDK 0.4.0 ya tiene CI verde en el hijo: **sustituye `scripts/install-ag6-video.sh` por el
   patrón vendor**: `vendor/agntia-video-0.4.0.tgz` + dependencia `file:` + lockfile.
3. Te falta lo principal: `engine/video-v2/` (contratos y adaptador del SDK) y
   `engine/capabilities/video-package.ts` con `create…` e `install…`, más
   `tests/capacidades/video-package.test.ts`.
4. Renderizar o publicar vídeo es un efecto: `requiresApproval: true`, sin reintento automático.
5. Monta con una entrada en `capability-installations.ts`. Abre PR a `main`.

## Antes de cerrar
Sigue la lista "Hecho cuando" de [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md) §5. Prioriza que la vertical
**llegue al padre y se pueda usar** en las empresas del founder; certificar a fondo viene después.
Anota el resultado en tu informe `docs/repo-hijo/AGxx-*.md` de esta rama y en el chat ≤150 palabras con enlaces.
