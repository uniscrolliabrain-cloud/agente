# 01 — Recibo: Aterrizar la convergencia UX (PR161)

- SHA del cambio funcional: `a9a9a0fc4bf4aae26c23d7b946f7c51ab849a158` (rama `cierre/01-pr161`, sobre `ux/convergence-mt58` `12cee925` y `origin/main` `95076f88`).
- Archivos: `problema_gpt` → `docs/ux-audit/handoff-final/F01-PROBLEMA-GPT.md` (rename 100%); `docs/cierre/01-RECIBO.md`; el merge de `origin/main` incorpora `.github/workflows/fly-diagnostics.yml`.

## Comandos y códigos de salida

- `git checkout -b cierre/01-pr161 origin/ux/convergence-mt58` — exit 0 (rama local creada desde `12cee925`).
- `git merge origin/main` — exit 0, sin conflictos.
- `corepack pnpm install --frozen-lockfile` — exit 0 (`pnpm` no estaba en PATH; Corepack usó pnpm 11.19.0).
- `corepack pnpm typecheck` — exit 0.
- `corepack pnpm test` — exit 0: 2328 tests, 2294 pass, 0 fail, 29 skipped, 5 todo.
- `git diff --check` — exit 0.

## Estado

- PASS: typecheck; suite completa; merge sin conflictos.
- FAIL: ninguno en los archivos tocados.
- NOT_RUN: CI remoto y pruebas manuales de navegador.

## Pendientes conocidos

- `tests/transversal/ag02/intent.test.ts`: no tocado; con `--test-force-exit` el recuento varía (sin ese parámetro se reportó 88/88).
- Workers Builds: no tocado; ya fallaba antes.
- Falta la revisión y fusión del founder; no se hace merge ni deploy.
