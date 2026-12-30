# Informe de desarrollo del código · últimos 1 día(s)
Generado 2026-12-30T11:17:21.964Z · desde 2026-12-29T11:17:21.608Z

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

## main · 15 commit(s)
- `75d3010a4` Merge pull request #310 from uniscrolliabrain-cloud/claude/beautiful-albattani-79ytw6 (uniscrolliabrain-cloud)
- `c19eaa335` Merge pull request #309 from uniscrolliabrain-cloud/juego/voces-para-todos (uniscrolliabrain-cloud)
- `3efbe6ade` Merge pull request #308 from uniscrolliabrain-cloud/juego/todos-vivos (uniscrolliabrain-cloud)
- `3385e6ab4` Merge pull request #307 from uniscrolliabrain-cloud/traduccion/readaptar (uniscrolliabrain-cloud)
- `795aa358d` Merge pull request #306 from uniscrolliabrain-cloud/sol/maya-imagenes (uniscrolliabrain-cloud)
- `3d4909c22` Merge pull request #305 from uniscrolliabrain-cloud/sol/campana-y-coche (uniscrolliabrain-cloud)
- `3c15bf677` Merge pull request #304 from uniscrolliabrain-cloud/juego/orden (uniscrolliabrain-cloud)
- `192970fc4` Merge pull request #302 from uniscrolliabrain-cloud/integracion/todo-29-dic (uniscrolliabrain-cloud)
- `db40f3e78` Merge pull request #300 from uniscrolliabrain-cloud/claude/confident-mayer-ruiif7 (uniscrolliabrain-cloud)
- `60ff8e64e` Merge pull request #298 from uniscrolliabrain-cloud/claude/intelligent-brahmagupta-63zgeo (uniscrolliabrain-cloud)
- `1a47c7c4f` Merge pull request #297 from uniscrolliabrain-cloud/feat/gasto-y-crear (uniscrolliabrain-cloud)
- `c020c3cf6` Merge pull request #296 from uniscrolliabrain-cloud/integracion/cierre-circuito (uniscrolliabrain-cloud)
- `2353223a4` Merge pull request #295 from uniscrolliabrain-cloud/arreglo/arranque-reacciones (uniscrolliabrain-cloud)
- `447570d28` Merge pull request #294 from uniscrolliabrain-cloud/integracion/circuito (uniscrolliabrain-cloud)
- `57b3fc68d` Merge pull request #293 from uniscrolliabrain-cloud/integracion/int-1a-aprobacion-viva (uniscrolliabrain-cloud)

## Ramas activas con trabajo fuera de main · 7
| Rama | Commits en el periodo | Por delante | Por detrás |
| --- | --- | --- | --- |
| `ux/botones-y-salidas` | 1 | 1 | 0 |
| `feat/mesa-dj` | 1 | 1 | 0 |
| `mapa` | 15 | 32 | 0 |
| `claude/gracious-knuth-ji2adb` | 2 | 2 | 17 |
| `claude/beautiful-bell-3qsafa` | 2 | 2 | 17 |
| `claude/magical-fermat-i6cdc1` | 1 | 1 | 17 |
| `observatorio` | 1 | 30 | 6337 ⚠️ |

## Zonas más tocadas
- `apps/web/src`: 225
- `apps/server/src`: 119
- `docs/observabilidad/2026-12-29`: 47
- `packages/domain/src`: 30
- `docs/pendientes/campana-integracion-circuito`: 21
- `CHANGELOG.md`: 18
- `apps/web/tests`: 18
- `docs/coherencia/auditorias`: 18
- `docs/pendientes/campana-ventana-juego`: 13
- `apps/server/src/engine/authority`: 12
- `apps/server/src/engine/cognition`: 12
- `apps/server/src/engine/service.ts`: 11
- `docs/legacy/traduccion`: 9
- `docs/pendientes/traduccion`: 8
- `docs/pendientes/campana-mcp-empresa`: 6

## Autores
- root: 35
- Claude: 31
- uniscrolliabrain-cloud: 30
- github-actions[bot]: 15
- observatorio[bot]: 1

## Salud de pruebas
- Ficheros de test ejecutados por la suite: 686
- Tests fuera de `tests/` (no se ejecutan): 35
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
  - `apps/server/src/code/estudio-nano.test.ts`
  - `apps/server/src/code/estudio.test.ts`
  - `apps/server/src/code/ethical-hacker.test.ts`
  - `apps/server/src/code/native-session.test.ts`
  - `apps/server/src/code/terminals.test.ts`
  - `apps/server/src/code/video-control.test.ts`
  - `apps/server/src/code/video-media-session.test.ts`
  - `apps/server/src/code/video-timing.test.ts`
  - `apps/server/src/code/worktree.test.ts`
  - `apps/server/src/db-ag5.test.ts`
  - `apps/server/src/engine/auth/jwt-principal.ag1.test.ts`
  - `apps/server/src/engine/authz/pdp.ag1.test.ts`
  - `apps/server/src/engine/authz/revocation.ag1.test.ts`
  - `apps/server/src/engine/capabilities/ag4-mt03-package.test.ts`
  - `apps/server/src/engine/execution/ag4-mt01-outcome.test.ts`
  - `apps/web/src/workspaces/apps-launcher/workspaces/intent.test.ts`
