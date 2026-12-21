# Informe de desarrollo del código · últimos 1 día(s)
Generado 2026-12-21T11:07:37.789Z · desde 2026-12-20T11:07:37.644Z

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

## main · 2 commit(s)
- `dcc97e7a3` UX: V1 del nuevo branding (ciruela, morado y oro) en toda la web operativa (#171) (uniscrolliabrain-cloud)
- `65e8d748b` Añade acceso personal al chat desde Termux (Codex)

## Ramas activas con trabajo fuera de main · 6
| Rama | Commits en el periodo | Por delante | Por detrás |
| --- | --- | --- | --- |
| `campaign/persistencia-agente/secuencial` | 40 | 40 | 0 |
| `campaign/welabs` | 91 | 91 | 0 |
| `audit/persistencia-agente` | 13 | 13 | 0 |
| `campaign/persistencia-termux` | 34 | 34 | 0 |
| `ui/version-01` | 4 | 4 | 0 |
| `ux/nuevo-estilo` | 10 | 10 | 1 |

## Zonas más tocadas
- `apps/ui-lab/projects`: 107
- `docs/ux-estilo/referencias`: 64
- `docs/campaigns/persistencia-termux`: 41
- `apps/server/src`: 36
- `apps/ui-lab/library`: 30
- `.github/workflows/b01-rls-fixture.yml`: 20
- `tests/termux-persistence.test.ts`: 14
- `docs/audits/persistencia-agente`: 13
- `apps/ui-lab/docs`: 13
- `apps/ui-lab/src`: 11
- `apps/ui-lab/knowledge`: 10
- `docs/campaigns/persistencia-agente`: 9
- `apps/web/src`: 9
- `docs/manual/14-OPERACIONES.md`: 9
- `docs/ux-estilo/01-SISTEMA.md`: 7

## Autores
- uniscrolliabrain-cloud: 134
- Claude: 11
- Codex: 9
- Alfonso Luna de Prado: 1
- welabs-inventory[bot]: 1

## Salud de pruebas
- Ficheros de test ejecutados por la suite: 543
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
