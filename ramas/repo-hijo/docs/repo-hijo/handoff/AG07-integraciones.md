# AG07 · Traspaso de instalación

> Rama: `campaign/install-ag7-integrations` · Repo hijo: `(nativo en el padre)` · Patrón: [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md)
> Revisado por el supervisor el 2026-12-13 contra `main` `253b17a7`.

## Qué tienes que hacer

1. Tu caso es distinto: Google de lectura es **nativo** del padre (no hay hijo). Bien así.
2. **Eres el único que toca piezas compartidas** (`package-tools.ts`, `capability-package.ts`,
   `operations.ts`, `workspace.ts`, `integrations/google.ts`). Sepáralas en un commit propio,
   mínimo, y que se integre **justo después de AG1**: los otros ocho dependen de esa versión.
3. Monta `google-read-install.ts` con una entrada en `capability-installations.ts` (no en `app.ts`).
4. Tu PR #75 ya apunta a `main`: termina el CI (tenías el typecheck en verde y la suite en curso).
5. Composio/MCP: **siguiente paso** después de esto, como paquete C8 con lista fija de acciones,
   cada una con su contrato. Ninguna acción genérica tipo "llama a lo que sea".

## Antes de cerrar
Sigue la lista "Hecho cuando" de [00-PATRON-INSTALACION](../00-PATRON-INSTALACION.md) §5. Prioriza que la vertical
**llegue al padre y se pueda usar** en las empresas del founder; certificar a fondo viene después.
Anota el resultado en tu informe `docs/repo-hijo/AGxx-*.md` de esta rama y en el chat ≤150 palabras con enlaces.
