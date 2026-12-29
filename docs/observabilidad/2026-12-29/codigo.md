# Informe de desarrollo del código · últimos 1 día(s)
Generado 2026-12-29T11:34:35.090Z · desde 2026-12-28T11:34:34.767Z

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

## main · 9 commit(s)
- `e32b578a1` Merge pull request #289 from uniscrolliabrain-cloud/libro-de-agntia (uniscrolliabrain-cloud)
- `bc44219cc` Merge pull request #290 from uniscrolliabrain-cloud/repaso-de-pantallas (uniscrolliabrain-cloud)
- `88526b202` Merge pull request #288 from uniscrolliabrain-cloud/teletransporte (uniscrolliabrain-cloud)
- `7865d7bda` Merge pull request #287 from uniscrolliabrain-cloud/hojas-en-el-chat (uniscrolliabrain-cloud)
- `417c6c0bc` Merge pull request #286 from uniscrolliabrain-cloud/integrar-todo (uniscrolliabrain-cloud)
- `bfb9612af` Merge pull request #285 from uniscrolliabrain-cloud/terminar-todo (uniscrolliabrain-cloud)
- `252f7fd1c` Merge pull request #282 from uniscrolliabrain-cloud/feat/estudio-creativo (uniscrolliabrain-cloud)
- `a921a5d1f` Merge pull request #284 from uniscrolliabrain-cloud/modelos-apps (uniscrolliabrain-cloud)
- `bb4d8776b` Merge pull request #283 from uniscrolliabrain-cloud/entrar-con-mi-correo (uniscrolliabrain-cloud)

## Ramas activas con trabajo fuera de main · 10
| Rama | Commits en el periodo | Por delante | Por detrás |
| --- | --- | --- | --- |
| `claude/intelligent-brahmagupta-63zgeo` | 10 | 10 | 8 |
| `damask-c8` | 1 | 1 | 0 |
| `freebuff/c7d90ef77e6d769267260382` | 2 | 2 | 8 |
| `mapa` | 9 | 17 | 0 |
| `Muse` | 29 | 29 | 132 ⚠️ |
| `uniscrolliabrain-cloud-patch-3` | 1 | 1 | 8 |
| `uniscrolliabrain-cloud-patch-2` | 1 | 1 | 8 |
| `uniscrolliabrain-cloud-patch-1` | 2 | 2 | 8 |
| `archivo` | 1 | 2581 | 156 ⚠️ |
| `observatorio` | 1 | 29 | 6205 ⚠️ |

## Zonas más tocadas
- `apps/web/src`: 280
- `apps/server/src`: 66
- `docs/mapa/codigo`: 60
- `docs/observabilidad/2026-12-28`: 47
- `juego/nacar-aerea/mundo`: 37
- `scripts/voz-medir/muestras`: 22
- `packages/domain/src`: 19
- `docs/pendientes/voice`: 16
- `docs/pendientes/coherencia-transversal`: 15
- `apps/server/src/engine/cognition`: 14
- `CHANGELOG.md`: 11
- `scripts/voz-medir/pruebas`: 10
- `docs/mapa/CODIGO.md`: 10
- `"docs/pendientes/CAMPA\303\221A-PUBLICIDAD-GROK.md"`: 6
- `apps/server/src/engine/authority`: 5

## Autores
- uniscrolliabrain-cloud: 61
- root: 43
- Claude: 17
- Grok Auditor: 10
- github-actions[bot]: 9
- Muse Auditor: 3
- observatorio[bot]: 1

## Salud de pruebas
- Ficheros de test ejecutados por la suite: 671
- Tests fuera de `tests/` (no se ejecutan): 33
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
  - `apps/server/src/code/estudio.test.ts`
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
