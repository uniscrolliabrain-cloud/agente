# F00-U01 — Recibo de ejecución
Fase F00, unidad U01: baseline de convergencia y rescate puro de métricas de actividad. Rama ux/convergence-mt58.

## SHA
- Inicial: c14bf80fcacd8856fa5316f9bcbddf2ecad6dae0 (commit de misión sobre 8010a54931c901796412aae2ee292028154720bc). `git diff 8010a549..HEAD --name-only` = solo `docs/ux-audit/handoff-final/F00-U01.md`.
- origin/main: a836ea4b270d248484680563010207f930385b35 (sin cambios respecto a la referencia).
- Código: 6e22c4573a6fbcc0da1faa401e3dc218d6434f19. Recibo: commit siguiente (SHA final comunicado tras push).

## Archivos (solo allowlist)
- apps/web/src/product/metrics/activity.ts (nuevo; `git restore --source=41c24c7075630ec3e8486ccda7ac74882eaa36c1`)
- apps/web/tests/product-activity-metrics.test.ts (nuevo; mismo origen)
- docs/ux-audit/handoff-final/F00-U01-RECIBO.md (este)

## Comportamiento
- Firma confirmada contra tipos reales: `activityMetrics(data: AnalyticsOverview, tenant: string, range: AnalyticsRange): OperationalMetric[]` (`api/analytics.ts`, `product/metrics/operational.ts`, `Measure` de `calculation.ts`).
- Rechaza tenant o range ajenos y `generatedAt` inválido. Cobertura ausente o mal formada ⇒ todos `unknown`/`null`. Scan truncado ⇒ `partial` con "Muestra posiblemente truncada"; `possiblyTruncated` incoherente con scanned/limit ⇒ `unknown`. Recuento superior a `scanned` ⇒ `null`.
- Corrección dentro de allowlist: si `openTasks > scanned`, running y waiting pasan a `null` (antes no se comprobaba); failed y newToday conservan su semántica. No se inventa total.
- Sin consumidor nuevo, sin cambios de API, permisos ni agregados.

## Comandos y códigos de salida
| Comando | Salida |
|---|---|
| git fetch origin; git status --short; git rev-parse origin/main origin/ux/convergence-mt58 | 0 |
| git worktree add (worktree limpio de la rama destino) | 0 |
| pnpm install --frozen-lockfile | 0 |
| git restore --source=41c24c70… -- (2 paths) | 0 |
| pnpm typecheck | 0 |
| pnpm --filter ./apps/web typecheck (script `tsc --noEmit` existe) | 0 |
| pnpm test | 0 |
| cd apps/web && npx tsx --test tests/product-activity-metrics.test.ts | 0 (6/6) |
| git diff --check | 0 |

## Pruebas
- Nuevas: product-activity-metrics.test.ts 6 PASS, incluidas en `pnpm test` (patrón `apps/web/tests/*.test.ts`; las 6 aparecen como `ok` en la salida).
- pnpm test en esta rama: 2315 tests, 2281 PASS, 0 FAIL, 29 skip, 5 todo.
- Baseline main (ejecutor, a836ea4): 2355 tests, 2321 PASS, 0 FAIL, 29 skip, 5 todo. CI PR161 8010a549 PASS (verificado por GPT, no por este ejecutor).
- Diferencia de recuento: no es pérdida de tests. `tests/transversal/ag02/intent.test.ts` (sin cambios respecto a main) informa un número variable de subtests bajo `--test-force-exit` (32, 43, 53, 66 en ejecuciones aisladas; 87 en baseline main, 37 aquí). Sin `--test-force-exit` informa 88/88 PASS de forma estable (2 ejecuciones). Defecto previo de la suite, fuera de allowlist; no corregido.
- NOT_RUN: Postgres real, navegador, dos tenants; la misión no los exige.

## Desviaciones
Ninguna en archivos. Se añade al recibo el diagnóstico del recuento variable.

## Bloqueos pendientes
- Recuento de `pnpm test` no determinista por `--test-force-exit` con ag02/intent.test.ts: requiere misión que autorice tocar package.json o el test.
- No certifica analítica operativa: proyección pura sin consumidor.

## Evidencia
`git diff 8010a549..HEAD --name-only` = misión + 3 archivos de la allowlist. Reproducir con `pnpm typecheck && pnpm test` y `node --import tsx --import ./tests/setup.ts --test tests/transversal/ag02/intent.test.ts`.
