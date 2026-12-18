# 04-RECIBO — Contexto de navegación en el chat

- Estado: **BLOQUEADA** (regla fija: faltan piezas en `origin/main`; no se tocó código).
- SHA partida: `c783baed391d7df8bb1568dbeaee0a914629a8f6`
- SHA origen (PR144): `71424beb7b8c35be50fbefd2af9a0a9bb28e87c7`
- SHA final de código: `c783baed391d7df8bb1568dbeaee0a914629a8f6` (solo se añade este recibo)
- Rama: `cierre/04-contexto-chat`, creada desde `origin/main`.

## Archivos
- Sin cambios de código. El ensayo local se retiró; el árbol quedó limpio antes del recibo.
- `docs/cierre/04-RECIBO.md`

## Bloqueos encontrados
- `turn-ports.ts` llama a `PreparedRagContext.notebookPage`, que no existe en `apps/server/src/engine/cognition/v2/rag.ts` de main.
- `tests/direccion-sistemica-recorrido.test.ts` falla: faltan rutas `/api/company/notebook/:id/method`, `/api/portfolio/methods`, `/api/portfolio/projects/:id/manual-results`, `/api/chat-sop-catalog/capabilities` y `/inspect`.
- Faltan `apps/server/src/engine/business/notebook-definition.ts` y `apps/server/src/engine/authority/inspection.ts` en main.
- El productor de `App.tsx` en PR144 usa `visualComposition.knowledgeArea` y `portfolioArea`, ausentes en main.
- `longitudinal/confirmed-method.ts` (nuevo en el SHA, no listado) lo importan `method-store.ts` y `notebook-method-source.ts`.

## Comandos (código de salida)
- `git fetch origin`; `git checkout -b cierre/04-contexto-chat origin/main`: 0
- `git fetch origin 71424beb...` (el objeto existe): 0
- `pnpm install --frozen-lockfile`: 127 (`pnpm` no está en PATH); con `corepack pnpm install --frozen-lockfile`: 0
- Ensayo copiando los 6 archivos listados + `confirmed-method.ts`: `typecheck` 2 (TS2339 `notebookPage`; TS7006 implícito)
- Ensayo `tests/direccion-sistemica-recorrido.test.ts`: 1 (FAIL)
- `tests/contratos/transversal-prompt.test.ts` y `tests/contratos/chat-navigation-snapshot.test.ts`: 0 (PASS, 7/7)
- Tras retirar el ensayo: `typecheck` 0; `git diff --check`: 0

## PASS / FAIL / NOT_RUN y pendientes
- PASS: fetch, rama, contratos de prompt/navegación, typecheck base y diff --check. FAIL: typecheck y recorrido del ensayo. NOT_RUN: `pnpm test`, `pmv:agentes probar`. Pendiente: llevar a main la base de PR144 o autorizar trabajar fuera del bloque permitido; después repetir la 04. Sin merge ni deploy.
