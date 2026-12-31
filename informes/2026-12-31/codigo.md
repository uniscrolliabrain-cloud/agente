# Informe de desarrollo del código · últimos 1 día(s)
Generado 2026-12-31T11:41:35.537Z · desde 2026-12-30T11:41:35.043Z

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

## main · 18 commit(s)
- `baf56c7bb` Merge pull request #339 from uniscrolliabrain-cloud/claude/project-thread-1zbb5c (uniscrolliabrain-cloud)
- `92eedddd8` Merge pull request #337 from uniscrolliabrain-cloud/claude/project-thread-1zbb5c (uniscrolliabrain-cloud)
- `f983255fe` Merge pull request #336 from uniscrolliabrain-cloud/claude/project-thread-vnkfj3-portada (uniscrolliabrain-cloud)
- `6c2b20cea` Merge pull request #333 from uniscrolliabrain-cloud/claude/project-thread-maip4s (uniscrolliabrain-cloud)
- `ad53b8d6b` Merge pull request #331 from uniscrolliabrain-cloud/claude/project-thread-lsernv (uniscrolliabrain-cloud)
- `b51330c97` Merge pull request #330 from uniscrolliabrain-cloud/claude/project-thread-maip4s (uniscrolliabrain-cloud)
- `d979ef695` Merge pull request #329 from uniscrolliabrain-cloud/claude/cursos-juego (uniscrolliabrain-cloud)
- `9460f5ab5` Merge pull request #328 from uniscrolliabrain-cloud/claude/filtro-frances-1798680400 (uniscrolliabrain-cloud)
- `00ffa6cfc` Merge pull request #325 from uniscrolliabrain-cloud/juego/caras-que-hablan (uniscrolliabrain-cloud)
- `6a8b342e3` Merge pull request #322 from uniscrolliabrain-cloud/claude/project-thread-d0o22x (uniscrolliabrain-cloud)
- `29fb49f1d` Merge pull request #323 from uniscrolliabrain-cloud/claude/serene-gauss-4quhoa (uniscrolliabrain-cloud)
- `08f1f88ab` Merge pull request #321 from uniscrolliabrain-cloud/feat/code-modelos (uniscrolliabrain-cloud)
- `4c25d1bd5` Merge pull request #319 from uniscrolliabrain-cloud/claude/project-thread-d0o22x (uniscrolliabrain-cloud)
- `9bee67839` Merge pull request #315 from uniscrolliabrain-cloud/claude/project-thread-awehzz (uniscrolliabrain-cloud)
- `b2b1c91b6` Merge pull request #318 from uniscrolliabrain-cloud/claude/project-thread-d0o22x (uniscrolliabrain-cloud)
- `e511a9f39` Merge pull request #317 from uniscrolliabrain-cloud/claude/project-thread-9hmj02 (uniscrolliabrain-cloud)
- `da4d46065` Merge pull request #314 from uniscrolliabrain-cloud/mediateca/borrar (uniscrolliabrain-cloud)
- `44aec3c87` Merge pull request #316 from uniscrolliabrain-cloud/claude/project-thread-bdeqck (uniscrolliabrain-cloud)

## Ramas activas con trabajo fuera de main · 22
| Rama | Commits en el periodo | Por delante | Por detrás |
| --- | --- | --- | --- |
| `claude/project-thread-oimm06` | 4 | 4 | 0 |
| `mapa` | 18 | 52 | 0 |
| `claude/project-thread-vnkfj3-barra` | 1 | 1 | 3 |
| `traduccion/tarea-11` | 16 | 16 | 3 |
| `informe-diario-2026-12-31` | 1 | 1 | 8 |
| `traduccion/tarea-10` | 10 | 10 | 17 |
| `traduccion/tarea-9` | 9 | 9 | 17 |
| `traduccion/tarea-8` | 8 | 8 | 17 |
| `traduccion/tarea-7` | 7 | 7 | 17 |
| `traduccion/tarea-6` | 6 | 6 | 17 |
| `traduccion/tarea-5` | 5 | 5 | 17 |
| `traduccion/tarea-3` | 3 | 3 | 17 |
| `podcast/estudio-de-grabacion` | 7 | 7 | 8 |
| `guardado/campus-local` | 1 | 1 | 592 ⚠️ |
| `traduccion/tarea-2` | 2 | 2 | 17 |
| `Sol-Gamer` | 5 | 5 | 37 |
| `archivo` | 1 | 2584 | 18 |
| `claude/enero-2027` | 8 | 8 | 19 |
| `freebuff/91208c9482384ee8e3da5bf3` | 1 | 1 | 19 |
| `claude/project-thread-72gimm` | 5 | 5 | 37 |
| `claude/project-thread-vnkfj3` | 10 | 10 | 37 |
| `docs/handoff-ramas-y-pentest` | 1 | 1 | 34 |

## Zonas más tocadas
- `apps/web/src`: 606
- `docs/sol-gamer/cursos-juego`: 126
- `apps/server/src`: 73
- `assets/generated/sol-world`: 35
- `CHANGELOG.md`: 34
- `apps/web/tests`: 19
- `docs/manual/ESPACIO-JUEGOS.md`: 12
- `docs/pendientes/TRADUCCION-RELEVO.md`: 12
- `docs/pendientes/enero-2027`: 9
- `docs/sol-gamer/curso-desde-cero`: 8
- `docs/sol-gamer/curso`: 8
- `packages/domain/src`: 5
- `tests/juego.test.ts`: 5
- `apps/web/campus-local`: 5
- `docs/sol-gamer/README.md`: 4

## Autores
- Claude: 65
- uniscrolliabrain-cloud: 45
- github-actions[bot]: 21

## Salud de pruebas
- Ficheros de test ejecutados por la suite: 696
- Tests fuera de `tests/` (no se ejecutan): 37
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
  - `apps/server/src/code/modelos-abiertos.test.ts`
  - `apps/server/src/code/musica-ia.test.ts`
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
