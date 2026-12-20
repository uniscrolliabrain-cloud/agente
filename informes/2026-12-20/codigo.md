# Informe de desarrollo del código · últimos 1 día(s)
Generado 2026-12-20T09:43:12.320Z · desde 2026-12-19T09:43:11.947Z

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

## main · 5 commit(s)
- `605bd569d` Merge pull request #169 from uniscrolliabrain-cloud/campaign/code-lite-01 (uniscrolliabrain-cloud)
- `401598bb0` fix(chat): usar el modelo Fast configurado como predeterminado (uniscrolliabrain-cloud)
- `4870143a3` fix(chat): cerrar el stream al terminal y acotar el guardado del hilo (uniscrolliabrain-cloud)
- `76df995b2` ci(deploy): full history in gate checkout so Git-pinned tests match ci.yml (#168) (uniscrolliabrain-cloud)
- `5f2e2a510` fix(fly): drop Supabase CA pin before moving to Fly Managed Postgres (#167) (uniscrolliabrain-cloud)

## Ramas activas con trabajo fuera de main · 34
| Rama | Commits en el periodo | Por delante | Por detrás |
| --- | --- | --- | --- |
| `fix/chat-robusto` | 3 | 3 | 0 |
| `fix/code-qa-live-shell` | 5 | 5 | 0 |
| `campaign/persistencia-fly/secuencial` | 13 | 13 | 23 |
| `android` | 2 | 81 | 277 ⚠️ |
| `observatorio` | 3 | 14 | 5159 ⚠️ |
| `campaign/persistencia-fly/ag01-arranque` | 5 | 5 | 25 |
| `campaign/persistencia-fly/ag02-store-rls` | 5 | 5 | 25 |
| `campaign/persistencia-fly/ag03-identidad` | 5 | 5 | 25 |
| `campaign/persistencia-fly/ag04-eventos-auditoria` | 5 | 5 | 25 |
| `campaign/persistencia-fly/ag05-workers-runtime` | 5 | 5 | 25 |
| `campaign/persistencia-fly/ag06-chat-historial` | 5 | 5 | 25 |
| `campaign/persistencia-fly/ag07-cognicion-rag` | 5 | 5 | 25 |
| `campaign/persistencia-fly/ag08-proyecciones-workspaces` | 5 | 5 | 25 |
| `campaign/persistencia-fly/ag09-observabilidad` | 5 | 5 | 25 |
| `campaign/persistencia-fly/ag10-migracion` | 5 | 5 | 25 |
| `campaign/persistencia-fly/ag11-medicion` | 5 | 5 | 25 |
| `campaign/persistencia-fly/ag12-reauditoria` | 5 | 5 | 25 |
| `campaign/persistencia-fly/cert-ag01` | 5 | 5 | 25 |
| `campaign/persistencia-fly/cert-ag02` | 5 | 5 | 25 |
| `campaign/persistencia-fly/cert-ag03` | 5 | 5 | 25 |
| `campaign/persistencia-fly/cert-ag04` | 5 | 5 | 25 |
| `campaign/persistencia-fly/cert-ag05` | 5 | 5 | 25 |
| `campaign/persistencia-fly/cert-ag06` | 5 | 5 | 25 |
| `campaign/persistencia-fly/cert-ag07` | 5 | 5 | 25 |
| `campaign/persistencia-fly/cert-ag08` | 5 | 5 | 25 |
| `campaign/persistencia-fly/cert-ag09` | 5 | 5 | 25 |
| `campaign/persistencia-fly/cert-ag10` | 5 | 5 | 25 |
| `campaign/persistencia-fly/cert-ag11` | 5 | 5 | 25 |
| `campaign/persistencia-fly/cert-ag12` | 5 | 5 | 25 |
| `campaign/persistencia-fly/cierre` | 5 | 5 | 25 |
| `pf/f0-deploy-fetch-depth` | 1 | 1 | 24 |
| `pf/f0-fly-postgres` | 1 | 1 | 25 |
| `docs/biopsia-minimalismo` | 19 | 20 | 120 ⚠️ |
| `audit/biopsia-persistencia` | 3 | 5 | 25 |

## Zonas más tocadas
- `docs/campaigns/persistencia-fly`: 87
- `apps/server/src`: 46
- `apps/web/src`: 22
- `docs/biopsia-minimalismo/persistencia`: 12
- `certificaciones/campaign_persistencia-fly_cierre/2026-12-19-d107f3f0`: 8
- `certificaciones/campaign_persistencia-fly_cierre/2026-12-19-0678add4`: 8
- `certificaciones/campaign_persistencia-fly_cierre/2026-12-19-e912f589`: 8
- `docs/biopsia-minimalismo/README.md`: 6
- `fly.toml`: 5
- `fly.worker.toml`: 5
- `apps/computer/coder-service.sh`: 5
- `apps/computer/code-sandbox.sh`: 5
- `apps/computer/code-image-smoke.sh`: 4
- `tests/core-02/records-rls.test.ts`: 4
- `tests/modelos.test.ts`: 3

## Autores
- uniscrolliabrain-cloud: 63
- Claude: 10
- Alfonso Luna de Prado: 4
- observatorio[bot]: 3

## Salud de pruebas
- Ficheros de test ejecutados por la suite: 539
- Tests fuera de `tests/` (no se ejecutan): 29
  - `apps/server/src/code/attachment-metadata.test.ts`
  - `apps/server/src/code/attachment-source.test.ts`
  - `apps/server/src/code/attachment-store.test.ts`
  - `apps/server/src/code/attachment-transfer.test.ts`
  - `apps/server/src/code/attachment-vision.test.ts`
  - `apps/server/src/code/chat-history-attachments.test.ts`
  - `apps/server/src/code/codex.test.ts`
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
  - `apps/server/src/code/worktree.test.ts`
  - `apps/server/src/db-ag5.test.ts`
  - `apps/server/src/engine/auth/jwt-principal.ag1.test.ts`
  - `apps/server/src/engine/authz/pdp.ag1.test.ts`
  - `apps/server/src/engine/authz/revocation.ag1.test.ts`
  - `apps/server/src/engine/capabilities/ag4-mt03-package.test.ts`
  - `apps/server/src/engine/execution/ag4-mt01-outcome.test.ts`
  - `apps/web/src/workspaces/apps-launcher/workspaces/intent.test.ts`
