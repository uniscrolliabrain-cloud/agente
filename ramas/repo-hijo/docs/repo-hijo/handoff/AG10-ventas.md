# AG10 · Traspaso de instalación

> Rama: `campaign/install-ag10-ventas` · Repo hijo: `agntia-ventas` · Patrón: [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md)
> Revisado por el supervisor el 2026-12-13 contra `main` `253b17a7`.

## Qué tienes que hacer

1. Rebase sobre `main` (vas +9/−4).
2. Tienes tres tarballs (`contracts`, `domain`, `sales`): bien. Que el pin verifique el tarball
   que exporta el paquete C8 (`sales`) y que las versiones de los tres coincidan en el lockfile.
3. Mueve `sales-package.test.ts` a `tests/capacidades/`.
4. Pipeline y oportunidades: lecturas y cambios internos; mensajes o propuestas a clientes con
   `requiresApproval: true`.
5. Monta con una entrada en `capability-installations.ts`. Abre PR a `main`.

## Antes de cerrar
Sigue la lista "Hecho cuando" de [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md) §5. Prioriza que la vertical
**llegue al padre y se pueda usar** en las empresas del founder; certificar a fondo viene después.
Anota el resultado en tu informe `docs/repo-hijo/AGxx-*.md` de esta rama y en el chat ≤150 palabras con enlaces.
