# Informe de desarrollo del código · últimos 1 día(s)
Generado 2026-12-18T10:02:49.920Z · desde 2026-12-17T10:02:49.518Z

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

## main · 6 commit(s)
- `aa1e398e0` Convergencia UX MT28–MT42 (#157) (uniscrolliabrain-cloud)
- `441c7eeb1` Merge pull request #153: Muse por OpenRouter + tabla de modelos por agente (uniscrolliabrain-cloud)
- `ca2a814ff` Merge governed Agntia Code campaign planning (uniscrolliabrain-cloud)
- `b1f25ed4c` Integrate governed Code execution workspace (uniscrolliabrain-cloud)
- `5fac093fa` docs(agntia-code): informe de certificación del PR #154 y del despliegue (Claude)
- `7ccfef67c` Merge pull request #154: conversaciones canónicas en Agntia Code (uniscrolliabrain-cloud)

## Ramas activas con trabajo fuera de main · 20
| Rama | Commits en el periodo | Por delante | Por detrás |
| --- | --- | --- | --- |
| `android` | 19 | 19 | 80 |
| `closure/agntia-code-repositories` | 15 | 15 | 67 |
| `agentes/cierre-final` | 58 | 80 | 0 |
| `claude/trusting-cray-14grdf` | 50 | 72 | 0 |
| `convergencia/chat-editable` | 21 | 21 | 0 |
| `docs/chat-proyecto-2026-12-17` | 2 | 4 | 97 |
| `docs/legacy-curation-20261216` | 67 | 150 | 195 ⚠️ |
| `ux/document-content-contract` | 3 | 3 | 0 |
| `agentes/2026-12-16/base` | 17 | 17 | 196 ⚠️ |
| `ux-audit` | 3 | 3 | 355 ⚠️ |
| `observatorio` | 3 | 9 | 4962 ⚠️ |
| `agentes/2026-12-16/juan` | 1 | 3 | 196 ⚠️ |
| `agentes/2026-12-16/antonio` | 1 | 3 | 196 ⚠️ |
| `agentes/2026-12-16/pedro` | 1 | 3 | 196 ⚠️ |
| `chat-editable` | 27 | 49 | 376 ⚠️ |
| `docs/cognition-realtime-2026-12-17` | 1 | 2 | 97 |
| `agentes/2026-12-16/carla` | 11 | 17 | 196 ⚠️ |
| `agentes/2026-12-16/marcos` | 4 | 6 | 196 ⚠️ |
| `agentes/2026-12-16/laia` | 4 | 6 | 196 ⚠️ |
| `agentes/2026-12-16/ana` | 1 | 3 | 196 ⚠️ |

## Zonas más tocadas
- `apps/web/src`: 79
- `docs/legacy/curation`: 67
- `docs/observabilidad/2026-12-17`: 47
- `clientes/agntia/personas`: 22
- `apps/server/src/engine/cognition`: 20
- `apps/server/src/engine/execution`: 11
- `apps/web/tests`: 10
- `certificaciones/campaign_ux-convergencia-mt42/2026-12-17-a95b6607`: 8
- `certificaciones/campaign_ux-convergencia-mt42/2026-12-17-9d039b5e`: 8
- `docs/operaciones/2026-12-17`: 6
- `docs/operaciones/2026-12-16`: 6
- `.github/workflows/android-internal.yml`: 5
- `apps/server/src`: 5
- `scripts/pmv-agentes.ts`: 4
- `apps/ui-lab/scripts`: 4

## Autores
- uniscrolliabrain-cloud: 267
- Claude: 29
- observatorio[bot]: 3

## Salud de pruebas
- Ficheros de test ejecutados por la suite: 531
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
