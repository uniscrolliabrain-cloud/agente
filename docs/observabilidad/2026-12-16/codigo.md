# Informe de desarrollo del código · últimos 1 día(s)
Generado 2026-12-16T00:35:22.739Z · desde 2026-12-15T00:35:22.448Z

## Gates
- ✅ typecheck
- ✅ web typecheck
- ✅ arquitectura
- ✅ capacidades
- ✅ audit contratos
- ✅ audit idempotencia
- ✅ audit anclas
- ✅ audit tenant-default
- ✅ audit coherencia
- ✅ secretos
- ✅ build servidor
- ✅ build web
- ❌ lint (biome)

## main · 10 commit(s)
- `e739864e` merge: observabilidad operativa (PR #122) — certificada (Claude)
- `3cdc3587` docs(observatorio): handoff integral para Claude Code y cierre del PR 122 (uniscrolliabrain-cloud)
- `329f6d60` feat(observation): circuito determinista — bus, cadena causal, Slow, JEV, thoughts y grafo (Claude)
- `db93f31f` feat(observation): empresa en el tiempo, entrenamiento, consumo, efectos, recorrido y avisos (Claude)
- `6bebeab8` feat(observation): profundidad por turno, cuaderno, capacidades, convergencia y certificación (Claude)
- `7fd2ba6e` feat(observation): herramientas del taller del director (Claude)
- `3ac02939` feat(observatorio): informes diarios automáticos en la rama observatorio (Claude)
- `71574b49` feat(observation): observatorio de campañas, documentación y fábrica de integraciones (Claude)
- `0ce7b12e` docs(marcos): preserve venture studio ideation and two-project mandate (uniscrolliabrain-cloud)
- `033e84c6` feat(agntes): add Ana advertising and launch director (uniscrolliabrain-cloud)

## Ramas activas con trabajo fuera de main · 18
| Rama | Commits en el periodo | Por delante | Por detrás |
| --- | --- | --- | --- |
| `observatorio` | 2 | 3 | 4201 ⚠️ |
| `comunicacion-agentica-transversal` | 84 | 84 | 57 |
| `campaign/dogfooding-02/cierre` | 179 | 236 | 51 |
| `campaign/observabilidad-operativa` | 29 | 29 | 53 |
| `obs/campanas-operativas` | 1 | 4 | 63 |
| `obs/certificacion` | 1 | 4 | 63 |
| `campaign/dogfooding-02/convergencia-sales` | 162 | 219 | 59 |
| `campaign/dogfooding-02/ag11` | 71 | 128 | 59 |
| `campaign/dogfooding-02/ag12` | 82 | 139 | 59 |
| `campaign/dogfooding-02/ag07` | 67 | 124 | 59 |
| `campaign/dogfooding-02/convergencia-resend` | 2 | 2 | 57 |
| `fix/resend-integration` | 2 | 2 | 57 |
| `campaign/dogfooding-01/ag12` | 14 | 174 | 61 |
| `campaign/dogfooding-01/entrega` | 62 | 119 | 59 |
| `feat/avatar-engine-install` | 13 | 13 | 59 |
| `campaign/dogfooding-01/reconcile-ag07` | 61 | 118 | 59 |
| `campaign/dogfooding-01/ag07` | 7 | 42 | 97 |
| `campaign/dogfooding-01/ag11` | 15 | 29 | 69 |

## Zonas más tocadas
- `docs/operaciones/2026-12-15`: 177
- `apps/server/src/engine/observation`: 37
- `docs/operaciones/2026-12-14`: 36
- `clientes/agntia/personas`: 33
- `apps/web/src`: 32
- `apps/server/src/engine/capabilities`: 22
- `apps/server/src`: 21
- `.github/workflows/observatorio.yml`: 14
- `scripts/observe/resumen.ts`: 14
- `apps/server/src/engine/cognition`: 13
- `scripts/observe/runtime-informes.ts`: 10
- `.github/workflows/observatorio-vigilancia.yml`: 9
- `certificaciones/campaign_dogfooding-02_cierre/2026-12-16-849e1383`: 8
- `certificaciones/campaign_dogfooding-02_cierre/2026-12-15-3b8d899f`: 8
- `infra/observability/README.md`: 7

## Autores
- uniscrolliabrain-cloud: 362
- Claude: 12
- Alfonso Luna de Prado: 5
- observatorio[bot]: 2

## Salud de pruebas
- Ficheros de test ejecutados por la suite: 469
- Tests fuera de `tests/` (no se ejecutan): 28
  - `apps/server/src/code/attachment-metadata.test.ts`
  - `apps/server/src/code/attachment-source.test.ts`
  - `apps/server/src/code/attachment-store.test.ts`
  - `apps/server/src/code/attachment-transfer.test.ts`
  - `apps/server/src/code/attachment-vision.test.ts`
  - `apps/server/src/code/chat-history-attachments.test.ts`
  - `apps/server/src/code/cli-continuity.test.ts`
  - `apps/server/src/code/cognition/bridge.test.ts`
  - `apps/server/src/code/cognition/campaign-provider.test.ts`
  - `apps/server/src/code/cognition/context.test.ts`
  - `apps/server/src/code/cognition/continuity.test.ts`
  - `apps/server/src/code/cognition/control.test.ts`
  - `apps/server/src/code/cognition/focus.test.ts`
  - `apps/server/src/code/cognition/journal.test.ts`
  - `apps/server/src/code/cognition/observer.test.ts`
  - `apps/server/src/code/cognition/output.test.ts`
  - `apps/server/src/code/cognition/prompt.test.ts`
  - `apps/server/src/code/cognition/runner.test.ts`
  - `apps/server/src/code/cognition/session.test.ts`
  - `apps/server/src/code/native-session.test.ts`
  - `apps/server/src/code/terminal.test.ts`
  - `apps/server/src/db-ag5.test.ts`
  - `apps/server/src/engine/auth/jwt-principal.ag1.test.ts`
  - `apps/server/src/engine/authz/pdp.ag1.test.ts`
  - `apps/server/src/engine/authz/revocation.ag1.test.ts`
  - `apps/server/src/engine/capabilities/ag4-mt03-package.test.ts`
  - `apps/server/src/engine/execution/ag4-mt01-outcome.test.ts`
  - `apps/web/src/workspaces/apps-launcher/workspaces/intent.test.ts`
